import nlp from "compromise";

// Words that should NEVER be usernames
const STOP_WORDS = [
  "today","tomorrow","tonight","monday","tuesday","wednesday","thursday",
  "friday","saturday","sunday","week","month","year",
  "before","after","next","last","soon","later",
  "fix","bug","task","issue","deploy","build","update","login","payment","api","create","notify"
];

function cleanName(name: string) {
  return name.replace(/[^a-zA-Z]/g, "").toLowerCase();
}

export function extractEntities(message: string) {
  let text = message.toLowerCase();

  const doc = nlp(text);
  let assignedToName: string | null = null;

  // ===============================
  // 1️⃣ NLP PERSON DETECTION
  // ===============================
  const people = doc.people().out("array");
  if (people.length) {
    const candidate = cleanName(people[0]);
    if (!STOP_WORDS.includes(candidate)) {
      assignedToName = candidate;
    }
  }

  // ===============================
  // 2️⃣ REMOVE DATE PHRASES BEFORE REGEX
  // ===============================
  text = text.replace(
    /\b(today|tomorrow|tonight|next\s+\w+|monday|tuesday|wednesday|thursday|friday|saturday|sunday|before|after)\b/g,
    ""
  );

  // ===============================
  // 3️⃣ SMART USER PATTERNS (CONTEXT BASED)
  // ===============================
  if (!assignedToName) {
    const patterns = [
      /\bassign\s+to\s+(\w+)/,
      /\bassign\s+(\w+)/,
      /\bfor\s+(\w+)/,
      /\b@(\w+)/,
      /\bnotify\s+(\w+)/,
      /\bto\s+(\w+)/,   // LAST fallback
    ];

    for (const p of patterns) {
      const match = text.match(p);
      if (match) {
        const candidate = cleanName(match[1]);
        if (!STOP_WORDS.includes(candidate)) {
          assignedToName = candidate;
          break;
        }
      }
    }
  }

  // ===============================
  // 4️⃣ TITLE CLEANING
  // ===============================
  let title = message
    .replace(/^\/+/g, "")
    .replace(/@(\w+)/g, "")
    .replace(/\b(assign|assigned|notify|to|for|by)\b\s+\w+/g, "")
    .replace(/\b(today|tomorrow|tonight|next\s+\w+|before|after)\b/g, "")
    .trim();

  if (!title) title = "New Task";

  return {
    title,
    assignedToName
  };
}
