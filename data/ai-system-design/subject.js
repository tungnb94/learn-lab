LAB.subject({
  "id": "ai-system-design",
  "title": "AI System Design",
  "glyph": "◫",
  "color": "#5a4fa3",
  "blurb": "Follows Chip Huyen's two books chapter by chapter: Designing Machine Learning Systems (2022) for the classic ML lifecycle (framing, data, modeling, deployment, monitoring, MLOps, responsible AI) and AI Engineering (2025) for foundation-model applications (evaluation, prompting, RAG, agents, finetuning, dataset engineering, inference, architecture and feedback). A final module runs timed design cases on public company write-ups. The site adds deep questions, exam-style design problems ending in a design doc, projects and the frontier. Running case: a learning platform for a professional exam-prep provider.",
  "roadmap": "Skill Roadmap — AI system design track (tasks asd-1 … asd-8)",
  "course": { "name": "Chip Huyen, Designing Machine Learning Systems (O'Reilly, 2022) and AI Engineering (O'Reilly, 2025)", "url": "https://github.com/chiphuyen/dmls-book", "note": "the books are paid; lessons cite chapter and section and give free companion readings. Link: the DMLS companion repo (chapter summaries, resources)" },
  "modules": [
    "asd-foundations", "asd-data", "asd-modeling", "asd-deploy-monitor", "asd-infra-people",
    "asd-fm-eval", "asd-prompt-rag-agents", "asd-finetune-data", "asd-inference-arch", "asd-cases"
  ],
  "planned": {
    "asd-foundations": "ML systems in production and ML systems design (DMLS ch. 1–2)",
    "asd-data": "Data engineering, training data and feature engineering (DMLS ch. 3–5)",
    "asd-modeling": "Model development and offline evaluation (DMLS ch. 6)",
    "asd-deploy-monitor": "Deployment, distribution shift, monitoring and continual learning (DMLS ch. 7–9)",
    "asd-infra-people": "Infrastructure for MLOps and the human side of ML (DMLS ch. 10–11)",
    "asd-fm-eval": "Foundation models and evaluating AI systems (AIE ch. 1–4)",
    "asd-prompt-rag-agents": "Prompt engineering, RAG and agents (AIE ch. 5–6)",
    "asd-finetune-data": "Finetuning and dataset engineering (AIE ch. 7–8)",
    "asd-inference-arch": "Inference optimization, architecture and user feedback (AIE ch. 9–10)",
    "asd-cases": "Design practice: timed cases from public engineering write-ups"
  }
});
