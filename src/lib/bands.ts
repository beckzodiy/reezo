// How IELTS turns right answers and marks into bands. Shared by the server and the Mini App.
// https://ielts.org/take-a-test/your-results/ielts-scoring-in-detail gives the bands 5, 6, 7 and 8 and says that the
// limits differ a little from test to test. The ones between them are what most tests have had.

type Table = [least: number, band: number][];

export const READING_BANDS: Table = [
  [39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6], [19, 5.5], [15, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [2, 2], [1, 1],
];
export const LISTENING_BANDS: Table = [
  [39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6], [18, 5.5], [16, 5], [13, 4.5], [11, 4], [8, 3.5], [6, 3], [4, 2.5], [2, 2], [1, 1],
];

export const findBand = (table: Table, right: number) => table.find(([least]) => right >= least)?.[1] ?? 0;

export const formatBand = (band: number) => band.toFixed(1);

const mean = (numbers: number[]) => numbers.reduce((sum, n) => sum + n, 0) / numbers.length;

/** To the nearest half band. A quarter goes up, as in IELTS: 6.25 is 6.5 and 6.75 is 7 */
export const roundBand = (band: number) => Math.floor(band * 2 + 0.5 + 1e-9) / 2;

/** The four criteria count the same */
export const toSpeakingBand = (marks: number[]) => roundBand(mean(marks));

/** The second task counts twice as much as the first */
export const toWritingBand = ([first, second]: number[][]) => roundBand((mean(first) + 2 * mean(second)) / 3);

export const toOverallBand = (bands: number[]) => roundBand(mean(bands));
