// const PRIORITY_RULES = [
//   { level: "HIGH", keywords: ["urgent", "asap", "immediately", "critical", "blocker", "p1", "high priority"] },
//   { level: "MEDIUM", keywords: ["medium", "normal priority", "p2"] },
//   { level: "LOW", keywords: ["low", "minor", "whenever", "not urgent", "p3"] },
// ];

// export function extractPriority(message: string): "HIGH" | "MEDIUM" | "LOW" | "NORMAL" {
//   const text = message.toLowerCase();

//   for (const rule of PRIORITY_RULES) {
//     if (rule.keywords.some(keyword => text.includes(keyword))) {
//       return rule.level as any;
//     }
//   }

//   return "NORMAL";
// }
