type Scheduled = { startAt: string | null; endAt: string | null };

/** Whether an event has ended; null while its date is not set. */
export function getEventStatus(
  event: Scheduled,
  now = Date.now(),
): "held" | "upcoming" | null {
  if (!event.startAt) return null;
  return Date.parse(event.endAt ?? event.startAt) < now ? "held" : "upcoming";
}

/** The next event that has not ended, or else the most recent one. */
export function selectFeaturedEvent<T extends Scheduled>(
  events: readonly T[],
  now = Date.now(),
) {
  const dated = events
    .filter((event) => event.startAt)
    .sort(
      (left, right) => Date.parse(left.startAt!) - Date.parse(right.startAt!),
    );
  return (
    dated.find((event) => getEventStatus(event, now) === "upcoming") ??
    dated.at(-1) ??
    events[0] ??
    null
  );
}
