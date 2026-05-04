# RAG Evaluation

RAG systems should be evaluated on retrieval quality and answer faithfulness. Retrieval quality checks whether the expected source document appears in the top results. Answer faithfulness checks whether the answer uses retrieved evidence instead of unsupported claims.

Useful eval cases include direct questions, ambiguous questions, and out-of-scope questions. A production-minded RAG demo should show citations, confidence, low-confidence behavior, and regression tests.

Chunking strategy affects retrieval quality. Chunks that are too small lose context, while chunks that are too large can bury relevant details. Overlap helps preserve context across chunk boundaries.
