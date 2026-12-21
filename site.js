"use strict";
const sections = [...document.querySelectorAll(".project")];
const links = [...document.querySelectorAll("nav a")];
const progress = document.querySelector("#progress");
let queued = false;
function sync() {
  queued = false;
  const threshold = window.innerHeight * 0.42;
  let active = -1;
  sections.forEach((section, i) => {
    if (section.getBoundingClientRect().top <= threshold) active = i;
  });
  progress.value = String(active + 1).padStart(2, "0") + " / 05";
  links.forEach((link, i) => {
    if (i === active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}
function schedule() {
  if (!queued) {
    queued = true;
    requestAnimationFrame(sync);
  }
}
addEventListener("scroll", schedule, { passive: true });
addEventListener("resize", schedule);
sync();
if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const reveal = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("revealed");
      reveal.unobserve(entry.target);
    }
  }, { threshold: 0.13 });
  sections.forEach((section) => reveal.observe(section));
}
