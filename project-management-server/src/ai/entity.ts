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

  // 🔥 1️⃣ Remove starting slash but KEEP original casing
  const cleanedMessage = message.replace(/^\/+/, "").trim();

  const doc = nlp(cleanedMessage); // ✅ DO NOT lowercase here
  let assignedToName: string | null = null;

  // ===============================
  // 2️⃣ NLP PERSON DETECTION
  // ===============================
  const people = doc.people().out("array");

  if (people.length) {
    const candidate = cleanName(people[0]);
    if (!STOP_WORDS.includes(candidate)) {
      assignedToName = candidate;
    }
  }

  // ===============================
  // 3️⃣ FIRST WORD NAME DETECTION (Slack-like)
  // ===============================
  if (!assignedToName) {
    const firstWord = cleanedMessage.split(" ")[0];

    if (
      firstWord &&
      firstWord[0] === firstWord[0].toUpperCase() &&
      !STOP_WORDS.includes(firstWord.toLowerCase())
    ) {
      assignedToName = cleanName(firstWord);
    }
  }

  // ===============================
  // 4️⃣ LOWERCASE FOR REGEX MATCHING
  // ===============================
  let text = cleanedMessage.toLowerCase();

  text = text.replace(
    /\b(today|tomorrow|tonight|next\s+\w+|monday|tuesday|wednesday|thursday|friday|saturday|sunday|before|after)\b/g,
    ""
  );

  // ===============================
  // 5️⃣ SMART USER PATTERNS
  // ===============================
  if (!assignedToName) {
    const patterns = [
      /\bassign\s+to\s+(\w+)/,
      /\bassign\s+(\w+)/,
      /\b@(\w+)/,
      /\bfor\s+(\w+)/,
      /\bnotify\s+(\w+)/,
      /\bto\s+(\w+)/,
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
  // 6️⃣ CLEAN TITLE
  // ===============================
  let title = cleanedMessage
    .replace(/@(\w+)/g, "")
    .replace(/\b(assign|assigned|notify|to|for|by)\b\s+\w+/gi, "")
    .replace(/\b(today|tomorrow|tonight|next\s+\w+|before|after)\b/gi, "")
    .trim();

  if (!title) title = "New Task";

  return {
    title,
    assignedToName
  };
}
