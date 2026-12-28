/* Builds the menus, course pages and Next buttons from curriculum.js,
   and remembers which pages a visitor has finished (in their own browser only). */

const ROOT = document.currentScript.src.replace(/assets\/site\.js.*$/, "");

/* ---------- small helpers ---------- */

function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k === "class") el.className = v;
    else if (k === "html") el.innerHTML = v;
    else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? "" : v);
  }
  el.append(...kids.flat(Infinity).filter(k => k !== null && k !== undefined && k !== false));
  return el;
}

const store = {
  get(key, fallback) {
    try { return JSON.parse(localStorage.getItem("wdu-" + key)) ?? fallback; } catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem("wdu-" + key, JSON.stringify(value)); } catch { /* private browsing */ }
  }
};

const ICONS = {
  video: '<rect x="1.5" y="3.5" width="17" height="13"/><path d="M8 7.2v5.6l4.6-2.8z" fill="currentColor" stroke="none"/>',
  article: '<path d="M4 1.5h12v17H4z"/><path d="M7 6h6M7 9.5h6M7 13h4"/>',
  practice: '<path d="M2.5 17.5l1-4.2L14 2.8l3.2 3.2L6.700 16.500z"/><path d="M11.800 5l3.200 3.200"/>',
  quiz: '<path d="M2.500 5l1.800 1.800L7.500 3.500M2.500 13l1.800 1.800 3.200-3.300M10.500 5.500h7M10.500 13.500h7"/>',
  tool: '<circle cx="10" cy="11" r="7"/><path d="M10 7v4.200M7.500 1.500h5"/>'
};
const KIND = { video: "Video", article: "Article", practice: "Practice", quiz: "Quiz", tool: "Practice" };

function icon(type) {
  const s = h("span", { "aria-hidden": "true" });
  s.innerHTML = `<svg class="ico" viewBox="0 0 20 20">${ICONS[type]}</svg>`;
  return s;
}

/* ---------- the curriculum as one list ---------- */

const PAGES = [];
CURRICULUM.forEach(course => course.units.forEach((unit, u) => unit.lessons.forEach(lesson => lesson.items.forEach(item => {
  PAGES.push(Object.assign(item, { course, unit, u, key: course.id + "/" + item.page, url: ROOT + course.id + "/" + item.page + ".html" }));
}))));

const here = document.body.dataset.course ? PAGES.find(p => p.key === document.body.dataset.course + "/" + document.body.dataset.page) : null;

const progress = store.get("progress", {});
const isDone = p => Boolean(progress[p.key]);
function finish(p, score) {
  if (!p) return;
  progress[p.key] = score || progress[p.key] || true;
  store.set("progress", progress);
  document.querySelectorAll(`[data-tick="${p.key}"]`).forEach(t => { t.classList.add("on"); t.setAttribute("aria-label", "Finished"); });
  if (p === here) document.querySelector(".onward .btn")?.classList.remove("plain");
}
const tick = p => h("span", { class: "tick" + (isDone(p) ? " on" : ""), "data-tick": p.key, role: "img", "aria-label": isDone(p) ? "Finished" : "Not finished yet" });
const inCourse = id => PAGES.filter(p => p.course.id === id);
const scoreText = p => Array.isArray(progress[p.key]) ? `${progress[p.key][0]} of ${progress[p.key][1]} right` : null;

/* ---------- top bar ---------- */

document.querySelectorAll(".top nav a").forEach(a => {
  const path = new URL(a.href).pathname.replace(/index\.html$/, "");
  const now = location.pathname.replace(/index\.html$/, "");
  if (document.body.dataset.section === a.dataset.section || path === now) a.setAttribute("aria-current", "true");
});

/* ---------- home page: pick up where you left off ---------- */

document.querySelectorAll("[data-start]").forEach(a => {
  const list = inCourse(a.dataset.start);
  const next = list.find(p => !isDone(p));
  if (next && next !== list[0]) { a.href = next.url; a.textContent = "Continue: " + next.title; }
  if (!next) { a.href = ROOT + a.dataset.start + "/index.html"; a.textContent = "You’ve finished this course"; }
});
document.querySelectorAll("[data-units]").forEach(ol => {
  const course = CURRICULUM.find(c => c.id === ol.dataset.units);
  ol.replaceChildren(...course.units.map((unit, u) => {
    const items = PAGES.filter(p => p.unit === unit);
    const n = items.filter(isDone).length;
    return h("li", {}, h("a", { href: `${ROOT}${course.id}/index.html#unit-${u + 1}` }, unit.title), n ? h("span", { class: "count" }, `${n} of ${items.length}`) : null);
  }));
});

/* ---------- course page ---------- */

const syllabus = document.getElementById("syllabus");
if (syllabus) {
  const course = CURRICULUM.find(c => c.id === syllabus.dataset.course);
  course.units.forEach((unit, u) => {
    const items = PAGES.filter(p => p.unit === unit);
    const n = items.filter(isDone).length;
    syllabus.append(h("section", { class: "unit", id: `unit-${u + 1}` },
      h("div", {},
        h("h2", {}, h("span", { class: "n" }, `Unit ${u + 1}`), unit.title),
        h("p", {}, unit.about),
        n ? h("p", { class: "state" }, n === items.length ? "Finished" : `${n} of ${items.length} finished`) : null),
      h("div", { class: "lessons" }, unit.lessons.map(lesson => [
        h("h3", {}, lesson.title),
        h("ul", { class: "items" }, lesson.items.map(p => h("li", {},
          h("a", { href: p.url }, icon(p.type), h("span", { class: "t" }, p.title), h("span", { class: "k" }, scoreText(p) || (p.time ? p.time : KIND[p.type])), tick(p)))))
      ]))));
  });
  if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
}

/* ---------- lesson pages: side menu and next button ---------- */

const side = document.getElementById("side");
if (side && here) {
  document.title = `${here.title} | Washington Debate Union`;
  const wide = matchMedia("(min-width: 901px)");
  const box = h("details", { open: wide.matches },
    h("summary", {}, h("span", {}, `Unit ${here.u + 1}: ${here.unit.title}`)),
    h("div", {},
      h("a", { class: "up", href: `${ROOT}${here.course.id}/index.html#unit-${here.u + 1}` }, here.course.title),
      h("h2", {}, `Unit ${here.u + 1}: ${here.unit.title}`),
      here.unit.lessons.map(lesson => [
        h("h3", {}, lesson.title),
        lesson.items.map(p => h("a", { class: "i", href: p.url, "aria-current": p === here ? "page" : null }, tick(p), h("span", { class: "t" }, p.title)))
      ])));
  wide.addEventListener("change", () => { box.open = wide.matches; });
  side.append(box);

  const list = inCourse(here.course.id);
  const at = list.indexOf(here), prev = list[at - 1], next = list[at + 1];
  const selfDone = here.type === "video" || here.type === "article";
  const name = p => p.type === "quiz" ? p.title : "Next: " + p.title;
  const look = "btn" + (selfDone || isDone(here) ? "" : " plain");
  const go = next
    ? h("a", { class: look, href: next.url }, next.u !== here.u ? `Next, unit ${next.u + 1}: ${next.title}` : name(next))
    : h("a", { class: look, href: `${ROOT}${here.course.id}/index.html` }, "Back to the course");
  if (selfDone) go.addEventListener("click", () => finish(here));
  document.querySelector(".main").append(h("nav", { class: "onward", "aria-label": "Lesson" },
    prev ? h("a", { href: prev.url }, prev.type === "quiz" ? `Back to the unit ${prev.u + 1} quiz` : "Back: " + prev.title) : h("a", { href: `${ROOT}${here.course.id}/index.html` }, "Back to the course"), go));
}

/* ---------- videos ---------- */

document.querySelectorAll(".video[data-video]").forEach(box => {
  const id = box.dataset.video, yt = (typeof YOUTUBE === "object" && YOUTUBE[id]) || "";
  const video = box.querySelector("video");
  const frame = (t, play) => h("iframe", {
    src: `https://www.youtube-nocookie.com/embed/${yt}?rel=0&start=${Math.floor(t)}${play ? "&autoplay=1" : ""}`,
    title: document.querySelector("h1").textContent, allow: "autoplay; encrypted-media; picture-in-picture", allowfullscreen: true
  });
  if (yt) box.replaceChildren(frame(0, false));
  else video?.addEventListener("ended", () => finish(here));
  document.querySelectorAll(".marks button").forEach(b => b.addEventListener("click", () => {
    const t = Number(b.dataset.t);
    if (yt) box.replaceChildren(frame(t, true));
    else { video.currentTime = t; video.play().catch(() => {}); }
    box.scrollIntoView({ block: "nearest" });
  }));
});
