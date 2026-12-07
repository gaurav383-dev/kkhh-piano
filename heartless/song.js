// Heartless (Descendants: Wicked Wonderland, 2026): two parts of the official audio (youtube QhEqUWDDY40). Right hand.
// Part A = 0:00–0:18 (the song's opening line, sung low, written an octave higher here); Part B = 0:30–0:50 (chorus).
// Transcribed 2026-12-07 from the separated vocal track (demucs). The song is about 77 bpm; written at 155 so most
// notes are eighths. Key D minor, but no B is used, so white keys only and no key signature. ABC conventions: L:1/8, c = C5, "-" ties.
// No lyrics are printed (only short cues); the line under the notes is the letter names.
(function () {
  const LINES = [
    { part: "A", say: "We were friends…", open: "|", close: "|", label: "Part A",
      bars: ["z F G A5", "z F G A5"] },
    { part: "A", say: "How could I've ever known…", open: "|", close: "|",
      bars: ["z4 F G3", "G2 G G F4"] },
    { part: "A", say: "…that it would go…", open: "|", close: "|",
      bars: ["F F G A3 z2", "z F G A3 z2"] },
    { part: "A", say: "…this way, this way", open: "|", close: "||",
      bars: ["c2 G3 z3", "c2 G3 F z2"] },
    { part: "B", say: "You're so heartless…", open: "|", close: "|", label: "Part B",
      bars: ["F3 F", "G2 G z G A F F-"] },
    { part: "B", say: "…", open: "|", close: "|",
      bars: ["F z3 F G E E-", "E z2 A A A2 A"] },
    { part: "B", say: "…", open: "|", close: "|",
      bars: ["c2 G3 F z2", "z2 F G G A F F-"] },
    { part: "B", say: "…", open: "|", close: "|",
      bars: ["F z3 F G E E-", "E2 D2 F E D2-"] },
    { part: "B", say: "…", open: "|", close: "|",
      bars: ["D C D3 D z2", "F F G2 A2 F2"] },
    { part: "B", say: "…you're heartless", open: "|", close: "|]",
      bars: ["z D2 G2 z3", "D E2 E E E3", "E D E F E D3"] },
  ];
  const MIDI = { C: 60, D: 62, E: 64, F: 65, G: 67, A: 69, c: 72 };
  const NAME = { C: "C", D: "D", E: "E", F: "F", G: "G", A: "A", c: "C+" };
  const ORDER = { all: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], A: [0, 1, 2, 3], B: [4, 5, 6, 7, 8, 9] };
  const WHITES = [57, 59, 60, 62, 64, 65, 67, 69, 71, 72, 74];
  const KEY_LABELS = { 57: "A−", 59: "B−" };

  // tokens: every written note/rest (one per drawn element). presses: tied notes merged into one key press.
  // A note tied over from the previous line becomes a silent "hold" press, so each line starts on a new key.
  let carry = null;
  LINES.forEach((line, li) => {
    line.index = li;
    line.tokens = [];
    line.bars.forEach(bar => bar.trim().split(/\s+/).forEach(chunk => {
      const toks = chunk.match(/[zA-Ga-g],?\d*\/?-?/g) || [];
      if (toks.join("") !== chunk) throw new Error("Bad chunk " + chunk);
      toks.forEach(t => {
        const m = t.match(/^([zA-Ga-g],?)(\d*)(\/?)(-?)$/);
        const len = (m[2] ? +m[2] : 1) * (m[3] ? 0.5 : 1);
        if (m[1] !== "z" && !(m[1] in MIDI)) throw new Error("Unknown note " + m[1]);
        line.tokens.push(m[1] === "z" ? { pitch: null, len } :
          { pitch: MIDI[m[1]], len, name: NAME[m[1]], tie: m[4] === "-" });
      });
    }));
    line.presses = [];
    let tiedFrom = null;
    line.tokens.forEach((t, j) => {
      if (carry) { // continuation of a note tied over the line break
        t.carried = true;
        line.presses.push({ pitch: null, hold: carry, len: t.len, tokenIdx: [j] });
        if (!t.tie) carry = null;
        return;
      }
      if (tiedFrom) { t.carried = true; tiedFrom.len += t.len; tiedFrom.tokenIdx.push(j); tiedFrom = t.tie ? tiedFrom : null; return; }
      if (!t.pitch) { line.presses.push({ pitch: null, len: t.len, tokenIdx: [j] }); return; }
      const p = { pitch: t.pitch, name: t.name, len: t.len, tokenIdx: [j] };
      line.presses.push(p);
      if (t.tie) tiedFrom = p;
    });
    carry = tiedFrom ? tiedFrom.pitch : null;
    line.notes = line.presses.filter(p => p.pitch);
  });

  function buildAbc() {
    let abc = "X:1\nT:\nM:4/4\nL:1/8\nK:C\n%%stretchlast 1\n";
    let i = 0;
    while (i < LINES.length) {
      const group = [LINES[i]];
      while (group[group.length - 1].joinNext) group.push(LINES[++i]);
      i++;
      let music = "", names = [];
      group.forEach(line => {
        const bars = line.bars.slice();
        if (line.label) bars[0] = '"^' + line.label + '"' + bars[0];
        music += (line.open ? line.open + " " : "") + bars.join(" | ") + " " + line.close + " ";
        line.tokens.forEach(t => { if (t.pitch) names.push(t.carried ? "*" : t.name); });
      });
      abc += music.trim() + "\nw: " + names.join(" ") + "\n";
    }
    return abc;
  }

  window.SONG = { LINES, ORDER, MIDI, WHITES, KEY_LABELS, buildAbc, ORIGINAL_BPM: 155,
    midiName: m => ["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"][((m % 12) + 12) % 12] };
})();
