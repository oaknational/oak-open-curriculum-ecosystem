/**
 * Order two texts by their characters, the same on every host.
 *
 * @remarks
 * The topic orders names, paths and times with this one comparison. Times in
 * a session record are one format in one zone, so their text order is their
 * time order. A locale's collation would order differently from host to
 * host, and a log written on one must read the same on another.
 *
 * @param left - A text.
 * @param right - Another.
 * @returns A negative number when `left` comes first, a positive one when
 *   `right` does, and zero when they are equal.
 */
export function compareText(left: string, right: string): number {
  if (left === right) {
    return 0;
  }
  return left < right ? -1 : 1;
}
