"use strict";

const categories = ["Motivation","Success","Life","Happiness","Education","Confidence","Leadership","Hard Work","Positive Thinking","Inspiration"];
quotes.push({ text:"Happiness depends upon ourselves.", author:"Aristotle" },
  { text:"Keep your face to the sunshine and you cannot see a shadow.", author:"Helen Keller" });
[5,0,2,0,5,6,2,1,5,9,5,6,7,7,9,2,9,6,8,3,1,1,0,4,4,4,7,1,8,4,2,8,3,3]
  .forEach((c, i) => quotes[i].category = categories[c]);

const bios = {
  "Theodore Roosevelt":"26th President of the United States.", "Lao Tzu":"Ancient Chinese philosopher traditionally credited with the Tao Te Ching.",
  "Confucius":"Chinese philosopher and teacher.", "Seneca":"Roman Stoic philosopher and statesman.", "Marcus Aurelius":"Roman emperor and Stoic writer of Meditations.",
  "Epictetus":"Stoic philosopher who was born into slavery.", "Aristotle":"Greek philosopher and student of Plato.", "Virgil":"Roman poet who wrote the Aeneid.",
  "Ralph Waldo Emerson":"American essayist and leader of Transcendentalism.", "Benjamin Franklin":"American writer, inventor and statesman.",
  "Thomas Edison":"American inventor and businessman.", "Swami Vivekananda":"Indian monk and teacher of Vedanta.", "Mahatma Gandhi":"Leader of India's non-violent independence movement.",
  "Helen Keller":"American author and disability rights advocate.", "Booker T. Washington":"American educator who led the Tuskegee Institute.",
  "Frederick Douglass":"American abolitionist, writer and orator.", "Abraham Lincoln":"16th President of the United States.", "Eleanor Roosevelt":"American diplomat and former First Lady.",
  "Marie Curie":"Physicist and chemist who won two Nobel Prizes.", "Louis Pasteur":"French scientist and pioneer of microbiology.", "Johann Wolfgang von Goethe":"German poet and writer."
};

const load = (key, fallback) => { try { return JSON.parse(localStorage.getItem("dmqg_" + key)) ?? fallback; } catch { return fallback; } };
const save = (key, value) => { try { localStorage.setItem("dmqg_" + key, JSON.stringify(value)); } catch { toast("Could not save in this browser.", true); } };
const day = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
let category = "All";
let recent = load("recent", []);
if (!Array.isArray(recent)) recent = [];

function view(q) {
  showView(false);
  showQuote(q);
  $("main").scrollIntoView();
}

function list(id, items) {
  $(id).replaceChildren(...items.map(q => {
    const li = document.createElement("li");
    const p = document.createElement("p");
    p.textContent = format(q);
    li.append(p, makeButton("View", () => view(q)));
    return li;
  }));
}

// Replaces the version in script.js to add categories and history
showQuote = function (chosen) {
  const pool = quotes.filter(q => (category === "All" || q.category === category) && q.text !== current?.text);
  current = chosen || pool[Math.floor(Math.random() * pool.length)] || current;
  window.speechSynthesis?.cancel();
  $("quoteText").textContent = `“${current.text}”`;
  $("quoteAuthor").textContent = `— ${current.author}`;
  $("manualText").hidden = true;
  $("shareNote").textContent = "";
  updateSaveButton();
  updateShareLinks();
  recent = [current, ...recent.filter(q => q.text !== current.text)].slice(0, 20);
  save("recent", recent);
  list("recentList", recent);
  $("bio").textContent = `${current.author}: ${bios[current.author] || "No author information is available."}`;
  draw();
};

function search() {
  const term = $("search").value.trim().toLowerCase();
  const matches = term || category !== "All"
    ? quotes.filter(q => (category === "All" || q.category === category) && `${q.text} ${q.author}`.toLowerCase().includes(term))
    : [];
  list("results", matches);
  $("found").textContent = matches.length ? `${matches.length} found (category: ${category})`
    : term ? "No quotes match. Try another word or choose All." : "";
}

["All", ...categories].forEach(name => {
  const b = makeButton(name, () => {
    category = name;
    [...$("chips").children].forEach(c => c.classList.toggle("primary", c === b));
    search();
    if (name !== "All") $("find").scrollIntoView();
  });
  if (name === "All") b.classList.add("primary");
  $("chips").append(b);
});
$("search").addEventListener("input", search);
$("clearBtn").addEventListener("click", () => { $("search").value = ""; search(); });

const gradients = { Sunrise:["#3b1f70","#f0766a"], Ocean:["#0f2557","#1f9bb5"], Forest:["#0b3d2e","#5a9a5f"], Night:["#05050f","#3a2d6b"], Blush:["#8e2d5c","#f29a8e"] };
function draw() {
  const c = $("canvas"), ctx = c.getContext("2d");
  const colors = gradients[$("bg").value] || [$("solid").value, $("solid").value];
  const g = ctx.createLinearGradient(0, 0, 1080, 1080);
  g.addColorStop(0, colors[0]);
  g.addColorStop(1, colors[1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1080, 1080);
  ctx.fillStyle = ctx.strokeStyle = $("color").value;
  if ($("frame").value === "Framed") { ctx.lineWidth = 5; ctx.strokeRect(55, 55, 970, 970); }
  ctx.textAlign = "center";
  let size = Number($("size").value), lines;
  do {
    ctx.font = `${size}px "${$("font").value}"`;
    if ($("font").value === "cursive") ctx.font = `${size}px cursive`;
    lines = [""];
    for (const word of `“${current.text}”`.split(" ")) {
      const next = `${lines.at(-1)} ${word}`.trim();
      if (ctx.measureText(next).width > 860 && lines.at(-1)) lines.push(word);
      else lines[lines.length - 1] = next;
    }
  } while (lines.length * size * 1.4 > 700 && --size > 24);
  let y = 500 - (lines.length - 1) * size * .7;
  lines.forEach(line => { ctx.fillText(line, 540, y); y += size * 1.4; });
  ctx.font = "bold 36px Arial";
  ctx.fillText(`— ${current.author}`, 540, y + 40);
}
function download() {
  draw();
  const a = document.createElement("a");
  a.href = $("canvas").toDataURL("image/png");
  a.download = "quote.png";
  a.click();
  toast("Image download started.");
}
["bg","solid","font","size","color","frame"].forEach(id => $(id).addEventListener("input", () => {
  if (id === "solid") $("bg").value = "solid";
  draw();
}));
$("imgBtn").addEventListener("click", download);
$("dlBtn").addEventListener("click", download);

function speak() {
  if (!window.speechSynthesis) return toast("Speech is not available in this browser.", true);
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(`${current.text} By ${current.author}`);
  u.onerror = e => { if (!["canceled","interrupted"].includes(e.error)) toast("Could not read the quote.", true); };
  speechSynthesis.speak(u);
  $("pauseBtn").textContent = "⏸️ Pause";
}
$("listenBtn").addEventListener("click", speak);
$("pauseBtn").addEventListener("click", () => {
  const s = window.speechSynthesis;
  if (!s?.speaking) return toast("Nothing is being read.");
  const resume = $("pauseBtn").textContent.includes("Resume");
  resume ? s.resume() : s.pause();
  $("pauseBtn").textContent = resume ? "⏸️ Pause" : "▶️ Resume";
});
$("stopBtn").addEventListener("click", () => { window.speechSynthesis?.cancel(); $("pauseBtn").textContent = "⏸️ Pause"; });

let shownDay;
function daily() {
  if (shownDay === day()) return;
  shownDay = day();
  const n = new Date();
  const index = Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) / 86400000;
  const q = quotes[index % quotes.length];
  $("qotd").textContent = format(q);
  $("qotdBtn").onclick = () => view(q);
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const s = load("streak", { last:"", count:0 });
  if (s.last !== shownDay) {
    const grew = s.last === day(yesterday);
    s.count = grew ? s.count + 1 : 1;
    s.last = shownDay;
    save("streak", s);
    if (grew) toast(`Your streak grew to ${s.count} days. Keep going!`);
  }
  $("streak").textContent = `🔥 Motivation streak: ${s.count} day(s)`;
}

let reminder = load("reminder", { on:false, time:"09:00", sent:"" });
function reminderLabel() { $("remindBtn").textContent = reminder.on ? "Disable reminder" : "Enable reminder"; }
$("remindBtn").addEventListener("click", async () => {
  if (!reminder.on) {
    if (!("Notification" in window)) return toast("This browser does not support notifications.", true);
    if (await Notification.requestPermission() !== "granted") return toast("Allow notifications in your browser's site settings.", true);
  }
  reminder.on = !reminder.on;
  save("reminder", reminder);
  reminderLabel();
  toast(reminder.on ? "Reminder enabled." : "Reminder disabled.");
});
$("time").value = reminder.time;
$("time").addEventListener("change", () => { reminder.time = $("time").value; reminder.sent = ""; save("reminder", reminder); });
function tick() {
  daily();
  const now = new Date().toTimeString().slice(0, 5);
  if (reminder.on && reminder.sent !== day() && now >= reminder.time && window.Notification?.permission === "granted") {
    try { new Notification("Daily Motivation", { body:$("qotd").textContent }); }
    catch { toast("Time for your daily motivation!"); }
    reminder.sent = day();
    save("reminder", reminder);
  }
}

$("feedback").addEventListener("submit", event => {
  event.preventDefault();
  const entry = Object.fromEntries(new FormData(event.target));
  if (Object.values(entry).some(v => !v.trim())) return toast("Please fill in every field.", true);
  const all = load("feedback", []);
  save("feedback", [...all, entry]);
  event.target.reset();
  $("thanks").textContent = "Thank you. Your feedback was saved in this browser.";
});

function theme(dark) {
  document.body.classList.toggle("dark", dark);
  $("themeBtn").textContent = dark ? "☀️ Light" : "🌙 Dark";
}
theme(load("dark", false));
$("themeBtn").addEventListener("click", () => {
  const dark = !document.body.classList.contains("dark");
  theme(dark);
  save("dark", dark);
});
$("menuBtn").addEventListener("click", () => $("menuBtn").setAttribute("aria-expanded", $("links").classList.toggle("open")));
document.querySelectorAll("#links a").forEach(a => a.addEventListener("click", () => {
  showView(false);
  $("links").classList.remove("open");
}));
$("topBtn").addEventListener("click", () => scrollTo({ top:0, behavior:"smooth" }));
document.addEventListener("keydown", e => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.target.matches("input,textarea,select")) return;
  const id = { n:"newBtn", s:"saveBtn", c:"copyBtn", l:"listenBtn", d:"themeBtn" }[e.key.toLowerCase()];
  if (id) $(id).click();
});

showQuote(current);
reminderLabel();
tick();
setInterval(tick, 30000);