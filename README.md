# RAG Knowledge Base with Evals

[![Test](https://github.com/andrewzxlin/rag-knowledgebase-evals/actions/workflows/test.yml/badge.svg)](https://github.com/andrewzxlin/rag-knowledgebase-evals/actions/workflows/test.yml)

一個用來展示 **LLM Engineer / RAG / Agentic Workflow** 基本能力的作品集專案。它會讀取本地知識庫文件，切 chunk，做 retrieval，產生有 citations 的回答，並用 eval cases 驗證 retrieval 品質與低信心行為。

> 第一版不依賴外部 API，使用 deterministic term-vector retrieval。這讓專案 clone 後可以直接跑 demo 和 tests，也方便面試時解釋 RAG 系統的每個工程步驟。

## 這個專案展示什麼

- Knowledge base ingestion
- Chunking with overlap
- Vector-like retrieval
- Cosine similarity ranking
- Citations
- Confidence / low-confidence behavior
- Evals / regression tests
- 中文文件與架構說明

## Workflow

```text
Markdown knowledge base
  -> Document Loader
  -> Chunker with overlap
  -> Term Vector Index
  -> Retriever
  -> Citation Answer Composer
  -> Confidence Gate
  -> Final Report
```

## 快速開始

需要 Node.js 20+。

```bash
npm test
npm run demo
node src/cli.js "How should RAG systems be evaluated?"
```

輸出 JSON：

```bash
node src/cli.js "What should customer support agents avoid inventing?" --format json
```

輸出到檔案：

```bash
node src/cli.js "How should agentic workflows handle human review?" --output outputs/report.md
```

## 測試

```bash
npm test
```

測試涵蓋：

- 空問題防呆
- chunking overlap
- cosine similarity
- citations
- out-of-scope low confidence
- `evals/eval_cases.json` retrieval regression cases

## 範例輸出摘要

問題：

```text
What should customer support agents avoid inventing?
```

輸出會包含：

- Answer
- Confidence
- Retrieved chunks
- Low-confidence flag
- Citations，例如 `customer-support-guardrails.md#1`

## 目前限制

- 沒有使用真實 embedding model。
- 沒有使用 LLM 生成自然語言長回答。
- term-vector retrieval 對同義詞與語意改寫不敏感。
- confidence 是簡化版 heuristic，不等於 production calibration。

## 下一步

- 接 OpenAI embeddings 或 local embeddings。
- 加入 reranker。
- 加入 answer faithfulness eval。
- 加入 traces、latency、cost logging。
- 建 Web UI 顯示 retrieval ranking 與 citations。

## 履歷描述

可以放在履歷上的 bullet：

> Built a RAG knowledge base with document ingestion, overlapping chunking, cosine retrieval, citations, confidence gating, low-confidence fallback behavior, and regression evals for expected-source retrieval quality.
