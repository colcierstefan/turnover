export type ReachedAiLimit = Readonly<{
  // ISO date of the first day of next month; null when the feature is turned off.
  availableAgainOn: string | null;
}>;
