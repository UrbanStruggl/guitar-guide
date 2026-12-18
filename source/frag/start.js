
  /* ================= START TAB ================= */
  var stoppers = [];

  /* ---------- first-day checklist ---------- */
  var D1 = [
    { t: "Get your gear together", a: "#gear", al: "What you need" },
    { t: "Learn the parts of the guitar", a: "#anatomy", al: "Parts of the guitar" },
    { t: "Sit down and hold the guitar", a: "#hold", al: "How to sit" },
    { t: "Learn how to read chord diagrams and tab", a: "#readguide", al: "How to read" },
    { t: "Tune all six strings", a: "#learn", al: "Open Learn" },
    { t: "Pluck each open string and listen to it ring" },
    { t: "Place your fingers for Em and strum once, even if it buzzes", a: "#learn", al: "See the chords" },
    { t: "Stop after 15 to 20 minutes and shake out your hands" }
  ];
  var d1Saved = store("g6-day1", {});
  (function () {
    var list = $("d1List"), html = "";
    D1.forEach(function (it, i) {
      html += '<label for="d1_' + i + '"><input type="checkbox" id="d1_' + i + '"' + (d1Saved["d1_" + i] ? " checked" : "") + '><span><span class="tx">' + it.t + '</span>' +
        (it.a ? ' <a href="' + it.a + '"' + (it.a.charAt(1) === "l" ? ' data-tab="learn"' : "") + '>' + it.al + '</a>' : "") + '</span></label>';
    });
    list.innerHTML = html;
    function paint() {
      var n = list.querySelectorAll("input:checked").length;
      $("d1Count").textContent = n + " / " + D1.length;
      $("d1Bar").style.width = Math.round(n / D1.length * 100) + "%";
    }
    list.addEventListener("change", function (e) {
      if (e.target.type === "checkbox") { d1Saved[e.target.id] = e.target.checked; save("g6-day1", d1Saved); paint(); }
    });
    paint();
  })();

  /* ---------- parts of the guitar ---------- */
  var PARTS = [
    { n: "Headstock", y: 22, tx: 169, ty: 26, t: "The top end of the guitar. It holds the tuning pegs." },
    { n: "Tuning pegs", y: 54, tx: 186, ty: 34, t: "Turn a peg to tighten or loosen its string. A tighter string sounds higher. Each peg is attached to one string." },
    { n: "Nut", y: 86, tx: 164, ty: 70, t: "A small bar at the top of the neck with a groove for each string. A string you play without pressing it is called an open string, and it starts at the nut." },
    { n: "Neck and fretboard", y: 118, tx: 170, ty: 152, t: "The long part you hold with your fretting hand. The flat, dark surface on top of it is the fretboard." },
    { n: "Frets", y: 152, tx: 170, ty: 188, t: "The thin metal bars across the fretboard. Press a string just behind a fret and the string sounds higher. Fret 1 is the first space after the nut." },
    { n: "Position markers", y: 186, tx: 169, ty: 209, t: "The dots on the fretboard, usually at frets 3, 5, 7, 9 and 12. They help you find your place without counting every fret." },
    { n: "Body", y: 262, tx: 216, ty: 257, t: "The hollow wooden box. It amplifies the vibration of the strings, which is why an acoustic guitar needs no speaker." },
    { n: "Soundhole", y: 296, tx: 185, ty: 296, t: "The round opening in the body. Strum over it, or just above it, for the fullest sound." },
    { n: "Strings", y: 330, tx: 174, ty: 326, t: "Six strings. The thickest is string 6 and sounds lowest. The thinnest is string 1 and sounds highest." },
    { n: "Bridge and saddle", y: 364, tx: 194, ty: 368, t: "The bridge is glued to the body and anchors the strings. The saddle is the hard strip on top of it that the strings rest on." }
  ];
  (function () {
    var marks = $("anatMarks"), list = $("partList"), card = $("partCard"), mk = "", li = "", sel = -1;
    PARTS.forEach(function (p, i) {
      mk += '<g class="hs" id="hs' + i + '" tabindex="0" role="button" aria-label="Part ' + (i + 1) + ', ' + p.n + '">' +
        '<path class="lead" d="M276 ' + p.y + ' L' + p.tx + ' ' + p.ty + '"/><circle class="lead-dot" cx="' + p.tx + '" cy="' + p.ty + '" r="2.4" style="stroke:none"/>' +
        '<circle cx="288" cy="' + p.y + '" r="12"/><text x="288" y="' + p.y + '">' + (i + 1) + '</text></g>';
      li += '<li><button type="button" id="pl' + i + '" aria-pressed="false"><i>' + (i + 1) + '</i>' + p.n + '</button></li>';
    });
    marks.innerHTML = mk; list.innerHTML = li;
    function pick(i) {
      sel = i;
      PARTS.forEach(function (p, k) {
        $("hs" + k).classList.toggle("on", k === i);
        $("pl" + k).setAttribute("aria-pressed", k === i ? "true" : "false");
      });
      card.innerHTML = '<span class="pk2">Part ' + (i + 1) + ' of ' + PARTS.length + '</span><h3>' + PARTS[i].n + '</h3><p>' + PARTS[i].t + '</p>';
    }
    marks.addEventListener("click", function (e) { var g = e.target.closest(".hs"); if (g) pick(+g.id.replace("hs", "")); });
    marks.addEventListener("keydown", function (e) {
      var g = e.target.closest && e.target.closest(".hs");
      if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); pick(+g.id.replace("hs", "")); }
    });
    list.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) pick(+b.id.replace("pl", "")); });
    pick(0);
  })();

  /* ---------- reading a chord diagram, with numbered pins ---------- */
  function pinSVG(x, y, n) { return '<g class="pin"><circle cx="' + x + '" cy="' + y + '" r="7.5"/><text x="' + x + '" y="' + y + '">' + n + '</text></g>'; }
  function renderReadChord() {
    var el = $("readChord"); if (!el) return;
    var x0 = 24, sp = 16;
    function X(k) { return x0 + sp * (lefty ? 5 - k : k); }
    var side = lefty ? 120 : 8, dx = lefty ? -10 : 10;
    var lead = '<path d="M' + X(2) + ' 76 L' + X(2) + ' 84" stroke="var(--accent)" stroke-width="1.6" fill="none"/>';
    var pins = pinSVG(X(0), 138, 1) + pinSVG(side, 34, 2) + pinSVG(side, 78, 3) + lead + pinSVG(X(2), 92, 4) + pinSVG(X(0), 6, 5) + pinSVG(X(5), 6, 6);
    el.innerHTML = chordSVG("Am").replace(/<\/svg>$/, pins + "</svg>");
  }
  renderReadChord();

  /* ---------- reading tab, with three notes to play ---------- */
  (function () {
    var el = $("readTab"); if (!el) return;
    var W = 350, H = 156, x0 = 44, y0 = 24, sp = 18, names = ["e", "B", "G", "D", "A", "E"], i, s = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Example of guitar tab with three notes">';
    for (i = 0; i < 6; i++) {
      s += '<text class="tb-lbl" x="24" y="' + (y0 + i * sp + 4) + '">' + names[i] + '</text><line class="tb-str" x1="' + x0 + '" y1="' + (y0 + i * sp) + '" x2="' + (W - 22) + '" y2="' + (y0 + i * sp) + '"/>';
    }
    s += '<line class="tb-bar" x1="' + x0 + '" y1="' + y0 + '" x2="' + x0 + '" y2="' + (y0 + sp * 5) + '"/>';
    var ex = [{ s: 3, f: 0, x: 100 }, { s: 4, f: 1, x: 185 }, { s: 5, f: 3, x: 270 }];
    ex.forEach(function (n, k) {
      var y = y0 + (5 - n.s) * sp;
      s += '<g class="tbn" id="tx' + k + '"><rect x="' + (n.x - 9) + '" y="' + (y - 8) + '" width="18" height="16" rx="4"/><text class="tb-num" x="' + n.x + '" y="' + y + '">' + n.f + '</text></g>';
    });
    s += '<path d="M64 ' + (H - 20) + ' L300 ' + (H - 20) + '" stroke="var(--muted)" stroke-width="1.5" fill="none"/><path d="M300 ' + (H - 20) + ' l-7 -4 M300 ' + (H - 20) + ' l-7 4" stroke="var(--muted)" stroke-width="1.5" fill="none"/>' +
      '<text class="tb-lbl" x="182" y="' + (H - 6) + '">time</text>';
    s += pinSVG(W - 10, y0 + sp * 2.5, 1) + pinSVG(8, y0 + sp * 5, 2) + pinSVG(ex[1].x + 15, y0 + sp * 0.5, 3) + pinSVG(52, H - 20, 4);
    el.innerHTML = s + "</svg>";
    var timers = [], btn = $("tabExPlay");
    function clearOn() { for (var k = 0; k < 3; k++) { var g = $("tx" + k); if (g) g.classList.remove("on"); } }
    function stopEx() { timers.forEach(clearTimeout); timers = []; clearOn(); btn.textContent = "Play these three notes"; $("tabExStatus").textContent = ""; }
    stoppers.push(stopEx);
    btn.addEventListener("click", function () {
      if (timers.length) { stopEx(); return; }
      if (!audio()) { $("tabExStatus").textContent = "Sound is not available in this browser."; return; }
      btn.textContent = "Stop";
      ex.forEach(function (n, k) {
        timers.push(setTimeout(function () {
          clearOn(); $("tx" + k).classList.add("on"); pluck(freqAt(n.s, n.f), null, 0.7);
          $("tabExStatus").textContent = "String " + (6 - n.s) + ", fret " + n.f + (n.f === 0 ? " (open)" : "");
        }, k * 900));
      });
      timers.push(setTimeout(stopEx, 3 * 900 + 400));
    });
  })();
