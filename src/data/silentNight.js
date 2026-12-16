// "Silent Night" (Franz Xaver Gruber, 1818, public domain): its melody as [note, beats] in 3/4, and one chord a bar.
// Notes are semitones from middle C (0 = C4); chords are their notes the same way.
export const SILENT_NIGHT = {
  melody: [
    [7, 1.5], [9, 0.5], [7, 1], [4, 3], [7, 1.5], [9, 0.5], [7, 1], [4, 3],
    [14, 2], [14, 1], [11, 3], [12, 2], [12, 1], [7, 3],
    [9, 2], [9, 1], [12, 1.5], [11, 0.5], [9, 1], [7, 1.5], [9, 0.5], [7, 1], [4, 3],
    [9, 2], [9, 1], [12, 1.5], [11, 0.5], [9, 1], [7, 1.5], [9, 0.5], [7, 1], [4, 3],
    [14, 2], [14, 1], [17, 1.5], [14, 0.5], [11, 1], [12, 3], [16, 3],
    [12, 1.5], [7, 0.5], [4, 1], [7, 1.5], [5, 0.5], [2, 1], [0, 6],
  ],
  beatsPerBar: 3,
  chords: [
    "C", "C", "C", "C", "G7", "G7", "C", "C", "F", "F", "C", "C",
    "F", "F", "C", "C", "G7", "G7", "C", "C", "C", "G7", "C", "C",
  ],
  chordNotes: { C: [-12, -5, 4], F: [-7, -3, 0], G7: [-17, -1, 5] },
};
