# 架構說明

`rag-knowledgebase-evals` 是一個 deterministic RAG demo。它不依賴外部 embedding API 或 LLM API，而是用本地 term-vector retrieval 展示 RAG 系統的核心工程邏輯：ingestion、chunking、retrieval、citations、confidence、low-confidence behavior 與 evals。

## Workflow

```text
Markdown knowledge base
  -> Document Loader
  -> Chunker with overlap
  -> Term Vector Index
  -> Retriever
  -> Citation Answer Composer
  -> Confidence / Low-confidence Gate
  -> Markdown / JSON Report
```

## 為什麼這對求職有用

RAG 是 LLM Engineer 的基本盤。這個專案展示：

- ingestion：讀取多個知識庫文件。
- chunking：使用 chunk size 與 overlap 保留上下文。
- retrieval：用 cosine similarity 排序 chunk。
- citations：回答必須附來源。
- confidence：低信心時拒絕硬答。
- evals：測 expected source document 是否出現在 top result。
- failure modes：out-of-scope 問題不應被幻想回答。

## 設計取捨

- 第一版不用外部 API，讓測試穩定、可離線跑。
- 使用 deterministic retrieval，方便檢查 regression。
- Answer composer 不假裝是完整 LLM，只負責把 retrieved evidence 組成引用回答。

## 可延伸方向

1. 接 OpenAI embeddings 或 local embedding model。
2. 加入 reranker。
3. 加入 answer faithfulness judge。
4. 加入 tracing、latency、cost logging。
5. 做 Web UI，展示 top-k chunks 與 confidence。
