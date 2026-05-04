import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chunkDocument, cosine, RagKnowledgeBase, termVector } from "../src/rag.js";

const tests = [
  ["empty question is rejected", testEmptyQuestionIsRejected],
  ["chunking creates overlapping chunks", testChunkingCreatesChunks],
  ["cosine ranks similar text higher", testCosineSimilarity],
  ["query returns citations", testQueryReturnsCitations],
  ["out of scope question is low confidence", testOutOfScopeQuestion],
  ["eval cases pass", testEvalCasesPass]
];

let failed = 0;

for (const [name, test] of tests) {
  try {
    test();
    console.log(`ok - ${name}`);
  } catch (error) {
    failed += 1;
    console.error(`not ok - ${name}`);
    console.error(error.stack ?? error.message);
  }
}

if (failed > 0) {
  process.exitCode = 1;
} else {
  console.log(`\n${tests.length} tests passed`);
}

function testEmptyQuestionIsRejected() {
  assert.throws(() => new RagKnowledgeBase().load().query(""), /must not be empty/);
}

function testChunkingCreatesChunks() {
  const text = Array.from({ length: 120 }, (_, index) => `word${index}`).join(" ");
  const chunks = chunkDocument({ id: "doc.md", text }, 50, 10);
  assert.equal(chunks.length, 3);
  assert.equal(chunks[1].startWord, 40);
}

function testCosineSimilarity() {
  const query = termVector("customer refund guardrail");
  const close = termVector("refund guardrail customer support");
  const far = termVector("cake recipe chocolate");
  assert.ok(cosine(query, close) > cosine(query, far));
}

function testQueryReturnsCitations() {
  const result = new RagKnowledgeBase().load().query("What should customer support agents avoid inventing?");
  assert.ok(result.citations.length > 0);
  assert.equal(result.citations[0].document, "customer-support-guardrails.md");
  assert.ok(result.answer.includes("customer-support-guardrails.md"));
}

function testOutOfScopeQuestion() {
  const result = new RagKnowledgeBase().load().query("What is the best recipe for chocolate cake?");
  assert.equal(result.lowConfidence, true);
}

function testEvalCasesPass() {
  const cases = JSON.parse(readFileSync("evals/eval_cases.json", "utf8"));
  const kb = new RagKnowledgeBase().load();

  for (const evalCase of cases) {
    const result = kb.query(evalCase.question);
    assert.equal(result.lowConfidence, evalCase.expected_low_confidence, evalCase.name);
    assert.ok(result.confidence >= evalCase.minimum_confidence, evalCase.name);
    if (evalCase.expected_document) {
      assert.equal(result.citations[0].document, evalCase.expected_document, evalCase.name);
    }
  }
}
