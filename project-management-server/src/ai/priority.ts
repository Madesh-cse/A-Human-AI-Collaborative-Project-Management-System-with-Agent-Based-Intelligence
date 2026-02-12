export function extractPriority(msg: string) {
  msg = msg.toLowerCase();

  if (msg.includes("urgent") || msg.includes("high priority")) return "HIGH";
  if (msg.includes("medium")) return "MEDIUM";
  if (msg.includes("low")) return "LOW";

  return "NORMAL";
}
