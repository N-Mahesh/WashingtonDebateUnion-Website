/* The drills: sources, verbs, sources with verbs, and voices.
   The words and sources they use are in drills-data.js. The countdown comes from timers.js. */

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const PARTS = ["Background", "Point 1, first", "Point 1, second", "Point 2, first", "Point 2, second", "Point 3, first", "Point 3, second"];

const any = list => list[Math.floor(Math.random() * list.length)];
const mixed = list => list.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(pair => pair[1]);
const capital = text => text[0].toUpperCase() + text.slice(1);
const button = (text, onclick, look = "btn plain") => h("button", { type: "button", class: look, onclick }, text);
const row = (...kids) => h("div", { class: "q-act" }, kids);
const soft = text => h("p", { class: "soft" }, text);
const pickList = (label, id, options, value, onchange) => {
  const s = h("select", { id, onchange: () => onchange(s.value) }, options.map(([v, text]) => h("option", { value: v }, text)));
  s.value = value;
  return h("div", { class: "field" }, h("label", { for: id }, label), s);
};
// a date in the past year and a half, with recent ones more likely, the way real prep goes
const recentDate = () => new Date(Date.now() - (1 + Math.floor(Math.random() ** 2 * 540)) * 864e5);

/* ---------- the timer that stays at the top while it runs ---------- */

function makeTicker() {
  const label = h("span", { "aria-live": "polite" }), time = h("b");
  const hold = button("Pause", () => clock.running ? clock.pause() : clock.start(), "link");
  const quit = button("Stop", () => stop(), "link");
  const bar = h("div", { class: "ticker", hidden: true }, label, time, hold, quit);
  let clock = null, name = "", done = null, warned = false;

  function tick(c) {
    if (c !== clock) return;
    time.textContent = mmss(Math.max(0, Math.ceil(c.left)));
    hold.textContent = c.running ? "Pause" : "Resume";
    if (c.running && c.total > 60 && c.left <= 60 && !warned) { warned = true; beep(); }
    if (c.running && c.left <= 0) {
      c.pause(); beep();
      const next = done;
      done = null; hold.hidden = true; quit.textContent = "Close"; label.textContent = `${name}: time’s up`;
      if (next) next();
    }
  }
  function start(text, seconds, next) {
    stop();
    name = text; done = next || null; warned = false;
    label.textContent = text; hold.hidden = false; quit.textContent = "Stop"; bar.hidden = false;
    clock = new Countdown(seconds, tick);
    clock.start();
  }
  function stop() {
    if (clock) { const c = clock; clock = null; c.pause(); }
    done = null; bar.hidden = true;
  }
  return { bar, start, stop };
}

/* ---------- the row of choices at the top of a drill ----------
   The choice goes in the address, so a page can link straight to one. */

function makeTabs(items, open) {
  const buttons = Object.fromEntries(items.map(([id, text]) => [id, button(text, () => go(id), "tab")]));
  function go(id) {
    for (const [k, b] of Object.entries(buttons)) k === id ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current");
    try { history.replaceState(null, "", "#" + id); } catch { /* not allowed in some previews */ }
    open(id);
  }
  const wanted = () => location.hash.slice(1) in buttons ? location.hash.slice(1) : null;
  addEventListener("hashchange", () => wanted() && go(wanted()));
  return { bar: h("div", { class: "tabs", role: "group", "aria-label": "Choose a drill" }, Object.values(buttons)), go, first: () => go(wanted() || items[0][0]) };
}

// Space and the arrow keys work, except while someone is typing or using a control
const onControl = e => e.target.closest?.("input, select, textarea, a, audio, summary, button");

/* ---------- recording ---------- */

function makeRecorder() {
  const player = h("audio", { controls: true, hidden: true }), note = h("span", { class: "soft", "aria-live": "polite" });
  let tape = null, gone = false;
  const btn = button("Record yourself", async () => {
    if (tape?.state === "recording") return tape.stop();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (gone) return stream.getTracks().forEach(t => t.stop());
      const parts = [];
      tape = new MediaRecorder(stream);
      tape.ondataavailable = e => parts.push(e.data);
      tape.onstop = () => {
        stream.getTracks().forEach(t => t.stop());
        if (player.src) URL.revokeObjectURL(player.src);
        player.src = URL.createObjectURL(new Blob(parts, { type: tape.mimeType }));
        player.hidden = false; btn.textContent = "Record again"; note.textContent = "Only you can hear this. It’s gone when you leave the page.";
      };
      tape.start();
      btn.textContent = "Stop recording"; note.textContent = "Recording";
    } catch { note.textContent = "The microphone isn’t available. Check that your browser is allowed to use it."; }
  });
  return { el: h("div", { class: "q-act recorder" }, btn, player, note), stop() { gone = true; if (tape?.state === "recording") tape.stop(); } };
}

/* ---------- verbs ---------- */

const VERBS = [];
VERB_TEXT.trim().split("\n").reduce((kind, line) => {
  if (line.startsWith("# ")) return line.slice(2);
  const [verb, meaning, ...endings] = line.split("|");
  VERBS.push({ verb, meaning, endings, kind });
  return kind;
}, "");
const KINDS = [...new Set(VERBS.map(v => v.kind))];

// one kind per slot, so a whole speech never sounds the same
function dealVerbs(n) {
  const [neutral, explain, persuade, critical, future] = KINDS;
  const plan = [neutral, explain, persuade, critical, persuade, explain, future], used = new Set();
  return Array.from({ length: n }, (_, i) => {
    const v = any(VERBS.filter(o => o.kind === plan[i % plan.length] && !used.has(o)));
    used.add(v);
    return v;
  });
}
// "warn" and "warns" both count, and so do "clarify" and "break down"
const sameVerb = (typed, verb) => [verb, verb.replace(/s$/, ""), verb.replace("s ", " "), verb.replace(/es$/, ""), verb.replace(/ies$/, "y")].includes(typed.trim().toLowerCase());

const NEEDS_THE = /^(BBC|New York Times|Associated Press|Financial Times|Washington Post|Wall Street Journal|South China|Brookings|Cato|Council|Center|Carnegie|Atlantic|RAND|International|Wilson|ACLU|Congressional|World Bank|London School)/;
const withThe = name => NEEDS_THE.test(name) ? "the " + name : name;
function spokenDate(d = recentDate()) {
  const n = d.getDate(), end = n % 10 === 1 && n !== 11 ? "st" : n % 10 === 2 && n !== 12 ? "nd" : n % 10 === 3 && n !== 13 ? "rd" : "th";
  return `${MONTHS[d.getMonth()]} ${n}${end}, ${d.getFullYear()}`;
}
const anySource = () => withThe(any(any([OUTLETS.news, OUTLETS.news, OUTLETS.news, OUTLETS.news, OUTLETS.tanks, OUTLETS.tanks, OUTLETS.other])));

// {s} source, {d} date, {v} verb, {e} ending
const FRAMES = [
  "On {d}, {s} {v} {e}.",
  "In an article published on {d}, {s} {v} {e}.",
  "{s}, in a report from {d}, {v} {e}.",
  "Writing on {d}, {s} {v} {e}.",
  "Look to {s}, which on {d} {v} {e}.",
  "We turn to {s}, which, on {d}, {v} {e}.",
  "This is where {s} comes in. On {d}, it {v} {e}.",
  "Back on {d}, {s} {v} {e}."
];
const AS_FRAMES = ["As {s} {v} on {d}, {e}.", "As {s} {v} in a piece from {d}, {e}."]; // only for endings that start with "that"
function sentence(v) {
  let ending = any(v.endings);
  // "As the BBC disputes, the economy has recovered" would say the opposite
  const as = ending.startsWith("that ") && v.verb !== "disputes" && Math.random() < 0.35;
  if (as) ending = ending.slice(5);
  return capital(any(as ? AS_FRAMES : FRAMES).replace("{s}", anySource()).replace("{d}", spokenDate()).replace("{v}", v.verb).replace("{e}", ending));
}
const MADE_UP = "The sources are real, but the dates and claims are made up for practice. Never cite them in a round.";

function verbDrill(root) {
  const ticker = makeTicker(), body = h("div", { class: "stage" });
  let kind = "", pile = [], tally = [0, 0], mode = "", cleanup = null;
  const pool = () => kind ? VERBS.filter(v => v.kind === kind) : VERBS;
  // goes through every verb once before repeating any
  const next = () => { if (!pile.length) pile = mixed(pool()); return pile.pop(); };

  const MODES = {
    sentences() {
      body.replaceChildren(soft("Read each one out loud. " + MADE_UP),
        h("dl", { class: "script" }, mixed(pool()).slice(0, 12).map(v => h("div", {}, h("dt", {}, capital(v.verb), h("small", {}, v.meaning)), h("dd", {}, sentence(v))))),
        row(button("Twelve more", () => { MODES.sentences(); root.scrollIntoView({ block: "start" }); }, "btn")));
    },
    yours() {
      const v = next(), source = anySource(), out = h("div", { "aria-live": "polite" });
      body.replaceChildren(soft("Say a full citation out loud with this verb. Make up the fact."),
        h("p", { class: "flash" }, v.verb), h("p", {}, `Use ${source}, on ${spokenDate()}.`),
        row(button("Next verb", () => MODES.yours(), "btn"),
          button("Show examples", () => out.replaceChildren(h("div", { class: "said" }, h("p", {}, `${capital(v.verb)}: ${v.meaning}`), mixed(v.endings).map(e => h("p", {}, capital(`${source} ${v.verb} ${e}.`))))))), out);
    },
    quiz() {
      const v = next(), out = h("div", { "aria-live": "polite" }), score = h("span", { class: "soft" }, tally[1] ? `${tally[0]} of ${tally[1]} right` : "");
      const again = button("Next", () => MODES.quiz(), "btn");
      again.disabled = true;
      // the wrong answers come from other kinds, so only one really fits
      const picks = mixed([v, ...mixed(VERBS.filter(o => o.kind !== v.kind)).slice(0, 3)]).map(o => {
        const b = button(capital(o.verb), () => {
          tally = [tally[0] + (o === v), tally[1] + 1];
          score.textContent = `${tally[0]} of ${tally[1]} right`;
          picks.forEach(p => { p.b.disabled = true; if (p.o === v) p.b.classList.add("right"); });
          if (o !== v) b.classList.add("wrong");
          out.replaceChildren(h("div", { class: "said" + (o === v ? " ok" : "") }, h("p", {}, o === v ? "Right." : `Not quite. It’s “${v.verb}.”`), h("p", {}, `For example: ${sentence(v)}`)));
          again.disabled = false; again.focus({ preventScroll: true });
        }, "pick");
        return { o, b };
      });
      body.replaceChildren(soft("Which verb means this?"), h("p", { class: "flash" }, capital(v.meaning)), h("div", { class: "picks" }, picks.map(p => p.b)), out, row(again, score));
    },
    seven() {
      body.replaceChildren(soft("Seven different verbs, one for each source in a speech. Read them all, then try to say the verbs in order from memory. " + MADE_UP),
        h("dl", { class: "script" }, dealVerbs(7).map((v, i) => h("div", {}, h("dt", {}, PARTS[i], h("small", {}, v.verb)), h("dd", {}, sentence(v))))),
        row(button("Deal another seven", () => MODES.seven(), "btn")));
    },
    blitz() {
      const list = pool(), got = new Set();
      const found = h("p"), note = h("p", { class: "soft", "aria-live": "polite" }), stage = h("div");
      let live = false;
      const input = h("input", { class: "text", id: "blitz", autocomplete: "off", autocapitalize: "off", spellcheck: "false" });
      const finish = () => {
        if (!live) return;
        live = false; ticker.stop();
        const missed = list.filter(v => !got.has(v));
        stage.replaceChildren(h("div", { class: "said" }, h("p", {}, `${got.size} of ${list.length} verbs`), got.size ? h("p", {}, "You got: " + [...got].map(v => v.verb).join(", ") + ".") : null,
          h("p", {}, missed.length ? "You missed: " + missed.map(v => v.verb).join(", ") + "." : "You got every one.")), row(button("Go again", () => MODES.blitz(), "btn")));
      };
      cleanup = () => { live = false; ticker.stop(); };
      stage.append(row(button("Start 60 seconds", () => {
        live = true;
        stage.replaceChildren(h("form", { onsubmit(e) {
          e.preventDefault();
          const typed = input.value.trim().toLowerCase();
          if (!typed || !live) return;
          const v = list.find(o => sameVerb(typed, o.verb));
          note.textContent = !v ? `“${typed}” isn’t on this list.` : got.has(v) ? "You already said that one." : "";
          if (v) got.add(v);
          found.textContent = [...got].map(o => o.verb).join(", ");
          input.value = "";
          if (got.size === list.length) finish();
        } }, h("div", { class: "field" }, h("label", { for: "blitz" }, "Type a verb and press Enter"), input)), note, found, row(button("Finish now", finish)));
        ticker.start("Verb blitz", 60, finish);
        input.focus();
      }, "btn")));
      body.replaceChildren(h("p", {}, `Name as many ${kind ? "of these" : "citation"} verbs as you can in a minute. There are ${list.length} on the list.`), stage);
    },
    bank() {
      body.replaceChildren(...KINDS.filter(k => !kind || k === kind).map(k => h("section", {}, h("h2", {}, k),
        h("dl", { class: "script", style: "margin-top:12px" }, VERBS.filter(v => v.kind === k).map(v => h("div", {}, h("dt", {}, capital(v.verb)), h("dd", {}, capital(v.meaning))))))));
    }
  };
  const open = id => { cleanup?.(); cleanup = null; mode = id; pile = []; filter.hidden = id === "seven"; MODES[id](); };
  const tabs = makeTabs([["sentences", "Examples"], ["yours", "Say your own"], ["quiz", "Meanings"], ["seven", "Seven verbs"], ["blitz", "60-second blitz"], ["bank", "All the verbs"]], open);
  const filter = pickList("Which verbs?", "kind", [["", "All of them"], ...KINDS.map(k => [k, k])], "", v => { kind = v; open(mode); });
  root.append(ticker.bar, tabs.bar, filter, body);
  tabs.first();
}

/* ---------- sources ---------- */

const plain = t => t.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9 ]/g, " ").replace(/\b(the|of)\b/g, " ").replace(/\bcentre\b/g, "center").replace(/\s+/g, " ").trim();
// how many letters you'd have to change to turn one word into the other
function distance(a, b) {
  let above = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    const line = [i];
    for (let j = 1; j <= b.length; j++) line[j] = Math.min(above[j] + 1, line[j - 1] + 1, above[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    above = line;
  }
  return above[b.length];
}
function sameName(typed, real) {
  const t = plain(typed), r = plain(real);
  if (!t) return false;
  const names = SHORT_NAMES.map(g => g.map(plain)).find(g => g.includes(r)) || [r];
  return names.some(n => distance(t, n) <= (n.length > 12 ? 2 : n.length > 5 ? 1 : 0));
}
function readMonth(t) {
  t = t.trim().toLowerCase().replace(/\.$/, "");
  if (/^\d+$/.test(t)) return Number(t);
  return t.length >= 3 ? MONTHS.findIndex(m => m.toLowerCase().startsWith(t)) + 1 : 0;
}
const dateText = s => [s.m ? MONTHS[s.m - 1] : "", s.d ? s.d + "," : "", s.y || ""].filter(Boolean).join(" ").replace(/,$/, "") || "no date";

function sourceDrill(root, withVerbs) {
  const ticker = makeTicker(), body = h("div", { class: "stage" });
  let set = store.get("drill-set", null), order = [], hide = "none", at = "";
  const save = () => store.set("drill-set", set);
  const verbsFor = again => { if (set && withVerbs && (again || !set.items.every(s => s.verb))) { dealVerbs(set.items.length).forEach((v, i) => { set.items[i].verb = v.verb; }); save(); } };
  const reset = () => { order = set ? set.items.map((_, i) => i) : []; };
  function use(items, label, warning) { set = { items, label, warning }; hide = "none"; save(); verbsFor(); reset(); }
  const full = s => `${withVerbs ? `${withThe(s.name)} ${s.verb}` : s.name}, ${dateText(s)}`;
  const nothing = () => body.replaceChildren(h("p", {}, "You haven’t picked any sources yet."), row(button("Pick sources", () => tabs.go("pick"), "btn")));
  const about = () => [h("p", { style: "font-weight:600" }, set.label), set.warning ? soft(set.warning) : null];
  verbsFor(); reset();

  function randomSeven() {
    const news = any([4, 5]), tanks = news === 5 ? 1 : 2;
    const names = mixed([...mixed(OUTLETS.news).slice(0, news), ...mixed(OUTLETS.tanks).slice(0, tanks), ...mixed(OUTLETS.other).slice(0, 7 - news - tanks)]);
    return names.map((name, i) => { const d = recentDate(); return { name, m: d.getMonth() + 1, d: d.getDate(), y: d.getFullYear(), slot: PARTS[i] }; });
  }

  /* your own sources */
  const own = () => store.get("drill-own", []);
  const ownItems = () => own().map((r, i) => ({ name: (r[0] || "").trim(), m: Number(r[1]) || 0, d: Number(r[2]) || 0, y: Number(r[3]) || 0, slot: PARTS[i] })).filter(s => s.name);
  function editor() {
    const saved = own();
    const rows = PARTS.map((part, i) => {
      const [name = "", m = 0, d = "", y = new Date().getFullYear()] = saved[i] || [];
      const month = h("select", { "aria-label": part + ", month" }, h("option", { value: 0 }, "Month"), MONTHS.map((t, n) => h("option", { value: n + 1 }, t)));
      month.value = m;
      const box = (value, label, extra) => { const x = h("input", { class: "text", autocomplete: "off", placeholder: label, "aria-label": `${part}, ${label.toLowerCase()}`, ...extra }); x.value = value || ""; return x; };
      return [part, box(name, "Source"), month, box(d, "Day", { inputmode: "numeric" }), box(y, "Year", { inputmode: "numeric" })];
    });
    const keep = () => store.set("drill-own", rows.map(r => r.slice(1).map(x => x.value)));
    return { el: h("div", { class: "own", oninput: keep, onchange: keep }, rows.map(([part, ...boxes]) => h("div", {}, h("span", { class: "lab" }, part), boxes))),
      clear() { rows.forEach(([, n, m, d, y]) => { n.value = ""; m.value = 0; d.value = ""; y.value = new Date().getFullYear(); }); keep(); } };
  }

  const TABS = {
    pick() {
      const deck = h("select", { id: "deck" }, Object.keys(FINALS).map(k => h("option", { value: k }, k)));
      const mine = editor(), note = h("span", { class: "soft", "aria-live": "polite" });
      const minutes = h("input", { class: "text", id: "prep", inputmode: "numeric", value: 12 });
      const prep = () => Math.min(29, Math.max(1, Math.round(Number(minutes.value)) || 12));
      const plan = h("p", { class: "hint" });
      const say = () => { plan.textContent = `Prep for ${prep()}, memorize for ${30 - prep()}, then speak for 7.`; };
      minutes.addEventListener("input", say); say();
      body.replaceChildren(
        set ? h("div", { class: "said" }, h("p", {}, "You’re working on: " + set.label), h("p", {}, set.items.map(s => s.name).join(", ") + ".")) : "",
        h("section", {}, h("h2", {}, "Seven random sources"), h("p", {}, "A normal mix: mostly news, one or two think tanks, and a school, nonprofit or government agency. The dates are made up, so never cite them in a round."),
          row(button("Give me seven", () => { use(randomSeven(), "Seven random sources", "The dates are made up for practice. Never cite them in a round."); tabs.go("memorize"); }, "btn"))),
        h("section", {}, h("h2", {}, "From an NSDA final"), h("p", {}, "The sources a finalist cited, in order. They were typed from a transcript, so check the original article before you use one yourself."),
          h("div", { class: "field" }, h("label", { for: "deck" }, "Speech"), deck),
          row(button("Use these", () => { use(FINALS[deck.value].map(([name, m, d, y], i) => ({ name, m, d, y, slot: "Source " + (i + 1) })), "NSDA final: " + deck.value); tabs.go("memorize"); }))),
        h("section", {}, h("h2", {}, "Your own prep"), h("p", {}, "Type in the sources from a real speech. Leave the day blank if there isn’t one."), mine.el,
          row(button("Use mine", () => { const items = ownItems(); if (!items.length) { note.textContent = "Type at least one source first."; return; } use(items, "Your own sources"); tabs.go("memorize"); }), button("Clear", () => { mine.clear(); note.textContent = ""; }, "link"), note)),
        h("section", {}, h("h2", {}, "A full round"), h("p", {}, "Runs the whole 30 minutes and then your speech, and moves you from step to step. Pick your sources first, or type them in above while you prep."),
          h("div", { class: "field short" }, h("label", { for: "prep" }, "Minutes of prep"), plan, minutes),
          row(button("Start 30 + 7", () => {
            const p = prep();
            const before = set;
            ticker.start("Prep", p * 60, () => {
              const typed = ownItems();
              if (set === before && typed.length) use(typed, "Your own sources");
              tabs.go("memorize");
              ticker.start("Memorize", (30 - p) * 60, () => { tabs.go("say"); talk(false, true); });
            });
          }))));
    },

    memorize() {
      if (!set) return nothing();
      const list = h("div", { class: "log" });
      const blank = (text, off, look) => off ? h("button", { type: "button", class: "gone" + (look ? " " + look : ""), "aria-label": "Hidden. Show it.", onclick(e) { e.currentTarget.replaceWith(h("span", { class: look || null }, text)); } }, text) : h("span", { class: look || null }, text);
      function draw() {
        list.replaceChildren(...order.map(i => {
          const s = set.items[i], all = hide === "all";
          const when = hide === "day" && s.d
            ? h("span", {}, s.m ? MONTHS[s.m - 1] + " " : "", blank(String(s.d), true), s.y ? ", " + s.y : "")
            : blank(dateText(s), all || hide === "date");
          return h("div", { class: "cite" }, h("span", { class: "soft" }, s.slot), h("span", {}, blank(s.name, all || hide === "name", "who"), withVerbs ? [" ", blank(s.verb, all || hide === "verb")] : null), when);
        }));
      }
      body.replaceChildren(...about().filter(Boolean),
        pickList("Hide", "hide", [["none", "Nothing yet"], ["day", "The day"], ["date", "The whole date"], ["name", "The source"], ...(withVerbs ? [["verb", "The verb"]] : []), ["all", "Everything"]], hide, v => { hide = v; draw(); }),
        list,
        row(button("Type them", () => tabs.go("type"), "btn"), button("Mix up the order", () => { order = mixed(order); draw(); }, "link"), button("Put it back", () => { reset(); draw(); }, "link"),
          withVerbs ? button("Different verbs", () => { verbsFor(true); draw(); }, "link") : null),
        h("section", {}, h("h2", {}, "Set a timer"), row([1, 3, 5, 10, 18].map(n => button(n === 1 ? "1 minute" : `${n} minutes`, () => { ticker.start("Memorize", n * 60, () => tabs.go("type")); root.scrollIntoView({ block: "start" }); })))),
        h("section", {}, h("h2", {}, "How to do it"), h("p", {}, "Learn them in the order of your speech, a few at a time: the background, then the two for your first point, then the next two. Say each citation out loud. Every time you add some, go back and start from the top. Then hide a little more, and tap a gray box when you need to peek.")));
      draw();
    },

    type() {
      if (!set) return nothing();
      let checked = false;
      const score = h("p", { class: "now-is", "aria-live": "polite" });
      const rows = set.items.map(s => {
        const box = (label, on = true) => on ? h("input", { class: "text", autocomplete: "off", spellcheck: "false", placeholder: label, "aria-label": `${s.slot}, ${label.toLowerCase()}` }) : null;
        const f = { name: box("Source"), verb: box("Verb", withVerbs), m: box("Month", s.m), d: box("Day", s.d), y: box("Year", s.y) }, fix = h("p", { class: "why", hidden: true });
        return { s, f, fix, el: h("div", {}, h("span", { class: "lab" }, s.slot), Object.values(f), fix) };
      });
      function check() {
        let right = 0;
        rows.forEach(({ s, f, fix }) => {
          const year = f.y?.value.trim().replace(/^['’]/, "");
          const ok = { name: sameName(f.name.value, s.name), m: !f.m || readMonth(f.m.value) === s.m, d: !f.d || parseInt(f.d.value, 10) === s.d, y: !f.y || Number(year) === s.y || (year.length === 2 && 2000 + Number(year) === s.y) };
          const source = Object.values(ok).every(Boolean);
          ok.verb = !f.verb || sameVerb(f.verb.value, s.verb);
          for (const k in f) if (f[k]) { f[k].classList.toggle("right", ok[k]); f[k].classList.toggle("wrong", !ok[k]); f[k].setAttribute("aria-invalid", String(!ok[k])); }
          const all = source && ok.verb;
          if (all) right++;
          fix.hidden = all; fix.textContent = all ? "" : "It’s " + full(s) + ".";
          if (!checked) record(s.name, source); // only the first try counts
        });
        score.textContent = `${right} of ${rows.length} right.`;
        if (!checked) store.set("drill-runs", [...store.get("drill-runs", []), [right, rows.length]].slice(-50));
        checked = true;
      }
      body.replaceChildren(h("p", {}, "Fill these in from memory. “March,” “mar” and “3” all work, and so do common short names like NYT and CSIS."),
        h("form", { onsubmit(e) { e.preventDefault(); check(); } }, h("div", { class: "own" + (withVerbs ? " verbs" : "") }, rows.map(r => r.el)), h("div", { style: "margin-top:18px" }, score),
          row(h("button", { class: "btn", type: "submit" }, "Check"), button("Clear and try again", () => TABS.type(), "link"))));
    },

    say() {
      if (!set) return nothing();
      body.replaceChildren(h("p", {}, "Say each source and its date out loud. Then look, and be honest about whether you had it. The ones you miss come back until you get them."),
        row(button("Start a 7-minute speech", () => talk(false, true), "btn"), button("Quick drill, any order", () => talk(true, false))), soft("On a keyboard: Space to look, 1 if you had it, 2 if you didn’t."));
    },

    results() {
      const all = Object.entries(store.get("drill-stats", {})), runs = store.get("drill-runs", []);
      if (!all.length) return body.replaceChildren(h("p", {}, "Nothing here yet. Type or say a set of sources, and your weakest ones will show up here."));
      const rate = ([, s]) => s[0] / (s[0] + s[1]);
      let sure = false;
      body.replaceChildren(runs.length ? h("p", {}, "Your last typed tries: " + runs.slice(-8).map(([a, b]) => `${a} of ${b}`).join(", ") + ".") : "",
        h("section", {}, h("h2", {}, "Weakest first"), h("div", { class: "log" }, all.sort((a, b) => rate(a) - rate(b)).map(([name, s]) => h("div", { class: "tally" }, h("span", {}, name), h("span", { class: "soft" }, `${s[0]} of ${s[0] + s[1]}`))))),
        row(button("Erase my results", e => { if (!sure) { sure = true; e.target.textContent = "Erase them all? Tap again"; return; } store.set("drill-stats", {}); store.set("drill-runs", []); TABS.results(); }, "link"), h("span", { class: "soft" }, "Saved in this browser only.")));
    }
  };
  function record(name, ok) {
    const all = store.get("drill-stats", {}), s = all[name] || [0, 0];
    s[ok ? 0 : 1]++; all[name] = s;
    store.set("drill-stats", all);
  }

  /* saying them out loud */
  let run = null;
  function talk(jumbled, timed) {
    if (!set) return nothing();
    const ids = set.items.map((_, i) => i);
    run = { left: jumbled ? mixed(ids) : ids, shown: false, missed: 0 };
    if (timed) ticker.start("Speech", 420);
    turn();
  }
  function turn() {
    if (!run.left.length) {
      const { missed } = run;
      run = null;
      body.replaceChildren(h("div", { class: "said" + (missed ? "" : " ok") }, h("p", {}, missed ? "You got through all of them." : "Every one, first try."), missed ? h("p", {}, `You missed ${missed} along the way.`) : null), row(button("Go again", () => TABS.say(), "btn")));
      return;
    }
    const s = set.items[run.left[0]];
    const stage = h("div", { tabindex: "-1", "aria-live": "polite", class: "card" }, soft(`${s.slot}. ${run.left.length} left.`),
      h("p", { class: "flash" }, run.shown ? capital(full(s)) : withVerbs ? "Source, verb and date?" : "Source and date?"));
    body.replaceChildren(stage, run.shown
      ? row(button("I had it", () => grade(true), "btn"), button("I missed it", () => grade(false)))
      : row(button("Look", look, "btn")));
    stage.focus({ preventScroll: true });
  }
  function look() { if (run && !run.shown) { run.shown = true; turn(); } }
  function grade(ok) {
    if (!run?.shown) return;
    const i = run.left.shift();
    record(set.items[i].name, ok);
    if (!ok) { run.missed++; run.left.push(i); }
    run.shown = false;
    turn();
  }
  document.addEventListener("keydown", e => {
    if (!run || at !== "say" || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.code === "Space" && !onControl(e)) { e.preventDefault(); look(); }
    if (e.key === "1") grade(true);
    if (e.key === "2") grade(false);
  });

  const tabs = makeTabs([["pick", "1. Pick"], ["memorize", "2. Memorize"], ["type", "3. Type"], ["say", "4. Say"], ["results", "Results"]], id => { at = id; run = null; TABS[id](); });
  root.append(ticker.bar, tabs.bar, body);
  tabs.first();
}

/* ---------- voices ---------- */

const voiceKeys = Object.keys(VOICES);
const voiceBox = key => h("div", { class: "voice" }, h("p", { class: "now-is" }, VOICES[key].name), soft(VOICES[key].how));
const voicePick = (value, label, onchange) => { const s = h("select", { "aria-label": label, onchange: () => onchange(s.value) }, voiceKeys.map(k => h("option", { value: k }, VOICES[k].name))); s.value = value; return s; };
const otherVoice = last => any(voiceKeys.filter(k => k !== last));

// one line, seven voices: also used on the lesson page
function sevenWays(root, done) {
  let tape = null;
  function deal() {
    tape?.stop(); tape = makeRecorder();
    const boxes = mixed(voiceKeys).map((k, i) => h("li", {}, h("label", { for: "v" + i }, h("input", { type: "checkbox", id: "v" + i, onchange() { if (done && !root.querySelector(".ways input:not(:checked)")) done(); } }), h("span", {}, h("b", {}, VOICES[k].name), h("span", { class: "soft" }, " " + VOICES[k].how)))));
    root.replaceChildren(h("p", {}, "Say this one sentence seven times, once in each voice. Someone listening should be able to tell all seven apart."), h("p", { class: "flash" }, any(LINES)), h("ul", { class: "checks ways" }, boxes), tape.el, row(button("Another sentence", deal, "btn")));
  }
  deal();
  return () => tape?.stop();
}

function voiceDrill(root) {
  const ticker = makeTicker(), body = h("div", { class: "stage" });
  let cleanup = null, at = "", step = () => {};

  // splits a pasted speech into passages of about 50 words, without breaking a sentence
  function split(text) {
    const out = [];
    for (const para of text.split(/\n+/).map(p => p.trim()).filter(Boolean)) {
      let hold = [], n = 0;
      // a sentence ends at . ! or ? and a space, but not after an initial or a title such as "U.S." or "Dr."
      for (const s of para.split(/(?<=[.!?]["”’')\]]*)(?<!\b(?:[A-Z]|Mr|Mrs|Ms|Dr|Gov|Sen|Rep|Gen|St|vs)\.)\s+/)) {
        hold.push(s.trim()); n += s.trim().split(/\s+/).length;
        if (n >= 45) { out.push(hold.join(" ")); hold = []; n = 0; }
      }
      if (hold.length) { if (n < 18 && out.length) out[out.length - 1] += " " + hold.join(" "); else out.push(hold.join(" ")); }
    }
    return out;
  }
  // only a guess, from words in the passage
  function guess(passages) {
    const picked = [];
    passages.forEach((text, i) => {
      const score = {};
      for (const [k, re] of Object.entries(HINTS)) score[k] = (text.match(re) || []).length;
      score.informative += 0.5; score.sadness *= 1.3; score.ridicule *= 1.5;
      if (i === 0) score.ridicule += 2;
      if (/the answer is/i.test(text)) score.persuasive += 4;
      if (i > 0 && i === passages.length - 1) score.hopeful += 4;
      if (i > 1 && picked[i - 1] === picked[i - 2]) score[picked[i - 1]] = -1;
      picked.push(Object.keys(score).sort((a, b) => score[b] - score[a])[0]);
    });
    return picked;
  }

  let which = 0, plan = "fit", clap = false, whole = false;
  const mine = () => store.get("drill-speech", "");
  const TABS = {
    read() {
      const tape = makeRecorder(), stage = h("div");
      cleanup = () => tape.stop();
      const own = which === "own";
      let list = [], voices = [], n = 0, clapping = false;

      function load() {
        const source = own ? split(mine()).map(t => [null, t]) : SCRIPTS[which].passages;
        list = source.map(p => p[1]);
        voices = plan === "any" ? list.reduce((a) => [...a, otherVoice(a[a.length - 1])], []) : own ? guess(list) : source.map(p => p[0]);
        n = 0; clapping = false; draw();
      }
      function draw() {
        if (!list.length) return stage.replaceChildren(soft("Paste a speech above to start."));
        if (whole) return stage.replaceChildren(h("dl", { class: "script read-all" }, list.map((t, i) => h("div", {}, h("dt", {}, voicePick(voices[i], `Voice for passage ${i + 1}`, v => { voices[i] = v; })), h("dd", {}, t)))));
        const card = clapping
          ? h("div", { class: "card", tabindex: "-1" }, h("p", { class: "flash" }, "Clap. Now change."), voiceBox(voices[n]), row(button("Go", () => step(1), "btn")))
          : h("div", { class: "card", tabindex: "-1" }, voiceBox(voices[n]), h("p", { class: "aloud" }, list[n]),
            row(n + 1 < list.length ? button("Next", () => step(1), "btn") : button("Start over", () => { n = 0; draw(); }, "btn"), n ? button("Back", () => step(-1)) : null,
              voicePick(voices[n], "Change this voice", v => { voices[n] = v; draw(); }), h("span", { class: "soft" }, `${n + 1} of ${list.length}`)));
        const had = stage.contains(document.activeElement);
        stage.replaceChildren(card);
        if (had) card.focus({ preventScroll: true });
      }
      step = dir => {
        if (whole || !list.length) return;
        if (clapping) { clapping = false; if (dir < 0) n--; return draw(); }
        const to = n + dir;
        if (to < 0 || to >= list.length) return;
        clapping = clap && dir > 0 && voices[to] !== voices[n];
        n = to; draw();
      };
      const paste = h("textarea", { id: "paste", rows: 6, oninput() { store.set("drill-speech", paste.value); load(); } });
      paste.value = mine();
      const tick = (id, text, on, change) => h("li", {}, h("label", { for: id }, h("input", { type: "checkbox", id, checked: on, onchange: e => change(e.target.checked) }), h("span", {}, text)));
      const real = own || SCRIPTS[which].real;
      body.replaceChildren(h("p", {}, "Read each passage out loud in the voice it shows. When the voice changes, change all at once: your face, your speed and your pitch."),
        pickList("Speech", "script", [...SCRIPTS.map((s, i) => [i, s.title]), ["own", "Your own speech"]], which, v => { which = v === "own" ? v : Number(v); again(); }),
        own ? h("div", { class: "field" }, h("label", { for: "paste" }, "Paste your speech"), h("p", { class: "hint" }, "It stays in this browser. The voices we suggest are a guess, so change any that don’t fit."), paste)
          : real ? soft("The numbers in this one are real, from December 2026.") : soft("This town and its numbers are made up."),
        pickList("Voices", "plan", [["fit", own ? "Our best guess" : "Ones that fit the words"], ["any", "Random, to stretch yourself"]], plan, v => { plan = v; load(); }),
        h("ul", { class: "checks" }, tick("clap", "Clap between voices", clap, v => { clap = v; }), tick("whole", "Show the whole speech at once", whole, v => { whole = v; clapping = false; draw(); })),
        stage, tape.el, row(button("Start a 7-minute timer", () => ticker.start("Speech", 420), "link")), soft("On a keyboard, Space and the arrow keys move between passages."));
      load();
    },
    three() {
      const s = any(SCRIPTS), from = Math.floor(Math.random() * (s.passages.length - 2)), tape = makeRecorder();
      cleanup = () => tape.stop();
      const names = mixed(voiceKeys).slice(0, 3).map(voiceBox);
      let hidden = false;
      const hide = button("Hide the voices", () => { hidden = !hidden; names.forEach(n => { n.hidden = hidden; }); hide.textContent = hidden ? "Show the voices" : "Hide the voices"; });
      body.replaceChildren(h("p", {}, "Read these three passages, each in its own voice. They won’t always fit the words, and that’s the point. Learn the order, hide the voices, and have someone guess. Clap between them the first time. Then do it again without the clap."),
        row(button("Three more", again, "btn"), hide), names.map((n, i) => h("section", {}, n, h("p", { class: "aloud" }, s.passages[from + i][1]))).reduce((box, x) => { box.append(x); return box; }, h("div", { class: "stage" })), tape.el);
    },
    line() { const box = h("div", { class: "stage" }); body.replaceChildren(box); cleanup = sevenWays(box); },
    guide() {
      body.replaceChildren(h("dl", { class: "script" }, voiceKeys.map(k => h("div", {}, h("dt", {}, VOICES[k].name), h("dd", {}, h("p", {}, VOICES[k].how), h("p", { style: "margin-top:.5em" }, VOICES[k].use), h("p", { class: "soft", style: "margin-top:.5em" }, `Try it: “${VOICES[k].line}”`))))));
    }
  };
  const again = () => { cleanup?.(); cleanup = null; step = () => {}; TABS[at](); };
  document.addEventListener("keydown", e => {
    if (at !== "read" || onControl(e) || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.code === "Space" && !whole) { e.preventDefault(); step(1); }
    if (e.key === "ArrowRight") step(1);
    if (e.key === "ArrowLeft") step(-1);
  });
  const tabs = makeTabs([["read", "Read a speech"], ["three", "Three voices"], ["line", "One sentence, seven ways"], ["guide", "The seven voices"]], id => { at = id; again(); });
  root.append(ticker.bar, tabs.bar, body);
  tabs.first();
}

/* ---------- start whichever drill this page asked for ---------- */

const drill = document.querySelector("[data-drill]");
if (drill) ({
  sources: () => sourceDrill(drill, false),
  citations: () => sourceDrill(drill, true),
  verbs: () => verbDrill(drill),
  voices: () => voiceDrill(drill),
  sevenways: () => sevenWays(drill, () => finish(here))
})[drill.dataset.drill]();
