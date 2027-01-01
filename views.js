// The views: the text on a tile, and the setup screen that the frame shows in Settings.
// Everything that's written comes from an AI or an assistant, so it only ever goes in as text: see `h`.

/** An element. Text goes in as text, whatever is in it. */
function h(tag, props, ...children) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props ?? {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (k in e && typeof v !== "string") e[k] = v;
    else e.setAttribute(k, v === true ? "" : v);
  }
  e.append(...children.flat(9).filter((c) => c !== null && c !== undefined && c !== false && c !== ""));
  return e;
}
/** Sits in the first line like a letter, so it takes no room of its own. */
function sparkle() {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"), path = document.createElementNS(svg.namespaceURI, "path");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  path.setAttribute("d", "M9.5 3.5c1 5.6 3.4 8 9 9-5.6 1-8 3.4-9 9-1-5.6-3.4-8-9-9 5.6-1 8-3.4 9-9zM19 1.5c.4 2.3 1.4 3.3 3.7 3.7-2.3.4-3.3 1.4-3.7 3.7-.4-2.3-1.4-3.3-3.7-3.7 2.3-.4 3.3-1.4 3.7-3.7z");
  svg.append(path);
  return svg;
}

const twelve = () => { try { return !!new Intl.DateTimeFormat(navigator.language, { hour: "numeric" }).resolvedOptions().hour12; } catch { return false; } };
/** A minute of the day, the way this screen shows times. */
export const timeOf = (minute, h12 = twelve()) => {
  const hour = Math.floor(minute / 60) % 24, m = String(minute % 60).padStart(2, "0");
  return h12 ? `${hour % 12 || 12}${minute % 60 ? `:${m}` : ""} ${hour < 12 ? "am" : "pm"}` : `${hour}:${m}`;
};

// ---- On the wall ----------------------------------------------------------------------------------------------------------

/** How many characters each length can have, as in server.js. */
export const LIMITS = { short: 45, medium: 115, long: 200 };
/** The size of letters that reads well from across a room, in em: a bit under half a cell. */
const GOOD = 1.3;
/** Smaller than this isn't worth showing, and larger looks like shouting. */
const LEAST = 0.75;
const MOST = 4.4;

/** The longest text that has room in big letters, for a tile of any size. A letter is about half as wide as it's high, and
 *  lines don't fill up to the end. `scale` is how large someone wants the letters: smaller ones leave room for a longer text. */
export function lengthFor(cols, rows, scale = 1) {
  const wide = (cols - 0.14) / 0.3 / scale - 1.6, high = (rows - 0.14) / 0.3 / scale - 0.7;
  const letters = Math.floor(wide / (GOOD * 0.5)) * Math.max(Math.floor(high / (GOOD * 1.22)), 1) * 0.92;
  return ["long", "medium", "short"].find((l) => LIMITS[l] <= letters) ?? "short";
}

/** The texts in the order to try them at the usual size: the longest of at most `length`, and then what's longer, as in server.js. */
export function inOrder(texts, length) {
  const count = (t) => [...t].length, sorted = [...texts].sort((a, b) => count(b) - count(a)), long = (t) => count(t) > LIMITS[length] * 1.15;
  return [...sorted.filter((t) => !long(t)), ...sorted.filter(long).reverse()];
}
/** What to show when someone wants the letters at `scale`, which is where that's decided. `usual` is what it would be without
 *  that, `{ text, size }`. The first text that fits at `scale` times its size, or else the largest: smaller letters make room for a
 *  longer text, and larger ones need a shorter one. `largest(text, from, to)` is how large it can be, or 0. */
export function scaled(texts, usual, scale, least, largest) {
  const want = Math.max(usual.size * scale, least), from = Math.min(usual.size, want);
  let best = { text: usual.text, size: 0 };
  for (const text of [...texts].sort((a, b) => b.length - a.length)) {
    if (scale > 1 && text.length > usual.text.length) continue;
    const size = largest(text, from, want);
    if (size > best.size) best = { text, size };
    if (size >= want) break;
  }
  return best;
}

/** Everything in it is as if the letters have their usual size, so `fit` can go by that. */
const TILE = `
  .tile { width: 100%; height: 100%; padding: .3em .8em; border: 0; margin: 0; background: none; color: inherit; font: inherit; font-size: calc(1em / var(--text-scale, 1)); text-align: start; display: flex; align-items: center; overflow: hidden; }
  .tile.low { padding: .15em .6em; } .tile.high { padding: .5em .9em; }
  button.tile { cursor: pointer; } button.tile:focus-visible { outline: 3px solid var(--accent); outline-offset: -4px; }
  .room { flex: 1; min-width: 0; height: 100%; display: flex; align-items: center; }
  p { margin: 0; width: 100%; line-height: 1.22; font-weight: 500; text-wrap: balance; }
  /* Smaller letters don't fill the tile, so then each line goes on to the edge. */
  p.smaller { text-wrap: wrap; text-wrap: pretty; }
  p.quiet { color: var(--dim); }
  svg { height: .72em; width: .72em; margin-inline-end: .32em; vertical-align: -.02em; fill: var(--accent); }
`;

const EXAMPLES = {
  short: ["Rain from 3 pm: umbrellas for football."],
  medium: ["Rain from 3 pm, so take umbrellas to Maya's football at 4. Grandma comes for dinner at 6:30."],
  long: ["Rain from 3 pm, so take umbrellas to Maya's football at 4. Grandma comes for dinner at 6:30, and the table still needs setting. Tomorrow starts early: Sam's train leaves at 7:10."],
};

/** What a tile says when there's no text: the first that fits, so the last one is short. Without `may`, this screen can't set anything up. */
export function words({ state, at, why, off }, may = true) {
  if (!may && state === "key") return ["Your day in a sentence or two. It isn't set up yet. Someone who signs in can do that.", "Briefing isn't set up yet. Someone who signs in can do that.", "Not set up yet"];
  if (!may && state === "nothing" && off) return ["Every module is switched off, so there's nothing to write about. Someone who signs in can choose what it reads.", "There's nothing to write about", "Nothing to write about"];
  if (state === "key") return ["Your day in a sentence or two. To begin, choose an AI key for Briefing, or ask an assistant like Claude to write it. Tap to see how.", "Choose an AI key, or ask an assistant to write this. Tap to see how.", "Tap to set up Briefing"];
  if (state === "assistant") return ["Nothing new right now. Ask your assistant to write the next one.", "Nothing new right now"];
  if (state === "closed") return [`The next one comes at ${timeOf(at)}`];
  if (state === "writing") return ["Writing it now…"];
  if (state === "nothing") return off ? ["Every module is switched off, so there's nothing to write about. Tap to choose what it reads.", "Tap to choose what it reads"] : ["There's nothing to write about yet. Add other modules first, like a calendar or the weather.", "Add other modules first, like a calendar", "Add other modules first"];
  return [why && `Couldn't write it. ${why} It tries again by itself.`, "Couldn't write it. It tries again by itself.", "Couldn't write it yet"].filter(Boolean);
}

/** Keeps "at 4" and "3 pm" on one line. */
const together = (text) => text.replace(/(\d) (?=[ap]\.?m\b)/gi, "$1\u00a0").replace(/(?<=(?:^|\s)\p{L}{1,3}) (?=\d)/gu, "\u00a0");
/** Lets a very long word go on in the next line, with a hyphen where that happens. */
export const hyphened = (text) => text.replace(/[\p{L}\p{M}]{14,}/gu, (word) => { const l = [...word]; return l.map((c, i) => (i > 4 && i < l.length - 4 && i % 3 === 0 ? `\u00ad${c}` : c)).join(""); });

/** Puts in the first of `texts` that fits, in the largest letters that do, or in what `scaled` makes of that. Says whether one did.
 *  With `keep`, it never changes to a text that comes later than the one it would usually show. */
function fit(room, p, texts, em, { good, low, scale = 1, keep = false }) {
  const wide = room.clientWidth, high = room.clientHeight;
  if (!wide || !high) return true; // not on the screen: measured again when it is
  const coarse = globalThis.matchMedia?.("(pointer: coarse)").matches;
  const readable = coarse && !low ? 13 : 11, least = Math.max(LEAST * em, readable), most = Math.max(MOST * em, least);
  const icon = p.firstChild;
  const fits = (size) => { p.style.fontSize = `${size}px`; return p.scrollWidth <= wide + 0.5 && p.getBoundingClientRect().height <= high + 0.5; };
  const lines = (size) => Math.round(p.getBoundingClientRect().height / (size * 1.22));
  const search = (from, ok, to = most, near = 0.4) => {
    let a = from, b = to;
    while (b - a > near) { const m = (a + b) / 2; if (ok(m)) a = m; else b = m; }
    ok(a);
    return a;
  };
  /** The largest size that fits, or 0. In a low tile, with one line less when that's nearly as large: longer lines fill it better. */
  const biggest = (text, from) => {
    p.replaceChildren(icon, `\u2060${text}`); // no line break right after the icon
    if (!fits(from)) return 0;
    const size = search(from, fits), n = lines(size), near = Math.max(from, size * 0.87);
    const fewer = (s) => fits(s) && lines(s) < n;
    if (n > 1 && n < 4 && fewer(near)) return search(near, fewer);
    fits(size);
    return size;
  };
  /** One long word shouldn't make everything small, so it's split when that helps a lot. */
  const put = (text, from) => {
    const whole = biggest(text, from), split = hyphened(text);
    return whole >= GOOD * em || split === text ? whole : biggest(split, from) > whole * 1.3 || (whole ? biggest(text, from) : 0);
  };
  // Big letters first, if a shorter text makes that possible. Then any that can be read.
  const usual = () => {
    for (const from of [Math.max(good * em, least), least]) for (const text of texts) if (put(together(text), from)) return { text, size: parseFloat(p.style.fontSize) };
  };
  const shown = usual();
  if (scale === 1 || (!shown && scale > 1)) return !!shown;
  p.classList.toggle("smaller", scale < 1);
  const write = (text) => p.replaceChildren(icon, `\u2060${text}`);
  /** As large as fits between two sizes, or 0. It's left that way. */
  const largest = (text, from, to) => {
    for (const way of new Set([together(text), hyphened(together(text))])) {
      write(way);
      if (fits(to)) return to;
      if (from < to && fits(from)) return search(from, fits, to, 0.05);
    }
    return 0;
  };
  // What didn't fit at all may do so in smaller letters.
  const { text, size } = scaled(keep && shown ? texts.slice(0, texts.indexOf(shown.text) + 1) : texts, shown ?? { text: texts[0], size: least }, scale, readable, largest);
  return size > 0 && largest(text, size, size) > 0;
}

function mountTile(el, frame) {
  const { cols, rows, settings } = frame, scale = frame.text ?? 1, may = frame.maySetUp !== false; // an older frame doesn't say
  const chosen = LIMITS[settings.length] ? settings.length : null;
  const usual = chosen ?? lengthFor(cols, rows), length = chosen ?? lengthFor(cols, rows, scale);
  const style = h("style", null, TILE), size = rows < 2 ? " low" : rows > 2 ? " high" : "";
  let shown = null, gone = 0, asked = 0, dirty = true, over = false, problem = null;

  const draw = () => {
    if (over) return;
    if (shown?.state === "text" && Date.now() >= gone) shown = null; // never yesterday's, also when the frame can't be reached
    if (!shown && !problem) return void el.replaceChildren(style);
    const state = shown ?? { state: "failed", why: problem };
    const text = state.state === "text";
    const setup = may && (state.state === "key" || (state.state === "nothing" && state.off) || state.state === "failed");
    const p = h("p", { class: text ? "" : "quiet", role: "status" }, sparkle()), room = h("span", { class: "room" }, p);
    el.replaceChildren(style, setup ? h("button", { class: `tile${size}`, onclick: () => frame.openSetup() }, room) : h("div", { class: `tile${size}` }, room));
    const em = parseFloat(getComputedStyle(el.lastChild).fontSize) || (frame.cell ?? 40) * 0.3, low = rows < 2;
    if (fit(room, p, !text ? words(state, may) : length === usual ? state.texts : inOrder(state.texts, usual), em, { good: !text ? GOOD : chosen ? LEAST : 1, low, scale, keep: !!chosen })) return;
    p.classList.add("quiet");
    if (!fit(room, p, ["There's no room for this text. Make the tile bigger, or choose a shorter length.", "This tile is too small", "Too small"], em, { good: LEAST, low, scale })) p.replaceChildren(p.firstChild);
  };
  const visible = () => !document.hidden && (el.checkVisibility?.({ visibilityProperty: true }) ?? true);
  const load = async () => {
    dirty = false;
    asked = Date.now();
    try {
      const answer = await frame.call(`now?length=${length}&clock=${twelve() ? 12 : 24}`);
      shown = answer;
      gone = Date.now() + (answer.left ?? 0);
      problem = null;
    } catch (e) {
      problem = e.message;
      asked = Date.now() - 9 * 60_000; // in a minute again
    }
    draw();
  };

  const again = () => draw();
  document.fonts?.addEventListener("loadingdone", again);
  frame.onTheme?.(again);
  const sized = new ResizeObserver(again);
  sized.observe(el);
  let timer;
  const done = () => { over = true; document.fonts?.removeEventListener("loadingdone", again); sized.disconnect(); clearInterval(timer); };

  if (frame.example) {
    shown = { state: "text", texts: [...new Set([usual, length])].flatMap((l) => EXAMPLES[l]) };
    gone = Infinity;
    draw();
    return done;
  }
  // Asking is what tells the frame that someone may be looking, and writing costs money. So only while this can be seen: the
  // wall is still there, hidden, behind a page or a screensaver.
  frame.onRefresh(() => { if (visible()) void load(); else dirty = true; });
  timer = setInterval(() => {
    if (shown?.state === "text" && Date.now() >= gone) { draw(); dirty = true; }
    if ((dirty || Date.now() - asked > 10 * 60_000) && visible()) void load();
  }, 5_000);
  if (visible()) return load().then(() => done);
  return done;
}

// ---- Setting up -----------------------------------------------------------------------------------------------------------

const SETUP = `
  * { box-sizing: border-box; } h2, p { margin: 0; }
  .setup { max-width: 42em; display: grid; gap: 2em; line-height: 1.45; }
  section { display: grid; grid-template-columns: minmax(0, 1fr); gap: .7em; justify-items: start; }
  h2 { font: 700 1.15em/1.3 var(--font-display); }
  .dim, small { color: var(--dim); } small { font-size: .88em; line-height: 1.4; } .bad { color: var(--danger); }
  .now { width: 100%; padding: .9em 1.1em; border: 1px solid var(--line); border-radius: calc(var(--radius) / 2); display: grid; gap: .5em; }
  .now b { font-weight: 600; overflow-wrap: anywhere; }
  .row { display: flex; flex-wrap: wrap; gap: .6em; align-items: center; }
  button, select, textarea { font: inherit; color: inherit; background: var(--field); border: 1px solid var(--line); border-radius: calc(var(--radius) / 2); }
  button, select { min-height: 44px; padding: .4em .9em; cursor: pointer; } select { max-width: 100%; }
  button { font-weight: 600; } button.main { background: var(--accent); color: var(--on-accent); border-color: transparent; } button:disabled { opacity: .5; cursor: default; }
  textarea { width: 100%; min-height: 5.6em; padding: .6em .8em; line-height: 1.4; resize: vertical; field-sizing: content; }
  ::placeholder { color: var(--dim); opacity: 1; }
  :focus-visible { outline: 3px solid var(--accent); outline-offset: 2px; }
  .list { width: 100%; } .list label { display: flex; align-items: center; gap: .8em; min-height: 44px; padding: .45em .2em; border-bottom: 1px solid var(--line); cursor: pointer; }
  .list span { display: grid; min-width: 0; overflow-wrap: anywhere; } .list b { font-weight: 600; }
  input { width: 1.25em; height: 1.25em; margin: 0; flex: none; accent-color: var(--accent); }
`;
const OFTEN = [["30", "Every 30 minutes"], ["60", "Every hour"], ["120", "Every 2 hours"], ["180", "Every 3 hours"], ["parts", "Morning, noon and evening"]];
/** What someone is typing, so it's still there when the screen is drawn anew. Forgotten after ten minutes. */
let draft = null;

function mountSetup(el, frame) {
  let known = null, news = null, over = false, sending = false, hush, again, later;
  const box = h("div", { class: "setup" });
  el.replaceChildren(h("style", null, SETUP), box);
  if (draft && Date.now() - draft.at > 10 * 60_000) draft = null;

  const say = (text, where, bad) => { clearTimeout(hush); news = { text, where, bad }; hush = setTimeout(() => { news = null; draw(); }, 10_000); };
  const told = (where) => news?.where === where && h("p", { class: news.bad ? "bad" : "dim", role: "status" }, news.text);
  const load = async () => {
    clearTimeout(again);
    try { known = await frame.call("setup"); } catch (e) { say(e.message, "top", true); again = setTimeout(load, 20_000); }
    draw();
  };
  const send = async (path, body, where, good) => {
    sending = true;
    try {
      known = await frame.call(path, body);
      if (good) say(good, where);
      return true;
    } catch (e) {
      say(e.message, where, true);
      return false;
    } finally {
      sending = false;
      draw();
    }
  };

  const nowPart = () => {
    const { text, ready, busy, press, problem } = known;
    const no = typeof press === "string" ? press : press?.closed ? `It's only written between ${timeOf(known.from)} and ${timeOf(known.to)}.` : press ? `You can press it again at ${timeOf(press.again)}.` : null;
    return h("section", null, h("h2", null, "What it says now"),
      h("div", { class: "now" },
        text ? [h("b", null, text.texts.at(-1)), h("small", null, `Written at ${timeOf(text.at)} by ${text.by === "ai" ? "AI" : text.by}.${text.texts.length > 1 ? " Smaller tiles show a shorter one." : ""}`)]
          : h("p", { class: "dim" }, busy ? "Writing it now…" : ready ? "Nothing yet. It's written when a screen shows a Briefing tile." : "Nothing yet."),
        problem && !busy && h("p", { class: "bad" }, `The last try didn't work. ${problem}`)),
      ready ? h("div", { class: "row" }, h("button", { class: "main", id: "again", disabled: !!no || busy || sending, onclick: () => void send("again", {}, "now") }, busy ? "Writing…" : "Write it again now"), no && !busy && h("small", null, no))
        : h("p", null, text ? "Your frame can also write it by itself. Choose an AI key for Briefing in Settings, under Modules." : "To begin, choose an AI key for Briefing in Settings, under Modules. Or connect an assistant like Claude in Settings, under AI and keys, and say: “Write our briefing.” Some can do that every morning by themselves."),
      told("now"));
  };
  const oftenPart = () => {
    const hours = (from, to, value) => Array.from({ length: to - from + 1 }, (_, i) => (from + i) * 60).map((m) => h("option", { value: String(m), selected: m === value }, timeOf(m)));
    const change = (what, number) => (e) => { e.target.blur(); void send("setup", { [what]: number ? Number(e.target.value) : e.target.value }, "often", "Saved."); };
    const n = known.slots.length;
    return h("section", null, h("h2", null, "How often it's written"),
      h("div", { class: "row" }, h("select", { id: "every", "aria-label": "How often", onchange: change("every") }, OFTEN.map(([value, label]) => h("option", { value, selected: value === known.every }, label))),
        "from", h("select", { id: "from", "aria-label": "First time", onchange: change("from", true) }, hours(0, 22, known.from)), "to", h("select", { id: "to", "aria-label": "Last time", onchange: change("to", true) }, hours(1, 23, known.to))),
      h("small", null, `${n < 7 ? `At ${known.slots.map((m) => timeOf(m)).join(", ")}. ` : ""}With an AI key, that's about ${n} ${n === 1 ? "question" : "questions"} a day. When no screen shows it, nothing is asked.`),
      told("often"));
  };
  const readPart = () => h("section", null, h("h2", null, "What it reads"),
    known.modules === null ? h("p", { class: "bad" }, "Your other modules can't be reached right now.") : !known.modules.length ? h("p", { class: "dim" }, "Nothing yet. Add other modules, like a calendar, and they show up here.")
      : h("div", { class: "list" }, known.modules.map((m) => h("label", null,
        h("input", { type: "checkbox", id: `read-${m.id}`, checked: m.on, onchange: (e) => void send("setup", { read: { id: m.id, on: e.target.checked } }, "read") }),
        h("span", null, h("b", null, m.name), m.on && m.problem ? h("small", { class: "bad" }, `Couldn't be read the last time. ${m.problem}`) : m.what.length > 0 && h("small", null, m.what.join(" · ")))))),
    h("p", { class: "dim" }, "New modules are on when you add them."),
    h("p", null, h("b", null, "Where it goes: "), "each time it's written, what's switched on here is sent to the AI service whose key you chose for Briefing. So is what you say about your family below. Without a key, your frame sends nothing by itself."),
    told("read"));
  const aboutPart = () => {
    const field = h("textarea", { id: "about", maxlength: String(known.longest), placeholder: "Grandma can't do stairs. The baby sleeps at 8.", "aria-label": "About your family", oninput: (e) => { draft = { text: e.target.value, at: Date.now() }; left(); } });
    field.value = draft?.text ?? known.about;
    const save = h("button", { id: "save", onclick: async () => { const text = field.value; if (await send("setup", { about: text }, "about", "Saved. It counts from the next one.") && draft?.text === text) { draft = null; draw(); } } }, "Save"), room = h("small");
    const left = () => { save.disabled = sending || field.value.trim() === known.about; const n = known.longest - field.value.length; room.textContent = n < 100 ? `Room for ${n} more characters` : ""; };
    left();
    return h("section", null, h("h2", null, "About your family"), h("p", { class: "dim" }, "Anything it should know, in your own words. You can leave this empty. An assistant that writes the briefing can read it too."), field, h("div", { class: "row" }, save, room), told("about"));
  };
  function draw() {
    if (over) return;
    if (!known) return void box.replaceChildren(told("top") || "");
    const active = box.getRootNode().activeElement, id = active?.id, at = active?.selectionStart;
    clearTimeout(later);
    if (active?.tagName === "SELECT") return void (later = setTimeout(draw, 2_000)); // its list may be open
    box.replaceChildren(...[told("top"), nowPart(), oftenPart(), readPart(), aboutPart()].filter(Boolean));
    const same = id && box.querySelector(`#${CSS.escape(id)}`);
    same?.focus({ preventScroll: true });
    if (same && typeof at === "number") same.setSelectionRange?.(at, at);
  }
  frame.onRefresh(() => { if (!over) void load(); });
  void load();
  return () => { over = true; clearTimeout(hush); clearTimeout(again); clearTimeout(later); };
}

export function mount(el, frame) {
  return (frame.view === "setup" ? mountSetup : mountTile)(el, frame);
}
