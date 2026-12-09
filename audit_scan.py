#!/usr/bin/env python3
"""Read-only repo audit scanner. Stdlib only. Never modifies project files.
Usage: python audit_scan.py [repo_path] [--tools]
Writes <repo>/.audit/report.md  (add .audit/ to .gitignore, do not commit)."""
import os, re, sys, json, hashlib, subprocess, shutil, time
from collections import Counter, defaultdict

ROOT = os.path.abspath(next((a for a in sys.argv[1:] if not a.startswith("--")), "."))
RUN_TOOLS = "--tools" in sys.argv
SKIP_DIRS = {".git","node_modules","dist","build",".next",".nuxt","venv",".venv","__pycache__",
             "coverage",".cache",".audit",".idea",".vscode","out",".turbo",".wrangler",".svelte-kit"}
TEXT_EXT = {".js",".jsx",".ts",".tsx",".mjs",".cjs",".py",".html",".css",".scss",".json",".md",
            ".yml",".yaml",".toml",".sh",".vue",".svelte",".sql",".env",".txt",".ini"}
CODE_EXT = {".js",".jsx",".ts",".tsx",".mjs",".cjs",".vue",".svelte"}
SECRET_PATTERNS = {
 "Generic API key assign": r"""(?i)\b(api[_-]?key|secret|token|passwd|password)\b\s*[:=]\s*['"][A-Za-z0-9_\-\.]{16,}['"]""",
 "Google API key": r"AIza[0-9A-Za-z_\-]{35}",
 "OpenAI/Anthropic-style key": r"\bsk-[A-Za-z0-9_\-]{20,}",
 "AWS access key": r"\bAKIA[0-9A-Z]{16}\b",
 "GitHub token": r"\bgh[pousr]_[A-Za-z0-9]{30,}\b",
 "Private key block": r"-----BEGIN [A-Z ]*PRIVATE KEY-----",
 "Bearer token literal": r"""(?i)bearer\s+[A-Za-z0-9_\-\.]{25,}""",
}
SMELLS = {"TODO/FIXME/HACK": r"\b(TODO|FIXME|HACK|XXX)\b", "console.log": r"\bconsole\.(log|debug)\(",
          "debugger": r"\bdebugger\b", "eval()": r"\beval\(", "innerHTML": r"\.innerHTML\s*=",
          "dangerouslySetInnerHTML": r"dangerouslySetInnerHTML", "empty catch": r"catch\s*(\([^)]*\))?\s*\{\s*\}",
          "http:// URL": r"""['"]http://(?!localhost|127\.0\.0\.1)"""}
BACKUP_NAME = re.compile(r"(\.bak|\.old|\.orig|\.tmp|~|copy|backup|_old|-old|final\d*|\bv\d+\b|untitled|test\d+)", re.I)

def sh(cmd, timeout=60):
    try:
        r = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, timeout=timeout, shell=isinstance(cmd, str))
        return r.returncode, (r.stdout or "") + (r.stderr or "")
    except Exception as e:
        return 1, str(e)

def rel(p): return os.path.relpath(p, ROOT).replace(os.sep, "/")

files = []
for d, dirs, fs in os.walk(ROOT):
    dirs[:] = [x for x in dirs if x not in SKIP_DIRS]
    for f in fs:
        p = os.path.join(d, f)
        if os.path.islink(p): continue
        files.append(p)

def read(p):
    try:
        if os.path.getsize(p) > 2_000_000: return None
        with open(p, "r", encoding="utf-8", errors="ignore") as fh: return fh.read()
    except Exception: return None

texts = {}
for p in files:
    if os.path.splitext(p)[1].lower() in TEXT_EXT or os.path.basename(p).startswith(".env"):
        t = read(p)
        if t is not None: texts[p] = t

out = []
def H(t): out.append(f"\n## {t}\n")
def L(t=""): out.append(t)
def cap(items, n=40):
    items = list(items)
    for i in items[:n]: L(f"- {i}")
    if len(items) > n: L(f"- ... and {len(items)-n} more")
    if not items: L("- none found")

L(f"# Audit scan report\nRepo: `{ROOT}`  \nFiles scanned: {len(files)} (text: {len(texts)})  \nGenerated: {time.strftime('%Y-%m-%d %H:%M')}")

# 1 inventory
H("1. Inventory")
ext = Counter(os.path.splitext(p)[1].lower() or "(none)" for p in files)
L("File types: " + ", ".join(f"{k}:{v}" for k, v in ext.most_common(15)))
L("\n**Largest files (KB):**")
cap([f"{rel(p)} ({os.path.getsize(p)//1024} KB)" for p in sorted(files, key=os.path.getsize, reverse=True)[:12]], 12)
L("\n**Long source files (>400 lines) - split candidates:**")
cap([f"{rel(p)} ({t.count(chr(10))+1} lines)" for p, t in sorted(texts.items(), key=lambda x: -x[1].count("\n"))
     if os.path.splitext(p)[1] in CODE_EXT | {".py", ".html"} and t.count("\n") > 400][:20])

# 2 secrets
H("2. Possible secrets in working tree (verify each; rotate if real)")
hits = []
for p, t in texts.items():
    if p.endswith(("package-lock.json", "yarn.lock", "pnpm-lock.yaml")): continue
    for name, rx in SECRET_PATTERNS.items():
        for m in re.finditer(rx, t):
            ln = t.count("\n", 0, m.start()) + 1
            hits.append(f"[{name}] {rel(p)}:{ln}")
            break
cap(hits, 40)
H("2b. Git history secrets / env files")
if os.path.isdir(os.path.join(ROOT, ".git")):
    _, o = sh("git log --all --name-only --pretty=format: -- '.env*' '*.pem' '*.key' 'secrets*' 'credentials*'")
    names = sorted({x for x in o.split("\n") if x.strip()})
    L("Env/key files ever committed:"); cap(names, 20)
    _, o = sh(["git", "log", "--all", "--oneline", "-G" + r"(AIza[0-9A-Za-z_\-]{35}|sk-[A-Za-z0-9_\-]{20,}|AKIA[0-9A-Z]{16}|gh[pous]_[A-Za-z0-9]{30,})"], 120)
    L("\nCommits that added/removed key-like strings:"); cap([x for x in o.split("\n") if x.strip()], 15)
    _, o = sh("git check-ignore .env")
    L(f"\n.env ignored by git: {'yes' if o.strip() else 'NO / no .env present'}")
else:
    L("Not a git repo - skipped.")

# 3 code smells
H("3. Code smells (counts per file, top offenders)")
for name, rx in SMELLS.items():
    c = Counter()
    for p, t in texts.items():
        if os.path.splitext(p)[1] in CODE_EXT | {".py", ".html"}:
            n = len(re.findall(rx, t))
            if n: c[rel(p)] = n
    L(f"**{name}**: total {sum(c.values())}")
    cap([f"{k} ({v})" for k, v in c.most_common(6)], 6)

# 4 syntax / validity
H("4. Syntax / validity errors")
errs = []
for p, t in texts.items():
    e = os.path.splitext(p)[1]
    if e == ".json":
        try: json.loads(t)
        except Exception as ex: errs.append(f"{rel(p)}: invalid JSON ({str(ex)[:80]})")
    elif e == ".py":
        try: compile(t, p, "exec")
        except SyntaxError as ex: errs.append(f"{rel(p)}:{ex.lineno} Python syntax error")
cap(errs)

# 5 orphan files + unused deps (JS/TS)
H("5. Possibly unused (orphan) code files - verify before deleting")
code_files = [p for p in texts if os.path.splitext(p)[1] in CODE_EXT | {".py"}]
blob = "\n".join(texts[p] for p in texts if p not in ()) 
orph = []
entry_names = {"index","main","app","server","vite.config","next.config","tailwind.config","postcss.config",
               "eslint.config","jest.config","vitest.config","setup","worker","_app","_document","layout","page","route","manifest","sw"}
for p in code_files:
    stem = os.path.splitext(os.path.basename(p))[0]
    if stem in entry_names or stem.startswith(("test","_")) or ".test" in stem or ".spec" in stem or "config" in stem: continue
    pat = re.compile(r"[\"'/\.\s]" + re.escape(stem) + r"[\"'\.\s;)]")
    used = any(pat.search(t) for q, t in texts.items() if q != p)
    if not used: orph.append(rel(p))
cap(orph, 40)
L("\n**Non-code assets not referenced anywhere:**")
assets = [p for p in files if os.path.splitext(p)[1].lower() in {".png",".jpg",".jpeg",".gif",".svg",".webp",".mp3",".wav",".mp4",".pdf",".ico",".woff",".woff2",".ttf"}]
unref = [rel(p) for p in assets if not any(os.path.basename(p) in t for t in texts.values())]
cap(unref, 30)

H("5b. package.json dependencies never mentioned in source")
pj = os.path.join(ROOT, "package.json")
if os.path.exists(pj):
    try:
        j = json.load(open(pj)); deps = {**j.get("dependencies", {}), **j.get("devDependencies", {})}
        src = "\n".join(t for p, t in texts.items() if not p.endswith(("package.json", "package-lock.json")))
        cfgs = "\n".join(json.dumps(j.get("scripts", {})) for _ in [0])
        cap([d for d in deps if d not in src and d not in cfgs and not d.startswith("@types/")], 40)
        L("\n(Plugins/loaders used only via config can be false positives.)")
    except Exception as ex: L(f"Could not parse package.json: {ex}")
else: L("No package.json at root.")

# 6 duplicates
H("6. Duplicate files and copy-pasted blocks")
byhash = defaultdict(list)
for p in files:
    try:
        if 0 < os.path.getsize(p) < 5_000_000: byhash[hashlib.md5(open(p, "rb").read()).hexdigest()].append(rel(p))
    except Exception: pass
cap([" == ".join(v) for v in byhash.values() if len(v) > 1], 20)
win = 8; seen = {}; dups = Counter()
for p in code_files:
    lines = [l.strip() for l in texts[p].split("\n")]
    lines = [l for l in lines if len(l) > 3 and not l.startswith(("//", "#", "*", "import", "}", "{"))]
    for i in range(0, max(0, len(lines) - win), 4):
        h = hash("\n".join(lines[i:i + win]))
        if h in seen and seen[h] != rel(p): dups[(seen[h], rel(p))] += 1
        else: seen.setdefault(h, rel(p))
L("\n**File pairs sharing duplicated 8-line blocks:**")
cap([f"{a} <-> {b} ({n} blocks)" for (a, b), n in dups.most_common(15)], 15)

# 7 junk / backup names, stale files
H("7. Junk or backup-looking names, stale files")
cap([rel(p) for p in files if BACKUP_NAME.search(os.path.basename(p)) and not p.endswith(("package-lock.json",))][:40], 40)
if os.path.isdir(os.path.join(ROOT, ".git")):
    _, o = sh("git log --name-only --pretty=format:'@%ct' --no-renames")
    last = {}; ts = 0
    for line in o.split("\n"):
        if line.startswith("@"): ts = int(line[1:].strip("'"))
        elif line.strip() and line.strip("'") not in last: last[line.strip("'")] = ts
    old = [(f, ts) for f, ts in last.items() if os.path.exists(os.path.join(ROOT, f)) and time.time() - ts > 90 * 86400]
    L("\n**Not touched in 90+ days (tracked files):**")
    cap([f"{f} ({int((time.time()-ts)/86400)}d)" for f, ts in sorted(old, key=lambda x: x[1])][:30], 30)
    _, o = sh("git ls-files -ci --exclude-standard")
    L("\n**Tracked files that .gitignore says should be ignored:**"); cap([x for x in o.split("\n") if x.strip()], 20)
    gi = os.path.join(ROOT, ".gitignore")
    if not os.path.exists(gi): L("\n**No .gitignore found.**")

# 8 optional real tools
if RUN_TOOLS:
    H("8. Tool output (--tools)")
    def tool(title, cmd, t=180, tail=40):
        L(f"**{title}**\n```")
        rc, o = sh(cmd, t); L("\n".join(o.strip().split("\n")[-tail:])[:3500]); L("```")
    if os.path.exists(pj) and shutil.which("npm"):
        if os.path.exists(os.path.join(ROOT, "package-lock.json")):
            tool("npm audit (summary)", "npm audit --omit=dev 2>&1 | tail -25")
        if os.path.exists(os.path.join(ROOT, "tsconfig.json")) and os.path.isdir(os.path.join(ROOT, "node_modules")):
            tool("tsc --noEmit", "npx --no-install tsc --noEmit 2>&1 | head -40")
        if os.path.isdir(os.path.join(ROOT, "node_modules")):
            tool("eslint (if configured)", "npx --no-install eslint . --format unix 2>&1 | tail -40")
            tool("knip (unused files/exports, if installed)", "npx --no-install knip 2>&1 | head -60")
        else: L("node_modules missing - run `npm ci` first to enable tsc/eslint/knip.")
    if shutil.which("ruff"): tool("ruff", "ruff check . 2>&1 | tail -40")
    if shutil.which("pip-audit") and os.path.exists(os.path.join(ROOT, "requirements.txt")): tool("pip-audit", "pip-audit -r requirements.txt 2>&1 | tail -30")

os.makedirs(os.path.join(ROOT, ".audit"), exist_ok=True)
rp = os.path.join(ROOT, ".audit", "report.md")
open(rp, "w", encoding="utf-8").write("\n".join(out) + "\n")
print(f"Report written: {rp}  ({len(out)} lines). Add '.audit/' to .gitignore; do not commit.")
