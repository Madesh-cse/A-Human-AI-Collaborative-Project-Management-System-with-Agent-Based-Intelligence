import * as chrono from "chrono-node";

export function extractTime(message: string): string | null {
  const results = chrono.parse(message);

  if (!results.length) return null;

  const date = results[0].start.date();

  // Prevent past date auto-selection
  if (date.getTime() < Date.now()) {
    return null;
  }

  return date.toISOString();
}
