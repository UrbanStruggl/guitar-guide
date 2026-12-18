
  /* ================= TAB GUIDE ================= */
  (function () {
    var COLS = [
      [[4, 0]], [[4, 1]], [[3, 2]], [[2, 2]], [[1, 3]],
      [[0, 0], [1, 2], [2, 2], [3, 0], [4, 0], [5, 0]],
      [[0, -1], [1, 0], [2, 2], [3, 2], [4, 1], [5, 0]]
    ];
    var CHORD_NAME = { 5: "E minor", 6: "A minor" };
    var ORD = ["sixth", "fifth", "fourth", "third", "second", "first"];
    var SN = ["low E", "A", "D", "G", "B", "high E"];
    var LBL = ["e", "B", "G", "D", "A", "E"];
    var svg = $("txSvg"), card = $("txCard"), timers = [], x0 = 70, cw = 72, top = 34, gap = 22, i;
    function yOf(s) { return top + (5 - s) * gap; }
    function xOf(c) { return x0 + c * cw + 34; }
    function draw() {
      var out = "", c, k, s;
      svg.setAttribute("viewBox", "0 0 " + (x0 + COLS.length * cw + 20) + " " + (top + gap * 5 + 46));
      for (s = 0; s < 6; s++) {
        out += '<text class="tx-lbl" x="22" y="' + (top + s * gap) + '">' + LBL[s] + '</text><line class="tx-line" x1="40" y1="' + (top + s * gap) + '" x2="' + (x0 + COLS.length * cw + 10) + '" y2="' + (top + s * gap) + '"/>';
      }
      out += '<line class="tx-bar" x1="' + (x0 - 6) + '" y1="' + top + '" x2="' + (x0 - 6) + '" y2="' + (top + gap * 5) + '"/>';
      COLS.forEach(function (col, c) {
        col.forEach(function (n) {
          var y = yOf(n[0]), x = xOf(c), t = n[1] < 0 ? "x" : String(n[1]);
          out += '<g class="tx-note" tabindex="0" role="button" data-c="' + c + '" data-s="' + n[0] + '" data-f="' + n[1] + '" aria-label="' + (n[1] < 0 ? "Muted " : "") + SN[n[0]] + ' string, ' + (n[1] === 0 ? "open" : n[1] < 0 ? "do not play" : "fret " + n[1]) + '">' +
            '<rect x="' + (x - 11) + '" y="' + (y - 10) + '" width="22" height="20" rx="5"/><text x="' + x + '" y="' + y + '">' + t + '</text></g>';
        });
        out += '<text class="tx-col" x="' + xOf(c) + '" y="' + (top + gap * 5 + 30) + '">' + (c < 5 ? "note " + (c + 1) : c === 5 ? "chord 1" : "chord 2") + '</text>';
      });
      svg.innerHTML = out;
    }
    function clearOn() { Array.prototype.forEach.call(svg.querySelectorAll(".tx-note.on"), function (e) { e.classList.remove("on"); }); }
    function lightCol(c) {
      clearOn();
      Array.prototype.forEach.call(svg.querySelectorAll('.tx-note[data-c="' + c + '"]'), function (e) { e.classList.add("on"); });
    }
    function playCol(c) {
      var col = COLS[c], t0 = audio() ? audio().currentTime : 0;
      if (col.length === 1) { pluck(freqAt(col[0][0], col[0][1]), null, 0.65); return; }
      col.filter(function (n) { return n[1] >= 0; }).forEach(function (n, k) { pluck(freqAt(n[0], n[1]), t0 + k * 0.03, 0.45); });
    }
    function explain(c, s, f) {
      var col = COLS[c], h;
      if (col.length > 1) {
        var live = col.filter(function (n) { return n[1] >= 0; }).length, m = col.some(function (n) { return n[1] < 0; });
        h = '<span class="eyebrow">' + CHORD_NAME[c] + ' chord</span><p>These numbers are stacked in one column, so you play them <b>at the same time</b>. Press the frets shown and strum ' + (m ? "the " + live + " strings that have a number. The x means do not play the thickest string." : "all six strings.") + '</p>';
      } else if (f === 0) {
        h = '<span class="eyebrow">Open string</span><p>The line is the <b>' + SN[s] + '</b> string (the ' + ORD[s] + ' thickest). The 0 means play it open with no finger pressing. It sounds the note <b>' + noteAt(s, 0) + '</b>.</p>';
      } else {
        h = '<span class="eyebrow">Fret ' + f + '</span><p>The line is the <b>' + SN[s] + '</b> string. The ' + f + ' means press the string at fret ' + f + ', just behind the fret wire. It sounds the note <b>' + noteAt(s, f) + '</b>.</p>';
      }
      card.innerHTML = h;
    }
    function stopRun() { timers.forEach(clearTimeout); timers = []; $("txPlay").textContent = "Play left to right"; $("txPlay").classList.add("primary"); $("txStatus").textContent = ""; }
    function hit(g) {
      stopRun();
      var c = +g.getAttribute("data-c"), s = +g.getAttribute("data-s"), f = +g.getAttribute("data-f");
      if (!audio()) return;
      lightCol(c); playCol(c); explain(c, s, f);
    }
    svg.addEventListener("click", function (e) { var g = e.target.closest ? e.target.closest(".tx-note") : null; if (g) hit(g); });
    svg.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      var g = e.target.closest ? e.target.closest(".tx-note") : null; if (g) { e.preventDefault(); hit(g); }
    });
    $("txPlay").addEventListener("click", function () {
      if (timers.length) { stopRun(); clearOn(); return; }
      if (!audio()) return;
      $("txPlay").textContent = "Stop"; $("txPlay").classList.remove("primary");
      COLS.forEach(function (col, c) {
        timers.push(setTimeout(function () {
          lightCol(c); playCol(c);
          var n = col[0]; explain(c, n[0], n[1]);
          $("txStatus").textContent = "Column " + (c + 1) + " of " + COLS.length;
          if (c === COLS.length - 1) timers.push(setTimeout(function () { stopRun(); }, 1600));
        }, c * 900));
      });
    });
    stoppers.push(function () { stopRun(); clearOn(); });
    draw();

    /* practice tabs */
    var P1 = { A: [5, 0], B: [4, 0], C: [3, 0], D: [3, 2], E: [4, 3], F: [5, 3] };
    buildTab({ svg: "trTab1", play: "trPlay1", bpm: "trBpm1", bpmOut: "trOut1", status: "trSt1", pos: P1, noName: true,
      rows: ["A2 B2 C2 D2 E2 F2 D2 C2"] });
    buildTab({ svg: "trTab2", play: "trPlay2", bpm: "trBpm2", bpmOut: "trOut2", status: "trSt2", pos: TW_POS,
      rows: ["B1 A1 G1 A1 B1 B1 B2 A1 A1 A2 B1 D1 D2"] });
  })();
