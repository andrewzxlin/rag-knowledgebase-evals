# Agentic Workflows

Agentic workflow projects should avoid pretending that every task needs a fully autonomous agent. A strong portfolio project shows clear steps, explicit state, tool boundaries, and failure handling. Prompt chaining is useful when one step prepares information for the next step. Routing is useful when different inputs need different policies. Evaluator loops are useful when output quality must be checked before delivery.

Human-in-the-loop checkpoints matter when the system can affect money, reputation, safety, or legal exposure. A workflow can draft, summarize, classify, or retrieve evidence, but a human should approve sensitive external actions.

Good agentic systems are observable. Logs should explain which step ran, what evidence was used, how confident the system was, and where it failed.
