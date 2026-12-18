
  /* ================= LEARN + PLAY EXTRAS ================= */

  /* ---------- hear the difference (beating) ---------- */
  var ear = null, earBtns = [$("earSame"), $("earOff"), $("earSweep")], earTimer = null;
  function earStop() {
    if (earTimer) { clearInterval(earTimer); earTimer = null; }
    if (ear && ctx) {
      var t = ctx.currentTime, e = ear; ear = null;
      try { e.g.gain.cancelScheduledValues(t); e.g.gain.setTargetAtTime(0, t, 0.05); e.o1.stop(t + 0.4); e.o2.stop(t + 0.4); } catch (x) {}
    }
    earBtns.forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
    $("earBeat").textContent = "0.0"; $("earBar").style.width = "0%";
  }
  function earStart(kind, btn) {
    if (ear && btn.getAttribute("aria-pressed") === "true") { earStop(); $("earMsg").textContent = "Press a button and listen."; return; }
    var c = audio(); if (!c) { $("earMsg").textContent = "Sound is not available in this browser."; return; }
    earStop();
    var base = 220, g = c.createGain(), o1 = c.createOscillator(), o2 = c.createOscillator(), t = c.currentTime;
    o1.type = "sine"; o2.type = "sine"; o1.frequency.value = base;
    o2.frequency.value = kind === "same" ? base : kind === "off" ? base + 3 : base + 7;
    if (kind === "sweep") { o2.frequency.setValueAtTime(base + 7, t); o2.frequency.linearRampToValueAtTime(base, t + 9); }
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.11, t + 0.1);
    o1.connect(g); o2.connect(g); g.connect(getBus(c)); o1.start(); o2.start();
    ear = { o1: o1, o2: o2, g: g, t0: t };
    btn.setAttribute("aria-pressed", "true");
    $("earMsg").textContent = kind === "same" ? "Matching notes. No pulse." : kind === "off" ? "Slightly apart. Listen for the pulse." : "Listen as the pulse slows down and stops.";
    earTimer = setInterval(function () {
      if (!ear || !ctx) return;
      var diff = Math.abs(ear.o2.frequency.value - ear.o1.frequency.value);
      if (kind === "sweep") {
        var el = ctx.currentTime - ear.t0;
        diff = Math.max(0, 7 * (1 - el / 9));
        if (el > 10) { earStop(); $("earMsg").textContent = "The two notes matched. This is what in tune sounds like."; return; }
      }
      $("earBeat").textContent = diff.toFixed(1);
      $("earBar").style.width = Math.min(100, diff / 7 * 100) + "%";
    }, 100);
  }
  earBtns[0].addEventListener("click", function () { earStart("same", earBtns[0]); });
  earBtns[1].addEventListener("click", function () { earStart("off", earBtns[1]); });
  earBtns[2].addEventListener("click", function () { earStart("sweep", earBtns[2]); });
  stoppers.push(function () { earStop(); });

  /* ---------- musical alphabet strip ---------- */
  (function () {
    var strip = $("alphaStrip"), btns = [], runTimers = [], i;
    for (i = 0; i <= 12; i++) (function (f) {
      var nm = noteAt(1, f), b = document.createElement("button");
      b.type = "button"; b.className = nm.indexOf("#") > -1 ? "sharp" : "";
      b.innerHTML = '<span class="nn">' + nm + '</span><span class="fr">' + (f === 0 ? "open" : "fret " + f) + '</span>';
      b.setAttribute("aria-label", nm.replace("#", " sharp") + ", " + (f === 0 ? "open string" : "fret " + f));
      b.addEventListener("click", function () { runStop(); light(f); pluck(freqAt(1, f), null, 0.6); });
      strip.appendChild(b); btns.push(b);
    })(i);
    function light(f) {
      btns.forEach(function (b, k) { b.classList.toggle("on", k === f); });
      $("alphaOut").textContent = f < 0 ? "Tap a note" : noteAt(1, f) + (f === 12 ? " (an octave above the open string)" : "");
    }
    function runStop() { runTimers.forEach(clearTimeout); runTimers = []; $("alphaRun").textContent = "Play all 13 in a row"; }
    $("alphaRun").addEventListener("click", function () {
      if (runTimers.length) { runStop(); light(-1); return; }
      if (!audio()) return;
      $("alphaRun").textContent = "Stop";
      for (var f = 0; f <= 12; f++) (function (n) {
        runTimers.push(setTimeout(function () { light(n); pluck(freqAt(1, n), null, 0.6); if (n === 12) { runStop(); } }, n * 420));
      })(f);
    });
    stoppers.push(function () { runStop(); });
  })();

  /* ---------- major vs minor ---------- */
  var MM = [["Em", "E", "Em and E share the same notes except one. Move your finger one string and hear the mood change."],
            ["Am", "A", "Am and A are both on the middle strings. Listen for the darker color of Am."]];
  function renderMajMin() {
    var h = "";
    MM.forEach(function (p, k) {
      function side(n, kind) {
        return '<div class="side"><span class="nm">' + n + '</span><span class="kind">' + kind + '</span>' + chordSVG(n) +
          '<button type="button" class="small" data-mm="' + n + '">Hear ' + n + '</button></div>';
      }
      h += '<article class="panel cmp"><h3>' + p[0] + ' and ' + p[1] + '</h3><div class="duo">' + side(p[0], "minor") + side(p[1], "major") + '</div><p class="muted" style="font-size:0.92rem">' + p[2] + '</p></article>';
    });
    $("mmGrid").innerHTML = h;
  }
  $("mmGrid").addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("button[data-mm]") : null;
    if (b && audio()) strum(b.getAttribute("data-mm"), null, "D", 0.032, 0.45);
  });
  renderMajMin();

  /* ---------- metronome ---------- */
  var met = { on: false, next: 0, beat: 0, timer: null, ui: [] }, metBt = $("metBeats").children, metBpm = $("metBpm");
  function metPaint(b) {
    Array.prototype.forEach.call(metBt, function (el, k) { el.classList.toggle("on", b === k); el.classList.toggle("first", b === k && k === 0); });
  }
  function metStop() {
    if (met.timer) { clearInterval(met.timer); met.timer = null; }
    met.ui.forEach(clearTimeout); met.ui = []; met.on = false; metPaint(-1);
    $("metGo").textContent = "Start metronome"; $("metGo").classList.add("primary");
  }
  function metPump() {
    var c = ctx; if (!c) return;
    while (met.next < c.currentTime + 0.15) {
      click(met.beat === 0, met.next);
      (function (b, t) { met.ui.push(setTimeout(function () { if (met.on) metPaint(b); }, Math.max(0, (t - c.currentTime) * 1000))); })(met.beat, met.next);
      if (met.ui.length > 16) met.ui.shift();
      met.next += 60 / (+metBpm.value); met.beat = (met.beat + 1) % 4;
    }
  }
  $("metGo").addEventListener("click", function () {
    if (met.on) { metStop(); return; }
    var c = audio(); if (!c) return;
    met.on = true; met.beat = 0; met.next = c.currentTime + 0.08;
    $("metGo").textContent = "Stop"; $("metGo").classList.remove("primary");
    metPump(); met.timer = setInterval(metPump, 25);
  });
  function metSet(v) { v = Math.max(40, Math.min(140, v)); metBpm.value = v; $("metOut").textContent = v + " bpm"; }
  metBpm.addEventListener("input", function () { metSet(+metBpm.value); });
  $("metDown").addEventListener("click", function () { metSet(+metBpm.value - 5); });
  $("metUp").addEventListener("click", function () { metSet(+metBpm.value + 5); });
  stoppers.push(metStop);

  /* ---------- how to strum demo ---------- */
  var shChord = $("shChord"), shPat = $("shPat"), shTimers = [];
  ORDER.forEach(function (n) { var o = document.createElement("option"); o.value = n; o.textContent = n; shChord.appendChild(o); });
  PATS.forEach(function (p, i) { var o = document.createElement("option"); o.value = i; o.textContent = p.name; shPat.appendChild(o); });
  function shDraw() {
    var p = PATS[+shPat.value], h = "";
    p.steps.forEach(function (st, i) {
      h += '<div class="st' + (st ? " hit" : "") + '" data-i="' + i + '"><span>' + COUNTS[i] + '</span><b>' + (st === "D" ? "↓" : st === "U" ? "↑" : "·") + '</b></div>';
    });
    $("shSteps").innerHTML = h;
  }
  function shStop() {
    shTimers.forEach(clearTimeout); shTimers = [];
    $("shGo").textContent = "Play pattern twice"; $("shGo").classList.add("primary"); $("shStatus").textContent = "";
    Array.prototype.forEach.call($("shSteps").children, function (e) { e.classList.remove("now"); });
  }
  shChord.addEventListener("change", function () { shStop(); });
  shPat.addEventListener("change", function () { shStop(); shDraw(); });
  $("shDown").addEventListener("click", function () { shStop(); if (audio()) strum(shChord.value, null, "D", 0.03, 0.5); });
  $("shUp").addEventListener("click", function () { shStop(); if (audio()) strum(shChord.value, null, "U", 0.022, 0.5); });
  $("shGo").addEventListener("click", function () {
    if (shTimers.length) { shStop(); return; }
    if (!audio()) return;
    var p = PATS[+shPat.value], spb = 60000 / 70, eighth = spb / 2, i, r, kids = $("shSteps").children;
    $("shGo").textContent = "Stop"; $("shGo").classList.remove("primary");
    for (i = 0; i < 4; i++) (function (n) { shTimers.push(setTimeout(function () { click(n === 0); $("shStatus").textContent = "Count-in " + (n + 1) + " of 4"; }, n * spb)); })(i);
    for (r = 0; r < 2; r++) (function (rr) {
      p.steps.forEach(function (st, k) {
        shTimers.push(setTimeout(function () {
          Array.prototype.forEach.call(kids, function (e, j) { e.classList.toggle("now", j === k); });
          $("shStatus").textContent = "Bar " + (rr + 1) + " of 2";
          if (st) strum(shChord.value, null, st, st === "D" ? 0.03 : 0.022, 0.5);
        }, 4 * spb + (rr * 8 + k) * eighth));
      });
    })(r);
    shTimers.push(setTimeout(shStop, 4 * spb + 16 * eighth + 300));
  });
  shDraw();
  stoppers.push(shStop);

  /* ---------- finger warm-up tab ---------- */
  (function () {
    var seq = "A1 B1 C1 D1 A1 B1 C1 D1 A1 B1 C1 D1 A1 B1 C1 D1", wd = [];
    var FN = ["index", "middle", "ring", "pinky"];
    for (var i = 0; i < 16; i++) wd.push(FN[i % 4]);
    function mk(s) { return { A: [s, 1], B: [s, 2], C: [s, 3], D: [s, 4] }; }
    buildTab({ svg: "wuTab", play: "wuPlay", bpm: "wuBpm", bpmOut: "wuBpmOut", status: "wuStatus", pos: mk(5),
      rowPos: [mk(5), mk(4), mk(3)], noName: true, fingerColor: true, rows: [seq, seq, seq], words: [wd, wd, wd] });
  })();

  /* ---------- songs to look up ---------- */
  (function () {
    var SONGS = [
      ["Stand By Me", "Ben E. King", ["G", "Em", "C", "D"], "Four chords in a steady loop. A good first full song."],
      ["Knockin' on Heaven's Door", "Bob Dylan", ["G", "D", "Am", "C"], "Slow and repetitive, so it is easy to learn and sing."],
      ["Three Little Birds", "Bob Marley", ["A", "D", "E"], "Three chords and a relaxed, bouncy rhythm."],
      ["Brown Eyed Girl", "Van Morrison", ["G", "C", "D"], "Three chords with a bright, quick change."],
      ["Sweet Home Alabama", "Lynyrd Skynyrd", ["D", "C", "G"], "A famous three chord loop. Strum it slowly at first."],
      ["Wild Thing", "The Troggs", ["A", "D", "E"], "Simple chords and a strong beat. Good practice for changing."]
    ], h = "";
    SONGS.forEach(function (s) {
      h += '<article class="panel song-card"><h3>' + s[0] + '</h3><div class="by">' + s[1] + '</div><div class="chs">' +
        s[2].map(function (c) { return "<span>" + c + "</span>"; }).join("") + '</div><p>' + s[3] + '</p>' +
        '<div class="song-links"><a class="btnlink" target="_blank" rel="noopener" href="https://www.ultimate-guitar.com/search.php?search_type=title&value=' + encodeURIComponent(s[0] + " " + s[1]) + '">Find tabs and chords</a>' +
        '<a class="vidlink" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=' + encodeURIComponent("how to play " + s[0] + " " + s[1] + " guitar lesson beginner") + '">Watch a lesson</a></div></article>';
    });
    $("nextSongs").innerHTML = h;
  })();
