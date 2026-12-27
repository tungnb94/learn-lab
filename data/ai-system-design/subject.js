LAB.subject({
  "id": "ai-system-design",
  "title": "AI System Design",
  "glyph": "◫",
  "color": "#5a4fa3",
  "blurb": "Three books, module by module. Chip Huyen's Designing Machine Learning Systems (2022) for framing, data and modeling; Christian Kästner's Machine Learning in Production, free online, for modules 4 and 5 (deployment, monitoring, testing, experiments, then infrastructure, teams, fairness, safety, privacy and responsibility), with full written lessons; and Huyen's AI Engineering (2025) for foundation-model applications (evaluation, prompting, RAG, agents, finetuning, dataset engineering, inference, architecture and feedback). A final module runs timed design cases on public company write-ups. The site adds deep questions, exam-style design problems ending in a design doc, projects and the frontier. Running case: a learning platform for a professional exam-prep provider.",
  "roadmap": "Skill Roadmap — AI system design track (tasks asd-1 … asd-8)",
  "course": { "name": "Chip Huyen, Designing Machine Learning Systems (O'Reilly, 2022) and AI Engineering (O'Reilly, 2025)", "url": "https://github.com/chiphuyen/dmls-book", "note": "Huyen's two books are paid; those lessons cite chapter and section and give free companion readings. Modules 4 and 5 follow Kästner, Machine Learning in Production, free at mlip-cmu.github.io/book (CC BY-NC-ND). Link: the DMLS companion repo (chapter summaries, resources)" },
  "modules": [
    "asd-foundations", "asd-data", "asd-modeling", "asd-deploy-monitor", "asd-infra-people",
    "asd-fm-eval", "asd-prompt-rag-agents", "asd-finetune-data", "asd-inference-arch", "asd-cases"
  ],
  "planned": {
    "asd-foundations": "ML systems in production and ML systems design (DMLS ch. 1–2)",
    "asd-data": "Data engineering, training data and feature engineering (DMLS ch. 3–5)",
    "asd-modeling": "Model development and offline evaluation (DMLS ch. 6)",
    "asd-deploy-monitor": "Deployment, monitoring and experiments in production (Kästner, Machine Learning in Production, ch. 4–8, 10, 13–14, 16–19; free online)",
    "asd-infra-people": "Infrastructure, teams and responsible ML (Kästner, Machine Learning in Production, ch. 11–13, 20–29; free online)",
    "asd-fm-eval": "Foundation models and evaluating AI systems (AIE ch. 1–4)",
    "asd-prompt-rag-agents": "Prompt engineering, RAG and agents (AIE ch. 5–6)",
    "asd-finetune-data": "Finetuning and dataset engineering (AIE ch. 7–8)",
    "asd-inference-arch": "Inference optimization, architecture and user feedback (AIE ch. 9–10)",
    "asd-cases": "Design practice: timed cases from public engineering write-ups"
  }
});
