/**
 * The programs that run in the child processes, as text. Each stands beside its
 * own copy of the built element, `element.js`.
 */
import type { Arm } from './judgement.js';

/** The functions of the tree arithmetic, each with its expression as a caller would write it. */
export const SUBJECTS = {
  parentOf: '(index - 1) >>> 1',
  leftChildOf: '2 * index + 1',
  firstLeafOf: 'index >>> 1',
} as const;

export type Subject = keyof typeof SUBJECTS;

const CALLS = 100_000;
/** The planted side makes 3% more calls, and reports its time as though it had not. */
const PLANTED_CALLS = 103_000;
const WARMING_ROUNDS = 200;
const TIMED_ROUNDS = 201;

/**
 * A program that times one side of one subject and prints nanoseconds a call:
 * the middle one of its timed rounds. Both sides are the same loop, and differ
 * only in what stands where the answer is made. Every answer goes into a sum
 * that is printed, so none can be left out.
 *
 * @param subject - The element's function.
 * @param arm - The side of the batch.
 * @returns The text of an ES module.
 */
export function timingProgram(subject: Subject, arm: Arm): string {
  const isElement = arm === 'element' || arm === 'element-copy';
  const importLine = isElement ? `import { ${subject} } from './element.js';` : '';
  const answer = isElement ? `${subject}(index)` : SUBJECTS[subject];
  return `${importLine}
function pass(calls) {
  let sum = 0;
  for (let index = 1; index <= calls; index += 1) {
    sum = (sum + (${answer})) | 0;
  }
  return sum;
}
const calls = ${String(arm === 'planted' ? PLANTED_CALLS : CALLS)};
const times = [];
let kept = 0;
for (let round = 0; round < ${String(WARMING_ROUNDS + TIMED_ROUNDS)}; round += 1) {
  const start = process.hrtime.bigint();
  kept = (kept + pass(calls)) | 0;
  const end = process.hrtime.bigint();
  if (round >= ${String(WARMING_ROUNDS)}) times.push(Number(end - start));
}
times.sort((one, other) => one - other);
const middle = times[(times.length - 1) / 2];
console.log(JSON.stringify({ nanosecondsPerCall: middle / ${String(CALLS)}, kept }));
`;
}

/**
 * A program that checks every index and every length the element takes, 2^32 of
 * them, and prints how many answers were wrong. It knows the right answers by
 * counting through the tree in level order: each place in turn has the next two
 * places as its children.
 */
export const WHOLE_DOMAIN_PROGRAM = `import { MAX_TREE_INDEX, firstLeafOf, leftChildOf, parentOf } from './element.js';
let wrong = 0;
let checked = 0;
let nextLeft = 1;
for (let index = 0; index <= MAX_TREE_INDEX; index += 1) {
  if (leftChildOf(index) !== nextLeft) wrong += 1;
  nextLeft += 2;
  checked += 1;
}
let parent = 0;
let isRight = false;
for (let index = 1; index <= MAX_TREE_INDEX; index += 1) {
  if (parentOf(index) !== parent) wrong += 1;
  if (isRight) parent += 1;
  isRight = !isRight;
  checked += 1;
}
let leaf = 0;
let isOdd = false;
for (let length = 0; length <= MAX_TREE_INDEX + 1; length += 1) {
  if (firstLeafOf(length) !== leaf) wrong += 1;
  if (isOdd) leaf += 1;
  isOdd = !isOdd;
  checked += 1;
}
console.log(JSON.stringify({ checked, wrong }));
`;
