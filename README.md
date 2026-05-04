# RAG Knowledge Base with Evals

[![Test](https://github.com/andrewzxlin/rag-knowledgebase-evals/actions/workflows/test.yml/badge.svg)](https://github.com/andrewzxlin/rag-knowledgebase-evals/actions/workflows/test.yml)

一個可以讀取知識庫、找出相關段落、附上引用來源，並在信心不足時拒絕亂答的 RAG 小系統。

你問一個問題後，這個工具會幫你產出：

- 回答
- 引用來源
- retrieval score
- confidence
- low-confidence flag
- 被取回的 chunks

## 這個作品完成的學習拼圖

- **Knowledge ingestion**：把文件載入成可搜尋的知識庫。
- **Chunking strategy**：用 chunk size 和 overlap 保留上下文。
- **Retrieval**：用相似度找出最相關段落，讓回答有依據。
- **Citations**：回答附上來源，方便追查。
- **Confidence gate**：信心不足時拒絕硬答，降低幻覺。
- **RAG evals**：用 expected source document 測 retrieval 是否抓對資料。

## 為什麼這是 Agentic Workflow 的重要部分

Agent 不能只靠模型記憶回答，尤其是遇到公司文件、產品規則、客服政策、內部 SOP 時。它必須先找資料，再根據資料回答。

這個專案示範的是 **retrieval-grounded workflow**：

```text
Markdown knowledge base
  -> Document Loader：讀取知識庫文件
  -> Chunker with overlap：切段並保留上下文
  -> Term Vector Index：建立可搜尋表示
  -> Retriever：找出最相關段落
  -> Citation Answer Composer：只根據 retrieved evidence 回答
  -> Confidence Gate：信心不足時拒絕硬答
  -> Final Report
```

RAG 在 agentic workflow 裡常扮演「讓 agent 有根據」的角色。它降低幻覺，也讓回答可以被追查。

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

## 範例問題

```text
What should customer support agents avoid inventing?
```

輸出會包含：

- Answer
- Confidence
- Retrieved chunks
- Low-confidence flag
- Citations，例如 `customer-support-guardrails.md#1`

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
