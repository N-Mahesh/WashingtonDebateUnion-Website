/* Runs the practice sets, quizzes and writing exercises.
   Each page lists its own questions in window.PRACTICE or window.WRITING. */

const shuffle = list => list.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(pair => pair[1]);

/* ---------- question types ----------
   Each one returns: { el, ready(), check() }
   check() marks the answer on the page and returns [how many were right, out of how many]. */

const TYPES = {
  // One right answer out of several. The answers are mixed up each time,
  // unless the question says keep: true.
  choice(q, changed) {
    const name = "o" + Math.random().toString(36).slice(2);
    const opts = q.options.map((text, i) => h("label", { class: "opt" }, h("input", { type: "radio", name, value: i, onchange: changed }), h("span", {}, text)));
    const last = /^(neither|both|all of|they get|it depends)/i;
    const shown = q.keep ? opts : shuffle(opts).sort((a, b) => last.test(a.textContent) - last.test(b.textContent));
    const el = h("div", { class: "opts" }, shown);
    const picked = () => el.querySelector("input:checked");
    return {
      el, ready: () => Boolean(picked()),
      check() {
        const i = Number(picked().value);
        el.classList.add("done");
        el.querySelectorAll("input").forEach(x => { x.disabled = true; });
        opts[q.answer].classList.add("right");
        if (i !== q.answer) opts[i].classList.add("wrong");
        return [Number(i === q.answer), 1];
      }
    };
  },

  // Put each item in a group.
  sort(q, changed) {
    const rows = q.items.map(item => {
      const name = "s" + Math.random().toString(36).slice(2);
      const labels = q.groups.map((g, i) => h("label", {}, h("input", { type: "radio", name, value: i, onchange: changed }), h("span", {}, g)));
      const why = h("p", { class: "why", hidden: true });
      return { item, labels, why, el: h("fieldset", { class: "row" }, h("legend", {}, item.text), h("div", { class: "seg" }, labels), why) };
    });
    const el = h("div", { class: "sort" }, rows.map(r => r.el));
    const value = r => r.el.querySelector("input:checked");
    return {
      el, ready: () => rows.every(value),
      check() {
        let right = 0;
        el.classList.add("done");
        rows.forEach(r => {
          const i = Number(value(r).value), ok = i === r.item.group;
          r.el.querySelectorAll("input").forEach(x => { x.disabled = true; });
          if (ok) right++; else r.labels[i].classList.add("wrong");
          r.labels[r.item.group].classList.add("right");
          if (r.item.why) { r.why.textContent = r.item.why; r.why.hidden = false; }
        });
        return [right, rows.length];
      }
    };
  },

  // Tap the items in the right order.
  order(q, changed) {
    let mixed;
    do { mixed = shuffle(q.items.map(text => ({ text }))); } while (mixed.every((m, i) => m.text === q.items[i]));
    const placed = [];
    const left = h("ul"), right = h("ol");
    let done = false;
    function move(change) {
      change();
      draw();
      changed();
      (left.querySelector("button") || right.querySelector("li:last-child button"))?.focus({ preventScroll: true });
    }
    function draw() {
      left.replaceChildren(...mixed.filter(m => !placed.includes(m)).map(m => h("li", {}, h("button", { type: "button", onclick: () => move(() => placed.push(m)) }, m.text))));
      if (!left.children.length) left.append(h("li", { class: "slot" }, "All placed. Tap one on the list to take it back."));
      right.replaceChildren(...placed.map((m, n) => h("li", {}, h("button", { type: "button", "aria-label": `Take back ${m.text}`, onclick: () => move(() => placed.splice(n, 1)) }, h("b", {}, n + 1), m.text))));
      if (placed.length < mixed.length) right.append(h("li", { class: "slot" }, h("b", {}, placed.length + 1), "Tap the next one"));
    }
    draw();
    const el = h("div", { class: "order" }, h("div", {}, h("p", { class: "lab" }, "To place"), left), h("div", {}, h("p", { class: "lab" }, "Your order"), right));
    return {
      el, ready: () => placed.length === mixed.length,
      check() {
        const ok = placed.map(m => m.text === q.items[placed.indexOf(m)]);
        right.replaceChildren(...q.items.map((text, n) => h("li", { class: "slot " + (ok[n] ? "right" : "wrong"), }, h("b", {}, n + 1), h("span", {}, text, ok[n] ? null : h("span", { class: "why" }, `You had: ${placed[n].text}`)))));
        left.parentElement.hidden = true;
        el.classList.add("done");
        right.previousElementSibling.textContent = "The right order";
        return [ok.filter(Boolean).length, ok.length];
      }
    };
  },

  // Type a number for each label.
  fill(q, changed) {
    const rows = q.fields.map(f => {
      const input = h("input", { inputmode: "numeric", autocomplete: "off", "aria-label": f.label + ", in " + q.unit, oninput: changed });
      const note = h("em");
      return { f, input, note, el: h("label", {}, h("span", { class: f.side || null }, f.label), h("span", {}, note, " ", input, " ", q.unit)) };
    });
    const el = h("div", { class: "fill" }, rows.map(r => r.el));
    return {
      el, ready: () => rows.every(r => r.input.value.trim()),
      check() {
        let right = 0;
        rows.forEach(r => {
          const ok = r.input.value.trim() === String(r.f.answer);
          r.input.disabled = true;
          if (ok) { right++; r.el.classList.add("right"); } else r.note.textContent = `It’s ${r.f.answer}`;
        });
        return [right, rows.length];
      }
    };
  }
};

/* ---------- running a set ---------- */

function runPractice(root, questions) {
  let list = questions;

  function start() {
    let at = 0;
    const results = [];
    show();

    function show() {
      const q = list[at];
      let checked = false;
      const type = TYPES[q.type || "choice"];
      const act = h("button", { class: "btn", type: "submit", disabled: true }, "Check");
      const body = type(q, () => { act.disabled = !body.ready(); });
      const said = h("div", { "aria-live": "polite" });
      const dots = h("div", { class: "q-dots", "aria-hidden": "true" }, list.map((_, i) => h("i", { class: i === at ? "now" : results[i] === true ? "ok" : results[i] === false ? "no" : null })));
      const form = h("form", {
        onsubmit(e) {
          e.preventDefault();
          if (!checked) {
            if (!body.ready()) return;
            checked = true;
            const [right, of] = body.check(), ok = right === of;
            results[at] = ok;
            dots.children[at].className = ok ? "ok" : "no";
            said.replaceChildren(h("div", { class: "said" + (ok ? " ok" : "") }, h("p", {}, ok ? "Right." : of > 1 ? `${right} of ${of} right.` : "Not quite."), q.why ? h("p", {}, q.why) : null));
            act.textContent = at + 1 < list.length ? "Next question" : "Finish";
          } else if (++at < list.length) { show(); } else { end(); }
        }
      },
        h("div", { class: "q-top" }, h("span", {}, `${at + 1} of ${list.length}`), dots),
        h("div", { class: "q" }, h("p", { class: "ask", tabindex: "-1" }, q.ask), q.given ? h("div", { class: "given" }, [].concat(q.given).map(t => h("p", {}, t))) : null, body.el),
        said, h("div", { class: "q-act" }, act));
      root.replaceChildren(form);
      if (at > 0) { root.scrollIntoView({ block: "start" }); form.querySelector(".ask").focus({ preventScroll: true }); }
    }

    function end() {
      const right = results.filter(Boolean).length;
      const best = here && progress[here.key];
      if (list === questions && !(Array.isArray(best) && best[0] >= right)) finish(here, [right, list.length]);
      const missed = list.filter((_, i) => !results[i]);
      const see = PAGES.filter(p => here && p.course === here.course && missed.some(q => q.see === p.page)).map(p => h("a", { href: p.url }, p.title));
      const advice = !missed.length ? "You’re ready for the next page."
        : see.length ? ["For the ones you missed, look again at ", see.map((a, i) => [i === 0 ? "" : i === see.length - 1 ? " and " : ", ", a]), "."]
        : "Try the ones you missed once more before you go on.";
      root.replaceChildren(h("div", { class: "said" }, h("p", {}, right === list.length ? `All ${list.length} right.` : `${right} of ${list.length} right.`), h("p", {}, advice)),
        h("div", { class: "q-act" },
          missed.length ? h("button", { class: "btn plain", type: "button", onclick() { list = missed; start(); } }, missed.length === 1 ? "Retry the one you missed" : `Retry the ${missed.length} you missed`) : null,
          h("button", { class: missed.length ? "link" : "btn plain", type: "button", onclick() { list = questions; start(); } }, "Start over")));
      root.scrollIntoView({ block: "nearest" });
    }
  }
  start();
}

/* ---------- writing exercises ---------- */

const words = text => (text.trim().match(/\S+/g) || []).length;
const clock = s => `${Math.floor(Math.round(s) / 60)}:${String(Math.round(s) % 60).padStart(2, "0")}`;

function runWriting(root, w) {
  const key = "write-" + (here ? here.key : location.pathname), saved = store.get(key, {});
  const areas = w.fields.map((f, i) => h("textarea", { id: "w" + i, rows: f.rows || 3, oninput: update }));
  areas.forEach((a, i) => { a.value = saved[i] || ""; });
  const count = h("p", { class: "count", "aria-live": "polite" });
  const sample = h("section", { hidden: true, style: "margin-top:32px" },
    h("h2", {}, w.sampleTitle || "One way to do it"),
    w.sampleNote ? h("p", { class: "soft", style: "margin-top:8px" }, w.sampleNote) : null,
    h("dl", { class: "script", style: "margin-top:16px" }, w.sample.map(([label, text]) => h("div", {}, h("dt", {}, label), h("dd", {}, text)))));
  const show = h("button", { class: "btn", type: "button", onclick: reveal }, "Compare with an example");
  const copied = h("span", { class: "soft", "aria-live": "polite" });
  let sure = false, asked = false;

  function update() {
    store.set(key, areas.map(a => a.value));
    const n = areas.reduce((t, a) => t + words(a.value), 0), secs = n / 150 * 60;
    count.textContent = n ? `${n} words, about ${clock(secs)} out loud${w.seconds && secs > w.seconds ? `. That’s over the ${clock(w.seconds)} you have, so cut something.` : "."}` : "";
  }
  function reveal() {
    if (!asked && areas.every(a => !a.value.trim())) {
      asked = true;
      copied.textContent = "Write something first, even a rough version. Then compare.";
      areas[0].focus();
      return;
    }
    copied.textContent = "";
    sample.hidden = false;
    show.hidden = true;
    finish(here);
    sample.scrollIntoView({ block: "start" });
  }
  root.append(
    w.given ? h("div", { class: "q" }, h("div", { class: "given" }, [].concat(w.given).map(t => h("p", {}, t)))) : "",
    ...w.fields.map((f, i) => h("div", { class: "field" }, h("label", { for: "w" + i }, f.label), f.hint ? h("p", { class: "hint" }, f.hint) : null, areas[i])),
    h("div", { style: "margin-top:14px;min-height:1.6em", class: "soft" }, count),
    h("h2", { style: "margin-top:28px" }, "Check your own work"),
    h("ul", { class: "checks" }, w.checks.map((c, i) => h("li", {}, h("label", {}, h("input", { type: "checkbox", id: "c" + i }), h("span", {}, c))))),
    h("div", { class: "q-act" }, show,
      h("button", { class: "link", type: "button", async onclick() {
        try { await navigator.clipboard.writeText(areas.map(a => a.value.trim()).filter(Boolean).join("\n\n")); copied.textContent = "Copied"; }
        catch { copied.textContent = "Select the text and copy it by hand"; }
      } }, "Copy my answer"),
      h("button", { class: "link", type: "button", onclick(e) {
        if (!sure) { sure = true; e.target.textContent = "Erase everything? Tap again"; setTimeout(() => { sure = false; e.target.textContent = "Clear"; }, 4000); return; }
        areas.forEach(a => { a.value = ""; }); update(); sure = false; e.target.textContent = "Clear";
      } }, "Clear"), copied),
    sample);
  update();
}

const spot = document.getElementById("practice");
if (spot && window.PRACTICE) runPractice(spot, window.PRACTICE);
if (spot && window.WRITING) runWriting(spot, window.WRITING);
