/* The two practice tools: a timer for an LD round, and a question draw with timers for extemp. */

const mmss = s => `${Math.floor(Math.abs(s) / 60)}:${String(Math.floor(Math.abs(s) % 60)).padStart(2, "0")}`;

/* A countdown that stays accurate even if the tab goes to sleep. */
class Countdown {
  constructor(seconds, tick) { this.total = seconds; this.left = seconds; this.tick = tick; this.timer = null; }
  get running() { return this.timer !== null; }
  start() {
    if (this.running) return;
    const end = Date.now() + this.left * 1000;
    this.timer = setInterval(() => { this.left = (end - Date.now()) / 1000; this.tick(this); }, 200);
    this.tick(this);
  }
  pause() { clearInterval(this.timer); this.timer = null; this.tick(this); }
  set(seconds) { clearInterval(this.timer); this.timer = null; this.total = seconds; this.left = seconds; this.tick(this); }
}
const showLeft = c => c.left > 0 ? mmss(Math.ceil(c.left)) : "+" + mmss(c.left);

let sound;
function beep() {
  try {
    sound = sound || new AudioContext();
    [0, 0.25].forEach(t => {
      const o = sound.createOscillator(), g = sound.createGain();
      o.frequency.value = 740; g.gain.value = 0.15;
      o.connect(g).connect(sound.destination);
      o.start(sound.currentTime + t); o.stop(sound.currentTime + t + 0.15);
    });
  } catch { /* no sound available */ }
}

/* ---------- LD round ---------- */

const ldRoot = document.getElementById("ld-timer");
if (ldRoot) {
  const SPEECHES = [
    { tag: "1AC", name: "First affirmative constructive", side: "aff", min: 6, hint: "The affirmative reads their case: definitions, framework, contentions." },
    { tag: "CX", name: "Cross-examination", side: "neg", open: true, min: 3, hint: "The negative asks. The affirmative answers." },
    { tag: "1NC, 1NR", name: "Negative constructive and first rebuttal", side: "neg", min: 7, hint: "The negative reads their case in the first 3 to 4 minutes, then answers the affirmative’s." },
    { tag: "CX", name: "Cross-examination", side: "aff", open: true, min: 3, hint: "The affirmative asks. The negative answers." },
    { tag: "1AR", name: "First affirmative rebuttal", side: "aff", min: 4, hint: "Answer the negative’s case, then defend your own. Keep moving." },
    { tag: "2NR", name: "Second negative rebuttal", side: "neg", min: 6, hint: "Answer, defend, weigh, and finish with your voters. This is the last negative speech." },
    { tag: "2AR", name: "Second affirmative rebuttal", side: "aff", min: 3, hint: "No new arguments. Weigh, give voters, and ask for the ballot." }
  ];
  let at = 0, rang = false;
  const big = h("p", { class: "time", role: "timer" });
  const name = h("p", { class: "now-is" }), hint = h("p", { class: "soft" });
  const go = h("button", { class: "btn", type: "button", onclick: toggle });
  const bars = SPEECHES.map((s, i) => h("li", { class: `${s.side}${s.open ? " open" : ""}`, style: `--m:${s.min}` },
    h("button", { class: "bar", type: "button", "aria-label": `${s.name}, ${s.min} minutes`, onclick: () => pick(i) }, s.min), h("small", {}, s.tag)));
  const loud = h("input", { type: "checkbox", id: "loud", checked: true });

  const speech = new Countdown(360, c => {
    big.textContent = showLeft(c);
    big.classList.toggle("over", c.left <= 0);
    go.textContent = c.running ? "Pause" : c.left < c.total ? "Resume" : "Start";
    if (c.left <= 0 && !rang) { rang = true; if (loud.checked) beep(); }
  });
  function pick(i) {
    at = i; rang = false;
    const s = SPEECHES[i];
    name.textContent = s.name; hint.textContent = s.hint;
    bars.forEach((b, n) => { b.classList.toggle("past", n < i); n === i ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current"); });
    after.disabled = i === SPEECHES.length - 1;
    speech.set(s.min * 60);
  }
  function toggle() {
    if (speech.running) speech.pause();
    else {
      prep.forEach(p => p.clock.running && p.clock.pause());
      speech.start();
      if (at === SPEECHES.length - 1) finish(here);
    }
  }
  const after = h("button", { class: "btn plain", type: "button", onclick: () => pick(at + 1) }, "Next speech");

  const prep = ["aff", "neg"].map(side => {
    const left = h("p", { class: "left" }), btn = h("button", { class: "btn plain", type: "button" });
    const clock = new Countdown(240, c => {
      left.textContent = c.left > 0 ? mmss(Math.ceil(c.left)) : "0:00";
      btn.textContent = c.running ? "Stop prep" : "Use prep";
      if (c.left <= 0) { if (c.running) { c.pause(); if (loud.checked) beep(); } btn.disabled = true; btn.textContent = "None left"; }
    });
    btn.addEventListener("click", () => {
      if (clock.running) return clock.pause();
      if (speech.running) speech.pause();
      prep.forEach(p => p.clock.running && p.clock.pause());
      clock.start();
    });
    clock.set(240);
    return { clock, btn, el: h("div", { class: side }, h("p", { class: "lab" }, side === "aff" ? "Affirmative prep" : "Negative prep"), left, btn) };
  });

  const topic = h("select", { id: "topic", onchange: showTopic }, TOPICS.map(([when, text]) => h("option", {}, `${when}: ${text}`)));
  const resolved = h("p", { class: "given", "aria-live": "polite" });
  function showTopic() { resolved.textContent = "Resolved: " + TOPICS[topic.selectedIndex][1]; }
  const yourSide = h("p", { class: "now-is", "aria-live": "polite" });

  ldRoot.append(
    h("div", { class: "field" }, h("label", { for: "topic" }, "Topic"), topic),
    h("div", { class: "q" }, resolved),
    h("div", { class: "q-act" },
      h("button", { class: "btn plain", type: "button", onclick() { topic.selectedIndex = Math.floor(Math.random() * TOPICS.length); showTopic(); } }, "Pick a topic for me"),
      h("button", { class: "btn plain", type: "button", onclick() { yourSide.textContent = Math.random() < 0.5 ? "You’re affirmative." : "You’re negative."; } }, "Flip for a side"), yourSide),
    h("section", { class: "panel" }, h("ol", { class: "clock", style: "margin-bottom:28px" }, bars), name, hint, big,
      h("div", { class: "q-act" }, go, after, h("button", { class: "link", type: "button", onclick: () => pick(at) }, "Restart this speech"),
        h("label", { for: "loud", style: "display:flex;gap:8px;align-items:center" }, loud, "Beep at zero"))),
    h("section", { class: "panel" }, h("div", { class: "prep" }, prep.map(p => p.el))));
  showTopic();
  pick(0);
}

/* ---------- extemp speech ---------- */

const exRoot = document.getElementById("extemp-timer");
if (exRoot) {
  let question = "", split = 20, used = 0;
  const step = h("div");
  const logBox = h("section", { class: "panel" });
  const shuffle = list => list.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(pair => pair[1]);
  exRoot.append(step, logBox);

  const SETS = {
    wa: ["Washington style: two U.S. and two international", () => [...shuffle(QUESTIONS.us).slice(0, 2), ...shuffle(QUESTIONS.world).slice(0, 2)]],
    us: ["Three U.S. questions", () => shuffle(QUESTIONS.us).slice(0, 3)],
    world: ["Three international questions", () => shuffle(QUESTIONS.world).slice(0, 3)]
  };

  function draw() {
    const set = h("select", { id: "set" }, Object.entries(SETS).map(([k, [label]]) => h("option", { value: k }, label)));
    set.value = store.get("extemp-set", "wa");
    const list = h("div", { class: "opts" });
    const begin = h("button", { class: "btn", type: "button", disabled: true, onclick: prepare }, "Start 30 minutes of prep");
    function deal() {
      store.set("extemp-set", set.value);
      begin.disabled = true;
      list.replaceChildren(...SETS[set.value][1]().map(q => h("label", { class: "opt" }, h("input", { type: "radio", name: "question", onchange() { question = q; begin.disabled = false; } }), h("span", {}, q))));
    }
    set.addEventListener("change", deal);
    step.replaceChildren(h("section", { class: "panel" }, h("h2", {}, "Draw your questions"),
      h("div", { class: "field" }, h("label", { for: "set" }, "Which kind?"), set), list,
      h("div", { class: "q-act" }, begin, h("button", { class: "btn plain", type: "button", onclick: deal }, "Draw again"))));
    deal();
  }

  function prepare() {
    const big = h("p", { class: "time", role: "timer" }), phase = h("p", { class: "now-is", "aria-live": "polite" }), hint = h("p", { class: "soft" });
    const go = h("button", { class: "btn plain", type: "button", onclick: () => c.running ? c.pause() : c.start() });
    let told = false;
    const c = new Countdown(1800, t => {
      big.textContent = t.left > 0 ? mmss(Math.ceil(t.left)) : "0:00";
      go.textContent = t.running ? "Pause" : "Resume";
      const talking = t.left <= (30 - split) * 60;
      phase.textContent = t.left <= 0 ? "Time to speak." : talking ? "Stand up and practice out loud." : "Research and fill in your prep sheet.";
      hint.textContent = talking ? "Run the whole speech, even badly. Then run your introduction again." : "Source name, date, and a few words for each. No full sentences.";
      if (talking && !told) { told = true; if (t.left < 1790) beep(); }
      if (t.left <= 0 && t.running) { t.pause(); beep(); }
    });
    const pick = h("select", { id: "split", onchange() { split = Number(pick.value); told = false; c.tick(c); } },
      h("option", { value: 20 }, "20 minutes of research, 10 of practice"), h("option", { value: 15 }, "15 minutes of research, 15 of practice"));
    pick.value = split;
    step.replaceChildren(h("section", { class: "panel" }, h("h2", {}, question), h("div", { style: "margin-top:20px" }, phase, hint), big,
      h("div", { class: "q-act" }, h("button", { class: "btn", type: "button", onclick() { c.pause(); speak(); } }, "I’m ready to speak"), go, h("button", { class: "link", type: "button", onclick() { c.pause(); draw(); } }, "Pick a different question")),
      h("div", { class: "field" }, h("label", { for: "split" }, "How to split your prep"), pick)));
    c.start();
    step.scrollIntoView({ block: "start" });
  }

  function speak() {
    const big = h("p", { class: "time", role: "timer" });
    const marks = [5, 4, 3, 2, 1, 0.5, 0];
    const lights = marks.map(m => h("li", {}, m === 0.5 ? ":30" : m === 0 ? "Stop" : m));
    const note = h("p", { class: "soft", "aria-live": "polite" });
    let started = false, rang = false;
    const c = new Countdown(420, t => {
      big.textContent = showLeft(t);
      big.classList.toggle("over", t.left <= 0);
      const now = marks.filter(m => t.left <= m * 60 + 0.05).pop();
      lights.forEach((l, i) => l.classList.toggle("lit", started && marks[i] === now));
      note.textContent = t.left <= -30 ? "Past the grace period. In a real round you couldn’t be ranked first." : t.left <= 0 ? "You have 30 seconds of grace to finish your sentence." : "The numbers light up the way a judge holds up fingers: minutes left.";
      if (t.left <= 0 && !rang) { rang = true; beep(); }
    });
    const go = h("button", { class: "btn", type: "button", onclick() {
      if (!started) { started = true; c.start(); go.textContent = "I’m done speaking"; }
      else { used = 420 - c.left; c.pause(); review(); }
    } }, "Start speaking");
    step.replaceChildren(h("section", { class: "panel" }, h("h2", {}, question), big, h("ul", { class: "signals" }, lights), h("div", { style: "margin-top:12px" }, note), h("div", { class: "q-act" }, go, h("button", { class: "link", type: "button", onclick() { c.pause(); draw(); } }, "Start over"))));
    c.set(420);
    step.scrollIntoView({ block: "start" });
  }

  function review() {
    const CHECKS = ["I said the question word for word", "I answered it in one clear sentence", "My introduction was under 90 seconds", "Every source had a name and a date", "Each point linked back to my answer", "I restated the question and answer at the end"];
    const boxes = CHECKS.map((t, i) => h("li", {}, h("label", {}, h("input", { type: "checkbox", id: "r" + i }), h("span", {}, t))));
    const fix = h("textarea", { id: "fix", rows: 3 });
    step.replaceChildren(h("section", { class: "panel" }, h("h2", {}, `You spoke for ${mmss(used)}.`),
      h("p", { style: "margin-top:8px" }, used < 360 ? "Aim for at least six minutes. If you ran short, each point probably needs a second source and a reason it matters." : used > 450 ? "That’s past the grace period. Trim your background and your second point first." : "That’s a full speech."),
      h("ul", { class: "checks" }, boxes),
      h("div", { class: "field" }, h("label", { for: "fix" }, "One thing to fix next time"), fix),
      h("div", { class: "q-act" },
        h("button", { class: "btn", type: "button", onclick() {
          const d = new Date();
          const log = store.get("extemp-log", []);
          log.unshift({ day: d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }), question, used: Math.round(used), hit: boxes.filter(b => b.querySelector("input").checked).length, of: CHECKS.length, fix: fix.value.trim() });
          store.set("extemp-log", log.slice(0, 100));
          finish(here); drawLog(); draw(); logBox.scrollIntoView({ block: "start" });
        } }, "Save to my log"),
        h("button", { class: "link", type: "button", onclick: draw }, "Don’t save"))));
    step.scrollIntoView({ block: "start" });
  }

  function drawLog() {
    const log = store.get("extemp-log", []);
    logBox.hidden = !log.length;
    logBox.replaceChildren(h("h2", {}, log.length === 1 ? "Your log: 1 speech" : `Your log: ${log.length} speeches`),
      h("p", { class: "soft", style: "margin-top:6px" }, "Saved in this browser only."),
      h("div", { class: "log" }, log.map((e, i) => h("div", {}, h("p", { style: "font-weight:600" }, e.question), h("p", { class: "soft" }, `${e.day}, ${mmss(e.used)}, ${e.hit} of ${e.of} on the checklist`), e.fix ? h("p", {}, "Fix next: " + e.fix) : null,
        h("button", { class: "link soft", type: "button", onclick() { log.splice(i, 1); store.set("extemp-log", log); drawLog(); } }, "Remove")))));
  }
  draw();
  drawLog();
}
