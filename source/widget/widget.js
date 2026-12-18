// Guitar practice streak: label, the streak in days, this week's focus, the last 2 to 4 weeks as dots, and one Log button.
const GOAL = 15, PLAN = [
  ["Setup and first shapes", ["Tune all six strings", "Learn Em and Am", "Change between them"]],
  ["Three more chords", ["Learn E, A and D", "Em and Am in 60 s", "Play A, D, E at 50 bpm"]],
  ["G and C, first rhythm", ["Learn G and C", "G, C, D at 60 bpm", "Down, down-up pattern"]],
  ["Changing while strumming", ["Keep strumming through changes", "20 clean changes", "Em, C, G, D at 60 bpm"]],
  ["Your first full song", ["Saints chord chart", "Ode to Joy tab", "Play both start to finish"]],
  ["Make it yours", ["Song three times in a row", "Learn a second song", "Record yourself"]],
  ["Three-string melody", ["Name the G, B, high E strings", "Twinkle, Twinkle by row", "Play it at 60 bpm"]],
];
const M = Modifier, P = ColorProvider, { Normal, SemiBold } = FontWeight, middle = Alignment.CenterVertically, gap = Arrangement.spacedBy;
const K = { ground: P("#EFDFC4", "#2A1A0F"), ink: P("#2B1B11", "#F4E8D2"), soft: P("#6C5844", "#CDB99B"), line: P("#A58B6B", "#8A735A"), accent: P("#B2500D", "#F0A342"), deep: P("#8A3C06", "#F0A342"), onAccent: P("#FFF9EE", "#2A1704"), track: P("#DCC9A9", "#4A3524"), box: P("#FCF7ED", "#3A281A") };

// DATES, as given
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const count = (n, one, many = one + "s") => n + " " + (+n === 1 ? one : many);
const streak = (markOf, today) => { if (markOf(today) === false) return 0; let n = 0; for (let day = markOf(today) ? today : today - 1; markOf(day) && n < 3660; day--) n++; return n; };

// SYSTEM
const edge = ctx => (ctx.width < 150 || ctx.height < 130 ? 16 : 20);
const say = (text, size, weight, color, m = M, more) => Text(String(text), m, { fontSize: size, fontWeight: weight, color, letterSpacing: 0, maxLines: 1, overflow: TextOverflow.Ellipsis, ...(more?.maxLines > 1 && size < 20 ? { lineHeight: size * 1.3 } : {}), ...more });
const heroSize = (value, room, most = 34) => [48, 34, 28].find(s => s <= most && [...String(value)].reduce((w, c) => w + (/[a-z .,:]/.test(c) ? 0.52 : c > "\u2E7F" ? 1 : 0.6), 0) * s <= room * 0.92) ?? 20;
const hero = (value, room, m = M) => say(value, heroSize(value, room), FontWeight.Bold, K.ink, m, { maxLines: 2 });
const pill = (text, onClick, m = M, high = 40, pad = 14) => Button(m.height(high), { onClick, shape: CircleShape, colors: ButtonDefaults.buttonColors({ containerColor: K.accent, contentColor: K.onAccent }), contentPadding: PaddingValues({ horizontal: pad }) }, say(text, 15, SemiBold));
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

widget = {
  initialState: { log: {}, last: 0, lastDay: 0 },
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  actions: {
    log(ctx, a) {
      const s = ctx.state, k = dayOf(ctx.now, ctx.timeZone);
      s.log = Object.fromEntries([...Object.entries(s.log).filter(([d]) => +d > k - 120), [k, (s.log[k] ?? 0) + a.by]]);
      s.last = a.by; s.lastDay = k;
    },
    undo(ctx) {
      const s = ctx.state, k = dayOf(ctx.now, ctx.timeZone);
      if (s.lastDay !== k || !s.last) return;
      s.log = { ...s.log, [k]: Math.max(0, (s.log[k] ?? 0) - s.last) }; s.last = 0;
    },
  },
  render(ctx) {
    const W = ctx.width, H = ctx.height, E = edge(ctx), f = ctx.size, log = ctx.state.log, today = dayOf(ctx.now, ctx.timeZone);
    const min = d => log[d] ?? 0, mins = min(today), room = W - 2 * E;
    const n = streak(d => (min(d) >= 5 ? true : undefined), today);
    const first = Math.min(today, ...Object.keys(log).filter(d => log[d] > 0).map(Number)), wk = Math.min(6, Math.floor((today - first) / 7)), plan = PLAN[wk];
    const value = n > 0 ? count(n, "day") : "Day 1";
    const meta = mins > 0 ? "Today: " + mins + " min" : n > 0 ? "Play today" : "Week " + (wk + 1);
    const days = H >= 560 ? (room < 150 ? 56 : 35) : H >= 440 ? 28 : f === "small" && H < 260 ? 7 : 14;
    const dots = (m = M) => Dots(m.semantics({ contentDescription: "Practice in the last " + days + " days" }), { data: Array.from({ length: days }, (_, i) => Math.min(1, min(today - days + 1 + i) / GOAL)), columns: 7, gap: 0.3, color: K.accent, today: days - 1 });
    const undo = h => OutlinedButton(M.size(h), { onClick: action("undo"), enabled: ctx.state.lastDay === today && ctx.state.last > 0, shape: CircleShape, border: BorderStroke(1, K.line), colors: ButtonDefaults.outlinedButtonColors({ contentColor: K.ink }), contentPadding: PaddingValues(0) }, Icon("arrowBendUpLeft", M.size(20), { bold: true, contentDescription: "Undo" }));
    const logBtn = (h, m = M.weight(1), wide = W) => pill(wide >= 220 ? "Log 15 min" : wide >= 170 ? "+15 min" : "Log", action("log", { by: GOAL }), m, h, wide < 170 ? 8 : 14);
    const head = (r, m = M, noMeta = false) => Column(m, { verticalArrangement: gap(4) }, say(r >= 130 ? "Guitar practice" : "Guitar", 15, Normal, K.soft), hero(value, r), noMeta ? null : say(meta, 15, Normal, K.soft, M, { maxLines: 2 }));
    const root = (...c) => Surface({ color: K.ground, contentColor: K.ink }, Column(c));
    const buttons = (h = 40) => Row(M.fillMaxWidth().padding({ horizontal: 16, bottom: 16 }), { horizontalArrangement: gap(8) }, logBtn(h), undo(h));
    const low = H < 130;
    const goalLines = (k, lines) => plan[1].slice(0, k).map(g => say(g, 13, Normal, K.ink, M, { maxLines: lines }));

    if (f === "small") return root(Column(M.weight(1).padding({ horizontal: E, top: E }), { verticalArrangement: gap(4) }, head(room), H >= 190 ? Spacer(M.weight(1)) : null, H >= 190 ? dots(M.fillMaxWidth()) : null, H >= 190 ? Spacer(M.height(8)) : null), buttons(40));
    const sideways = f === "wide" || (f === "large" && H < 380);
    if (f === "wide" && low) return root(Row(M.fillMaxSize().padding({ start: E, end: 12 }), { verticalAlignment: middle, horizontalArrangement: gap(12) }, head(W / 2 - E, M.weight(1), true), Row(M.width(120), { horizontalArrangement: gap(8) }, logBtn(36, M.weight(1), 120), undo(36))));
    if (sideways && H < 190) return root(Row(M.fillMaxSize().padding({ start: E, end: 12, top: E }), { horizontalArrangement: gap(12) }, head(W / 2 - E, M.weight(1)), Column(M.width(W >= 320 ? 132 : 112), { verticalArrangement: gap(8) }, logBtn(36, M.fillMaxWidth(), 220), undo(36))));
    if (sideways) return root(Row(M.weight(1).padding({ horizontal: E, top: E, bottom: 12 }), { horizontalArrangement: gap(20) }, head(W / 2 - E - 10, M.weight(1)),
      Column(M.weight(1), { verticalArrangement: gap(8) }, dots(M.fillMaxWidth()), say("This week", 13, SemiBold, K.deep), goalLines(1, 2))), buttons(40));
    // tall and large
    const showGoals = H >= 300, boxed = W >= 220;
    const goals = !boxed ? Column(M.fillMaxWidth().padding({ horizontal: E, bottom: 12 }), { verticalArrangement: gap(6) }, say("Week " + (wk + 1), 13, SemiBold, K.deep), goalLines(3, 3))
      : Box(M.padding({ horizontal: E, bottom: 12 }), Column(M.fillMaxWidth().background(K.box, RoundedCornerShape(16)).padding({ horizontal: 14, vertical: 12 }), { verticalArrangement: gap(6) }, say("Week " + (wk + 1) + ": " + plan[0], 13, SemiBold, K.deep, M, { maxLines: 2 }), goalLines(3, 2)));
    return root(head(room, M.padding({ horizontal: E, top: E })), Spacer(M.height(12)), Row(M.padding({ horizontal: E }), dots(M.width(Math.min(room, 308)))), Spacer(M.weight(1)), showGoals ? goals : null, buttons(40));
  },
};
