type Row = [period: string, value: number];

/**
 * The history files drop their oldest days as new ones come in, so their first month is short a few days, then gone.
 * A month once saved stays as it was, and no earlier day's chart changes.
 */
export function keepOlder(saved: Row[] | undefined, pts: Row[]): Row[] {
  const older = (saved ?? []).filter(([p]) => p <= pts[0][0]);
  return [...older, ...(older.at(-1)?.[0] === pts[0][0] ? pts.slice(1) : pts)];
}
