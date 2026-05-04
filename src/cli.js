#!/usr/bin/env node
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { RagKnowledgeBase } from "./rag.js";

function main(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);
  const result = new RagKnowledgeBase({ docsDir: args.docsDir }).load().query(args.question, {
    topK: Number(args.topK),
    minScore: Number(args.minScore)
  });
  const report = args.format === "json" ? JSON.stringify(result, null, 2) : renderMarkdown(result);

  if (args.output) {
    mkdirSync(dirname(args.output), { recursive: true });
    writeFileSync(args.output, report, "utf8");
  } else {
    process.stdout.write(`${report}\n`);
  }
}

function parseArgs(argv) {
  const args = {
    question: "",
    docsDir: "knowledge",
    topK: "3",
    minScore: "0.08",
    format: "markdown",
    output: ""
  };
  const rest = [];

  for (let index = 0; index < argv.length; index += 1) {
    const item = argv[index];
    if (item === "--docs") {
      args.docsDir = argv[++index];
    } else if (item === "--top-k") {
      args.topK = argv[++index];
    } else if (item === "--min-score") {
      args.minScore = argv[++index];
    } else if (item === "--format") {
      args.format = argv[++index];
    } else if (item === "--output") {
      args.output = argv[++index];
    } else {
      rest.push(item);
    }
  }

  if (!["markdown", "json"].includes(args.format)) {
    throw new Error("--format must be markdown or json");
  }
  args.question = rest.join(" ");
  if (!args.question) {
    throw new Error("Missing question.");
  }
  return args;
}

function renderMarkdown(result) {
  const citations = result.citations
    .map((citation) => `- ${citation.chunkId} score=${citation.score}: ${citation.preview}`)
    .join("\n") || "- 無";

  return `# RAG Answer Report

## Question

${result.question}

## Answer

${result.answer}

## Retrieval

- Confidence: ${result.confidence}
- Retrieved chunks: ${result.retrievedCount}
- Low confidence: ${result.lowConfidence}

## Citations

${citations}
`;
}

try {
  main();
} catch (error) {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
}
