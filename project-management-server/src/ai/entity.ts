const SKILL_RULES = [
  {
    skill: "backend",
    keywords: [
      "login", "auth", "authentication", "jwt", "token",
      "api", "rest api", "graphql", "endpoint",
      "server", "node", "express", "middleware",
      "authorization", "session", "cookie",
      "upload", "file upload", "image upload",
      "email", "otp", "verification",
      "security", "encryption", "bcrypt",
      "webhook", "microservice",
      "rate limit", "validation",
      "controller", "service", "mvc",
      "socket", "websocket", "real-time",
      "payment", "stripe", "razorpay"
    ]
  },

  {
    skill: "frontend",
    keywords: [
      "ui", "ux", "button", "layout", "design",
      "react", "vue", "angular",
      "component", "props", "state", "hook",
      "css", "scss", "tailwind", "bootstrap",
      "responsive", "mobile", "tablet",
      "animation", "transition", "framer",
      "modal", "dropdown", "form",
      "validation", "input field",
      "dashboard", "chart", "graph",
      "theme", "dark mode",
      "drag and drop", "kanban",
      "pagination", "infinite scroll",
      "frontend", "client side",
      "navigation", "sidebar", "navbar",
      "performance", "lazy loading"
    ]
  },

  {
    skill: "database",
    keywords: [
      "database", "db", "schema",
      "mongo", "mongodb", "mongoose",
      "sql", "mysql", "postgres",
      "query", "aggregation", "join",
      "index", "indexing",
      "optimization", "performance",
      "migration", "seeding",
      "data modeling", "normalization",
      "transaction", "locking",
      "backup", "restore",
      "redis", "cache", "caching",
      "nosql"
    ]
  },

  {
    skill: "devops",
    keywords: [
      "deploy", "deployment",
      "docker", "container",
      "kubernetes", "k8s",
      "nginx", "server config",
      "ci", "cd", "pipeline",
      "github actions", "jenkins",
      "aws", "ec2", "s3", "lambda",
      "azure", "gcp",
      "hosting", "domain",
      "ssl", "https",
      "monitoring", "logging",
      "scaling", "load balancer",
      "devops", "infrastructure"
    ]
  },

  {
    skill: "ai-ml",
    keywords: [
      "ai", "ml", "machine learning",
      "model", "training", "prediction",
      "nlp", "natural language",
      "chatbot", "recommendation",
      "classification", "regression",
      "tensorflow", "pytorch",
      "data science", "analysis",
      "feature engineering",
      "dataset", "accuracy",
      "inference"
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