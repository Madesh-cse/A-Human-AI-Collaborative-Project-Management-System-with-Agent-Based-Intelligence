import nlp from "compromise";

const STOP_WORDS = new Set([
  "today","tomorrow","tonight","monday","tuesday","wednesday","thursday",
  "friday","saturday","sunday","week","month","year",
  "before","after","next","last","soon","later",
  "fix","bug","task","issue","deploy","build","update",
  "login","payment","api","create","notify",
  "some","users","client","team","guys"
]);

function cleanName(name: string) {
  return name.replace(/[^a-zA-Z]/g, "").toLowerCase();
}

function isValidUser(candidate: string) {
  return (
    candidate &&
    candidate.length > 2 &&
    !STOP_WORDS.has(candidate)
  );
}

/**
 * 1️⃣ Slack-style @mention (Highest confidence)
 */
function extractMention(text: string): string | null {
  const mention = text.match(/\B@([a-zA-Z0-9_]+)/);
  if (!mention) return null;

  const candidate = cleanName(mention[1]);
  return isValidUser(candidate) ? candidate : null;
}

/**
 * 2️⃣ Greeting-based extraction
 * Example: "Hey Mani,", "Hi Arjun"
 */
function extractGreetingName(text: string): string | null {
  const match = text.match(/^(hey|hi|hello)\s+([a-zA-Z]+)/i);
  if (!match) return null;

  const candidate = cleanName(match[2]);
  return isValidUser(candidate) ? candidate : null;
}

/**
 * 3️⃣ NLP Person detection (compromise)
 */
function extractPersonUsingNLP(message: string): string | null {
  const doc = nlp(message);
  const people = doc.people().out("array");

  if (!people.length) return null;

  const candidate = cleanName(people[0]);
  return isValidUser(candidate) ? candidate : null;
}

/**
 * 4️⃣ Strong assignment patterns only
 */
function extractAssignmentPattern(text: string): string | null {
  const patterns = [
    /\bassign(?:ed)?\s+(?:to\s+)?([a-zA-Z]+)/,
    /\bnotify\s+([a-zA-Z]+)/,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) {
      const candidate = cleanName(match[1]);
      if (isValidUser(candidate)) return candidate;
    }
  }

  return null;
}

/**
 * 5️⃣ First word detection fallback
 */
function extractFirstWordName(original: string): string | null {
  const firstWord = original.split(/[ ,]/)[0];

  if (!firstWord) return null;

  const candidate = cleanName(firstWord);

  return isValidUser(candidate) ? candidate : null;
}

/**
 * 6️⃣ Clean title properly
 */
function cleanTitle(message: string) {
  return message
    .replace(/\B@[a-zA-Z0-9_]+/g, "")
    .replace(/^(hey|hi|hello)\s+[a-zA-Z]+,?/i, "")
    .replace(/\b(assign|assigned|notify)\b\s+[a-zA-Z]+/gi, "")
    .replace(/\b(today|tomorrow|tonight|next\s+\w+|before|after)\b/gi, "")
    .replace(/\s+/g, " ")
    .trim() || "New Task";
}

/**
 * 🚀 MAIN ENTERPRISE EXTRACTOR
 */
export function extractEntities(message: string) {
  const original = message.replace(/^\/+/, "").trim();
  const lower = original.toLowerCase();

  let assignedToName: string | null = null;

  // Proper priority order
  assignedToName =
    extractMention(original) ||
    extractGreetingName(original) ||     // 🔥 NEW
    extractPersonUsingNLP(original) ||
    extractAssignmentPattern(lower) ||
    extractFirstWordName(original);

  const title = cleanTitle(original);

  return {
    title,
    assignedToName
  };
}
