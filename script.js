"use strict";

const quotes = [
  ["Believe you can and you're halfway there.", "Theodore Roosevelt"],
  ["Do what you can, with what you have, where you are.", "Theodore Roosevelt"],
  ["A journey of a thousand miles begins with a single step.", "Lao Tzu"],
  ["It does not matter how slowly you go as long as you do not stop.", "Confucius"],
  ["It is not because things are difficult that we do not dare; it is because we do not dare that they are difficult.", "Seneca"],
  ["Waste no more time arguing about what a good man should be. Be one.", "Marcus Aurelius"],
  ["First say to yourself what you would be; and then do what you have to do.", "Epictetus"],
  ["Well begun is half done.", "Aristotle"],
  ["They can because they think they can.", "Virgil"],
  ["Nothing great was ever achieved without enthusiasm.", "Ralph Waldo Emerson"],
  ["Trust thyself: every heart vibrates to that iron string.", "Ralph Waldo Emerson"],
  ["Well done is better than well said.", "Benjamin Franklin"],
  ["Energy and persistence conquer all things.", "Benjamin Franklin"],
  ["Genius is one percent inspiration and ninety-nine percent perspiration.", "Thomas Edison"],
  ["Arise, awake, and stop not till the goal is reached.", "Swami Vivekananda"],
  ["Strength is life, weakness is death.", "Swami Vivekananda"],
  ["Strength does not come from physical capacity. It comes from an indomitable will.", "Mahatma Gandhi"],
  ["Alone we can do so little; together we can do so much.", "Helen Keller"],
  ["Optimism is the faith that leads to achievement.", "Helen Keller"],
  ["If you want to lift yourself up, lift up someone else.", "Booker T. Washington"],
  ["If there is no struggle, there is no progress.", "Frederick Douglass"],
  ["Always bear in mind that your own resolution to succeed is more important than any other one thing.", "Abraham Lincoln"],
  ["You must do the thing you think you cannot do.", "Eleanor Roosevelt"],
  ["Nothing in life is to be feared, it is only to be understood.", "Marie Curie"],
  ["Chance favors only the prepared mind.", "Louis Pasteur"],
  ["Knowing is not enough; we must apply. Willing is not enough; we must do.", "Johann Wolfgang von Goethe"],
  ["Fall seven times, stand up eight.", "Unknown Author"],
  ["Small steps every day lead to big results.", "Unknown Author"],
  ["Progress, not perfection.", "Unknown Author"],
  ["Every expert was once a beginner.", ""],
  ["The best time to plant a tree was twenty years ago. The second best time is now.", ""],
  ["Start where you are and improve as you go.", ""]
].map(([text, author]) => ({ text, author: author.trim() || "Unknown Author" }));

const KEY = "dmqg_favorites";
const $ = id => document.getElementById(id);
const format = q => `“${q.text}” — ${q.author}`;
let current = null;
let toastTimer;
let favorites = loadFavorites();

function loadFavorites() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(data)
      ? data.filter(q => q && typeof q.text === "string" && typeof q.author === "string")
      : [];
  } catch {
    return [];
  }
}

function storeFavorites() {
  try {
    localStorage.setItem(KEY, JSON.stringify(favorites));
    return true;
  } catch {
    toast("Your browser blocked storage, so favourites will not survive a refresh.", true);
    return false;
  }
}

function toast(message, isError = false) {
  const el = $("toast");
  el.textContent = message;
  el.className = isError ? "show error" : "show";
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.className = "", 3200);
}

const isSaved = q => favorites.some(f => f.text === q.text);

function updateSaveButton() {
  const saved = current && isSaved(current);
  $("saveBtn").textContent = saved ? "❤️ Saved to Favorites" : "🤍 Add to Favorites";
  $("saveBtn").classList.toggle("saved", Boolean(saved));
}

// Only a hosted page has an address other people can open
const publicUrl = () =>
  /^https?:$/.test(location.protocol) && !["localhost", "127.0.0.1"].includes(location.hostname)
    ? location.href.split("#")[0] : "";

function updateShareLinks() {
  const message = format(current);
  const text = encodeURIComponent(message);
  const url = encodeURIComponent(publicUrl());
  $("waLink").href = `https://wa.me/?text=${text}`;
  $("tgLink").href = url
    ? `https://t.me/share/url?url=${url}&text=${text}`
    : `https://t.me/share/url?url=${text}`;
  $("fbLink").href = url
    ? `https://www.facebook.com/sharer/sharer.php?u=${url}&quote=${text}`
    : "https://www.facebook.com/";
  $("manualText").value = message;
}

function showQuote() {
  let next;
  do { next = quotes[Math.floor(Math.random() * quotes.length)]; }
  while (current && next.text === current.text);
  current = next;
  $("quoteText").textContent = `“${current.text}”`;
  $("quoteAuthor").textContent = `— ${current.author}`;
  $("manualText").hidden = true;
  $("shareNote").textContent = "";
  updateSaveButton();
  updateShareLinks();
}

function newQuote() {
  const buttons = document.querySelectorAll(".card button, #manualBtn");
  const links = $("sharePanel");
  buttons.forEach(b => b.disabled = true);
  links.inert = true;
  $("quoteBox").classList.add("fading");
  $("loader").hidden = false;
  setTimeout(() => {
    showQuote();
    $("loader").hidden = true;
    $("quoteBox").classList.remove("fading");
    buttons.forEach(b => b.disabled = false);
    links.inert = false;
  }, 500);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for older browsers or denied permission
    const area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch { ok = false; }
    area.remove();
    return ok;
  }
}

async function copyQuote(quote) {
  if (await copyText(format(quote))) {
    toast("Quote copied successfully!");
    return true;
  }
  toast("Could not copy. Select the text and copy it by hand.", true);
  return false;
}

function showFallback(note) {
  $("shareNote").textContent = note;
  const panel = $("sharePanel");
  panel.classList.remove("highlight");
  void panel.offsetWidth; // restarts the animation
  panel.classList.add("highlight");
  panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

async function shareQuote() {
  if (!navigator.share) {
    showFallback("Direct sharing is unavailable in this browser. Choose an option below.");
    return;
  }
  try {
    await navigator.share({ title: "Daily Motivation", text: format(current) });
    toast("Quote shared successfully!");
  } catch (error) {
    if (error.name !== "AbortError") {
      showFallback("Sharing did not work. Choose an option below.");
    }
  }
}

function toggleFavorite() {
  if (isSaved(current)) {
    toast("This quote is already in your favourites.");
    return;
  }
  favorites.push({ ...current });
  if (storeFavorites()) toast("Saved to favourites!");
  renderFavorites();
}

function makeButton(label, action) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "btn";
  button.textContent = label;
  button.addEventListener("click", action);
  return button;
}

function renderFavorites() {
  $("favList").replaceChildren(...favorites.map(q => {
    const item = document.createElement("li");
    const text = document.createElement("blockquote");
    const author = document.createElement("p");
    text.textContent = `“${q.text}”`;
    author.textContent = `— ${q.author}`;
    item.append(text, author,
      makeButton("📋 Copy", () => copyQuote(q)),
      makeButton("🗑️ Remove", () => {
        favorites = favorites.filter(f => f.text !== q.text);
        if (storeFavorites()) toast("Removed from favourites.");
        renderFavorites();
      }));
    return item;
  }));
  $("favCount").textContent = favorites.length;
  $("emptyMsg").hidden = favorites.length > 0;
  updateSaveButton();
}

function showView(showFavorites) {
  $("homeView").hidden = showFavorites;
  $("favView").hidden = !showFavorites;
  $("homeBtn").classList.toggle("active", !showFavorites);
  $("favViewBtn").classList.toggle("active", showFavorites);
}

$("newBtn").addEventListener("click", newQuote);
$("saveBtn").addEventListener("click", toggleFavorite);
$("copyBtn").addEventListener("click", () => copyQuote(current));
$("shareBtn").addEventListener("click", shareQuote);
$("homeBtn").addEventListener("click", () => showView(false));
$("backBtn").addEventListener("click", () => showView(false));
$("favViewBtn").addEventListener("click", () => showView(true));

$("manualBtn").addEventListener("click", async () => {
  $("manualText").hidden = false;
  if (!(await copyQuote(current))) $("manualText").select();
});

// Facebook does not reliably pre-fill text, so copy it for pasting
$("fbLink").addEventListener("click", async () => {
  if (await copyText(format(current))) {
    toast("Quote copied. Paste it into your Facebook post.");
  } else {
    $("manualText").hidden = false;
    toast("Copy the text below, then paste it into Facebook.", true);
  }
});

window.addEventListener("storage", event => {
  if (event.key === KEY || event.key === null) {
    favorites = loadFavorites();
    renderFavorites();
  }
});

$("year").textContent = new Date().getFullYear();
showQuote();
renderFavorites();