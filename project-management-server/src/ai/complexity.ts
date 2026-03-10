const complexityKeywords: Record<string, number> = {
  payment: 4,
  authentication: 4,
  integration: 4,
  microservice: 4,

  api: 3,
  backend: 3,
  database: 3,
  server: 3,

  frontend: 2,
  ui: 2,
  component: 2,
  dashboard: 2,

  bug: -1,
  fix: -1,
  typo: -2,
  css: -2,
  style: -2
};

export function detectComplexity(title: string): number {

  const text = title.toLowerCase();

  let score = 5;

  for (const keyword in complexityKeywords) {

    if (text.includes(keyword)) {
      score += complexityKeywords[keyword];
    }

  }

  return Math.max(1, Math.min(score, 10));
}