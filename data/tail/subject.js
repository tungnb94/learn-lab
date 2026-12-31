LAB.subject({
  "id": "tail",
  "title": "Tail Risk",
  "glyph": "ξ",
  "color": "#8a4b2a",
  "blurb": "How large a loss can be, how sure that statement is, and how much to hold because of it: extreme value theory, VaR and expected shortfall and how to test them, assets that fall together, drawdown and position size, and markets with price limits where the tail is hidden. Short complete proofs, small hand calculations, code for the rest.",
  "roadmap": "Skill Roadmap — an addition to the maths track, after T4 (GARCH), T7 (bootstrap) and T8 (Brownian motion)",
  "course": { "name": "McNeil, Frey & Embrechts, Quantitative Risk Management: slides", "url": "https://www.qrmtutorial.org/slides", "note": "free slides by the authors of the (paid) book. Module 1 also uses Nair, Wierman & Zwart, The Fundamentals of Heavy Tails (free draft)" },
  "modules": ["tail-evt", "tail-var", "tail-dep", "tail-size", "tail-vn"],
  "planned": {
    "tail-evt": "Extremes",
    "tail-var": "VaR and expected shortfall",
    "tail-dep": "Falling together",
    "tail-size": "Drawdown and size",
    "tail-vn": "Vietnam and other markets with limits"
  }
});
