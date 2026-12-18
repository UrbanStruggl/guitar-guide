
  /* ================= HELP TAB ================= */
  var FAQ = [
    ["How long until I can play a song?", "<p>Most beginners play a simple song with three or four chords within 4 to 8 weeks of regular practice. This guide builds to that. The first week feels slow. That is normal.</p>"],
    ["How often and how long should I practice?", "<p>Fifteen to twenty minutes every day is better than one long session a week. Short sessions give your fingers time to adapt and keep your hands from getting too tired.</p>"],
    ["Do I need to read music?", "<p>No. Guitar players use chord diagrams and tab, which are explained in the Start tab. Both show where to put your fingers, and neither needs standard music notation.</p>"],
    ["Steel strings or nylon strings?", "<p>Steel strings are the usual choice for an acoustic guitar and give the bright, ringing sound heard in most pop and folk songs. Nylon strings are softer on the fingers and are found on classical guitars. Do not put steel strings on a guitar made for nylon, because the neck can be damaged.</p>"],
    ["Why do my fingers hurt?", "<p>Your fingertips are not used to pressing on thin strings. Soreness is normal for the first few weeks, and calluses build up as you keep playing. Keep sessions short, and stop if it is more than sore. Lighter strings, called light gauge or extra light, hurt less.</p>"],
    ["Why does my guitar keep going out of tune?", "<p>New strings stretch for a few days. Changes in temperature and humidity also move the pitch. Tune at the start of every session. If it goes out of tune within a minute of tuning, check that the strings are wound neatly around the pegs and that the pegs are not loose.</p>"],
    ["Should I take lessons?", "<p>You can learn the basics without them. A teacher helps most with technique, posture and staying motivated, even for a handful of lessons. Video lessons are a good middle option.</p>"],
    ["How do I know if my guitar is a good one to learn on?", "<p>The strings should sit fairly close to the fretboard, so pressing is not painful, and the guitar should stay in tune. A cheap guitar that is hard to press can make learning much harder. A music shop can adjust the setup of your guitar for a small fee.</p>"],
    ["How do I look after my guitar?", "<ul><li>Keep it in its case or on a stand, away from radiators, direct sun and damp rooms.</li><li>Wipe the strings with a dry cloth after playing to make them last longer.</li><li>Wash your hands before playing if you can. Dirt and sweat wear strings out.</li></ul>"],
    ["When should I change the strings?", "<p>Change them when they sound dull, feel rough, or will not stay in tune. For a beginner playing most days, about every two to three months is typical. A music shop can do it for you the first time, or you can follow a video for your guitar.</p>"],
    ["Why do the sounds here not sound like a real guitar?", "<p>They are made by your browser as a simple imitation of a plucked string. They are good for hearing pitch and rhythm, but your real guitar will sound richer. Always check your real strings with a tuner.</p>"]
  ];
  var TROUBLE = [
    ["A string buzzes", "<ul><li>Move your fingertip closer to the fret wire, but not on top of it.</li><li>Press a little harder, using the tip of the finger.</li><li>Use the String by string button in the Chords section to find which string is the problem.</li></ul>"],
    ["A string sounds muted or dead", "<ul><li>Another finger is probably touching it. Arch your fingers so only the tips touch the strings.</li><li>Keep your thumb behind the neck, not over the top.</li><li>Check that you are not leaning a finger on a string next to the one you press.</li></ul>"],
    ["My fingertips are sore", "<p>This is normal for the first two to three weeks. Practice in short sessions and rest when it hurts. The skin hardens as calluses form. If the pain is sharp, or you get blisters, take a day off.</p>"],
    ["My hand hurts or cramps", "<ul><li>You are probably pressing too hard. Press only until the note rings clearly.</li><li>Relax your shoulder, wrist and thumb.</li><li>Stop for a minute and shake out your hand. Take a break every 20 minutes.</li></ul>"],
    ["Changing chords is too slow", "<ul><li>This is the hardest part and it takes a few weeks. Use the Chord change counter and practice one pair of chords at a time.</li><li>Move all fingers at once. Look for fingers that stay in the same place between chords.</li><li>Play slowly. Speed comes later.</li></ul>"],
    ["The guitar will not stay in tune", "<ul><li>New strings need a few days to stretch. Pull them gently and retune several times.</li><li>Check that the strings are wound neatly on the pegs.</li><li>Tune at the start of every session.</li></ul>"],
    ["A string broke", "<p>Strings break from time to time. Buy a spare set, and replace the string, or ask a music shop to do it. Tune up slowly, and do not turn pegs past the right note.</p>"],
    ["My strumming sounds scratchy or messy", "<ul><li>Strum from the wrist, not the whole arm, and use lighter strokes.</li><li>Hold the pick firmly enough that it does not turn, with only the tip showing.</li><li>Practice on one muted chord with the Rhythm basics metronome before adding chord changes.</li></ul>"],
    ["The guitar sounds thin or dull", "<p>Strum over the sound hole, not near the neck. Check each string for buzzing or muting, and tune up. If the strings are old, the sound will be dull. New strings help.</p>"],
    ["I keep losing the beat", "<ul><li>Count out loud and tap your foot.</li><li>Use the metronome, and slow it down until you can keep up easily.</li><li>If you miss a chord change, keep strumming and rejoin on the next one.</li></ul>"]
  ];
  var GLOSS = [
    ["Acoustic guitar", "A guitar with a hollow body that makes its own sound without an amplifier."],
    ["Barre chord", "A chord where one finger presses across all the strings at one fret."],
    ["Beat", "One pulse of the music. The thing you tap your foot to."],
    ["Bpm", "Beats per minute. How fast the music goes."],
    ["Bridge", "The piece on the body where the strings are held down."],
    ["Capo", "A clamp that goes across the neck and raises the pitch of every open string."],
    ["Chord", "Three or more notes played at the same time."],
    ["Chord chart", "A diagram showing the finger positions for a chord."],
    ["Fingerpicking", "Playing the strings one at a time with your fingers instead of a pick."],
    ["Flat (b)", "One fret lower than a note. Also used to describe a string that is too low in pitch."],
    ["Fret", "The metal bar across the neck, and also the space between two bars. Frets are counted from the headstock."],
    ["Fretboard", "The front of the neck, where you press the strings."],
    ["Fretting hand", "The hand that presses the strings. Usually the left hand."],
    ["Headstock", "The top of the neck, where the tuning pegs are."],
    ["Intonation", "How accurate the notes are all the way up the neck."],
    ["Key", "The group of notes and chords a song is built around."],
    ["Minor", "A chord or scale that usually sounds darker or sadder."],
    ["Major", "A chord or scale that usually sounds bright and open."],
    ["Nut", "The small ridge at the top of the neck that holds the strings in place."],
    ["Octave", "The distance from one note to the same note higher or lower. On a guitar this is 12 frets."],
    ["Open string", "A string played without pressing any fret."],
    ["Pick (plectrum)", "A small piece of plastic used to strike the strings."],
    ["Progression", "A series of chords played in order."],
    ["Riff", "A short, memorable pattern of notes that repeats."],
    ["Sharp (#)", "One fret higher than a note. Also used to describe a string that is too high in pitch."],
    ["Sound hole", "The round hole in the guitar body."],
    ["Strum", "Sweeping the pick or fingers across several strings."],
    ["Tab (tablature)", "A way of writing music for guitar. Lines are strings, numbers are frets."],
    ["Tempo", "The speed of the music."],
    ["Tuning peg", "The knob on the headstock you turn to change a string's pitch."],
    ["Standard tuning", "The usual tuning of the six strings: E A D G B E, from thickest to thinnest."],
    ["Semitone (half step)", "The distance between two neighboring frets."]
  ];
  GLOSS.sort(function (a, b) { return a[0].toLowerCase() < b[0].toLowerCase() ? -1 : 1; });
  function accHtml(list) {
    return list.map(function (x) { return '<details><summary><h3>' + x[0] + '</h3></summary><div class="ans">' + x[1] + '</div></details>'; }).join("");
  }
  $("faqList").innerHTML = accHtml(FAQ);
  $("troubleList").innerHTML = accHtml(TROUBLE);
  function glossShow() {
    var q = $("glossFind").value.trim().toLowerCase(), n = 0, h = "";
    GLOSS.forEach(function (g) {
      if (!q || g[0].toLowerCase().indexOf(q) > -1 || g[1].toLowerCase().indexOf(q) > -1) { n++; h += "<div><dt>" + g[0] + "</dt><dd>" + g[1] + "</dd></div>"; }
    });
    $("glossList").innerHTML = h; $("glossNone").hidden = n > 0;
  }
  $("glossFind").addEventListener("input", glossShow);
  glossShow();
