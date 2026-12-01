// Settings you may want to change: the Google Sheet links, exam timing, and the Cloudflare Worker address.
// ===== SETTINGS =====
// Hosted on your own site, paste the "Publish to web" CSV links of your two Google Sheet tabs.
// Empty = built-in sample. minutes = [routing module, second module].
const CFG={tasksUrl:"https://docs.google.com/spreadsheets/d/e/2PACX-1vQjHmKt-OLF4xWkxALXstd5n0zYJBUFUDjYCXecrAHpt3Li_LG1XLGewV1XU6n_xdweGR1WLr6hQc9D/pub?gid=0&single=true&output=csv",questionsUrl:"https://docs.google.com/spreadsheets/d/e/2PACX-1vQjHmKt-OLF4xWkxALXstd5n0zYJBUFUDjYCXecrAHpt3Li_LG1XLGewV1XU6n_xdweGR1WLr6hQc9D/pub?gid=748811149&single=true&output=csv",minutes:[20,10],hardThreshold:0.6};
const AI_URL="https://toefl-ai.e2812106.workers.dev/"; // the address of your Cloudflare Worker
// Listening tests: paste the "Publish to web" CSV links of the two Listening tabs of the Google Sheet.
// minutes = answering time for [Module 1, Module 2]. The clock stops while a recording plays.
const LISTEN={tasksUrl:"",questionsUrl:"",minutes:[10,8]};
