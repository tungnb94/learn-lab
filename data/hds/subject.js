LAB.subject({
  "id": "hds",
  "title": "High-Dimensional Statistics",
  "glyph": "γ",
  "color": "#2c5f8d",
  "blurb": "What happens to estimates when there are many variables and not enough data: concentration, sample covariance and its cleaning, factor models, the lasso, ridge and double descent, multiple testing, empirical Bayes, the bootstrap for returns, double machine learning and conformal prediction. The aim is to prove the theorems that papers rely on and to know which assumption each step uses.",
  "roadmap": "Skill Roadmap — T7 high-dimensional statistics (Thu + Sun math slots); module 11 also serves uncertainty quantification",
  "course": { "name": "Vershynin, High-Dimensional Probability (2nd ed.)", "url": "https://www.math.uci.edu/~rvershyn/papers/HDP-book/HDP-2.pdf", "note": "free author version, the spine of modules 1–2. Module 5 follows Rigollet & Hütter's MIT notes (arXiv 2310.19244), modules 3–4 Bun, Bouchaud & Potters, module 6 Hastie et al., module 7 the outline of Stanford STATS 300C, module 11 Angelopoulos, Barber & Bates. Modules 1, 7, 9 and 11 can be read on their own" },
  "modules": ["hds-conc", "hds-cov", "hds-pca", "hds-rmt", "hds-sparse", "hds-ridge", "hds-mult", "hds-eb", "hds-boot", "hds-dml", "hds-conf"],
  "planned": {
    "hds-conc": "Concentration inequalities",
    "hds-cov": "How wrong is a sample covariance matrix",
    "hds-pca": "PCA, spikes and factor models",
    "hds-rmt": "Cleaning a covariance matrix",
    "hds-sparse": "Sparse regression",
    "hds-ridge": "Ridge regression and double descent",
    "hds-mult": "Multiple testing",
    "hds-eb": "Empirical Bayes",
    "hds-boot": "Bootstrap for dependent data",
    "hds-dml": "Double/debiased machine learning",
    "hds-conf": "Conformal prediction"
  }
});
