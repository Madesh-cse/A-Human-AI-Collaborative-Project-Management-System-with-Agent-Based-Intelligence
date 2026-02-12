import * as chrono from "chrono-node";

export function extractTime(message: string): string | null {
  const parsed = chrono.parseDate(message);
  if (!parsed) return null;
  return parsed.toISOString();
}
