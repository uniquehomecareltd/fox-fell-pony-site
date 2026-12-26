import { db, dressageTestsTable, dressageTestMovementsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { logger } from "./logger";

const DRESSAGE_TESTS = [
  { name: "Prelim 1",           level: "preliminary" as const, description: "First steps in the arena — walk, working trot, 20m circles and a simple change of rein.", totalMovements: 14, maxScore: 140 },
  { name: "Prelim 2",           level: "preliminary" as const, description: "Walk and working trot with a free walk on a long rein across the diagonal. Establishes rhythm and relaxation.", totalMovements: 15, maxScore: 150 },
  { name: "Prelim 7",           level: "preliminary" as const, description: "Centre-line entry, 20m circles both ways, canter on both reins and a change of rein in working trot.", totalMovements: 16, maxScore: 160 },
  { name: "Preliminary A",      level: "preliminary" as const, description: "Gentle ridden test in walk and working trot with 20m circles and changes of rein. A good first test.", totalMovements: 16, maxScore: 160 },
  { name: "Preliminary B",      level: "preliminary" as const, description: "Walk and working trot with a short canter on both reins, building rhythm and accuracy.", totalMovements: 17, maxScore: 170 },
  { name: "Novice 24",          level: "novice" as const, description: "Canter on both reins, 15m circles, a free walk and lengthened trot strides — the classic introductory novice test.", totalMovements: 18, maxScore: 180 },
  { name: "Novice A",           level: "novice" as const, description: "Introduces canter on both reins, 15m circles and lengthened strides in trot.", totalMovements: 18, maxScore: 180 },
  { name: "Novice B",           level: "novice" as const, description: "Both canters, 15m circles and two lengthened trot diagonals asking for greater suppleness.", totalMovements: 19, maxScore: 190 },
  { name: "Novice 30",          level: "novice" as const, description: "Tests regularity of the canter and quality of trot lengthenings with 10m circles on both reins.", totalMovements: 20, maxScore: 200 },
  { name: "Novice 34",          level: "novice" as const, description: "10m trot circles, both canters, two lengthened diagonals and a free walk — a thorough novice programme.", totalMovements: 19, maxScore: 190 },
  { name: "Elementary 42",      level: "elementary" as const, description: "Counter-canter loop, rein-back, medium trot and 10m trot circles for more established combinations.", totalMovements: 21, maxScore: 210 },
  { name: "Elementary 49",      level: "elementary" as const, description: "Leg-yield from centre line, counter-canter loop and medium trot and canter throughout.", totalMovements: 22, maxScore: 220 },
  { name: "Medium 66",          level: "medium" as const, description: "Full half-pass sequences in trot and canter, extended paces, collected walk and half-pirouette preparation.", totalMovements: 25, maxScore: 250 },
  { name: "Advanced Medium 92", level: "advanced" as const, description: "Flying changes, shoulder-in, half-pass both reins and collected canter — the gateway to advanced work.", totalMovements: 26, maxScore: 260 },
];

// ── Prelim 1 ──────────────────────────────────────────────────────────────────
const PRELIM_1_MOVEMENTS = [
  { orderIndex: 1,  marker: "A",              instruction: "Enter in working trot. X – Halt. Salute. Proceed in working trot.",         maxMarks: 10, coefficient: 1, directive: "Straightness on the centre line. Square, immobile halt. Prompt, forward departure." },
  { orderIndex: 2,  marker: "C",              instruction: "Track right.",                                                               maxMarks: 10, coefficient: 1, directive: "Smooth turn with consistent bend. Rhythm maintained through the corner." },
  { orderIndex: 3,  marker: "A",              instruction: "20m circle right in working trot.",                                          maxMarks: 10, coefficient: 1, directive: "Accurate shape and size. Consistent inside bend. Regular rhythm throughout." },
  { orderIndex: 4,  marker: "FXH",            instruction: "Change the rein in working trot.",                                           maxMarks: 10, coefficient: 1, directive: "Straightness across the diagonal. Rhythm maintained. Smooth change of bend at H." },
  { orderIndex: 5,  marker: "A",              instruction: "20m circle left in working trot.",                                           maxMarks: 10, coefficient: 1, directive: "Accurate shape and size. Even bend. Compare suppleness with right rein." },
  { orderIndex: 6,  marker: "Between E & H",  instruction: "Working walk.",                                                              maxMarks: 10, coefficient: 1, directive: "Clear, prompt downward transition. Active, marching four-beat walk with overtrack." },
  { orderIndex: 7,  marker: "MXK",            instruction: "Free walk on a long rein.",                                                  maxMarks: 10, coefficient: 1, directive: "Horse stretches forward and down. Long, relaxed strides. Straightness across the diagonal." },
  { orderIndex: 8,  marker: "K",              instruction: "Shorten reins. Working trot.",                                               maxMarks: 10, coefficient: 1, directive: "Prompt, forward upward transition. Horse picks up the contact without tension." },
  { orderIndex: 9,  marker: "A",              instruction: "Down the centre line. C – Track left.",                                      maxMarks: 10, coefficient: 1, directive: "Accurate turn onto centre line. Straightness maintained. Smooth turn at C." },
  { orderIndex: 10, marker: "E",              instruction: "Working canter left. 20m circle at A.",                                      maxMarks: 10, coefficient: 1, directive: "Strike-off on the correct lead. Balanced, forward canter. Accurate 20m circle at A." },
  { orderIndex: 11, marker: "Between A & F",  instruction: "Working trot.",                                                              maxMarks: 10, coefficient: 1, directive: "Smooth, balanced trot transition. Horse stays uphill without falling onto the forehand." },
  { orderIndex: 12, marker: "K",              instruction: "Working canter right. 20m circle at C.",                                     maxMarks: 10, coefficient: 1, directive: "Strike-off on the correct lead. Compare quality with left rein. Accurate 20m circle at C." },
  { orderIndex: 13, marker: "Between C & M",  instruction: "Working trot.",                                                              maxMarks: 10, coefficient: 1, directive: "Smooth, balanced trot transition. Rhythm re-established promptly." },
  { orderIndex: 14, marker: "A",              instruction: "Down the centre line. G – Halt. Salute.",                                    maxMarks: 10, coefficient: 1, directive: "Accurate, straight centre line. Square, immobile halt at G. Horse on the bit throughout." },
];

// ── Prelim 2 ──────────────────────────────────────────────────────────────────
const PRELIM_2_MOVEMENTS = [
  { orderIndex: 1,  marker: "A",              instruction: "Enter in working trot. X – Halt. Salute. Proceed in working trot.",         maxMarks: 10, coefficient: 1, directive: "Straightness on the centre line. Square, immobile halt. Prompt, forward departure." },
  { orderIndex: 2,  marker: "C",              instruction: "Track left.",                                                                maxMarks: 10, coefficient: 1, directive: "Smooth turn. Consistent bend and rhythm through the corner." },
  { orderIndex: 3,  marker: "E",              instruction: "20m circle left in working trot.",                                          maxMarks: 10, coefficient: 1, directive: "Accurate shape and size. Consistent inside bend. Regular rhythm." },
  { orderIndex: 4,  marker: "KXM",            instruction: "Change the rein in working trot.",                                           maxMarks: 10, coefficient: 1, directive: "Straightness across the diagonal. Rhythm maintained. Smooth change of bend at M." },
  { orderIndex: 5,  marker: "C",              instruction: "Track right.",                                                               maxMarks: 10, coefficient: 1, directive: "Smooth turn with inside bend. Rhythm maintained." },
  { orderIndex: 6,  marker: "B",              instruction: "20m circle right in working trot.",                                          maxMarks: 10, coefficient: 1, directive: "Accurate shape and size. Consistent inside bend. Compare suppleness with left rein." },
  { orderIndex: 7,  marker: "Between F & B",  instruction: "Working walk.",                                                              maxMarks: 10, coefficient: 1, directive: "Clear, prompt downward transition. Active, marching four-beat walk." },
  { orderIndex: 8,  marker: "HXF",            instruction: "Free walk on a long rein.",                                                  maxMarks: 10, coefficient: 1, directive: "Horse stretches forward and down seeking the contact. Long strides. Straightness across the diagonal." },
  { orderIndex: 9,  marker: "A",              instruction: "Shorten reins. Working trot.",                                               maxMarks: 10, coefficient: 1, directive: "Prompt upward transition. Horse picks up contact without resistance." },
  { orderIndex: 10, marker: "Between A & K",  instruction: "Working canter right. 20m circle at C.",                                    maxMarks: 10, coefficient: 1, directive: "Strike-off on the correct lead. Balanced, forward canter. Accurate 20m circle at C." },
  { orderIndex: 11, marker: "Between M & B",  instruction: "Working trot.",                                                              maxMarks: 10, coefficient: 1, directive: "Smooth, balanced downward transition. Rhythm re-established promptly." },
  { orderIndex: 12, marker: "KXM",            instruction: "Change the rein in working trot.",                                           maxMarks: 10, coefficient: 1, directive: "Straightness across the diagonal. Rhythm and balance maintained." },
  { orderIndex: 13, marker: "Between C & H",  instruction: "Working canter left. 20m circle at A.",                                     maxMarks: 10, coefficient: 1, directive: "Strike-off on the correct lead. Compare quality with right rein. Accurate 20m circle at A." },
  { orderIndex: 14, marker: "Between A & F",  instruction: "Working trot.",                                                              maxMarks: 10, coefficient: 1, directive: "Smooth, balanced downward transition. Horse stays straight." },
  { orderIndex: 15, marker: "A",              instruction: "Down the centre line. G – Halt. Salute.",                                    maxMarks: 10, coefficient: 1, directive: "Accurate, straight centre line. Square, immobile halt at G." },
];

// ── Prelim 7 ──────────────────────────────────────────────────────────────────
const PRELIM_7_MOVEMENTS = [
  { orderIndex: 1,  marker: "A",              instruction: "Enter in working trot. X – Halt. Salute. Proceed in working trot.",         maxMarks: 10, coefficient: 1, directive: "Straightness on the centre line. Square, immobile halt. Prompt, forward departure." },
  { orderIndex: 2,  marker: "C",              instruction: "Track left.",                                                                maxMarks: 10, coefficient: 1, directive: "Smooth turn. Consistent bend maintained through the corner." },
  { orderIndex: 3,  marker: "Between E & H",  instruction: "Working walk.",                                                              maxMarks: 10, coefficient: 1, directive: "Clear, prompt downward transition. Active, four-beat marching walk." },
  { orderIndex: 4,  marker: "MXK",            instruction: "Free walk on a long rein.",                                                  maxMarks: 10, coefficient: 1, directive: "Horse stretches forward and down into the contact. Long, relaxed strides. Straightness across the diagonal." },
  { orderIndex: 5,  marker: "K",              instruction: "Shorten reins. Working trot.",                                               maxMarks: 10, coefficient: 1, directive: "Prompt upward transition. Horse seeks the contact without tension." },
  { orderIndex: 6,  marker: "A",              instruction: "20m circle right in working trot.",                                          maxMarks: 10, coefficient: 1, directive: "Accurate shape and size. Consistent inside bend and rhythm." },
  { orderIndex: 7,  marker: "Between F & B",  instruction: "Working canter right.",                                                      maxMarks: 10, coefficient: 1, directive: "Strike-off on the correct lead. Balanced, forward canter. Correct bend throughout." },
  { orderIndex: 8,  marker: "C",              instruction: "20m circle right in working canter.",                                        maxMarks: 10, coefficient: 1, directive: "Regular three-beat canter. Accurate circle shape. Horse stays balanced and forward." },
  { orderIndex: 9,  marker: "Between H & E",  instruction: "Working trot.",                                                              maxMarks: 10, coefficient: 1, directive: "Smooth, balanced downward transition. Rhythm re-established promptly." },
  { orderIndex: 10, marker: "A",              instruction: "20m circle left in working trot.",                                           maxMarks: 10, coefficient: 1, directive: "Accurate shape and size. Compare quality and bend with right rein." },
  { orderIndex: 11, marker: "Between K & E",  instruction: "Working canter left.",                                                       maxMarks: 10, coefficient: 1, directive: "Strike-off on the correct lead. Compare quality with right rein canter." },
  { orderIndex: 12, marker: "A",              instruction: "20m circle left in working canter.",                                         maxMarks: 10, coefficient: 1, directive: "Regular three-beat canter. Accurate circle. Consistent bend." },
  { orderIndex: 13, marker: "Between F & B",  instruction: "Working trot.",                                                              maxMarks: 10, coefficient: 1, directive: "Smooth, balanced downward transition. Horse stays straight." },
  { orderIndex: 14, marker: "HXF",            instruction: "Change the rein in working trot.",                                           maxMarks: 10, coefficient: 1, directive: "Straightness across the diagonal. Rhythm maintained. Smooth change of bend at F." },
  { orderIndex: 15, marker: "A",              instruction: "Down the centre line.",                                                      maxMarks: 10, coefficient: 1, directive: "Accurate turn onto centre line. Straightness maintained to G." },
  { orderIndex: 16, marker: "G",              instruction: "Halt. Salute.",                                                              maxMarks: 10, coefficient: 1, directive: "Square, immobile halt. Horse on the bit. Correct salute." },
];

// ── Prelim 12 ─────────────────────────────────────────────────────────────────
const PRELIM_12_MOVEMENTS = [
  { orderIndex: 1,  marker: "A",              instruction: "Enter in working trot. X – Halt. Salute. Proceed in working trot.",         maxMarks: 10, coefficient: 1, directive: "Straightness on the centre line. Square, immobile halt. Prompt departure." },
  { orderIndex: 2,  marker: "C",              instruction: "Track right.",                                                               maxMarks: 10, coefficient: 1, directive: "Smooth turn. Consistent inside bend and rhythm through the corner." },
  { orderIndex: 3,  marker: "A",              instruction: "20m circle right in working trot.",                                          maxMarks: 10, coefficient: 1, directive: "Accurate shape and size. Consistent inside bend. Regular rhythm." },
  { orderIndex: 4,  marker: "FXH",            instruction: "Change the rein in working trot.",                                           maxMarks: 10, coefficient: 1, directive: "Straightness across the diagonal. Rhythm maintained. Smooth change of bend at H." },
  { orderIndex: 5,  marker: "C",              instruction: "20m circle left in working trot.",                                           maxMarks: 10, coefficient: 1, directive: "Accurate shape and size. Compare suppleness with right rein." },
  { orderIndex: 6,  marker: "HXF",            instruction: "Change the rein in working trot.",                                           maxMarks: 10, coefficient: 1, directive: "Straightness across the diagonal. Rhythm and balance maintained." },
  { orderIndex: 7,  marker: "A",              instruction: "Down the centre line. X – Halt, 3 seconds. Proceed in working trot. C – Track right.",  maxMarks: 10, coefficient: 1, directive: "Accurate turn. Square halt at X. Horse stands quietly. Prompt forward departure." },
  { orderIndex: 8,  marker: "Between E & H",  instruction: "Working walk.",                                                              maxMarks: 10, coefficient: 1, directive: "Clear, prompt downward transition. Active, four-beat marching walk with overtrack." },
  { orderIndex: 9,  marker: "MXK",            instruction: "Free walk on a long rein.",                                                  maxMarks: 10, coefficient: 1, directive: "Horse stretches forward and down. Long, relaxed strides. Straightness across the diagonal." },
  { orderIndex: 10, marker: "K",              instruction: "Shorten reins. Working trot.",                                               maxMarks: 10, coefficient: 1, directive: "Prompt upward transition. Horse picks up the contact without resistance." },
  { orderIndex: 11, marker: "A",              instruction: "20m circle right in working trot.",                                          maxMarks: 10, coefficient: 1, directive: "Accurate shape and size. Consistent inside bend. Rhythm maintained." },
  { orderIndex: 12, marker: "Between F & B",  instruction: "Working canter right.",                                                      maxMarks: 10, coefficient: 1, directive: "Strike-off on the correct lead from trot. Balanced, forward canter." },
  { orderIndex: 13, marker: "C",              instruction: "20m circle right in working canter.",                                        maxMarks: 10, coefficient: 1, directive: "Regular three-beat canter. Accurate 20m circle shape. Horse stays balanced." },
  { orderIndex: 14, marker: "Between M & E",  instruction: "Working trot.",                                                              maxMarks: 10, coefficient: 1, directive: "Smooth, balanced downward transition. Rhythm re-established promptly." },
  { orderIndex: 15, marker: "HXF",            instruction: "Change the rein in working trot.",                                           maxMarks: 10, coefficient: 1, directive: "Straightness across the diagonal. Rhythm and balance maintained." },
  { orderIndex: 16, marker: "Between A & F",  instruction: "Working canter left.",                                                       maxMarks: 10, coefficient: 1, directive: "Strike-off on the correct lead. Compare quality with right rein." },
  { orderIndex: 17, marker: "A",              instruction: "20m circle left in working canter.",                                         maxMarks: 10, coefficient: 1, directive: "Regular three-beat canter. Accurate 20m circle. Consistent bend." },
  { orderIndex: 18, marker: "Between F & B",  instruction: "Working trot.",                                                              maxMarks: 10, coefficient: 1, directive: "Smooth, balanced downward transition. Horse stays straight." },
  { orderIndex: 19, marker: "A",              instruction: "Down the centre line.",                                                      maxMarks: 10, coefficient: 1, directive: "Accurate turn. Straightness maintained to G." },
  { orderIndex: 20, marker: "G",              instruction: "Halt. Salute.",                                                              maxMarks: 10, coefficient: 1, directive: "Square, immobile halt. Horse on the bit throughout." },
];

// ── Preliminary A ─────────────────────────────────────────────────────────────
const PRELIMINARY_A_MOVEMENTS = [
  { orderIndex: 1,  marker: "A",              instruction: "Enter in working trot. X – Halt. Salute. Proceed in working trot.",         maxMarks: 10, coefficient: 1, directive: "Straightness on centre line. Square, immobile halt. Prompt, forward departure." },
  { orderIndex: 2,  marker: "C",              instruction: "Track right.",                                                               maxMarks: 10, coefficient: 1, directive: "Smooth turn with bend. Rhythm maintained." },
  { orderIndex: 3,  marker: "A",              instruction: "20m circle right in working trot.",                                          maxMarks: 10, coefficient: 1, directive: "Accurate shape and size. Consistent inside bend. Regular rhythm." },
  { orderIndex: 4,  marker: "FXH",            instruction: "Change the rein in working trot.",                                           maxMarks: 10, coefficient: 1, directive: "Straightness across the diagonal. Smooth change of bend at H." },
  { orderIndex: 5,  marker: "A",              instruction: "20m circle left in working trot.",                                           maxMarks: 10, coefficient: 1, directive: "Accurate shape and size. Compare suppleness with right rein." },
  { orderIndex: 6,  marker: "E",              instruction: "Turn left.",                                                                 maxMarks: 10, coefficient: 1, directive: "Accurate turn at E. Straightness through the school. Smooth turn at B." },
  { orderIndex: 7,  marker: "Between B & F",  instruction: "Working walk.",                                                              maxMarks: 10, coefficient: 1, directive: "Clear, prompt downward transition. Active, marching four-beat walk." },
  { orderIndex: 8,  marker: "KXM",            instruction: "Free walk on a long rein.",                                                  maxMarks: 10, coefficient: 1, directive: "Horse stretches forward and down. Long, relaxed strides. Straightness across the diagonal." },
  { orderIndex: 9,  marker: "M",              instruction: "Shorten reins. Working trot.",                                               maxMarks: 10, coefficient: 1, directive: "Prompt upward transition. Horse seeks the contact without resistance." },
  { orderIndex: 10, marker: "C",              instruction: "Track left. B – 20m circle left in working trot.",                           maxMarks: 10, coefficient: 1, directive: "Smooth turn at C. Accurate 20m circle at B with consistent inside bend." },
  { orderIndex: 11, marker: "E",              instruction: "Turn right.",                                                                maxMarks: 10, coefficient: 1, directive: "Accurate turn. Straightness maintained to A." },
  { orderIndex: 12, marker: "A",              instruction: "20m circle right in working trot.",                                          maxMarks: 10, coefficient: 1, directive: "Accurate shape and size. Compare quality and bend with left rein." },
  { orderIndex: 13, marker: "HXF",            instruction: "Change the rein in working trot.",                                           maxMarks: 10, coefficient: 1, directive: "Straightness across the diagonal. Smooth change of bend at F." },
  { orderIndex: 14, marker: "A",              instruction: "Down the centre line.",                                                      maxMarks: 10, coefficient: 1, directive: "Accurate turn. Straightness maintained on the centre line." },
  { orderIndex: 15, marker: "X",              instruction: "Halt. Remain halted 4 seconds. Proceed in working trot.",                    maxMarks: 10, coefficient: 1, directive: "Square, immobile halt. Horse stands quietly. Prompt, forward departure." },
  { orderIndex: 16, marker: "G",              instruction: "Halt. Salute.",                                                              maxMarks: 10, coefficient: 1, directive: "Square, immobile halt at G. Horse on the bit. Correct salute." },
];

// ── Preliminary B ─────────────────────────────────────────────────────────────
const PRELIMINARY_B_MOVEMENTS = [
  { orderIndex: 1,  marker: "A",              instruction: "Enter in working trot. X – Halt. Salute. Proceed in working trot.",         maxMarks: 10, coefficient: 1, directive: "Straightness on centre line. Square, immobile halt. Prompt, forward departure." },
  { orderIndex: 2,  marker: "C",              instruction: "Track right.",                                                               maxMarks: 10, coefficient: 1, directive: "Smooth turn with inside bend. Rhythm maintained." },
  { orderIndex: 3,  marker: "A",              instruction: "20m circle right in working trot.",                                          maxMarks: 10, coefficient: 1, directive: "Accurate shape and size. Consistent inside bend. Regular rhythm." },
  { orderIndex: 4,  marker: "FXH",            instruction: "Change the rein in working trot.",                                           maxMarks: 10, coefficient: 1, directive: "Straightness across the diagonal. Rhythm maintained. Smooth change of bend at H." },
  { orderIndex: 5,  marker: "A",              instruction: "20m circle left in working trot.",                                           maxMarks: 10, coefficient: 1, directive: "Accurate shape and size. Compare suppleness with right rein." },
  { orderIndex: 6,  marker: "Between E & H",  instruction: "Working walk.",                                                              maxMarks: 10, coefficient: 1, directive: "Clear, prompt downward transition. Active, marching four-beat walk." },
  { orderIndex: 7,  marker: "MXK",            instruction: "Free walk on a long rein.",                                                  maxMarks: 10, coefficient: 1, directive: "Horse stretches forward and down. Long, relaxed strides. Straightness across the diagonal." },
  { orderIndex: 8,  marker: "K",              instruction: "Shorten reins. Working trot.",                                               maxMarks: 10, coefficient: 1, directive: "Prompt upward transition. Horse picks up contact without resistance." },
  { orderIndex: 9,  marker: "A",              instruction: "Down the centre line. C – Track left.",                                      maxMarks: 10, coefficient: 1, directive: "Accurate turn onto centre line. Straightness maintained. Smooth turn at C." },
  { orderIndex: 10, marker: "E",              instruction: "20m circle left in working trot.",                                           maxMarks: 10, coefficient: 1, directive: "Accurate shape and size. Consistent bend. Rhythm maintained." },
  { orderIndex: 11, marker: "K",              instruction: "Working canter right. 20m circle at A.",                                     maxMarks: 10, coefficient: 1, directive: "Strike-off on the correct lead. Balanced, forward canter. Accurate 20m circle at A." },
  { orderIndex: 12, marker: "Between A & F",  instruction: "Working trot.",                                                              maxMarks: 10, coefficient: 1, directive: "Smooth, balanced downward transition. Horse stays uphill." },
  { orderIndex: 13, marker: "FXH",            instruction: "Change the rein in working trot.",                                           maxMarks: 10, coefficient: 1, directive: "Straightness across the diagonal. Smooth change of bend at H." },
  { orderIndex: 14, marker: "H",              instruction: "Working canter left. 20m circle at C.",                                      maxMarks: 10, coefficient: 1, directive: "Strike-off on the correct lead. Compare quality with right rein. Accurate 20m circle at C." },
  { orderIndex: 15, marker: "Between C & M",  instruction: "Working trot.",                                                              maxMarks: 10, coefficient: 1, directive: "Smooth, balanced downward transition. Rhythm promptly re-established." },
  { orderIndex: 16, marker: "A",              instruction: "Down the centre line.",                                                      maxMarks: 10, coefficient: 1, directive: "Accurate turn. Straightness maintained to G." },
  { orderIndex: 17, marker: "G",              instruction: "Halt. Salute.",                                                              maxMarks: 10, coefficient: 1, directive: "Square, immobile halt. Horse on the bit. Correct salute." },
];

// ── Novice 24 ─────────────────────────────────────────────────────────────────
const NOVICE_24_MOVEMENTS = [
  { orderIndex: 1,  marker: "A",              instruction: "Enter in working trot. X – Halt. Salute. Proceed in working trot.",         maxMarks: 10, coefficient: 1, directive: "Straightness on centre line. Square, immobile halt. Prompt, forward departure." },
  { orderIndex: 2,  marker: "C",              instruction: "Track right.",                                                               maxMarks: 10, coefficient: 1, directive: "Smooth turn with bend. Rhythm and balance maintained." },
  { orderIndex: 3,  marker: "A",              instruction: "15m circle right in working trot.",                                          maxMarks: 10, coefficient: 1, directive: "Accurate 15m circle. Consistent inside bend. Regular, balanced rhythm." },
  { orderIndex: 4,  marker: "FXH",            instruction: "Change the rein in working trot.",                                           maxMarks: 10, coefficient: 1, directive: "Straightness across the diagonal. Rhythm and balance maintained. Smooth change of bend." },
  { orderIndex: 5,  marker: "H",              instruction: "15m circle left in working trot.",                                           maxMarks: 10, coefficient: 1, directive: "Accurate 15m circle. Compare suppleness with right rein." },
  { orderIndex: 6,  marker: "Between C & M",  instruction: "Working walk.",                                                              maxMarks: 10, coefficient: 1, directive: "Clear, prompt transition. Active, marching four-beat walk with good overtrack." },
  { orderIndex: 7,  marker: "MXK",            instruction: "Free walk on a long rein.",                                                  maxMarks: 10, coefficient: 1, directive: "Horse stretches forward and down. Long, relaxed strides." },
  { orderIndex: 8,  marker: "K",              instruction: "Shorten reins. Working trot.",                                               maxMarks: 10, coefficient: 1, directive: "Prompt upward transition. Horse picks up the contact without tension." },
  { orderIndex: 9,  marker: "A",              instruction: "Down the centre line. C – Track left.",                                      maxMarks: 10, coefficient: 1, directive: "Accurate centre line. Straightness maintained. Smooth turn at C." },
  { orderIndex: 10, marker: "H",              instruction: "Working canter left. C – 20m circle left.",                                  maxMarks: 10, coefficient: 1, directive: "Strike-off on the correct lead. Balanced, forward canter. Accurate 20m circle." },
  { orderIndex: 11, marker: "Between A & F",  instruction: "Working trot.",                                                              maxMarks: 10, coefficient: 1, directive: "Smooth, balanced downward transition. Horse stays uphill and straight." },
  { orderIndex: 12, marker: "KXM",            instruction: "Lengthened strides in trot.",                                                maxMarks: 10, coefficient: 1, directive: "Clear lengthening of stride and frame. Energy from behind. Return to working trot at M." },
  { orderIndex: 13, marker: "C",              instruction: "Track right.",                                                               maxMarks: 10, coefficient: 1, directive: "Smooth turn. Rhythm re-established before the canter transition." },
  { orderIndex: 14, marker: "M",              instruction: "Working canter right. A – 20m circle right.",                                maxMarks: 10, coefficient: 1, directive: "Strike-off on the correct lead. Compare quality with left rein. Accurate 20m circle." },
  { orderIndex: 15, marker: "Between C & H",  instruction: "Working trot.",                                                              maxMarks: 10, coefficient: 1, directive: "Smooth, balanced downward transition. Rhythm re-established promptly." },
  { orderIndex: 16, marker: "HXF",            instruction: "Lengthened strides in trot.",                                                maxMarks: 10, coefficient: 1, directive: "Clear lengthening. Compare quality with first diagonal. Return smoothly to working trot at F." },
  { orderIndex: 17, marker: "A",              instruction: "Down the centre line.",                                                      maxMarks: 10, coefficient: 1, directive: "Accurate turn onto centre line. Straightness maintained to G." },
  { orderIndex: 18, marker: "G",              instruction: "Halt. Salute.",                                                              maxMarks: 10, coefficient: 1, directive: "Square, immobile halt at G. Horse on the bit. Correct salute." },
];

// ── Novice 27 ─────────────────────────────────────────────────────────────────
const NOVICE_27_MOVEMENTS = [
  { orderIndex: 1,  marker: "A",              instruction: "Enter in working trot. X – Halt. Salute. Proceed in working trot.",         maxMarks: 10, coefficient: 1, directive: "Straightness on centre line. Square, immobile halt. Prompt, forward departure." },
  { orderIndex: 2,  marker: "C",              instruction: "Track left.",                                                                maxMarks: 10, coefficient: 1, directive: "Smooth turn. Consistent bend and rhythm." },
  { orderIndex: 3,  marker: "C",              instruction: "15m circle left in working trot.",                                           maxMarks: 10, coefficient: 1, directive: "Accurate 15m circle. Consistent inside bend. Regular rhythm." },
  { orderIndex: 4,  marker: "MXK",            instruction: "Change the rein in working trot.",                                           maxMarks: 10, coefficient: 1, directive: "Straightness across the diagonal. Rhythm maintained. Smooth change of bend at K." },
  { orderIndex: 5,  marker: "K",              instruction: "15m circle right in working trot.",                                          maxMarks: 10, coefficient: 1, directive: "Accurate 15m circle. Compare suppleness with left rein." },
  { orderIndex: 6,  marker: "Between F & B",  instruction: "Working canter right.",                                                      maxMarks: 10, coefficient: 1, directive: "Strike-off on the correct lead. Balanced, forward canter." },
  { orderIndex: 7,  marker: "C",              instruction: "20m circle right in working canter.",                                        maxMarks: 10, coefficient: 1, directive: "Regular three-beat canter. Accurate circle shape. Consistent bend and balance." },
  { orderIndex: 8,  marker: "Between H & E",  instruction: "Working trot.",                                                              maxMarks: 10, coefficient: 1, directive: "Smooth, balanced downward transition. Rhythm re-established promptly." },
  { orderIndex: 9,  marker: "B",              instruction: "10m circle right in working trot.",                                          maxMarks: 10, coefficient: 1, directive: "Accurate 10m circle. Good inside bend. Rhythm maintained on the smaller circle." },
  { orderIndex: 10, marker: "Between B & F",  instruction: "Working walk.",                                                              maxMarks: 10, coefficient: 1, directive: "Clear, prompt downward transition. Active, marching four-beat walk." },
  { orderIndex: 11, marker: "KXM",            instruction: "Free walk on a long rein.",                                                  maxMarks: 10, coefficient: 1, directive: "Horse stretches forward and down. Long, relaxed strides. Straightness across the diagonal." },
  { orderIndex: 12, marker: "M",              instruction: "Shorten reins. Working trot.",                                               maxMarks: 10, coefficient: 1, directive: "Prompt upward transition. Horse picks up contact without tension." },
  { orderIndex: 13, marker: "C",              instruction: "Track left.",                                                                maxMarks: 10, coefficient: 1, directive: "Smooth turn. Rhythm and balance maintained." },
  { orderIndex: 14, marker: "H",              instruction: "Working canter left.",                                                       maxMarks: 10, coefficient: 1, directive: "Strike-off on the correct lead. Compare quality with right rein." },
  { orderIndex: 15, marker: "A",              instruction: "20m circle left in working canter.",                                         maxMarks: 10, coefficient: 1, directive: "Regular three-beat canter. Accurate circle. Consistent bend." },
  { orderIndex: 16, marker: "Between F & B",  instruction: "Working trot.",                                                              maxMarks: 10, coefficient: 1, directive: "Smooth, balanced downward transition. Horse stays straight." },
  { orderIndex: 17, marker: "E",              instruction: "10m circle left in working trot.",                                           maxMarks: 10, coefficient: 1, directive: "Accurate 10m circle. Compare bend and suppleness with right rein at B." },
  { orderIndex: 18, marker: "HXF",            instruction: "Lengthened strides in trot.",                                                maxMarks: 10, coefficient: 1, directive: "Clear lengthening of stride and frame. Return smoothly to working trot at F." },
  { orderIndex: 19, marker: "A",              instruction: "Down the centre line. G – Halt. Salute.",                                    maxMarks: 10, coefficient: 1, directive: "Accurate centre line. Square, immobile halt at G. Horse on the bit." },
];

// ── Novice 30 ─────────────────────────────────────────────────────────────────
const NOVICE_30_MOVEMENTS = [
  { orderIndex: 1,  marker: "A",              instruction: "Enter in working trot. X – Halt. Salute. Proceed in working trot.",         maxMarks: 10, coefficient: 1, directive: "Straightness on centre line. Square, immobile halt. Prompt, forward departure." },
  { orderIndex: 2,  marker: "C",              instruction: "Track right.",                                                               maxMarks: 10, coefficient: 1, directive: "Smooth turn with bend. Rhythm and balance maintained." },
  { orderIndex: 3,  marker: "A",              instruction: "15m circle right in working trot.",                                          maxMarks: 10, coefficient: 1, directive: "Accurate 15m circle. Consistent inside bend. Regular, balanced rhythm." },
  { orderIndex: 4,  marker: "Between F & B",  instruction: "Working canter right.",                                                      maxMarks: 10, coefficient: 1, directive: "Clear strike-off on the correct lead from trot. Balanced, forward canter." },
  { orderIndex: 5,  marker: "C",              instruction: "20m circle right in working canter.",                                        maxMarks: 10, coefficient: 1, directive: "Regular three-beat canter. Accurate 20m circle shape. Consistent bend and rhythm." },
  { orderIndex: 6,  marker: "Between H & E",  instruction: "Working trot.",                                                              maxMarks: 10, coefficient: 1, directive: "Smooth, balanced downward transition. Horse stays uphill without falling onto the forehand." },
  { orderIndex: 7,  marker: "E",              instruction: "10m circle left in working trot.",                                           maxMarks: 10, coefficient: 1, directive: "Accurate 10m circle. Good inside bend and engagement. Rhythm maintained on the smaller circle." },
  { orderIndex: 8,  marker: "KXM",            instruction: "Change the rein. Lengthened strides in trot.",                               maxMarks: 10, coefficient: 1, directive: "Clear lengthening of stride and frame. Energy from the hindquarters. Return smoothly at M." },
  { orderIndex: 9,  marker: "C",              instruction: "Track left.",                                                                maxMarks: 10, coefficient: 1, directive: "Smooth turn. Rhythm re-established before the canter transition." },
  { orderIndex: 10, marker: "H",              instruction: "Working canter left.",                                                       maxMarks: 10, coefficient: 1, directive: "Clear strike-off on the correct left lead. Compare quality with right rein." },
  { orderIndex: 11, marker: "A",              instruction: "20m circle left in working canter.",                                         maxMarks: 10, coefficient: 1, directive: "Regular three-beat canter. Accurate 20m circle. Consistent bend." },
  { orderIndex: 12, marker: "Between F & B",  instruction: "Working trot.",                                                              maxMarks: 10, coefficient: 1, directive: "Smooth, balanced downward transition. Rhythm promptly re-established." },
  { orderIndex: 13, marker: "B",              instruction: "10m circle right in working trot.",                                          maxMarks: 10, coefficient: 1, directive: "Accurate 10m circle. Inside bend and engagement. Compare suppleness with left rein at E." },
  { orderIndex: 14, marker: "HXF",            instruction: "Lengthened strides in trot.",                                                maxMarks: 10, coefficient: 1, directive: "Clear lengthening. Compare quality with first diagonal. Return smoothly at F." },
  { orderIndex: 15, marker: "A",              instruction: "15m circle left in working trot.",                                           maxMarks: 10, coefficient: 1, directive: "Accurate 15m circle. Consistent inside bend. Compare with right rein at the start." },
  { orderIndex: 16, marker: "Between K & E",  instruction: "Working walk.",                                                              maxMarks: 10, coefficient: 1, directive: "Clear, prompt downward transition. Active, marching four-beat walk with overtrack." },
  { orderIndex: 17, marker: "FXH",            instruction: "Free walk on a long rein.",                                                  maxMarks: 10, coefficient: 1, directive: "Horse stretches forward and down. Long, relaxed strides. Straightness across the diagonal." },
  { orderIndex: 18, marker: "H",              instruction: "Shorten reins. Working trot.",                                               maxMarks: 10, coefficient: 1, directive: "Prompt upward transition. Horse picks up the contact without resistance." },
  { orderIndex: 19, marker: "A",              instruction: "Down the centre line.",                                                      maxMarks: 10, coefficient: 1, directive: "Accurate turn onto centre line. Straightness maintained to G." },
  { orderIndex: 20, marker: "G",              instruction: "Halt. Salute.",                                                              maxMarks: 10, coefficient: 1, directive: "Square, immobile halt at G. Horse on the bit throughout. Correct salute." },
];

// ── Novice 34 (new) ───────────────────────────────────────────────────────────
const NOVICE_34_MOVEMENTS = [
  { orderIndex: 1,  marker: "A",              instruction: "Enter in working trot. X – Halt. Salute. Proceed in working trot.",         maxMarks: 10, coefficient: 1, directive: "Straightness on centre line. Square, immobile halt. Prompt, forward departure." },
  { orderIndex: 2,  marker: "C",              instruction: "Track right.",                                                               maxMarks: 10, coefficient: 1, directive: "Smooth turn with inside bend. Rhythm and balance maintained." },
  { orderIndex: 3,  marker: "B",              instruction: "10m circle right in working trot.",                                          maxMarks: 10, coefficient: 1, directive: "Accurate 10m circle. Consistent inside bend. Rhythm maintained on the smaller circle." },
  { orderIndex: 4,  marker: "MXK",            instruction: "Change the rein. Lengthened strides in trot.",                               maxMarks: 10, coefficient: 1, directive: "Clear lengthening of stride and frame. Energy from the hindquarters. Return to working trot at K." },
  { orderIndex: 5,  marker: "A",              instruction: "15m circle right in working trot.",                                          maxMarks: 10, coefficient: 1, directive: "Accurate 15m circle. Consistent inside bend. Regular rhythm." },
  { orderIndex: 6,  marker: "Between F & B",  instruction: "Working canter right.",                                                      maxMarks: 10, coefficient: 1, directive: "Strike-off on the correct lead. Balanced, forward canter." },
  { orderIndex: 7,  marker: "A",              instruction: "20m circle right in working canter.",                                        maxMarks: 10, coefficient: 1, directive: "Regular three-beat canter. Accurate 20m circle. Consistent bend and balance." },
  { orderIndex: 8,  marker: "Between K & E",  instruction: "Working trot.",                                                              maxMarks: 10, coefficient: 1, directive: "Smooth, balanced downward transition. Rhythm promptly re-established." },
  { orderIndex: 9,  marker: "Between E & H",  instruction: "Working walk.",                                                              maxMarks: 10, coefficient: 1, directive: "Clear, prompt downward transition. Active, marching four-beat walk with overtrack." },
  { orderIndex: 10, marker: "MXK",            instruction: "Free walk on a long rein.",                                                  maxMarks: 10, coefficient: 1, directive: "Horse stretches forward and down. Long, relaxed strides. Straightness across the diagonal." },
  { orderIndex: 11, marker: "K",              instruction: "Shorten reins. Working trot.",                                               maxMarks: 10, coefficient: 1, directive: "Prompt upward transition. Horse picks up contact without resistance." },
  { orderIndex: 12, marker: "A",              instruction: "15m circle left in working trot.",                                           maxMarks: 10, coefficient: 1, directive: "Accurate 15m circle. Compare suppleness with right rein." },
  { orderIndex: 13, marker: "E",              instruction: "10m circle left in working trot.",                                           maxMarks: 10, coefficient: 1, directive: "Accurate 10m circle. Compare bend with right rein circle at B." },
  { orderIndex: 14, marker: "H",              instruction: "Working canter left.",                                                       maxMarks: 10, coefficient: 1, directive: "Strike-off on the correct lead. Compare quality with right rein." },
  { orderIndex: 15, marker: "A",              instruction: "20m circle left in working canter.",                                         maxMarks: 10, coefficient: 1, directive: "Regular three-beat canter. Accurate 20m circle. Consistent bend." },
  { orderIndex: 16, marker: "Between F & B",  instruction: "Working trot.",                                                              maxMarks: 10, coefficient: 1, directive: "Smooth, balanced downward transition. Horse stays straight." },
  { orderIndex: 17, marker: "KXM",            instruction: "Lengthened strides in trot.",                                                maxMarks: 10, coefficient: 1, directive: "Clear lengthening. Compare quality with first diagonal (MXK). Return smoothly to working trot at M." },
  { orderIndex: 18, marker: "A",              instruction: "Down the centre line.",                                                      maxMarks: 10, coefficient: 1, directive: "Accurate turn. Straightness maintained to G." },
  { orderIndex: 19, marker: "G",              instruction: "Halt. Salute.",                                                              maxMarks: 10, coefficient: 1, directive: "Square, immobile halt at G. Horse on the bit throughout." },
];

// ── Novice A ──────────────────────────────────────────────────────────────────
const NOVICE_A_MOVEMENTS = [
  { orderIndex: 1,  marker: "A",              instruction: "Enter in working trot. X – Halt. Salute. Proceed in working trot.",         maxMarks: 10, coefficient: 1, directive: "Straightness on centre line. Square, immobile halt. Prompt, forward departure." },
  { orderIndex: 2,  marker: "C",              instruction: "Track left.",                                                                maxMarks: 10, coefficient: 1, directive: "Smooth turn. Consistent bend and rhythm." },
  { orderIndex: 3,  marker: "A",              instruction: "15m circle left in working trot.",                                           maxMarks: 10, coefficient: 1, directive: "Accurate 15m circle. Consistent inside bend. Regular, balanced rhythm." },
  { orderIndex: 4,  marker: "HXF",            instruction: "Change the rein in working trot.",                                           maxMarks: 10, coefficient: 1, directive: "Straightness across the diagonal. Rhythm maintained. Smooth change of bend at F." },
  { orderIndex: 5,  marker: "A",              instruction: "15m circle right in working trot.",                                          maxMarks: 10, coefficient: 1, directive: "Accurate 15m circle. Compare suppleness with left rein." },
  { orderIndex: 6,  marker: "Between F & B",  instruction: "Working canter right.",                                                      maxMarks: 10, coefficient: 1, directive: "Strike-off on the correct lead. Balanced, forward canter." },
  { orderIndex: 7,  marker: "A",              instruction: "20m circle right in working canter.",                                        maxMarks: 10, coefficient: 1, directive: "Regular three-beat canter. Accurate 20m circle. Consistent bend and balance." },
  { orderIndex: 8,  marker: "Between K & E",  instruction: "Working trot.",                                                              maxMarks: 10, coefficient: 1, directive: "Smooth, balanced downward transition. Rhythm re-established promptly." },
  { orderIndex: 9,  marker: "Between E & H",  instruction: "Working walk.",                                                              maxMarks: 10, coefficient: 1, directive: "Clear, prompt downward transition. Active, marching four-beat walk with overtrack." },
  { orderIndex: 10, marker: "MXK",            instruction: "Free walk on a long rein.",                                                  maxMarks: 10, coefficient: 1, directive: "Horse stretches forward and down. Long, relaxed strides. Straightness across the diagonal." },
  { orderIndex: 11, marker: "K",              instruction: "Shorten reins. Working trot.",                                               maxMarks: 10, coefficient: 1, directive: "Prompt upward transition. Horse picks up contact without resistance." },
  { orderIndex: 12, marker: "A",              instruction: "Down the centre line. C – Track right.",                                     maxMarks: 10, coefficient: 1, directive: "Accurate centre line. Straightness maintained. Smooth turn at C." },
  { orderIndex: 13, marker: "M",              instruction: "Working canter left.",                                                       maxMarks: 10, coefficient: 1, directive: "Strike-off on the correct lead. Compare quality with right rein." },
  { orderIndex: 14, marker: "A",              instruction: "20m circle left in working canter.",                                         maxMarks: 10, coefficient: 1, directive: "Regular three-beat canter. Accurate 20m circle. Consistent bend." },
  { orderIndex: 15, marker: "Between F & B",  instruction: "Working trot.",                                                              maxMarks: 10, coefficient: 1, directive: "Smooth, balanced downward transition. Horse stays straight." },
  { orderIndex: 16, marker: "KXM",            instruction: "Lengthened strides in trot.",                                                maxMarks: 10, coefficient: 1, directive: "Clear lengthening of stride and frame. Energy from behind. Return smoothly at M." },
  { orderIndex: 17, marker: "A",              instruction: "Down the centre line.",                                                      maxMarks: 10, coefficient: 1, directive: "Accurate turn. Straightness maintained to G." },
  { orderIndex: 18, marker: "G",              instruction: "Halt. Salute.",                                                              maxMarks: 10, coefficient: 1, directive: "Square, immobile halt at G. Horse on the bit." },
];

// ── Novice B ──────────────────────────────────────────────────────────────────
const NOVICE_B_MOVEMENTS = [
  { orderIndex: 1,  marker: "A",              instruction: "Enter in working trot. X – Halt. Salute. Proceed in working trot.",         maxMarks: 10, coefficient: 1, directive: "Straightness on centre line. Square, immobile halt. Prompt, forward departure." },
  { orderIndex: 2,  marker: "C",              instruction: "Track right.",                                                               maxMarks: 10, coefficient: 1, directive: "Smooth turn with inside bend. Rhythm and balance maintained." },
  { orderIndex: 3,  marker: "A",              instruction: "15m circle right in working trot.",                                          maxMarks: 10, coefficient: 1, directive: "Accurate 15m circle. Consistent inside bend. Regular, balanced rhythm." },
  { orderIndex: 4,  marker: "FXH",            instruction: "Change the rein in working trot.",                                           maxMarks: 10, coefficient: 1, directive: "Straightness across the diagonal. Rhythm maintained. Smooth change of bend at H." },
  { orderIndex: 5,  marker: "H",              instruction: "15m circle left in working trot.",                                           maxMarks: 10, coefficient: 1, directive: "Accurate 15m circle. Compare suppleness with right rein." },
  { orderIndex: 6,  marker: "Between C & M",  instruction: "Working walk.",                                                              maxMarks: 10, coefficient: 1, directive: "Clear, prompt downward transition. Active, marching four-beat walk with overtrack." },
  { orderIndex: 7,  marker: "KXM",            instruction: "Free walk on a long rein.",                                                  maxMarks: 10, coefficient: 1, directive: "Horse stretches forward and down. Long, relaxed strides. Straightness across the diagonal." },
  { orderIndex: 8,  marker: "M",              instruction: "Shorten reins. Working trot.",                                               maxMarks: 10, coefficient: 1, directive: "Prompt upward transition. Horse picks up contact without tension." },
  { orderIndex: 9,  marker: "A",              instruction: "Down the centre line. C – Track left.",                                      maxMarks: 10, coefficient: 1, directive: "Accurate centre line. Straightness maintained. Smooth turn at C." },
  { orderIndex: 10, marker: "H",              instruction: "Working canter left.",                                                       maxMarks: 10, coefficient: 1, directive: "Strike-off on the correct lead. Balanced, forward canter." },
  { orderIndex: 11, marker: "A",              instruction: "20m circle left in working canter.",                                         maxMarks: 10, coefficient: 1, directive: "Regular three-beat canter. Accurate 20m circle. Consistent bend." },
  { orderIndex: 12, marker: "Between A & F",  instruction: "Working trot.",                                                              maxMarks: 10, coefficient: 1, directive: "Smooth, balanced downward transition. Horse stays uphill and straight." },
  { orderIndex: 13, marker: "KXM",            instruction: "Lengthened strides in trot.",                                                maxMarks: 10, coefficient: 1, directive: "Clear lengthening of stride and frame. Energy from behind. Return smoothly at M." },
  { orderIndex: 14, marker: "C",              instruction: "Track right.",                                                               maxMarks: 10, coefficient: 1, directive: "Smooth turn. Rhythm re-established before the canter transition." },
  { orderIndex: 15, marker: "M",              instruction: "Working canter right.",                                                      maxMarks: 10, coefficient: 1, directive: "Strike-off on the correct lead. Compare quality with left rein." },
  { orderIndex: 16, marker: "A",              instruction: "20m circle right in working canter.",                                        maxMarks: 10, coefficient: 1, directive: "Regular three-beat canter. Accurate 20m circle. Consistent bend and balance." },
  { orderIndex: 17, marker: "Between A & K",  instruction: "Working trot.",                                                              maxMarks: 10, coefficient: 1, directive: "Smooth, balanced downward transition. Rhythm promptly re-established." },
  { orderIndex: 18, marker: "HXF",            instruction: "Lengthened strides in trot.",                                                maxMarks: 10, coefficient: 1, directive: "Clear lengthening. Compare quality with first diagonal. Return smoothly at F." },
  { orderIndex: 19, marker: "A",              instruction: "Down the centre line. G – Halt. Salute.",                                    maxMarks: 10, coefficient: 1, directive: "Accurate centre line. Square, immobile halt at G. Horse on the bit." },
];

// ── Elementary A ──────────────────────────────────────────────────────────────
const ELEMENTARY_A_MOVEMENTS = [
  { orderIndex: 1,  marker: "A",              instruction: "Enter in working trot. X – Halt. Salute. Proceed in working trot.",         maxMarks: 10, coefficient: 1, directive: "Straightness on centre line. Square, immobile halt. Prompt, forward departure." },
  { orderIndex: 2,  marker: "C",              instruction: "Track right.",                                                               maxMarks: 10, coefficient: 1, directive: "Smooth turn. Consistent bend and rhythm." },
  { orderIndex: 3,  marker: "KXM",            instruction: "Lengthened strides in trot.",                                                maxMarks: 10, coefficient: 1, directive: "Clear, sustained lengthening. Energy from the hindquarters. Return smoothly at M." },
  { orderIndex: 4,  marker: "A",              instruction: "10m circle right in working trot.",                                          maxMarks: 10, coefficient: 1, directive: "Accurate 10m circle. Good inside bend and engagement. Rhythm and balance maintained." },
  { orderIndex: 5,  marker: "FXH",            instruction: "Lengthened strides in trot.",                                                maxMarks: 10, coefficient: 1, directive: "Clear lengthening. Compare quality with first diagonal. Return smoothly at H." },
  { orderIndex: 6,  marker: "A",              instruction: "10m circle left in working trot.",                                           maxMarks: 10, coefficient: 1, directive: "Accurate 10m circle. Compare bend and suppleness with right rein." },
  { orderIndex: 7,  marker: "Between K & E",  instruction: "Leg-yield right to the centre line.",                                        maxMarks: 10, coefficient: 1, directive: "Horse moves sideways and forward with consistent lateral flexion. Even steps. Maintain rhythm." },
  { orderIndex: 8,  marker: "Centre line",    instruction: "Leg-yield left to B.",                                                       maxMarks: 10, coefficient: 1, directive: "Even, parallel steps. Horse crosses over clearly. Rhythm maintained throughout." },
  { orderIndex: 9,  marker: "Between B & M",  instruction: "Working walk.",                                                              maxMarks: 10, coefficient: 1, directive: "Clear, prompt transition. Active, marching four-beat walk with overtrack." },
  { orderIndex: 10, marker: "MXK",            instruction: "Free walk on a long rein.",                                                  maxMarks: 10, coefficient: 1, directive: "Horse stretches forward and down. Long, relaxed strides. Straightness across the diagonal." },
  { orderIndex: 11, marker: "K",              instruction: "Working trot.",                                                              maxMarks: 10, coefficient: 1, directive: "Prompt upward transition. Horse picks up contact without resistance." },
  { orderIndex: 12, marker: "A",              instruction: "Down the centre line. C – Track left.",                                      maxMarks: 10, coefficient: 1, directive: "Accurate centre line. Straightness maintained. Smooth turn at C." },
  { orderIndex: 13, marker: "H",              instruction: "Working canter left.",                                                       maxMarks: 10, coefficient: 1, directive: "Strike-off on the correct lead. Balanced, forward canter." },
  { orderIndex: 14, marker: "A",              instruction: "20m circle left in working canter.",                                         maxMarks: 10, coefficient: 1, directive: "Regular three-beat canter. Accurate 20m circle. Consistent bend." },
  { orderIndex: 15, marker: "F",              instruction: "Counter-canter: loop from F to 5m inside the arena at X, return to track at H.",  maxMarks: 10, coefficient: 1, directive: "Horse maintains left lead throughout. Balance and rhythm preserved on the loop. No change of lead." },
  { orderIndex: 16, marker: "Between H & E",  instruction: "Working trot.",                                                              maxMarks: 10, coefficient: 1, directive: "Smooth, balanced downward transition. Rhythm promptly re-established." },
  { orderIndex: 17, marker: "M",              instruction: "Working canter right.",                                                      maxMarks: 10, coefficient: 1, directive: "Strike-off on the correct lead. Compare quality with left rein." },
  { orderIndex: 18, marker: "C",              instruction: "20m circle right in working canter.",                                        maxMarks: 10, coefficient: 1, directive: "Regular three-beat canter. Accurate 20m circle. Consistent bend and balance." },
  { orderIndex: 19, marker: "Between A & F",  instruction: "Working trot.",                                                              maxMarks: 10, coefficient: 1, directive: "Smooth, balanced downward transition. Horse stays straight." },
  { orderIndex: 20, marker: "A",              instruction: "Down the centre line. G – Halt. Salute.",                                    maxMarks: 10, coefficient: 1, directive: "Accurate centre line. Square, immobile halt at G. Horse on the bit." },
];

// ── Elementary 42 ─────────────────────────────────────────────────────────────
const ELEMENTARY_42_MOVEMENTS = [
  { orderIndex: 1,  marker: "A",              instruction: "Enter in working trot. X – Halt. Salute. Proceed in working trot.",         maxMarks: 10, coefficient: 1, directive: "Straightness on centre line. Square, immobile halt. Prompt, forward departure." },
  { orderIndex: 2,  marker: "C",              instruction: "Track right.",                                                               maxMarks: 10, coefficient: 1, directive: "Smooth turn. Consistent bend and rhythm." },
  { orderIndex: 3,  marker: "A",              instruction: "10m circle right in working trot.",                                          maxMarks: 10, coefficient: 1, directive: "Accurate 10m circle. Consistent inside bend. Rhythm and balance maintained." },
  { orderIndex: 4,  marker: "FXH",            instruction: "Lengthened strides in trot.",                                                maxMarks: 10, coefficient: 1, directive: "Clear lengthening of stride and frame. Energy from behind. Return smoothly at H." },
  { orderIndex: 5,  marker: "A",              instruction: "10m circle left in working trot.",                                           maxMarks: 10, coefficient: 1, directive: "Accurate 10m circle. Compare suppleness and bend with right rein." },
  { orderIndex: 6,  marker: "HXF",            instruction: "Lengthened strides in trot.",                                                maxMarks: 10, coefficient: 1, directive: "Clear lengthening. Compare quality with first diagonal. Return smoothly at F." },
  { orderIndex: 7,  marker: "Between K & E",  instruction: "Working walk. Rein-back 4 steps. Proceed in working trot.",                  maxMarks: 10, coefficient: 1, directive: "Square halt before rein-back. Even, deliberate steps back. Straight. Prompt forward departure without resistance." },
  { orderIndex: 8,  marker: "Between B & M",  instruction: "Working canter right.",                                                      maxMarks: 10, coefficient: 1, directive: "Strike-off on the correct lead. Balanced, forward canter." },
  { orderIndex: 9,  marker: "C",              instruction: "20m circle right in working canter.",                                        maxMarks: 10, coefficient: 1, directive: "Regular three-beat canter. Accurate 20m circle. Consistent bend and balance." },
  { orderIndex: 10, marker: "K",              instruction: "Counter-canter: loop from K to 5m inside at X, return to track at M.",       maxMarks: 10, coefficient: 1, directive: "Right lead maintained throughout. Balance, rhythm and bend preserved on the loop." },
  { orderIndex: 11, marker: "Between M & E",  instruction: "Working trot.",                                                              maxMarks: 10, coefficient: 1, directive: "Smooth, balanced downward transition. Rhythm re-established promptly." },
  { orderIndex: 12, marker: "Between E & K",  instruction: "Working walk.",                                                              maxMarks: 10, coefficient: 1, directive: "Clear, prompt downward transition. Active, four-beat walk." },
  { orderIndex: 13, marker: "FXH",            instruction: "Free walk on a long rein.",                                                  maxMarks: 10, coefficient: 1, directive: "Horse stretches forward and down. Long, relaxed strides. Straightness across the diagonal." },
  { orderIndex: 14, marker: "H",              instruction: "Working trot.",                                                              maxMarks: 10, coefficient: 1, directive: "Prompt upward transition. Horse picks up contact without tension." },
  { orderIndex: 15, marker: "C",              instruction: "Track left.",                                                                maxMarks: 10, coefficient: 1, directive: "Smooth turn. Rhythm and balance maintained." },
  { orderIndex: 16, marker: "H",              instruction: "Working canter left.",                                                       maxMarks: 10, coefficient: 1, directive: "Strike-off on the correct lead. Compare quality with right rein." },
  { orderIndex: 17, marker: "A",              instruction: "20m circle left in working canter.",                                         maxMarks: 10, coefficient: 1, directive: "Regular three-beat canter. Accurate 20m circle. Consistent bend." },
  { orderIndex: 18, marker: "F",              instruction: "Counter-canter: loop from F to 5m inside at X, return to track at H.",       maxMarks: 10, coefficient: 1, directive: "Left lead maintained throughout. Balance and rhythm preserved. No change of lead." },
  { orderIndex: 19, marker: "Between H & E",  instruction: "Working trot.",                                                              maxMarks: 10, coefficient: 1, directive: "Smooth, balanced downward transition. Rhythm promptly re-established." },
  { orderIndex: 20, marker: "A",              instruction: "Down the centre line.",                                                      maxMarks: 10, coefficient: 1, directive: "Accurate turn. Straightness maintained to G." },
  { orderIndex: 21, marker: "G",              instruction: "Halt. Salute.",                                                              maxMarks: 10, coefficient: 1, directive: "Square, immobile halt at G. Horse on the bit throughout." },
];

// ── Elementary 44 ─────────────────────────────────────────────────────────────
const ELEMENTARY_44_MOVEMENTS = [
  { orderIndex: 1,  marker: "A",              instruction: "Enter in working trot. X – Halt. Salute. Proceed in working trot.",         maxMarks: 10, coefficient: 1, directive: "Straightness on centre line. Square, immobile halt. Prompt, forward departure." },
  { orderIndex: 2,  marker: "C",              instruction: "Track left.",                                                                maxMarks: 10, coefficient: 1, directive: "Smooth turn. Consistent bend and rhythm." },
  { orderIndex: 3,  marker: "A",              instruction: "10m circle left in working trot.",                                           maxMarks: 10, coefficient: 1, directive: "Accurate 10m circle. Consistent inside bend. Rhythm and balance maintained." },
  { orderIndex: 4,  marker: "HXF",            instruction: "Lengthened strides in trot.",                                                maxMarks: 10, coefficient: 1, directive: "Clear lengthening of stride and frame. Energy from the hindquarters. Return smoothly at F." },
  { orderIndex: 5,  marker: "A",              instruction: "10m circle right in working trot.",                                          maxMarks: 10, coefficient: 1, directive: "Accurate 10m circle. Compare suppleness and bend with left rein." },
  { orderIndex: 6,  marker: "KXM",            instruction: "Lengthened strides in trot.",                                                maxMarks: 10, coefficient: 1, directive: "Clear lengthening. Compare quality with first diagonal. Return smoothly at M." },
  { orderIndex: 7,  marker: "Between C & H",  instruction: "Medium walk.",                                                              maxMarks: 10, coefficient: 1, directive: "Clear, prompt transition. Active, marching medium walk." },
  { orderIndex: 8,  marker: "MXK",            instruction: "Extended walk.",                                                             maxMarks: 10, coefficient: 1, directive: "Horse takes maximum ground-covering strides. Stretches forward into a longer, lower outline. Overtrack clearly visible." },
  { orderIndex: 9,  marker: "K",              instruction: "Collected walk.",                                                            maxMarks: 10, coefficient: 1, directive: "Horse steps under with increased engagement. Shorter, higher steps. Clear four-beat rhythm maintained." },
  { orderIndex: 10, marker: "A",              instruction: "Working trot.",                                                              maxMarks: 10, coefficient: 1, directive: "Prompt upward transition. Horse picks up contact without resistance." },
  { orderIndex: 11, marker: "A",              instruction: "Down the centre line. C – Track left.",                                      maxMarks: 10, coefficient: 1, directive: "Accurate centre line. Straightness maintained. Smooth turn at C." },
  { orderIndex: 12, marker: "H",              instruction: "Working canter left.",                                                       maxMarks: 10, coefficient: 1, directive: "Strike-off on the correct lead. Balanced, forward canter." },
  { orderIndex: 13, marker: "A",              instruction: "20m circle left in working canter.",                                         maxMarks: 10, coefficient: 1, directive: "Regular three-beat canter. Accurate 20m circle. Consistent bend." },
  { orderIndex: 14, marker: "F",              instruction: "Counter-canter: loop from F to 5m inside the arena, return to track at H.",  maxMarks: 10, coefficient: 1, directive: "Left lead maintained throughout the loop. Balance and rhythm preserved. Straightness on return." },
  { orderIndex: 15, marker: "Between H & E",  instruction: "Working trot.",                                                              maxMarks: 10, coefficient: 1, directive: "Smooth, balanced downward transition. Rhythm promptly re-established." },
  { orderIndex: 16, marker: "Between E & K",  instruction: "Working canter right.",                                                      maxMarks: 10, coefficient: 1, directive: "Strike-off on the correct lead. Compare quality with left rein." },
  { orderIndex: 17, marker: "C",              instruction: "20m circle right in working canter.",                                        maxMarks: 10, coefficient: 1, directive: "Regular three-beat canter. Accurate 20m circle. Consistent bend and balance." },
  { orderIndex: 18, marker: "K",              instruction: "Counter-canter: loop from K to 5m inside the arena, return to track at M.",  maxMarks: 10, coefficient: 1, directive: "Right lead maintained throughout. Balance, rhythm and bend preserved on the loop." },
  { orderIndex: 19, marker: "Between M & E",  instruction: "Working trot.",                                                              maxMarks: 10, coefficient: 1, directive: "Smooth, balanced downward transition. Horse stays straight." },
  { orderIndex: 20, marker: "A",              instruction: "Down the centre line.",                                                      maxMarks: 10, coefficient: 1, directive: "Accurate turn. Straightness maintained to G." },
  { orderIndex: 21, marker: "G",              instruction: "Halt. Salute.",                                                              maxMarks: 10, coefficient: 1, directive: "Square, immobile halt at G. Horse on the bit throughout." },
  { orderIndex: 22, marker: "Collective",     instruction: "Paces, Impulsion, Submission, Rider position.",                              maxMarks: 10, coefficient: 1, directive: "Overall impression of paces, energy, acceptance of aids and rider effectiveness throughout the test." },
];

// ── Elementary 49 (new) ───────────────────────────────────────────────────────
const ELEMENTARY_49_MOVEMENTS = [
  { orderIndex: 1,  marker: "A",              instruction: "Enter in working trot. X – Halt. Salute. Proceed in working trot.",         maxMarks: 10, coefficient: 1, directive: "Straightness on centre line. Square, immobile halt. Prompt, forward departure." },
  { orderIndex: 2,  marker: "C",              instruction: "Track right.",                                                               maxMarks: 10, coefficient: 1, directive: "Smooth turn. Consistent bend and rhythm." },
  { orderIndex: 3,  marker: "KXM",            instruction: "Lengthened strides in trot.",                                                maxMarks: 10, coefficient: 1, directive: "Clear lengthening of stride and frame. Energy from behind. Return smoothly at M." },
  { orderIndex: 4,  marker: "A",              instruction: "10m circle right in working trot.",                                          maxMarks: 10, coefficient: 1, directive: "Accurate 10m circle. Good inside bend and engagement. Rhythm maintained." },
  { orderIndex: 5,  marker: "Between F & E",  instruction: "Leg-yield right: from F towards E.",                                         maxMarks: 10, coefficient: 1, directive: "Horse moves forward and sideways with inside flexion. Even, crossing steps. Consistent rhythm." },
  { orderIndex: 6,  marker: "HXF",            instruction: "Lengthened strides in trot.",                                                maxMarks: 10, coefficient: 1, directive: "Clear lengthening. Compare quality with first diagonal. Return smoothly at F." },
  { orderIndex: 7,  marker: "A",              instruction: "10m circle left in working trot.",                                           maxMarks: 10, coefficient: 1, directive: "Accurate 10m circle. Compare bend and suppleness with right rein." },
  { orderIndex: 8,  marker: "Between K & B",  instruction: "Leg-yield left: from K towards B.",                                          maxMarks: 10, coefficient: 1, directive: "Even, crossing steps to the left. Inside flexion. Consistent rhythm and balance." },
  { orderIndex: 9,  marker: "Between B & M",  instruction: "Medium walk.",                                                              maxMarks: 10, coefficient: 1, directive: "Clear, prompt transition. Active, marching medium walk." },
  { orderIndex: 10, marker: "MXK",            instruction: "Free walk on a long rein.",                                                  maxMarks: 10, coefficient: 1, directive: "Horse stretches forward and down. Long, relaxed strides. Straightness across the diagonal." },
  { orderIndex: 11, marker: "K",              instruction: "Working trot.",                                                              maxMarks: 10, coefficient: 1, directive: "Prompt upward transition. Horse picks up contact without resistance." },
  { orderIndex: 12, marker: "A",              instruction: "Down the centre line. C – Track left.",                                      maxMarks: 10, coefficient: 1, directive: "Accurate centre line. Straightness maintained. Smooth turn at C." },
  { orderIndex: 13, marker: "H",              instruction: "Working canter left.",                                                       maxMarks: 10, coefficient: 1, directive: "Strike-off on the correct lead. Balanced, forward canter." },
  { orderIndex: 14, marker: "A",              instruction: "20m circle left in working canter.",                                         maxMarks: 10, coefficient: 1, directive: "Regular three-beat canter. Accurate 20m circle. Consistent bend." },
  { orderIndex: 15, marker: "F",              instruction: "Counter-canter: loop from F, 5m inside at X, return to H.",                  maxMarks: 10, coefficient: 1, directive: "Left lead maintained. Balance, rhythm and bend preserved. No change of lead." },
  { orderIndex: 16, marker: "Between H & E",  instruction: "Working trot.",                                                              maxMarks: 10, coefficient: 1, directive: "Smooth, balanced downward transition. Rhythm re-established promptly." },
  { orderIndex: 17, marker: "M",              instruction: "Working canter right.",                                                      maxMarks: 10, coefficient: 1, directive: "Strike-off on the correct lead. Compare quality with left rein." },
  { orderIndex: 18, marker: "C",              instruction: "20m circle right in working canter.",                                        maxMarks: 10, coefficient: 1, directive: "Regular three-beat canter. Accurate 20m circle. Consistent bend and balance." },
  { orderIndex: 19, marker: "KXM",            instruction: "Medium canter.",                                                             maxMarks: 10, coefficient: 1, directive: "Clear lengthening of canter stride. Horse remains balanced and on the aids. Return to working canter at M." },
  { orderIndex: 20, marker: "Between C & H",  instruction: "Working trot.",                                                              maxMarks: 10, coefficient: 1, directive: "Smooth, balanced downward transition. Horse stays uphill." },
  { orderIndex: 21, marker: "A",              instruction: "Down the centre line.",                                                      maxMarks: 10, coefficient: 1, directive: "Accurate turn. Straightness maintained to G." },
  { orderIndex: 22, marker: "G",              instruction: "Halt. Salute.",                                                              maxMarks: 10, coefficient: 1, directive: "Square, immobile halt at G. Horse on the bit throughout." },
];

// ── Novice 22 (alias for production-created test) ────────────────────────────
const NOVICE_22_MOVEMENTS = [
  { orderIndex: 1,  marker: "A",              instruction: "Enter in working trot. X – Halt. Salute. Proceed in working trot.",         maxMarks: 10, coefficient: 1, directive: "Straightness on centre line. Square, immobile halt. Prompt, forward departure." },
  { orderIndex: 2,  marker: "C",              instruction: "Track left.",                                                                maxMarks: 10, coefficient: 1, directive: "Smooth turn. Consistent bend and rhythm." },
  { orderIndex: 3,  marker: "C",              instruction: "15m circle left in working trot.",                                           maxMarks: 10, coefficient: 1, directive: "Accurate 15m circle. Consistent inside bend. Regular, balanced rhythm." },
  { orderIndex: 4,  marker: "MXK",            instruction: "Change the rein in working trot.",                                           maxMarks: 10, coefficient: 1, directive: "Straightness across the diagonal. Rhythm maintained. Smooth change of bend at K." },
  { orderIndex: 5,  marker: "A",              instruction: "15m circle right in working trot.",                                          maxMarks: 10, coefficient: 1, directive: "Accurate 15m circle. Compare suppleness with left rein." },
  { orderIndex: 6,  marker: "Between F & B",  instruction: "Working canter right.",                                                      maxMarks: 10, coefficient: 1, directive: "Strike-off on the correct lead. Balanced, forward canter." },
  { orderIndex: 7,  marker: "A",              instruction: "20m circle right in working canter.",                                        maxMarks: 10, coefficient: 1, directive: "Regular three-beat canter. Accurate 20m circle. Consistent bend and balance." },
  { orderIndex: 8,  marker: "Between K & E",  instruction: "Working trot.",                                                              maxMarks: 10, coefficient: 1, directive: "Smooth, balanced downward transition. Rhythm re-established promptly." },
  { orderIndex: 9,  marker: "Between E & H",  instruction: "Working walk.",                                                              maxMarks: 10, coefficient: 1, directive: "Clear, prompt downward transition. Active, marching four-beat walk with overtrack." },
  { orderIndex: 10, marker: "MXK",            instruction: "Free walk on a long rein.",                                                  maxMarks: 10, coefficient: 1, directive: "Horse stretches forward and down. Long, relaxed strides. Straightness across the diagonal." },
  { orderIndex: 11, marker: "K",              instruction: "Shorten reins. Working trot.",                                               maxMarks: 10, coefficient: 1, directive: "Prompt upward transition. Horse picks up contact without resistance." },
  { orderIndex: 12, marker: "A",              instruction: "Down the centre line. C – Track right.",                                     maxMarks: 10, coefficient: 1, directive: "Accurate centre line. Straightness maintained. Smooth turn at C." },
  { orderIndex: 13, marker: "H",              instruction: "Working canter left.",                                                       maxMarks: 10, coefficient: 1, directive: "Strike-off on the correct lead. Compare quality with right rein." },
  { orderIndex: 14, marker: "A",              instruction: "20m circle left in working canter.",                                         maxMarks: 10, coefficient: 1, directive: "Regular three-beat canter. Accurate 20m circle. Consistent bend." },
  { orderIndex: 15, marker: "Between F & B",  instruction: "Working trot.",                                                              maxMarks: 10, coefficient: 1, directive: "Smooth, balanced downward transition. Horse stays straight." },
  { orderIndex: 16, marker: "KXM",            instruction: "Lengthened strides in trot.",                                                maxMarks: 10, coefficient: 1, directive: "Clear lengthening of stride and frame. Energy from behind. Return smoothly to working trot at M." },
  { orderIndex: 17, marker: "A",              instruction: "Down the centre line.",                                                      maxMarks: 10, coefficient: 1, directive: "Accurate turn. Straightness maintained to G." },
  { orderIndex: 18, marker: "G",              instruction: "Halt. Salute.",                                                              maxMarks: 10, coefficient: 1, directive: "Square, immobile halt at G. Horse on the bit throughout." },
];

// ── Medium 61 ─────────────────────────────────────────────────────────────────
const MEDIUM_61_MOVEMENTS = [
  { orderIndex: 1,  marker: "A",              instruction: "Enter in collected trot. X – Halt. Salute. Proceed in collected trot.",     maxMarks: 10, coefficient: 1, directive: "Straightness on centre line. Square, immobile halt. Prompt, forward departure in collected trot." },
  { orderIndex: 2,  marker: "C",              instruction: "Track right.",                                                               maxMarks: 10, coefficient: 1, directive: "Smooth turn. Consistent inside bend. Impulsion maintained." },
  { orderIndex: 3,  marker: "KXM",            instruction: "Extended trot.",                                                             maxMarks: 10, coefficient: 1, directive: "Maximum lengthening of stride. Horse takes ground-covering strides while maintaining rhythm and balance. Clear transition to collected trot at M." },
  { orderIndex: 4,  marker: "C",              instruction: "20m circle right in collected trot.",                                        maxMarks: 10, coefficient: 1, directive: "Accurate 20m circle. Consistent inside bend and engagement. Regular rhythm." },
  { orderIndex: 5,  marker: "H",              instruction: "Half-pass right to B.",                                                      maxMarks: 10, coefficient: 1, directive: "Horse moves forward and sideways. Good inside flexion and bend. Crossing of legs clearly visible. Rhythm and collection maintained." },
  { orderIndex: 6,  marker: "HXF",            instruction: "Extended trot.",                                                             maxMarks: 10, coefficient: 1, directive: "Maximum lengthening. Clear uphill tendency. Compare quality with first diagonal. Return smoothly at F." },
  { orderIndex: 7,  marker: "A",              instruction: "20m circle left in collected trot.",                                         maxMarks: 10, coefficient: 1, directive: "Accurate 20m circle. Compare bend and suppleness with right rein." },
  { orderIndex: 8,  marker: "F",              instruction: "Half-pass left to E.",                                                       maxMarks: 10, coefficient: 1, directive: "Even, crossing steps. Inside flexion maintained. Rhythm and collection preserved throughout." },
  { orderIndex: 9,  marker: "Between E & H",  instruction: "Collected walk.",                                                            maxMarks: 10, coefficient: 1, directive: "Clear, prompt transition. Shorter, higher steps. Consistent four-beat rhythm. Horse remains on the aids." },
  { orderIndex: 10, marker: "MXK",            instruction: "Extended walk.",                                                             maxMarks: 10, coefficient: 1, directive: "Maximum ground-covering strides. Horse stretches forward and down. Clear overtrack. Straightness maintained." },
  { orderIndex: 11, marker: "K",              instruction: "Collected walk.",                                                            maxMarks: 10, coefficient: 1, directive: "Transition to collected walk without resistance. Shorter, higher steps. Clear four-beat rhythm." },
  { orderIndex: 12, marker: "A",              instruction: "Collected trot.",                                                            maxMarks: 10, coefficient: 1, directive: "Prompt upward transition. Horse picks up contact with energy. Engaged hindquarters." },
  { orderIndex: 13, marker: "A",              instruction: "Down the centre line. C – Track left.",                                      maxMarks: 10, coefficient: 1, directive: "Accurate centre line. Straightness maintained. Smooth turn at C." },
  { orderIndex: 14, marker: "H",              instruction: "Collected canter left.",                                                     maxMarks: 10, coefficient: 1, directive: "Strike-off on the correct lead. Balanced, collected canter with good engagement." },
  { orderIndex: 15, marker: "A",              instruction: "20m circle left in collected canter.",                                       maxMarks: 10, coefficient: 1, directive: "Regular three-beat canter. Accurate 20m circle. Consistent inside bend." },
  { orderIndex: 16, marker: "KXM",            instruction: "Extended canter.",                                                           maxMarks: 10, coefficient: 1, directive: "Clear lengthening of canter stride. Horse remains uphill and in balance. Clear return to collected canter at M." },
  { orderIndex: 17, marker: "C",              instruction: "Track right.",                                                               maxMarks: 10, coefficient: 1, directive: "Smooth turn. Rhythm and balance maintained." },
  { orderIndex: 18, marker: "M",              instruction: "Collected canter right.",                                                    maxMarks: 10, coefficient: 1, directive: "Strike-off on the correct lead. Compare quality with left rein." },
  { orderIndex: 19, marker: "A",              instruction: "20m circle right in collected canter.",                                      maxMarks: 10, coefficient: 1, directive: "Regular three-beat canter. Accurate 20m circle. Consistent bend and balance." },
  { orderIndex: 20, marker: "HXF",            instruction: "Extended canter.",                                                           maxMarks: 10, coefficient: 1, directive: "Clear lengthening. Compare quality with left rein. Return smoothly to collected canter at F." },
  { orderIndex: 21, marker: "Between A & K",  instruction: "Collected trot.",                                                            maxMarks: 10, coefficient: 1, directive: "Smooth, balanced transition. Engage the hindquarters. Horse stays uphill." },
  { orderIndex: 22, marker: "A",              instruction: "Down the centre line.",                                                      maxMarks: 10, coefficient: 1, directive: "Accurate turn. Straightness and collection maintained to G." },
  { orderIndex: 23, marker: "G",              instruction: "Halt. Salute.",                                                              maxMarks: 10, coefficient: 1, directive: "Square, immobile halt at G. Horse on the bit throughout." },
];

// ── Medium 63 ─────────────────────────────────────────────────────────────────
const MEDIUM_63_MOVEMENTS = [
  { orderIndex: 1,  marker: "A",              instruction: "Enter in collected trot. X – Halt. Salute. Proceed in collected trot.",     maxMarks: 10, coefficient: 1, directive: "Straightness on centre line. Square, immobile halt. Prompt, forward departure in collected trot." },
  { orderIndex: 2,  marker: "C",              instruction: "Track left.",                                                                maxMarks: 10, coefficient: 1, directive: "Smooth turn with inside bend. Impulsion maintained." },
  { orderIndex: 3,  marker: "A",              instruction: "10m circle left in collected trot.",                                         maxMarks: 10, coefficient: 1, directive: "Accurate 10m circle. Good inside bend and engagement. Regular rhythm." },
  { orderIndex: 4,  marker: "FE",             instruction: "Shoulder-in left.",                                                          maxMarks: 10, coefficient: 1, directive: "Horse positioned to the inside, moving on three tracks. Consistent bend and rhythm. Inside hind leg clearly tracking under the horse." },
  { orderIndex: 5,  marker: "E",              instruction: "10m circle left in collected trot.",                                         maxMarks: 10, coefficient: 1, directive: "Accurate 10m circle. Bend and collection maintained from shoulder-in." },
  { orderIndex: 6,  marker: "E",              instruction: "Half-pass left to A.",                                                       maxMarks: 10, coefficient: 1, directive: "Horse moves forward and sideways to the left. Inside flexion maintained. Even crossing steps. Rhythm preserved." },
  { orderIndex: 7,  marker: "HXF",            instruction: "Extended trot.",                                                             maxMarks: 10, coefficient: 1, directive: "Maximum lengthening. Ground-covering strides with clear uphill tendency. Return smoothly at F." },
  { orderIndex: 8,  marker: "A",              instruction: "10m circle right in collected trot.",                                        maxMarks: 10, coefficient: 1, directive: "Accurate 10m circle. Compare bend and suppleness with left rein." },
  { orderIndex: 9,  marker: "KH",             instruction: "Shoulder-in right.",                                                         maxMarks: 10, coefficient: 1, directive: "Horse positioned to the right, on three tracks. Consistent right bend and rhythm. Inside hind clearly engaged." },
  { orderIndex: 10, marker: "H",              instruction: "10m circle right in collected trot.",                                        maxMarks: 10, coefficient: 1, directive: "Accurate 10m circle. Bend and collection maintained from shoulder-in." },
  { orderIndex: 11, marker: "H",              instruction: "Half-pass right to C.",                                                      maxMarks: 10, coefficient: 1, directive: "Even crossing steps to the right. Inside flexion maintained. Rhythm and collection preserved." },
  { orderIndex: 12, marker: "Between C & M",  instruction: "Collected walk.",                                                            maxMarks: 10, coefficient: 1, directive: "Clear, prompt transition. Shorter, higher steps. Consistent four-beat rhythm." },
  { orderIndex: 13, marker: "MXK",            instruction: "Extended walk.",                                                             maxMarks: 10, coefficient: 1, directive: "Maximum ground-covering strides. Horse stretches forward and down. Clear overtrack." },
  { orderIndex: 14, marker: "K",              instruction: "Collected walk.",                                                            maxMarks: 10, coefficient: 1, directive: "Return to collected walk without resistance. Shorter, higher steps." },
  { orderIndex: 15, marker: "A",              instruction: "Collected trot.",                                                            maxMarks: 10, coefficient: 1, directive: "Prompt upward transition. Engaged hindquarters. Horse picks up contact with energy." },
  { orderIndex: 16, marker: "A",              instruction: "Down the centre line. C – Track right.",                                     maxMarks: 10, coefficient: 1, directive: "Accurate centre line. Straightness maintained. Smooth turn at C." },
  { orderIndex: 17, marker: "M",              instruction: "Collected canter right.",                                                    maxMarks: 10, coefficient: 1, directive: "Strike-off on the correct lead. Balanced, collected canter with engagement." },
  { orderIndex: 18, marker: "A",              instruction: "20m circle right in collected canter.",                                      maxMarks: 10, coefficient: 1, directive: "Regular three-beat canter. Accurate 20m circle. Consistent inside bend." },
  { orderIndex: 19, marker: "KXM",            instruction: "Extended canter.",                                                           maxMarks: 10, coefficient: 1, directive: "Clear lengthening of canter stride. Uphill. Return smoothly to collected canter at M." },
  { orderIndex: 20, marker: "H",              instruction: "Collected canter left.",                                                     maxMarks: 10, coefficient: 1, directive: "Simple change: trot–walk–canter left. Or counter-canter transition depending on test version. Strike-off correct lead." },
  { orderIndex: 21, marker: "A",              instruction: "20m circle left in collected canter.",                                       maxMarks: 10, coefficient: 1, directive: "Regular three-beat canter. Accurate 20m circle. Compare quality with right rein." },
  { orderIndex: 22, marker: "HXF",            instruction: "Extended canter.",                                                           maxMarks: 10, coefficient: 1, directive: "Clear lengthening. Compare quality with right rein diagonal. Return smoothly at F." },
  { orderIndex: 23, marker: "Between A & K",  instruction: "Collected trot.",                                                            maxMarks: 10, coefficient: 1, directive: "Smooth, balanced transition. Horse stays uphill and engaged." },
  { orderIndex: 24, marker: "A",              instruction: "Down the centre line. G – Halt. Salute.",                                    maxMarks: 10, coefficient: 1, directive: "Accurate centre line. Square, immobile halt at G. Horse on the bit throughout." },
];

// ── Medium 66 (new) ───────────────────────────────────────────────────────────
const MEDIUM_66_MOVEMENTS = [
  { orderIndex: 1,  marker: "A",              instruction: "Enter in collected trot. X – Halt. Salute. Proceed in collected trot.",     maxMarks: 10, coefficient: 1, directive: "Straightness on centre line. Square, immobile halt. Prompt departure in collected trot." },
  { orderIndex: 2,  marker: "C",              instruction: "Track right.",                                                               maxMarks: 10, coefficient: 1, directive: "Smooth turn with inside bend. Collection and impulsion maintained." },
  { orderIndex: 3,  marker: "A",              instruction: "10m circle right in collected trot.",                                        maxMarks: 10, coefficient: 1, directive: "Accurate 10m circle. Consistent inside bend. Engaged hindquarters. Regular rhythm." },
  { orderIndex: 4,  marker: "FE",             instruction: "Shoulder-in right.",                                                         maxMarks: 10, coefficient: 1, directive: "Horse positioned to the right, on three tracks. Consistent right bend and rhythm. Inside hind clearly engaged under the body." },
  { orderIndex: 5,  marker: "E",              instruction: "Half-pass right to M.",                                                      maxMarks: 10, coefficient: 1, directive: "Horse moves forward and sideways. Inside flexion and bend maintained. Even crossing steps." },
  { orderIndex: 6,  marker: "KXM",            instruction: "Extended trot.",                                                             maxMarks: 10, coefficient: 1, directive: "Maximum lengthening of stride. Ground-covering, uphill. Clear transition to collected trot at M." },
  { orderIndex: 7,  marker: "A",              instruction: "10m circle left in collected trot.",                                         maxMarks: 10, coefficient: 1, directive: "Accurate 10m circle. Compare bend and suppleness with right rein." },
  { orderIndex: 8,  marker: "KH",             instruction: "Shoulder-in left.",                                                          maxMarks: 10, coefficient: 1, directive: "Horse positioned to the left, on three tracks. Consistent left bend. Inside hind clearly engaged." },
  { orderIndex: 9,  marker: "H",              instruction: "Half-pass left to E.",                                                       maxMarks: 10, coefficient: 1, directive: "Even crossing steps to the left. Inside flexion maintained. Rhythm and collection preserved." },
  { orderIndex: 10, marker: "HXF",            instruction: "Extended trot.",                                                             maxMarks: 10, coefficient: 1, directive: "Maximum lengthening. Compare quality with first diagonal. Clear transition to collected trot at F." },
  { orderIndex: 11, marker: "Between A & K",  instruction: "Collected walk.",                                                            maxMarks: 10, coefficient: 1, directive: "Clear, prompt transition. Shorter, higher steps. Consistent four-beat rhythm." },
  { orderIndex: 12, marker: "KXM",            instruction: "Extended walk.",                                                             maxMarks: 10, coefficient: 1, directive: "Maximum ground-covering strides. Horse stretches forward and down. Clear overtrack." },
  { orderIndex: 13, marker: "M",              instruction: "Collected walk. Half-pirouette right.",                                      maxMarks: 10, coefficient: 1, directive: "Clear transition to collected walk. Half-pirouette with horse bending around inside leg. Regular four-beat rhythm maintained." },
  { orderIndex: 14, marker: "Between C & H",  instruction: "Collected walk. Half-pirouette left.",                                       maxMarks: 10, coefficient: 1, directive: "Half-pirouette with consistent left bend. Regular rhythm. Horse stays on the aids throughout." },
  { orderIndex: 15, marker: "H",              instruction: "Collected trot.",                                                            maxMarks: 10, coefficient: 1, directive: "Prompt upward transition. Engaged hindquarters. Horse picks up contact energetically." },
  { orderIndex: 16, marker: "A",              instruction: "Down the centre line. C – Track left.",                                      maxMarks: 10, coefficient: 1, directive: "Accurate centre line. Straightness maintained. Smooth turn at C." },
  { orderIndex: 17, marker: "H",              instruction: "Collected canter left.",                                                     maxMarks: 10, coefficient: 1, directive: "Strike-off on the correct lead. Balanced, collected canter with good engagement." },
  { orderIndex: 18, marker: "A",              instruction: "20m circle left in collected canter.",                                       maxMarks: 10, coefficient: 1, directive: "Regular three-beat canter. Accurate 20m circle. Consistent inside bend." },
  { orderIndex: 19, marker: "B",              instruction: "Half-pass left in canter from B to H.",                                      maxMarks: 10, coefficient: 1, directive: "Horse moves forward and sideways in canter. Inside flexion and bend. Even rhythm maintained." },
  { orderIndex: 20, marker: "KXM",            instruction: "Extended canter.",                                                           maxMarks: 10, coefficient: 1, directive: "Clear lengthening of canter stride. Uphill tendency. Clear transition to collected canter at M." },
  { orderIndex: 21, marker: "C",              instruction: "Track right. Collected canter right.",                                       maxMarks: 10, coefficient: 1, directive: "Simple change or flying change (test version dependent). Strike-off correct lead. Balanced, collected canter." },
  { orderIndex: 22, marker: "A",              instruction: "20m circle right in collected canter.",                                      maxMarks: 10, coefficient: 1, directive: "Regular three-beat canter. Accurate 20m circle. Consistent right bend." },
  { orderIndex: 23, marker: "E",              instruction: "Half-pass right in canter from E to K.",                                     maxMarks: 10, coefficient: 1, directive: "Horse moves forward and sideways in canter. Inside flexion and bend. Compare quality with left half-pass." },
  { orderIndex: 24, marker: "HXF",            instruction: "Extended canter.",                                                           maxMarks: 10, coefficient: 1, directive: "Clear lengthening. Compare quality with left rein. Return smoothly to collected canter at F." },
  { orderIndex: 25, marker: "A",              instruction: "Collected trot. Down the centre line. G – Halt. Salute.",                    maxMarks: 10, coefficient: 1, directive: "Smooth transition to collected trot. Accurate centre line. Square, immobile halt at G." },
];

// ── Advanced Medium 92 (new) ──────────────────────────────────────────────────
const ADVANCED_MEDIUM_92_MOVEMENTS = [
  { orderIndex: 1,  marker: "A",              instruction: "Enter in collected trot. X – Halt. Salute. Proceed in collected trot.",     maxMarks: 10, coefficient: 1, directive: "Straightness on centre line. Square, immobile halt. Prompt, energetic departure in collected trot." },
  { orderIndex: 2,  marker: "C",              instruction: "Track right.",                                                               maxMarks: 10, coefficient: 1, directive: "Smooth turn with inside bend. Collection and impulsion maintained." },
  { orderIndex: 3,  marker: "KH",             instruction: "Shoulder-in right.",                                                         maxMarks: 10, coefficient: 1, directive: "Horse on three tracks. Consistent right bend. Inside hind leg clearly tracking under the body." },
  { orderIndex: 4,  marker: "H",              instruction: "10m circle right in collected trot.",                                        maxMarks: 10, coefficient: 1, directive: "Accurate 10m circle. Bend and collection maintained from shoulder-in." },
  { orderIndex: 5,  marker: "H",              instruction: "Half-pass right to B.",                                                      maxMarks: 10, coefficient: 1, directive: "Horse moves forward and sideways. Inside flexion. Even crossing steps. Rhythm and collection preserved." },
  { orderIndex: 6,  marker: "KXM",            instruction: "Extended trot.",                                                             maxMarks: 10, coefficient: 1, directive: "Maximum lengthening. Uphill, ground-covering strides. Clear transition to collected trot at M." },
  { orderIndex: 7,  marker: "FE",             instruction: "Shoulder-in left.",                                                          maxMarks: 10, coefficient: 1, directive: "Horse on three tracks. Consistent left bend. Inside hind clearly engaged. Compare with right rein shoulder-in." },
  { orderIndex: 8,  marker: "E",              instruction: "10m circle left in collected trot.",                                         maxMarks: 10, coefficient: 1, directive: "Accurate 10m circle. Bend and collection maintained from shoulder-in." },
  { orderIndex: 9,  marker: "E",              instruction: "Half-pass left to F.",                                                       maxMarks: 10, coefficient: 1, directive: "Even crossing steps to the left. Inside flexion. Compare quality with right rein half-pass." },
  { orderIndex: 10, marker: "HXF",            instruction: "Extended trot.",                                                             maxMarks: 10, coefficient: 1, directive: "Maximum lengthening. Compare quality with first diagonal. Clear return to collected trot at F." },
  { orderIndex: 11, marker: "Between A & K",  instruction: "Collected walk.",                                                            maxMarks: 10, coefficient: 1, directive: "Clear, prompt transition. Shorter, higher steps. Four-beat rhythm maintained." },
  { orderIndex: 12, marker: "FXH",            instruction: "Extended walk.",                                                             maxMarks: 10, coefficient: 1, directive: "Maximum ground-covering strides. Horse stretches forward and down. Clear overtrack." },
  { orderIndex: 13, marker: "H",              instruction: "Collected walk. Half-pirouette right.",                                      maxMarks: 10, coefficient: 1, directive: "Clear transition to collected walk. Half-pirouette: horse bends around inside leg with regular four-beat rhythm." },
  { orderIndex: 14, marker: "Between H & C",  instruction: "Half-pirouette left.",                                                       maxMarks: 10, coefficient: 1, directive: "Second half-pirouette with consistent left bend. Regular rhythm. Horse remains on the aids." },
  { orderIndex: 15, marker: "C",              instruction: "Collected trot.",                                                            maxMarks: 10, coefficient: 1, directive: "Prompt upward transition. Energetic departure with engaged hindquarters." },
  { orderIndex: 16, marker: "A",              instruction: "Down the centre line. C – Track left.",                                      maxMarks: 10, coefficient: 1, directive: "Accurate centre line. Straightness. Smooth turn at C." },
  { orderIndex: 17, marker: "H",              instruction: "Collected canter left.",                                                     maxMarks: 10, coefficient: 1, directive: "Strike-off on the correct lead. Balanced, collected canter with good engagement and uphill tendency." },
  { orderIndex: 18, marker: "A",              instruction: "20m circle left in collected canter.",                                       maxMarks: 10, coefficient: 1, directive: "Regular three-beat canter. Accurate 20m circle. Consistent inside bend." },
  { orderIndex: 19, marker: "B",              instruction: "Half-pass left in canter from B to H.",                                      maxMarks: 10, coefficient: 1, directive: "Horse moves forward and sideways in canter. Inside flexion and bend. Even rhythm." },
  { orderIndex: 20, marker: "Between H & C",  instruction: "Flying change left to right.",                                               maxMarks: 10, coefficient: 1, directive: "Clean, forward flying change. Straight. Change occurs simultaneously in fore and hind legs. Horse remains calm and on the aids." },
  { orderIndex: 21, marker: "KXM",            instruction: "Extended canter.",                                                           maxMarks: 10, coefficient: 1, directive: "Maximum lengthening of canter stride. Uphill. Clear return to collected canter at M." },
  { orderIndex: 22, marker: "A",              instruction: "20m circle right in collected canter.",                                      maxMarks: 10, coefficient: 1, directive: "Regular three-beat canter. Accurate 20m circle. Consistent right bend." },
  { orderIndex: 23, marker: "E",              instruction: "Half-pass right in canter from E to K.",                                     maxMarks: 10, coefficient: 1, directive: "Horse moves forward and sideways. Inside flexion. Compare quality with left rein half-pass." },
  { orderIndex: 24, marker: "Between K & F",  instruction: "Flying change right to left.",                                               maxMarks: 10, coefficient: 1, directive: "Clean, forward flying change. Straight. Change simultaneous in both pairs of legs. Horse stays calm." },
  { orderIndex: 25, marker: "HXF",            instruction: "Extended canter.",                                                           maxMarks: 10, coefficient: 1, directive: "Clear lengthening. Compare quality with first diagonal. Return smoothly to collected canter at F." },
  { orderIndex: 26, marker: "A",              instruction: "Collected trot. Down the centre line. G – Halt. Salute.",                    maxMarks: 10, coefficient: 1, directive: "Smooth transition to collected trot. Accurate, straight centre line. Square, immobile halt at G." },
];

// ─────────────────────────────────────────────────────────────────────────────

export async function seedDressageTests() {
  try {
    const existing = await db.select({ name: dressageTestsTable.name }).from(dressageTestsTable);
    const existingNames = new Set(existing.map((r) => r.name));

    const toInsert = DRESSAGE_TESTS.filter((t) => !existingNames.has(t.name));
    if (toInsert.length > 0) {
      await db.insert(dressageTestsTable).values(toInsert);
      logger.info({ count: toInsert.length }, "Seeded dressage tests");
    } else {
      logger.info("Dressage tests already seeded — skipping");
    }

    await seedMovementsForTest("Prelim 1",           PRELIM_1_MOVEMENTS);
    await seedMovementsForTest("Prelim 2",           PRELIM_2_MOVEMENTS);
    await seedMovementsForTest("Prelim 7",           PRELIM_7_MOVEMENTS);
    await seedMovementsForTest("Prelim 12",          PRELIM_12_MOVEMENTS);
    await seedMovementsForTest("Preliminary A",      PRELIMINARY_A_MOVEMENTS);
    await seedMovementsForTest("Preliminary B",      PRELIMINARY_B_MOVEMENTS);
    await seedMovementsForTest("Novice 24",          NOVICE_24_MOVEMENTS);
    await seedMovementsForTest("Novice 27",          NOVICE_27_MOVEMENTS);
    await seedMovementsForTest("Novice 30",          NOVICE_30_MOVEMENTS);
    await seedMovementsForTest("Novice 34",          NOVICE_34_MOVEMENTS);
    await seedMovementsForTest("Novice A",           NOVICE_A_MOVEMENTS);
    await seedMovementsForTest("Novice B",           NOVICE_B_MOVEMENTS);
    await seedMovementsForTest("Elementary A",       ELEMENTARY_A_MOVEMENTS);
    await seedMovementsForTest("Elementary 42",      ELEMENTARY_42_MOVEMENTS);
    await seedMovementsForTest("Elementary 44",      ELEMENTARY_44_MOVEMENTS);
    await seedMovementsForTest("Elementary 49",      ELEMENTARY_49_MOVEMENTS);
    await seedMovementsForTest("Medium 61",          MEDIUM_61_MOVEMENTS);
    await seedMovementsForTest("Medium 63",          MEDIUM_63_MOVEMENTS);
    await seedMovementsForTest("Medium 66",          MEDIUM_66_MOVEMENTS);
    await seedMovementsForTest("Advanced Medium 92", ADVANCED_MEDIUM_92_MOVEMENTS);
    // Production-created tests with alternative names
    await seedMovementsForTest("Preliminary 1",      PRELIM_1_MOVEMENTS);
    await seedMovementsForTest("Preliminary 7",      PRELIM_7_MOVEMENTS);
    await seedMovementsForTest("Novice 22",          NOVICE_22_MOVEMENTS);
  } catch (err) {
    logger.error({ err }, "Failed to seed dressage tests");
  }
}

async function seedMovementsForTest(
  testName: string,
  movements: Array<{ orderIndex: number; marker: string; instruction: string; maxMarks: number; coefficient: number; directive: string }>,
) {
  try {
    const [test] = await db.select().from(dressageTestsTable)
      .where(eq(dressageTestsTable.name, testName));
    if (!test) return;

    const existing = await db.select({ id: dressageTestMovementsTable.id })
      .from(dressageTestMovementsTable)
      .where(eq(dressageTestMovementsTable.testId, test.id));
    if (existing.length > 0) {
      logger.info({ testName }, "Movements already seeded — skipping");
      return;
    }

    await db.insert(dressageTestMovementsTable).values(
      movements.map(m => ({ ...m, testId: test.id }))
    );
    logger.info({ testName, count: movements.length }, "Seeded test movements");
  } catch (err) {
    logger.error({ err, testName }, "Failed to seed movements");
  }
}
