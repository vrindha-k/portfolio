"use strict";
const projects = [...document.querySelectorAll(".project")];
const nav = document.querySelector("#site-nav");
const links = [...nav.querySelectorAll("a")];
const sections = links.map(a => document.querySelector(a.hash));
const progress = document.querySelector("#progress");
const menu = document.querySelector(".menu");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
document.querySelector("#year").textContent = new Date().getFullYear();
function setMenu(open, focus = false) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
  if (focus) menu.focus();
}
menu.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
links.forEach(link => link.addEventListener("click", () => {
  if (nav.classList.contains("open")) setMenu(false, true);
}));
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && nav.classList.contains("open")) setMenu(false, true);
});
let queued = false;
function sync() {
  queued = false;
  const line = Math.max(100, innerHeight * .35);
  let active = sections.findLastIndex(s => s.getBoundingClientRect().top <= line);
  if (scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2) active = sections.length - 1;
  links.forEach((link, i) => i === active ? link.setAttribute("aria-current", "location") : link.removeAttribute("aria-current"));
  progress.value = String(Math.max(1, projects.findLastIndex(s => s.getBoundingClientRect().top <= line) + 1)).padStart(2, "0") + " / 05";
}
function schedule() {
  if (!queued) { queued = true; requestAnimationFrame(sync); }
}
addEventListener("scroll", schedule, {passive:true});
addEventListener("resize", schedule);
sync();
if (!motion.matches && "IntersectionObserver" in window) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      entry.target.classList.add("revealed");
      reveal.unobserve(entry.target);
    }
  }, {threshold:.13});
  [...projects, document.querySelector(".about"), ...document.querySelectorAll(".timeline article")].forEach(section => reveal.observe(section));
}

const captions = {
  patchwork: "Patchwork · Attention maps and heatmap overlay",
  conductor: "Conductor · Parallel tasks and human approval",
  relay: "Relay · Request volume and provider health",
  "relay-playground": "Relay · Gateway playground and completed request",
  spendsmart: "SpendSmart · Spending dashboard with synthetic data"
};
const box = document.querySelector("#lightbox");
const fullImage = box.querySelector("img");
const viewport = box.querySelector(".image-viewport");
const scaleButton = box.querySelector(".image-scale");
const closeButton = box.querySelector(".close");
const previous = box.querySelector(".prev");
const next = box.querySelector(".next");
const counter = box.querySelector("#counter");
let album = [], position = 0, opener, closing = false;
function setZoom(zoomed) {
  viewport.classList.toggle("magnified", zoomed);
  scaleButton.setAttribute("aria-pressed", String(zoomed));
  scaleButton.setAttribute("aria-label", zoomed ? "Zoom out of screenshot" : "Zoom in on screenshot");
  if (!zoomed) viewport.scrollTo(0, 0);
}
scaleButton.addEventListener("click", () => setZoom(!viewport.classList.contains("magnified")));
function display() {
  setZoom(false);
  const key = album[position];
  fullImage.alt = captions[key];
  fullImage.src = "assets/originals/" + key + ".png";
  box.querySelector("#caption").textContent = captions[key];
  previous.hidden = next.hidden = counter.hidden = album.length === 1;
  counter.value = (position + 1) + " / " + album.length;
}
function step(amount) {
  position = (position + amount + album.length) % album.length;
  display();
}
function close() {
  if (closing) return;
  closing = true;
  if (motion.matches) box.close();
  else {
    box.classList.add("closing");
    setTimeout(() => box.close(), 150);
  }
}
for (const button of document.querySelectorAll(".zoom")) button.addEventListener("click", () => {
  opener = button;
  const key = button.dataset.image;
  album = key.startsWith("relay") ? ["relay", "relay-playground"] : [key];
  position = album.indexOf(key);
  display();
  box.showModal();
  document.body.classList.add("locked");
  closeButton.focus();
});
previous.addEventListener("click", () => step(-1));
next.addEventListener("click", () => step(1));
closeButton.addEventListener("click", close);
box.addEventListener("click", e => { if (e.target === box) close(); });
box.addEventListener("cancel", e => { e.preventDefault(); close(); });
box.addEventListener("close", () => {
  box.classList.remove("closing");
  document.body.classList.remove("locked");
  fullImage.removeAttribute("src");
  opener?.focus({preventScroll:true});
  closing = false;
});
box.addEventListener("keydown", e => {
  if (album.length > 1 && ["ArrowLeft","ArrowRight"].includes(e.key)) {
    e.preventDefault();
    step(e.key === "ArrowLeft" ? -1 : 1);
  }
  if (e.key === "Tab") {
    const buttons = [...box.querySelectorAll("button:not([hidden]), [tabindex=\"0\"]")];
    const first = buttons[0], last = buttons.at(-1);
    if (e.shiftKey && document.activeElement === first) {e.preventDefault(); last.focus();}
    else if (!e.shiftKey && document.activeElement === last) {e.preventDefault(); first.focus();}
  }
});
for (const link of document.querySelectorAll('a[aria-disabled="true"]')) link.addEventListener("click", e => e.preventDefault());
