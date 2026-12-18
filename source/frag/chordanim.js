
  /* ================= CHORD "SHOW ME" ANIMATION ================= */
  function chordVideo(n) {
    var full = { Em: "E minor", Am: "A minor", E: "E major", A: "A major", D: "D major", G: "G major", C: "C major" };
    return videoUrl("how to play " + full[n] + " chord acoustic guitar beginner");
  }
  var CH_ORD = ["", "index", "middle", "ring", "pinky"];
  var showTimers = [], showSvg = null;
  function videoUrl(q) { return "https://www.youtube.com/results?search_query=" + encodeURIComponent(q); }
  function showReset() {
    showTimers.forEach(clearTimeout); showTimers = [];
    if (showSvg) {
      Array.prototype.forEach.call(showSvg.querySelectorAll(".pre,.pop"), function (e) { e.classList.remove("pre", "pop"); });
      var st = showSvg.closest(".chord") && showSvg.closest(".chord").querySelector(".showstat"); if (st) st.textContent = "";
      var b = showSvg.closest(".chord") && showSvg.closest(".chord").querySelector(".showme"); if (b) b.textContent = "Show me";
    }
    showSvg = null;
  }
  function showMe(name, card) {
    var svg = card.querySelector("svg"), same = showSvg === svg;
    showReset(); if (same) return;
    if (!audio()) return;
    showSvg = svg;
    var dots = Array.prototype.slice.call(svg.querySelectorAll(".cd-dot")), texts = Array.prototype.slice.call(svg.querySelectorAll(".cd-fing"));
    var st = card.querySelector(".showstat"), btn = card.querySelector(".showme"), ch = CHORDS[name], fingers = [], k;
    btn.textContent = "Stop";
    dots.concat(texts).forEach(function (e) { e.classList.add("pre"); });
    for (k = 1; k <= 4; k++) { if (ch.fing.indexOf(k) > -1) fingers.push(k); }
    var t = 500;
    fingers.forEach(function (f) {
      showTimers.push(setTimeout(function () {
        dots.forEach(function (d, i) { if (d.classList.contains("f" + f)) { d.classList.remove("pre"); texts[i].classList.remove("pre"); d.classList.add("pop"); } });
        var si = ch.fing.indexOf(f);
        st.textContent = "Finger " + f + " (" + CH_ORD[f] + "): fret " + ch.frets[si] + ", " + STR_NAME[si] + " string";
        pluck(freqAt(si, ch.frets[si]), null, 0.5);
      }, t));
      t += 1300;
    });
    showTimers.push(setTimeout(function () {
      st.textContent = "Now strum"; strum(name, null, "D", 0.045);
    }, t + 100));
    showTimers.push(setTimeout(showReset, t + 2600));
  }
  stoppers.push(showReset);
