
  /* ================= TODAY'S LESSON ================= */
  var RECIPES = [
    [["Tune all six strings", 2, "#tune"], ["Finger warm-up on one string", 2, "#warmup"], ["Learn Em and Am one string at a time", 5, "#chords"], ["Chord change counter: Em and Am", 4, "#change"], ["Strum open strings with the metronome", 2, "#rhythm"]],
    [["Tune all six strings", 2, "#tune"], ["Finger warm-up on one string", 2, "#warmup"], ["Learn E, A and D one at a time", 4, "#chords"], ["Chord change counter on your hardest pair", 4, "#change"], ["Play A, D, E at 50 bpm", 3, "#strum"]],
    [["Tune all six strings", 2, "#tune"], ["Finger warm-up", 1, "#warmup"], ["Learn G and C", 4, "#chords"], ["Chord change counter: G and C", 4, "#change"], ["Play G, C, D with the down, down-up pattern", 4, "#strum"]],
    [["Tune all six strings", 2, "#tune"], ["Finger warm-up", 2, "#warmup"], ["Chord change counter on any two chords", 3, "#change"], ["Play Em, C, G, D and keep the strum moving", 6, "#strum"], ["Play something you enjoy", 2, "#songpanel"]],
    [["Tune all six strings", 2, "#tune"], ["Chord change counter", 2, "#change"], ["Play the Saints loop in Play along", 4, "#strum"], ["Ode to Joy tab, one row at a time", 4, "#songpanel"], ["Play both songs start to finish", 3, "#songpanel"]],
    [["Tune all six strings", 2, "#tune"], ["Play your song three times in a row", 4, "#songpanel"], ["Learn a second song with a new chord order", 5, "#songnext"], ["Record yourself on your phone and listen back", 2, null], ["Play for fun", 2, null]],
    [["Tune all six strings", 2, "#tune"], ["Say the names of the G, B and high E strings", 2, "#notes"], ["Learn Twinkle, Twinkle row by row", 6, "#songpanel"], ["Play the whole tune at 60 bpm", 3, "#songpanel"], ["Sing the words while you play", 2, null]]
  ];
  var FREE = [["Tune all six strings", 2, "#tune"], ["Play your favorite song from the plan", 8, "#songpanel"], ["Try a new song from the list", 5, "#songnext"]];
  var coMin = $("coMin"), coState = store("g6-today", {});
  coMin.value = String(store("g6-comin", 15));
  if (coMin.value !== String(store("g6-comin", 15))) coMin.value = "15";
  function coSteps(wi, minutes) {
    var base = wi < RECIPES.length ? RECIPES[wi] : FREE, tot = base.reduce(function (a, s) { return a + s[1]; }, 0), out = [], sum = 0, big = 0;
    base.forEach(function (s, i) {
      var m = Math.max(1, Math.round(s[1] * minutes / tot)); out.push({ t: s[0], m: m, a: s[2] }); sum += m;
      if (s[1] > base[big][1]) big = i;
    });
    out[big].m = Math.max(1, out[big].m + (minutes - sum));
    return out;
  }
  function refreshCoach() {
    if (!coMin || !coState) return;
    var wi = weekIndex(), minutes = +coMin.value, steps = coSteps(wi, minutes), today = dayKey(new Date()), i;
    if (coState.d !== today || coState.wi !== wi || coState.m !== minutes) {
      coState = { d: today, wi: wi, m: minutes, done: coState.d === today && coState.wi === wi ? coState.done || {} : {} };
      save("g6-today", coState);
    }
    var wk = wi < PLAN.length ? PLAN[wi] : null, k = 0, nTotal = 0;
    $("coWeek").textContent = wk ? wk.w + " of " + PLAN.length : "All weeks complete";
    var sub = wk ? "Focus: " + wk.focus + ". " : "";
    if (wk) { wk.items.forEach(function (_, ii) { nTotal++; if (saved["p" + wi + "_" + ii]) k++; }); sub += "Week checklist: " + k + " of " + nTotal + " done."; }
    else sub = "You finished the plan. Here is a free-play session.";
    $("coSub").textContent = sub;
    var note = $("coNote");
    if (wi > 0 && wi <= PLAN.length && weekDone(wi - 1) && !k) { note.hidden = false; note.textContent = PLAN[wi - 1].w + " complete. Welcome to " + (wk ? wk.w : "free play") + "."; }
    else if (wi === 0 && !Object.keys(saved).some(function (x) { return saved[x]; }) && !secsOf(today) && !Object.keys(log).length) { note.hidden = false; note.innerHTML = 'New here? Read <a href="#gear">What you need</a> and <a href="#hold">How to sit</a> below first.'; note.className = "wkmsg"; }
    else { note.hidden = true; }
    var h = "", done = 0;
    steps.forEach(function (s, idx) {
      var on = !!coState.done[idx]; if (on) done++;
      h += '<li class="' + (on ? "done" : "") + '"><label><input type="checkbox" data-i="' + idx + '"' + (on ? " checked" : "") + '><span class="mins">' + s.m + ' min</span><span class="t">' + s.t + '</span></label>' +
        (s.a ? '<a href="' + s.a + '">Open</a>' : "") + '</li>';
    });
    $("coSteps").innerHTML = h;
    $("coBar").style.width = Math.round(done / steps.length * 100) + "%";
    $("coCount").textContent = done === steps.length ? "Lesson done. Nice work." : done + " of " + steps.length + " steps today";
  }
  $("coSteps").addEventListener("change", function (e) {
    if (e.target.type !== "checkbox") return;
    coState.done[e.target.getAttribute("data-i")] = e.target.checked; save("g6-today", coState); refreshCoach();
  });
  coMin.addEventListener("change", function () { save("g6-comin", +coMin.value); refreshCoach(); });
  refreshCoach();
