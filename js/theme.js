// Light and dark colours. Loaded in <head>, before the page is drawn, so the page never flashes the wrong colours.
// The student's choice ("auto", "light" or "dark") is saved on this device only (toefl_theme, not synced).
// "auto" follows the phone's or computer's own dark mode setting.
// It also sets the colour of the phone's top bar (the theme-color tags in index.html), so it matches the app.
const THEME_Q=window.matchMedia?window.matchMedia("(prefers-color-scheme: dark)"):null;
function themePref(){let t="";try{t=localStorage.getItem("toefl_theme")||""}catch(e){}return t==="light"||t==="dark"?t:"auto"}
function applyTheme(){const p=themePref(),dark=p==="dark"||(p==="auto"&&!!THEME_Q&&THEME_Q.matches);document.documentElement.dataset.theme=dark?"dark":"light";document.querySelectorAll('meta[name="theme-color"]').forEach(m=>m.content=dark?"#0F1A16":"#F4F5F1")}
function setTheme(p){try{if(p==="auto")localStorage.removeItem("toefl_theme");else localStorage.setItem("toefl_theme",p)}catch(e){}applyTheme()}
if(THEME_Q){if(THEME_Q.addEventListener)THEME_Q.addEventListener("change",applyTheme);else if(THEME_Q.addListener)THEME_Q.addListener(applyTheme)}
applyTheme();
