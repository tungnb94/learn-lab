LAB.subject({
  "id": "rl-theory",
  "title": "RL Theory",
  "glyph": "π",
  "color": "#9a3b52",
  "blurb": "Follows Agarwal, Jiang, Kakade & Sun section by section: Bellman equations, sample complexity, policy gradient and the road to TRPO and PPO, then bandits and LQR. The aim is to prove the theorems that RL papers rely on and to know which assumption each step uses.",
  "roadmap": "Skill Roadmap — T3 RL theory (Thu + Sun math slots); modules 5–6 also serve Stage R",
  "course": { "name": "Agarwal, Jiang, Kakade & Sun, Reinforcement Learning: Theory and Algorithms", "url": "https://rltheorybook.github.io/rltheorybook_AJKS_V3.pdf", "note": "free working draft; sections follow the January 2022 version. In the June 2026 version on rltheorybook.github.io, chapters 1–2 keep their numbers, and 6, 11, 12, 13, 14, 16 became 5, 9, 10, 11, 12, 14. Companions from Stanford: CS234, CME 241, EE365, EE363" },
  "modules": ["rlt-mdp", "rlt-sample", "rlt-pg", "rlt-npg", "rlt-bandit", "rlt-lqr"],
  "planned": {
    "rlt-mdp": "MDPs and dynamic programming (AJKS ch. 1)",
    "rlt-sample": "Sample complexity with a generative model (AJKS ch. 2)",
    "rlt-pg": "Policy gradient and natural policy gradient (AJKS ch. 11–12)",
    "rlt-npg": "From NPG to TRPO and PPO (AJKS ch. 13–14)",
    "rlt-bandit": "Bandits: UCB and LinUCB (AJKS ch. 6)",
    "rlt-lqr": "Linear quadratic regulators (AJKS ch. 16)"
  }
});
