// Your Discord handle
const HANDLE = "@finchykid_mc";

// Copy Discord handle
const copyBtn = document.getElementById("copy");
document.getElementById("handle").textContent = HANDLE;
copyBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(HANDLE);
    copyBtn.textContent = "Copied";
  } catch (e) {
    copyBtn.textContent = "Press Ctrl+C to copy";
  }
  setTimeout(() => (copyBtn.textContent = "Copy handle"), 2000);
});

// Live YouTube subscriber counts (see "data-handle" attributes in index.html)
const YT_KEY = "AIzaSyCqQk1VKH4rhE5VYSe7r1IQv8ZcV7PiHCQ";
const fmt = n => new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 2 }).format(n);

async function getChannel(handle) {
  const url = "https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&forHandle=" +
    encodeURIComponent(handle) + "&key=" + YT_KEY;
  const j = await (await fetch(url)).json();
  return j.items[0];
}

(async () => {
  if (YT_KEY.startsWith("PASTE")) return; // no key yet, keep the numbers typed in the HTML
  const counts = [];
  const els = [...document.querySelectorAll("[data-handle]")].filter(e => !e.dataset.handle.startsWith("REPLACE"));
  await Promise.all(els.map(async el => {
    try {
      const ch = await getChannel(el.dataset.handle);
      const n = Number(ch.statistics.subscriberCount);
      const pic = ch.snippet.thumbnails.high.url;
      // client cards get their picture, your own handle updates the logo
      const imgs = el.classList.contains("client")
        ? [el.closest("li").querySelector("img")]
        : [...document.querySelectorAll(".brand img, link[rel~=icon]")];
      imgs.forEach(i => {
        if (!i) return;
        if (i.tagName === "LINK") i.href = pic;
        else { i.src = pic; i.style.visibility = ""; }
      });
      el.textContent = fmt(n);
      if (el.classList.contains("client")) counts.push(n);
    } catch (e) { /* keep the fallback text */ }
  }));
  const big = document.getElementById("biggest");
  const all = document.querySelectorAll(".client[data-handle]").length;
  if (big && counts.length === all) big.textContent = fmt(Math.max(...counts));
})();

// My content section
const YT_CHANNEL_ID = "UCrinWY3OvOGUA3Ye3rTQgbw"; // starts with UC (YouTube Settings > Advanced settings)
const TWITCH_NAME = "finchykidyt";

function addPlayer(id, src, title, fallback) {
  const box = document.getElementById(id);
  if (!src) { box.textContent = fallback; return; }
  const f = document.createElement("iframe");
  Object.assign(f, { src, title, loading: "lazy", allowFullscreen: true });
  box.appendChild(f);
}

// "UU" + the rest of the channel ID is the channel's uploads playlist
addPlayer("yt", YT_CHANNEL_ID && "https://www.youtube.com/embed/videoseries?list=UU" + YT_CHANNEL_ID.slice(2),
  "My latest YouTube uploads", "New videos are on my YouTube channel.");

// Twitch only plays on a real website. The player also tells us when you're live.
if (location.hostname && window.Twitch) {
  const player = new Twitch.Player("tw", { channel: TWITCH_NAME, width: "100%", height: "100%", autoplay: false, parent: [location.hostname] });
  const live = document.getElementById("live");
  player.addEventListener(Twitch.Player.ONLINE, () => (live.hidden = false));
  player.addEventListener(Twitch.Player.OFFLINE, () => (live.hidden = true));
} else {
  document.getElementById("tw").textContent = "Catch my streams on Twitch.";
}

// Click a thumbnail to enlarge it
const zoom = document.getElementById("zoom");
document.querySelectorAll(".grid figure").forEach(fig => {
  fig.setAttribute("role", "button");
  const open = () => {
    const img = fig.querySelector("img");
    if (!img) return;
    document.getElementById("zoomImg").src = img.src;
    document.getElementById("zoomImg").alt = img.alt;
    document.getElementById("zoomCap").textContent = fig.querySelector("figcaption").textContent;
    zoom.showModal();
  };
  fig.addEventListener("click", open);
  fig.addEventListener("keydown", e => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); }
  });
});
document.getElementById("zoomClose").addEventListener("click", () => zoom.close());
document.getElementById("zoomOrder").addEventListener("click", () => zoom.close());
// Clicking the dark background closes it too
zoom.addEventListener("click", e => { if (e.target === zoom) zoom.close(); });

// Sound effects
let muted = false;
try { muted = localStorage.getItem("muted") === "true"; } catch (e) {}
const highlightSound = new Audio("assets/highlight.mp3");
const buttonSound = new Audio("assets/button.mp3");
function play(sound) {
  if (muted) return;
  sound.currentTime = 0;
  // Browsers block sound until the visitor has clicked or pressed a key once
  sound.play().catch(() => {});
}
document.querySelector(".redbox").addEventListener("mouseenter", () => play(highlightSound));
document.querySelectorAll(".btn").forEach(b => b.addEventListener("click", () => play(buttonSound)));

// Order slots: change these two numbers as orders come and go
const SLOTS_OPEN = 2;
const SLOTS_TOTAL = 3;
document.getElementById("slots").textContent = SLOTS_OPEN > 0
  ? SLOTS_OPEN + " of " + SLOTS_TOTAL + " order slots open"
  : "Order slots are full right now";

// Achievement pop-up
let toastTimer;
function achievement(text) {
  const t = document.getElementById("toast");
  const img = new Image();
  img.src = "assets/thanks-achievement.png";
  img.alt = "Thanks for ordering. " + text;
  t.replaceChildren(img);
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 3000);
}
document.getElementById("copy").addEventListener("click", () =>
  navigator.clipboard.writeText(HANDLE).then(() => achievement("Handle copied!")).catch(() => {}));

// Order template
const TEMPLATE = "Thumbnail order\nVideo title: \nStyle or example: \nMy Minecraft username: \nDeadline: ";
document.getElementById("template").addEventListener("click", () =>
  navigator.clipboard.writeText(TEMPLATE)
    .then(() => achievement("Order template copied!"))
    .catch(() => prompt("Copy this order template:", TEMPLATE)));

// Mute button, remembered for next visit
const muteBtn = document.getElementById("mute");
function showMute() {
  muteBtn.textContent = muted ? "Sound off" : "Sound on";
  muteBtn.setAttribute("aria-pressed", muted);
}
muteBtn.addEventListener("click", () => {
  muted = !muted;
  try { localStorage.setItem("muted", muted); } catch (e) {}
  showMute();
});
showMute();

// Currency switcher: edit the prices in index.html (data-usd, data-gbp, data-eur)
const currency = document.getElementById("currency");
function showPrices() {
  document.querySelectorAll(".price[data-usd]").forEach(p => (p.textContent = p.getAttribute("data-" + currency.value.toLowerCase())));
}
try { currency.value = localStorage.getItem("currency") || "USD"; } catch (e) { currency.value = "USD"; }
if (!currency.value) currency.value = "USD";
currency.addEventListener("change", () => {
  try { localStorage.setItem("currency", currency.value); } catch (e) {}
  showPrices();
});
showPrices();

// Live exchange rates (free, no key). If this fails, the fixed prices stay.
fetch("https://api.frankfurter.dev/v1/latest?base=USD&symbols=GBP,EUR")
  .then(r => (r.ok ? r.json() : Promise.reject()))
  .then(({ rates }) => {
    document.querySelectorAll(".price[data-usd]").forEach(p => {
      const usd = Number(p.dataset.usd.replace(/[^0-9.]/g, ""));
      if (rates.GBP) p.dataset.gbp = "from £" + Math.round(usd * rates.GBP);
      if (rates.EUR) p.dataset.eur = "from €" + Math.round(usd * rates.EUR);
    });
    showPrices();
  })
  .catch(() => {});

// Minecraft-style currency buttons (they drive the hidden dropdown)
const choices = [...currency.options].map(o => {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "btn small";
  b.textContent = o.textContent;
  b.dataset.value = o.value;
  b.addEventListener("click", () => {
    play(buttonSound);
    currency.value = o.value;
    currency.dispatchEvent(new Event("change"));
    showChoice();
  });
  return b;
});
function showChoice() {
  choices.forEach(b => {
    const on = b.dataset.value === currency.value;
    b.classList.toggle("ghost", !on);
    b.setAttribute("aria-pressed", on);
  });
}
currency.hidden = true;
currency.parentElement.append(...choices);
showChoice();
