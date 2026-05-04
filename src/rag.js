import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const STOPWORDS = new Set([
  "the",
  "a",
  "an",
  "and",
  "or",
  "to",
  "of",
  "in",
  "for",
  "with",
  "we",
  "should",
  "how",
  "what",
  "is",
  "are",
  "be",
  "this",
  "that",
  "it",
  "as",
  "on",
  "by",
  "our"
]);

export class RagKnowledgeBase {
  constructor({ docsDir = "knowledge", chunkSize = 90, overlap = 18 } = {}) {
    this.docsDir = docsDir;
    this.chunkSize = chunkSize;
    this.overlap = overlap;
    this.documents = [];
    this.chunks = [];
  }

  load() {
    const files = readdirSync(this.docsDir)
      .filter((name) => name.endsWith(".md") || name.endsWith(".txt"))
      .sort();

    this.documents = files.map((file) => ({
      id: file,
      path: join(this.docsDir, file),
      text: readFileSync(join(this.docsDir, file), "utf8")
    }));

    this.chunks = this.documents.flatMap((document) => chunkDocument(document, this.chunkSize, this.overlap));
    return this;
  }

  query(question, { topK = 3, minScore = 0.08 } = {}) {
    if (!question || !question.trim()) {
      throw new Error("question must not be empty");
    }
    if (this.chunks.length === 0) {
      this.load();
    }

    const queryVector = termVector(question);
    const ranked = this.chunks
      .map((chunk) => ({
        ...chunk,
        score: cosine(queryVector, chunk.vector)
      }))
      .filter((chunk) => chunk.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);

    const confidence = ranked.length ? round(ranked[0].score) : 0;
    const answer = composeAnswer(question, ranked, minScore);
    return {
      question,
      answer,
      confidence,
      citations: ranked.map((chunk) => ({
        document: chunk.documentId,
        chunkId: chunk.id,
        score: round(chunk.score),
        preview: chunk.text.slice(0, 180)
      })),
      retrievedCount: ranked.length,
      lowConfidence: confidence < minScore
    };
  }
}

export function chunkDocument(document, chunkSize = 90, overlap = 18) {
  const words = document.text.split(/\s+/).filter(Boolean);
  const chunks = [];
  const step = Math.max(1, chunkSize - overlap);

  for (let start = 0; start < words.length; start += step) {
    const text = words.slice(start, start + chunkSize).join(" ");
    if (!text.trim()) {
      continue;
    }
    chunks.push({
      id: `${document.id}#${chunks.length + 1}`,
      documentId: document.id,
      startWord: start,
      text,
      vector: termVector(text)
    });
    if (start + chunkSize >= words.length) {
      break;
    }
  }

  return chunks;
}

export function termVector(text) {
  const vector = new Map();
  for (const token of tokenize(text)) {
    if (STOPWORDS.has(token)) {
      continue;
    }
    vector.set(token, (vector.get(token) ?? 0) + 1);
  }
  return vector;
}

export function cosine(left, right) {
  let dot = 0;
  let leftNorm = 0;
  let rightNorm = 0;

  for (const value of left.values()) {
    leftNorm += value * value;
  }
  for (const value of right.values()) {
    rightNorm += value * value;
  }
  for (const [key, value] of left.entries()) {
    dot += value * (right.get(key) ?? 0);
  }

  if (leftNorm === 0 || rightNorm === 0) {
    return 0;
  }
  return dot / (Math.sqrt(leftNorm) * Math.sqrt(rightNorm));
}

function composeAnswer(question, chunks, minScore) {
  if (chunks.length === 0 || chunks[0].score < minScore) {
    return "我沒有找到足夠可靠的知識庫內容來回答這個問題。請補充文件或改寫問題。";
  }

  const evidence = chunks
    .slice(0, 2)
    .map((chunk) => `- [${chunk.id}] ${compress(chunk.text)}`)
    .join("\n");

  return `根據知識庫，這個問題「${question}」應該用引用來源回答，而不是憑空生成。\n\n${evidence}`;
}

function tokenize(text) {
  return text.toLowerCase().match(/[\w\u4e00-\u9fff]+/g) ?? [];
}

function compress(text) {
  const normalized = text.replace(/\s+/g, " ").trim();
  return normalized.length <= 260 ? normalized : `${normalized.slice(0, 257)}...`;
}

function round(value) {
  return Math.round(value * 1000) / 1000;
}
