const SKILL_RULES = [
  {
    skill: "backend",
    keywords: [
      "login",
      "auth",
      "authentication",
      "jwt",
      "token",
      "api",
      "server",
      "node",
      "express"
    ]
  },
  {
    skill: "frontend",
    keywords: [
      "ui",
      "button",
      "layout",
      "react",
      "css",
      "component",
      "design"
    ]
  },
  {
    skill: "database",
    keywords: [
      "database",
      "db",
      "schema",
      "mongo",
      "query",
      "index"
    ]
  },
  {
    skill: "devops",
    keywords: [
      "deploy",
      "docker",
      "pipeline",
      "nginx",
      "ci",
      "cd"
    ]
  }
];

function detectSkill(message: string): string | null {
  const text = message.toLowerCase();
  for (const rule of SKILL_RULES) {
    if (rule.keywords.some(keyword => text.includes(keyword))) {
      return rule.skill;
    }
  }
  return null;
}

function detectPriority(message: string): "low" | "medium" | "high" {
  const text = message.toLowerCase();

  if (/urgent|critical|high/.test(text)) return "high";
  if (/low|minor/.test(text)) return "low";
  return "medium";
}

function cleanTitle(message: string) {
  return message
    // Remove leading slashes
    .replace(/^\/+/g, "")
    // Remove repeated "create task" or similar commands
    .replace(/\b(create task)+\b/gi, "")
    // Remove priority words
    .replace(/\b(priority|high|medium|low)\b/gi, "")
    // Remove due keywords and dates
    .replace(/\bdue\b/gi, "")
    .replace(/\b(today|tomorrow|tonight)\b/gi, "")
    .replace(/\b\d{4}-\d{2}-\d{2}\b/g, "")
    // Normalize spaces
    .replace(/\s+/g, " ")
    .trim() || "New Task";
}

export function extractEntities(message: string) {
  const original = message.replace(/^\/+/, "").trim();

  const title = cleanTitle(original);
  const requiredSkill = detectSkill(original);
  const priority = detectPriority(original);

  return {
    title,
    requiredSkill,
    priority
  };
}