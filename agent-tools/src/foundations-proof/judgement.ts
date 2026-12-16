/**
 * How a batch of timings of a Capability Foundations element is judged.
 *
 * The element is timed against the same expression written by hand in the
 * caller. One process can settle at one speed and the next at another, so no
 * judgement rests on one process: each side's processes are pooled before one
 * side is divided by the other. Each side runs as two identical copies, and how
 * far those copies come apart is the batch's own noise. A difference within the
 * noise is no difference. A side with a known amount of extra work runs in the
 * same batch: a batch that cannot see it can judge nothing.
 */

/** The sides of a batch. Each is run from files of its own. */
export const ARMS = ['element', 'element-copy', 'by-hand', 'by-hand-copy', 'planted'] as const;

export type Arm = (typeof ARMS)[number];

/** One figure a process, in nanoseconds a call, for each side. */
export type BatchTimes = Readonly<Record<Arm, readonly number[]>>;

/** A process this many times slower than the batch's fastest is counted as slow. */
const SLOW_PROCESS_RATIO = 1.15;

type Verdict = 'cannot-judge' | 'no-difference' | 'element-slower' | 'element-faster';

export interface Judgement {
  readonly verdict: Verdict;
  /** How much more the element takes than the expression by hand; 0.01 is one per cent. */
  readonly difference: number;
  /** The wider of the two gaps between a side and its own copy. */
  readonly noise: number;
  /** How much more the side with extra work takes than the expression by hand. */
  readonly plantedDifference: number;
  /** How many processes of each side ran slow. */
  readonly slowProcesses: Readonly<Record<Arm, number>>;
}

/**
 * The order in which the sides run in one round. Each round starts one side
 * later, so every side takes every position equally often.
 *
 * @param round - The round's number, from 0.
 * @returns Every side once.
 */
export function orderOfRound(round: number): readonly Arm[] {
  const start = round % ARMS.length;
  return [...ARMS.slice(start), ...ARMS.slice(0, start)];
}

function mean(figures: readonly number[]): number {
  return figures.reduce((sum, figure) => sum + figure, 0) / figures.length;
}

/** How far apart two copies of one thing are, whichever came out slower. */
function gapBetweenCopies(one: readonly number[], other: readonly number[]): number {
  const [first, second] = [mean(one), mean(other)];
  return Math.max(first, second) / Math.min(first, second) - 1;
}

function verdictOf(difference: number, noise: number, plantedDifference: number): Verdict {
  if (plantedDifference <= noise) {
    return 'cannot-judge';
  }
  if (Math.abs(difference) <= noise) {
    return 'no-difference';
  }
  return difference > 0 ? 'element-slower' : 'element-faster';
}

function countSlow(times: BatchTimes): Judgement['slowProcesses'] {
  const limit = Math.min(...ARMS.flatMap((arm) => times[arm])) * SLOW_PROCESS_RATIO;
  const slowOf = (arm: Arm): number => times[arm].filter((figure) => figure > limit).length;
  return {
    element: slowOf('element'),
    'element-copy': slowOf('element-copy'),
    'by-hand': slowOf('by-hand'),
    'by-hand-copy': slowOf('by-hand-copy'),
    planted: slowOf('planted'),
  };
}

/**
 * Judge one batch.
 *
 * @param times - Every side's figures, at least one each, each above zero.
 * @returns The verdict and the figures it rests on.
 */
export function judge(times: BatchTimes): Judgement {
  const byHand = mean([...times['by-hand'], ...times['by-hand-copy']]);
  const difference = mean([...times.element, ...times['element-copy']]) / byHand - 1;
  const plantedDifference = mean(times.planted) / byHand - 1;
  const noise = Math.max(
    gapBetweenCopies(times.element, times['element-copy']),
    gapBetweenCopies(times['by-hand'], times['by-hand-copy']),
  );
  return {
    verdict: verdictOf(difference, noise, plantedDifference),
    difference,
    noise,
    plantedDifference,
    slowProcesses: countSlow(times),
  };
}
