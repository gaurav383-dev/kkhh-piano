// Never Enough (The Greatest Showman, 2017): first chorus, 1:05–1:39 of the Atlantic Notes easy piano tutorial
// (youtube 9EF06vS3lkg). Right hand. Transcribed 2026-11-30 from the tutorial audio (64 bpm in the video; written at
// 128 so most notes are eighths). Key A-flat major: every B, E and A is flat (black key).
// ABC conventions: L:1/8, K:Ab, B, = the B-flat below middle C, c = C5, "3/" = dotted eighth, "-" ties.
(function () {
  const LINES = [
    { part: "A", say: "All the shine…", open: "|", close: "|", label: "Part A",
      bars: ["E A A A4 E", "E2 C2 C B,3"] },
    { part: "A", say: "All the stars…", open: "|", close: "|",
      bars: ["B G G2 G3 E", "G2 G E G2 A2"] },
    { part: "A", say: "Will never be enough…", open: "|", close: "|",
      bars: ["B3 c F3 E", "F A7"] },
    { part: "A", say: "…never be enough", open: "|", close: "|",
      bars: ["B3 c F3 E", "F A7"] },
    { part: "B", say: "Towers of gold…", open: "|", close: "|", label: "Part B",
      bars: ["A2 E E3 C2", "C2 C2 C B, B, A"] },
    { part: "B", say: "These hands could hold…", open: "|", close: "|",
      bars: ["G3 F G3 F", "G3 F G A3"] },
    { part: "B", say: "Never be enough…", open: "|", close: "|",
      bars: ["B3 c F3 E", "F A7"] },
    { part: "B", say: "…never be enough, for me", open: "|", close: "|]",
      bars: ["B3 c F3 E", "F B7-", "B6 A A-", "A4 z4"] },
  ];
  const MIDI = { "B,": 58, C: 60, E: 63, F: 65, G: 67, A: 68, B: 70, c: 72 };
  const NAME = { "B,": "B♭−", C: "C", E: "E♭", F: "F", G: "G", A: "A♭", B: "B♭", c: "C+" };
  const ORDER = { all: [0, 1, 2, 3, 4, 5, 6, 7], A: [0, 1, 2, 3], B: [4, 5, 6, 7] };
  const WHITES = [57, 59, 60, 62, 64, 65, 67, 69, 71, 72, 74];
  const KEY_LABELS = { 57: "A−", 59: "B−", 58: "B♭", 63: "E♭", 68: "A♭", 70: "B♭" };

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
    let abc = "X:1\nT:\nM:4/4\nL:1/8\nK:Ab\n%%stretchlast 1\n";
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

  window.SONG = { LINES, ORDER, MIDI, WHITES, KEY_LABELS, buildAbc, ORIGINAL_BPM: 128,
    midiName: m => ["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"][((m % 12) + 12) % 12] };
})();
