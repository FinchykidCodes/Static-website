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

// Twitch only plays on a real website, not from a file on your computer
addPlayer("tw", location.hostname && "https://player.twitch.tv/?channel=" + TWITCH_NAME + "&parent=" + location.hostname + "&autoplay=false",
  "My Twitch channel", "Catch my streams on Twitch.");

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
const highlightSound = new Audio("assets/highlight.mp3");
const buttonSound = new Audio("assets/button.mp3");
function play(sound) {
  sound.currentTime = 0;
  // Browsers block sound until the visitor has clicked or pressed a key once
  sound.play().catch(() => {});
}
document.querySelector(".redbox").addEventListener("mouseenter", () => play(highlightSound));
document.querySelectorAll(".btn").forEach(b => b.addEventListener("click", () => play(buttonSound)));
