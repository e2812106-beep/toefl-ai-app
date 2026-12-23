# Grammar

**Read this whole file before any grammar work** (new topics, lessons, exercises or grammar code). The content rules come first; how the code and the JSON files work comes after them.

## Grammar content guidelines (Eldar's rules, follow them for every grammar topic)

**Exercise library.** Don't use the same exercise types in every mini-topic. Pick the most relevant ones for each lesson from this library:

| Exercise type | What it tests | Best suited for |
|---|---|---|
| Multiple choice | Recognising the correct grammar form or meaning | All mini-topics |
| Fill in the gaps | Applying a grammar rule in a sentence or text | All mini-topics |
| Sentence transformation | Changing affirmative, negative, question or tense structures | Form and comparison lessons |
| Error correction | Recognising and fixing common grammatical mistakes | All mini-topics |
| Word order | Understanding sentence structure | Simple and Continuous forms |
| Russian → English translation | Applying grammar when producing English sentences | All mini-topics |
| Dialogue completion | Applying grammar in realistic communication | Tense comparison and mixed practice |
| Text completion | Using several grammar structures in context | Mixed and advanced lessons |
| Meaning comparison | Understanding how grammar choices change meaning | Stative verbs and tense contrasts |
| Short writing | Producing original sentences or paragraphs | All mini-topics, especially contextual lessons |

**Every mini-topic has the same learning flow:**
1. **Learn**: 5–7 minutes of explanations, rules, examples and common mistakes.
2. **Practice 1 (controlled practice)**: 5–8 questions: gap-fills, multiple choice or sentence transformations.
3. **Practice 2 (apply the grammar)**: 5–8 questions: translation, dialogue completion, error correction or writing.
4. **Mini-test**: 5–10 questions without hints, to check whether the student understands the concept.
5. **Optional AI assistance**: explain a wrong answer, or review the student's own sentences.

Each block of mini-topics ends with a midterm where the syllabus asks for one, and each topic ends with a final mini-exam. Everything has a Russian version (see Russian mode below).

**Russian mode:** the EN/RU switch at the top of the Grammar tab (and the same *Explanations* switch in Profile) switches the whole Grammar section between English (the default) and Russian. The same setting also makes the AI explanations of test mistakes and writing feedback Russian. The choice is saved on the device (`toefl_grlang`) and synced to the cloud. In the JSON files, the Russian text sits next to the English one with `_ru` added to the field name (`title_ru`, `desc_ru`, `h_ru`, `x_ru`, `label_ru`, `head_ru`, `intro_ru`, `explain_ru`, `afterLabel_ru`, `note_ru`). Example sentences (`eg`) and word chips (`chips`) stay in English and get a small Russian translation from `tr` (one per sentence). In `mistakes`, the 4th item of each row is the Russian explanation. Exercises (questions and options) stay in English; only their explanations are translated. If a Russian text is missing, the English one is shown. Screen texts are translated in `js/grammar.js` with `grS("English", "Русский")`.

## How the Grammar section works (js/grammar.js, js/grammar-screens.js, js/grammar-exercises.js)
The Grammar screens are `grMenu`, `grTopic`, `grLesson`, `grAssess`, `grRandom`, `grCheckPage`, `grExam` and `grRunPage`. **Rule for every topic:** a final (`kind: "final"`) is locked until the last midterm before it in `assessments` is passed. Exercise types: `choice` (A–D), `typed` (type the answer), `gaps` (several gaps in a text or dialogue), `order` (put words in order), `write` (free writing, shows a model answer and has AI feedback).

To add a grammar topic: add a JSON file in `grammar/` and add the topic (with its lesson ids and titles) to `grammar/index.json`, and put it in one of the `groups` there (see below). Lesson and practice ids must be unique across all topics (progress in `GP` is saved by id). 

**The Grammar tab (`grMenu`, since 2026-12-23)** shows, from top to bottom: the green Continue card, *All topics* with a search (it also finds lessons) and a *Level* button (A1–C1; each row then says how many lessons it has at that level), and the three Practise buttons. The Continue card, *Random practice* and *Grammar exam* belong to one topic (`grLastTopic`): the one where the student last started a lesson or a test. Just opening a topic to look at it doesn't change it (Eldar, 2026-12-23). The blocks and tests of a topic are on its own page (`grTopic`).

**Groups:** `groups` in `grammar/index.json` sets the order of the list: `{id, title, title_ru, topics: [["<topic id>", "<word>"], ...]}`. The word (`did`, `if`, `-ing`) is shown in the square next to the topic; keep it to about 5 letters. Every topic must be in exactly one group (`tools/check-content.js` checks it). A row says *Topic complete* when all its lessons and the final are passed. The topic's `icon` is no longer shown.

**Assessment kinds** (`kind` in `assessments`): `test` (a short test after a block, 70%), `midterm` (70%) and `final` (80%). Topics made since 2026-12-23 have one test after every block of 2–3 mini-topics, except that the middle block ends with the one `midterm` (it covers everything so far) and the last block ends with the `final`. Ids: `<topic>-test-1`, `<topic>-midterm`, `<topic>-final` (`js/home.js` uses these endings to leave tests out of the lesson count). Only midterms lock the final.

**Blocks:** a topic file can have `blocks` (for example Present Tenses has 5): each block is `{id, title, desc, lessons: [lesson ids], assess: "<assessment id>"}`, and the topic page shows the blocks in order with the assessment (midterm or final) right after its block. A lesson without `sections` shows as "Coming soon". Assessments can have `minutes` (a suggested time; the clock is only a guide).

**Exercise item types** (in `practice[].items`, `test.items` and `assessments[].items`): `choice` (`q`, `options`, `answer` 0–3), `typed` (`q` with one `___` or none, `answers`: accepted answers; `ai: true` lets the student ask the AI if their different answer is also right, used for translations), `gaps` (`q` with several `___`, `\n` for new lines, `a`: one entry per gap, each a string or a list; `dlg: true` shows it as a dialogue, with the first line as the instruction; each gap is one point), `order` (`answer`, optional `extra` words), `write` (`q`, `model` answer, optional `pic`: `[["emoji","label"], ...]`; not scored; has a *Check with AI* button). Every item can have `explain` / `explain_ru`. Short forms are accepted automatically ("doesn't" = "does not", "she's" = "she is" / "she has"). The AI checks use the Worker task `grammar` (`kind`: `write`, `check` or `why`).
