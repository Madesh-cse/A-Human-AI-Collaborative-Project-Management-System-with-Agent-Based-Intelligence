import nlp from "compromise";

/**
 * Words that should NEVER be detected as user names
 */
const STOP_WORDS = new Set([
  "today","tomorrow","tonight","monday","tuesday","wednesday","thursday",
  "friday","saturday","sunday","week","month","year",
  "before","after","next","last","soon","later",
  "fix","bug","task","issue","deploy","build","update",
  "login","payment","api","create","notify","debug",
  "error","problem","server","database",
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

//////////////////////////////////////////////////////
// 1️⃣ Slack style @mention detection
//////////////////////////////////////////////////////

function extractMention(text: string): string | null {
  const mention = text.match(/\B@([a-zA-Z0-9_]+)/);

  if (!mention) return null;

  const candidate = cleanName(mention[1]);

  return isValidUser(candidate) ? candidate : null;
}

//////////////////////////////////////////////////////
// 2️⃣ Greeting detection
// Example: "Hey Mani fix login"
//////////////////////////////////////////////////////

function extractGreetingName(text: string): string | null {
  const match = text.match(/^(hey|hi|hello)\s+([a-zA-Z]+)/i);

  if (!match) return null;

  const candidate = cleanName(match[2]);

  return isValidUser(candidate) ? candidate : null;
}

//////////////////////////////////////////////////////
// 3️⃣ NLP Person Detection using compromise
//////////////////////////////////////////////////////

function extractPersonUsingNLP(message: string): string | null {
  const doc = nlp(message);

  const people = doc.people().out("array");

  if (!people.length) return null;

  for (const person of people) {
    const candidate = cleanName(person);

    if (isValidUser(candidate)) {
      return candidate;
    }
  }

  return null;
}

//////////////////////////////////////////////////////
// 4️⃣ Assignment patterns
//////////////////////////////////////////////////////

function extractAssignmentPattern(text: string): string | null {

  const patterns = [

    /\bassign(?:ed)?\s+(?:to\s+)?([a-zA-Z]+)/i,

    /\bnotify\s+([a-zA-Z]+)/i,

    /\bby\s+([a-zA-Z]+)/i,

    /\bfor\s+([a-zA-Z]+)/i,

    /\bto\s+([a-zA-Z]+)/i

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

//////////////////////////////////////////////////////
// 5️⃣ First word fallback
// Only if it looks like a real name
//////////////////////////////////////////////////////

function extractFirstWordName(original: string): string | null {

  const firstWord = original.split(/[ ,]/)[0];

  if (!firstWord) return null;

  const looksLikeName = /^[A-Z][a-z]+$/.test(firstWord);

  if (!looksLikeName) return null;

  const candidate = cleanName(firstWord);

  return isValidUser(candidate) ? candidate : null;
}

//////////////////////////////////////////////////////
// 6️⃣ Clean task title
//////////////////////////////////////////////////////

function cleanTitle(message: string) {

  return message
    .replace(/\B@[a-zA-Z0-9_]+/g, "")
    .replace(/^(hey|hi|hello)\s+[a-zA-Z]+,?/i, "")
    .replace(/\b(assign|assigned|notify|by|to|for)\b\s+[a-zA-Z]+/gi, "")
    .replace(/\b(today|tomorrow|tonight|next\s+\w+|before|after)\b/gi, "")
    .replace(/\s+/g, " ")
    .trim() || "New Task";

}

//////////////////////////////////////////////////////
// 🚀 MAIN ENTITY EXTRACTOR
//////////////////////////////////////////////////////

export function extractEntities(message: string) {

  const original = message.replace(/^\/+/, "").trim();

  const lower = original.toLowerCase();

  let assignedToName: string | null = null;

  assignedToName =
    extractMention(original) ||
    extractGreetingName(original) ||
    extractPersonUsingNLP(original) ||
    extractAssignmentPattern(lower) ||
    extractFirstWordName(original);

  const title = cleanTitle(original);

  return {
    title,
    assignedToName
  };
}