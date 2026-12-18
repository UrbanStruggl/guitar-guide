  function weekDone(i) { return PLAN[i].items.every(function (_, ii) { return !!saved["p" + i + "_" + ii]; }); }
  function weekIndex() { for (var i = 0; i < PLAN.length; i++) { if (!weekDone(i)) return i; } return PLAN.length; }
  function paintWeeks() {
    var wi = weekIndex(), cw = Math.min(wi, PLAN.length - 1), openSet = null;
    if (weeksEl.children.length) { openSet = {}; Array.prototype.forEach.call(weeksEl.children, function (el, k) { if (el.open) openSet[k] = true; }); }
    weeksEl.innerHTML = ""; total = 0;
    PLAN.forEach(function (wk, i) {
      var done = weekDone(i), locked = i > wi, n = 0;
      var d = document.createElement("details");
      d.className = "panel week" + (i === cw ? " current" : "") + (done ? " done" : "") + (locked ? " locked" : "");
      d.open = (i === cw) || !!(openSet && openSet[i]);
      var badge = done ? '<span class="wkbadge ok">Complete</span>' : i === wi ? '<span class="wkbadge now">This week</span>' : '<span class="wkbadge lock">Locked</span>';
      var html = '<summary><h3><span>' + wk.w + ' ' + badge + '</span><span class="focus">' + wk.focus + '</span></h3></summary>';
      if (locked) html += '<p class="wkmsg">Finish ' + PLAN[i - 1].w + ' to unlock this checklist. You can still read ahead.</p>';
      wk.items.forEach(function (it, ii) {
        var id = "p" + i + "_" + ii; total++; if (saved[id]) n++;
        html += '<label for="' + id + '"><input type="checkbox" id="' + id + '"' + (saved[id] ? " checked" : "") + (locked ? " disabled" : "") + '><span>' + it + '</span></label>';
      });
      if (!locked) html += '<p class="wkcount mono">' + n + ' of ' + wk.items.length + ' done</p>';
      if (done && i === wi - 1 && wi < PLAN.length) html += '<p class="wkmsg ok">Week complete. Next up: ' + PLAN[wi].w + ', ' + PLAN[wi].focus.toLowerCase() + '.</p>';
      if (done && i === PLAN.length - 1) html += '<p class="wkmsg ok">All seven weeks complete. Pick new songs from the Songs tab and keep playing.</p>';
      d.innerHTML = html; weeksEl.appendChild(d);
    });
    if (wi < PLAN.length) { $("tdWeek").textContent = PLAN[wi].w + " of " + PLAN.length; $("tdFocus").textContent = PLAN[wi].focus; }
    else { $("tdWeek").textContent = "All " + PLAN.length + " weeks done"; $("tdFocus").textContent = "Keep going: pick new songs and one new skill"; }
    $("planStart").textContent = "Each week unlocks when you finish the one before it.";
    refreshPlan();
    if (typeof refreshCoach === "function") refreshCoach();
  }
  function refreshPlan() {
    var n = 0, k; for (k in saved) { if (saved[k]) n++; }
    var pct = Math.round(n / total * 100);
    $("planPct").textContent = pct + "%"; $("planBar").style.width = pct + "%"; $("planCount").textContent = n + " / " + total;
  }
  weeksEl.addEventListener("change", function (e) {
    if (e.target.type !== "checkbox") return;
    var before = weekIndex();
    saved[e.target.id] = e.target.checked; save("g6-plan", saved);
    var m = /^p(\d+)_/.exec(e.target.id), wk = m ? +m[1] : -1;
    if (weekIndex() !== before || (wk >= 0 && weekDone(wk)) ) { paintWeeks(); }
    else {
      refreshPlan();
      var det = e.target.closest("details"), cnt = det && det.querySelector(".wkcount");
      if (cnt && wk >= 0) { var c = 0; PLAN[wk].items.forEach(function (_, ii) { if (saved["p" + wk + "_" + ii]) c++; }); cnt.textContent = c + " of " + PLAN[wk].items.length + " done"; }
      if (typeof refreshCoach === "function") refreshCoach();
    }
  });
  var resetT = null;
  $("planRestart").addEventListener("click", function () {
    var b = $("planRestart");
    if (!resetT) {
      b.textContent = "Click again to erase all progress";
      resetT = setTimeout(function () { resetT = null; b.textContent = "Reset all progress"; }, 4000);
      return;
    }
    clearTimeout(resetT); resetT = null; b.textContent = "Reset all progress";
    saved = {}; save("g6-plan", saved); paintWeeks();
  });
  paintWeeks(); refreshLog(); lgPaint();
