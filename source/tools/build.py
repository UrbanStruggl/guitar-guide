import re, os, sys

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = open(BASE + "/backup-v8-published.html").read()
s = src


def frag(name):
    p = BASE + "/frag/" + name
    return open(p).read() if os.path.exists(p) else ""


def rep(old, new, count=1):
    global s
    assert s.count(old) == count, (old[:70], s.count(old))
    s = s.replace(old, new)


def rex(pattern, repl, count=1, flags=0):
    global s
    s, n = re.subn(pattern, repl, s, flags=flags)
    assert n == count, (pattern[:70], n)


# ---------------------------------------------------------------- hero
rep("Turn your sound on and have the guitar in your lap.",
    "A complete first guide to acoustic guitar. No experience needed.")

# ---------------------------------------------------------------- tab bar
help_tab = os.path.exists(BASE + "/frag/help.html")
tabs_tab = os.path.exists(BASE + "/frag/tabs.html")
tabs_html = """<div class="tabs">
      <a href="#start" data-tab="start">Start</a>
      <a href="#learn" data-tab="learn">Learn</a>
""" + ("""
      <a href="#tabs" data-tab="tabs">Tabs</a>""" if tabs_tab else "") + """
      <a href="#play" data-tab="play">Play</a>
      <a href="#songs" data-tab="songs">Songs</a>
      <a href="#practice" data-tab="practice">Practice</a>""" + ("""
      <a href="#help" data-tab="help">Help</a>""" if help_tab else "") + """
    </div>"""
rex(r'<div class="tabs">.*?</div>', lambda m: tabs_html, flags=re.S)
rep(".tabs { display: flex; gap: 4px; }",
    ".tabs { display: flex; gap: 4px; overflow-x: auto; scrollbar-width: none; }\n.tabs::-webkit-scrollbar { display: none; }")
rep(".tabs a { flex: 1; text-align: center;", ".tabs a { flex: 1 0 auto; text-align: center; white-space: nowrap;")
rep('.tabs a[aria-selected="true"]', '.tabs a[aria-current="page"]')

# ---------------------------------------------------------------- section headers
EYE = {"tune": "Learn · Tuning", "notes": "Learn · The neck", "chords": "Learn · Chords",
       "strum": "Play · Play along", "change": "Play · Chord changes", "log": "Practice"}


def sechead(m):
    sid = m.group(2)
    return (m.group(1) + '\n    <div class="sec-head">\n      <span class="eyebrow">' + EYE[sid] + '</span>\n      <h2>' + m.group(3) +
            '</h2>\n      <p>' + m.group(4) + '</p>\n    </div>\n')


rex(r'(<section id="(tune|notes|chords|strum|change|log)" data-tab="\w+">)\n    <h2>(.*?)</h2>\n    <p>(.*?)</p>\n', sechead, count=6)
rep('<h2>Songs</h2>',
    '<div class="sec-head"><span class="eyebrow">Songs</span><h2>Your first songs</h2><p>Three well-known tunes that nobody owns, using only what you have learned. Pick one, listen to it, then play it yourself.</p></div>')

# ---------------------------------------------------------------- start tab
hero_art = s[s.index('<svg viewBox="0 0 440 1060"'): s.index("</svg>", s.index('<svg viewBox="0 0 440 1060"'))]
inner = hero_art[hero_art.index(">") + 1:]
inner = inner.replace('id="burst"', 'id="burst2"').replace("url(#burst)", "url(#burst2)")
start_html = frag("start.html").replace("{{ANAT_ART}}", '<g transform="translate(64.6 -4) scale(0.4343)"><use href="#guitarImg"/></g>')
rep('  <section id="tune" data-tab="learn">', start_html + '  <section id="tune" data-tab="learn">')

# ---------------------------------------------------------------- theme
import urllib.parse
def datauri(svg):
    return "data:image/svg+xml," + urllib.parse.quote(svg, safe="/:=' ,;()")
WOOD = datauri("<svg xmlns='http://www.w3.org/2000/svg' width='600' height='300'><filter id='f'><feTurbulence type='fractalNoise' baseFrequency='0.006 0.22' numOctaves='3' seed='7'/><feColorMatrix values='0 0 0 0 0.1  0 0 0 0 0.05  0 0 0 0 0.02  0 0 0 1.4 -0.45'/></filter><rect width='100%' height='100%' filter='url(#f)'/></svg>")
PAPER = datauri("<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='2' seed='3'/><feColorMatrix values='0 0 0 0 0.35  0 0 0 0 0.22  0 0 0 0 0.1  0 0 0 0.35 0'/></filter><rect width='100%' height='100%' filter='url(#n)' opacity='0.5'/></svg>")
s0 = s.index("\n:root {"); s1 = s.index("\n* { box-sizing")
s = s[:s0] + "\n" + frag("tokens.css") + s[s1:]
s = s.replace("/* Layout: slim navy hero with progress chips, a sticky 4-tab bar (Learn, Play, Songs, Practice), one tab's sections visible at a time. Orange = action, blue = info, gold = level/goal. */\n", "")
rex(r'<link rel="stylesheet" href="https://fonts.googleapis.com/css2[^"]*">', lambda m: '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700;9..144,800&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@500&display=swap">')
rep("<h1>First Seven Weeks of Guitar</h1>", "<h1>First Seven Weeks <span>of Guitar</span></h1>")
# fretboard wood
rep('stop-color="#3b2318"', 'stop-color="#52301c"'); rep('stop-color="#25150d"', 'stop-color="#2a160c"')

# ---------------------------------------------------------------- css
css = frag("start.css") + frag("learnplay.css") + frag("practice.css") + frag("help.css") + frag("tabs.css") + frag("coach.css") + frag("chordanim.css") + frag("theme.css").replace("{{WOOD}}", WOOD).replace("{{PAPER}}", PAPER) + frag("modern.css")
rep("</style>", css + "</style>")

# ---------------------------------------------------------------- js: setTab + hooks
rep('var TAB_NAMES = ["learn", "play", "songs", "practice"], curTab = null;',
    'var TAB_NAMES = ["start", "learn", ' + ('"tabs", ' if tabs_tab else '') + '"play", "songs", "practice"' + (', "help"' if help_tab else '') + '], curTab = null;')
old_settab = s[s.index("  function setTab(name, userMove) {"): s.index("  Array.prototype.forEach.call(document.querySelectorAll(\".tabs a\"), function (a) {\n    a.addEventListener")]
new_settab = """  function setTab(name, userMove) {
    var target = null;
    if (TAB_NAMES.indexOf(name) < 0) {
      var el = name ? document.getElementById(name) : null, sec = el && el.closest ? el.closest("section[data-tab]") : null;
      if (sec) { target = el; name = sec.getAttribute("data-tab"); }
      else if (curTab) { return; }
      else { name = store("g6-tab", "start"); if (TAB_NAMES.indexOf(name) < 0) name = "start"; }
    }
    if (name !== curTab) {
      if (curTab !== null) {
        if (band.running) bandStop();
        tabs.forEach(function (t) { t.stop(); });
        stopHold(); holdIdx = -1; holdBtn.setAttribute("aria-pressed", "false");
        strBtns.forEach(function (x) { x.setAttribute("aria-pressed", "false"); });
        if (cdTimer) endRun();
        stoppers.forEach(function (f) { f(); });
      }
      curTab = name; save("g6-tab", name);
      Array.prototype.forEach.call(document.querySelectorAll("section[data-tab]"), function (sec) { sec.hidden = sec.getAttribute("data-tab") !== name; });
      var bar = document.querySelector(".tabs"), act = null;
      Array.prototype.forEach.call(document.querySelectorAll(".tabs a"), function (a) {
        var on = a.getAttribute("data-tab") === name;
        if (on) { a.setAttribute("aria-current", "page"); act = a; } else { a.removeAttribute("aria-current"); }
      });
      if (bar && act) { bar.scrollLeft = act.offsetLeft - (bar.clientWidth - act.offsetWidth) / 2; }
      if (userMove && !target) { window.scrollTo(0, 0); }
    }
    if (target) { target.scrollIntoView({ block: "start" }); }
  }
"""
s = s.replace(old_settab, new_settab)
rep('Array.prototype.forEach.call(document.querySelectorAll(".tabs a"), function (a) {\n    a.addEventListener("click"',
    'Array.prototype.forEach.call(document.querySelectorAll("a[data-tab]"), function (a) {\n    a.addEventListener("click"')
rep("    renderSong();\n  }", "    renderSong();\n    renderReadChord();\n    renderMajMin();\n  }")

# ---------------------------------------------------------------- plan progress + coach
a = s.index("  function weekIndex() {"); b = s.index("  paintWeeks(); refreshLog(); lgPaint();") + len("  paintWeeks(); refreshLog(); lgPaint();\n")
s = s[:a] + frag("plan.js") + frag("coach.js") + s[b:]
rep("Restart the plan from today", "Reset all progress")
rep('  <section id="welcome" data-tab="start">', frag("coach.html") + '  <section id="welcome" data-tab="start">')

# ---------------------------------------------------------------- chord animation + video links
rep("""'<button type="button" class="small sbs">String by string</button>';""",
    """'<div class="cact"><button type="button" class="small showme">Show me</button><button type="button" class="small sbs">String by string</button>' +
        '<span class="showstat mono" aria-live="polite"></span>' +
        '<a class="vidlink" target="_blank" rel="noopener" href="' + chordVideo(n) + '">Watch a video</a></div>';""")
rep("""      d.querySelector(".sbs").addEventListener("click",""", """      d.querySelector(".showme").addEventListener("click", function () { showMe(n, d); });
      d.querySelector(".sbs").addEventListener("click",""")
rep(".chord .sbs { margin-top: auto; }", ".chord .cact { margin-top: auto; display: grid; gap: 8px; width: 100%; justify-items: stretch; }")

# ---------------------------------------------------------------- js fragments
js = frag("start.js") + frag("learnplay.js") + frag("practice.js") + frag("help.js") + frag("tabs.js") + frag("chordanim.js")
marker = "  /* ---------- practice log, timer, streak ---------- */"
rep(marker, js + "\n" + marker)

# ---------------------------------------------------------------- extra sections
def inject(text):
    global s
    parts = re.split(r"<!--@(before|after):(\w+)-->\n", text)
    for k in range(1, len(parts), 3):
        mode, sid, body = parts[k], parts[k + 1], parts[k + 2]
        a = s.index('<section id="' + sid + '"')
        if mode == "before":
            a = s.rindex("\n", 0, a) + 1
            s = s[:a] + body + "\n" + s[a:]
        else:
            e = s.index("</section>", a) + len("</section>\n")
            s = s[:e] + "\n" + body + s[e:]


for f in ("learnplay.html", "practice.html"):
    inject(frag(f))

# help sections go before the footer; troubleshooting leaves the Practice tab
rex(r'\n    <details class="panel block">\s*<summary><h3>Troubleshooting</h3></summary>.*?</details>', "", flags=re.S)
if tabs_tab:
    rep("  <footer>", frag("tabs.html") + "\n  <footer>")
if help_tab:
    rep("  <footer>", frag("help.html") + "\n  <footer>")
rep("<li>Tune the strings <span>(2 min)</span></li>\n        <li>Chord change counter on one pair of chords <span>(4 min)</span></li>\n        <li>Play along with a progression at a slow speed <span>(5 min)</span></li>\n        <li>Play something you like, even if it is messy <span>(4 min)</span></li>",
    "<li>Tune the strings <span>(2 min)</span></li>\n        <li>Finger warm-up on one string <span>(2 min)</span></li>\n        <li>Chord change counter on one pair of chords <span>(3 min)</span></li>\n        <li>Play along with a progression at a slow speed <span>(4 min)</span></li>\n        <li>Play something you like, even if it is messy <span>(4 min)</span></li>")
rex(r"<footer>.*?</footer>", lambda m: '<footer><p>Sounds are synthesized in your browser. They are close to a plucked string, not a real guitar. Tune your real guitar to E A D G B E with a clip-on tuner or app.</p><p>This guide is for learning and is not a substitute for a teacher. Stop playing if you feel sharp pain, numbness or tingling.</p></footer>', flags=re.S)

rep("""out += '<g class="tbn" id="'""", """out += '<g class="tbn' + (cfg.fingerColor ? ' ff' + nt.f : '') + '" id="'""")
# buildTab extensions (per-row positions, hidden note names)
rep("var p = cfg.pos[n];", "var p = (cfg.rowPos ? cfg.rowPos[r] : cfg.pos)[n];")
rep("""'"><text class="tb-name" x="' + cx + '" y="' + (top2 - 8) + '">' + nt.n + '</text>' +""",
    """'">' + (cfg.noName ? '' : '<text class="tb-name" x="' + cx + '" y="' + (top2 - 8) + '">' + nt.n + '</text>') +""")

# ---------------------------------------------------------------- short pattern name so it fits a 320px phone
rep('{ name: "Down on every beat (easiest)",', '{ name: "Downs only (easiest)",')
rep('{ name: "Down, down-up, up-down-up",', '{ name: "D, DU, UDU (folk strum)",')

# ---------------------------------------------------------------- chord diagrams: fretboard backing behind the grid
rep("""    s += '<line class="cd-nut" x1="'""",
    """    s += '<rect class="cd-board" x="' + (x0 - 6) + '" y="' + y0 + '" width="' + (sp * 5 + 12) + '" height="' + (fh * nf + 4) + '" rx="5"/>';
    s += '<line class="cd-nut" x1="'""")

# ---------------------------------------------------------------- version tag in the header, read from the app's cache name in ../sw.js
_sw = open(os.path.join(os.path.dirname(BASE), "sw.js")).read()
_m = re.search(r"guitar-v(\d+)", _sw)
assert _m, "no guitar-vN cache name in sw.js"
VERSION = _m.group(1)
rep('<header class="hero">', '<header class="hero">\n    <span class="verbar"><span class="ver" title="Version ' + VERSION + '">v' + VERSION + '</span></span>')

# ---------------------------------------------------------------- standard page header: doctype, text encoding, phone layout
assert not s.lstrip().lower().startswith("<!doctype")
s = ('<!DOCTYPE html>\n<html lang="en">\n<meta charset="utf-8">\n'
     '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n') + s

open(BASE + "/first-six-weeks.html", "w").write(s)
print("built", len(s))
