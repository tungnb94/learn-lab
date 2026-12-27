// Sidebar toggle + tiny client-side search over section titles.
(function () {
  // study time (learn-lab/js/time.js), when the book is read inside the study site
  if (window.top === window && /\/(stochastic-notes|intraday-book)\//.test(location.pathname) && !/\/dist\//.test(location.pathname)) { var ts = document.createElement("script"); ts.src = "../js/time.js"; document.head.appendChild(ts); }
  var m = document.getElementById("menu"), toc = document.querySelector(".toc");
  if (m && toc) m.onclick = function () { toc.classList.toggle("open"); };
  var q = document.getElementById("q"), res = document.getElementById("qres");
  if (!q || !window.SEARCH) return;
  document.addEventListener("keydown", function (e) { if (e.key === "/" && document.activeElement !== q) { e.preventDefault(); q.focus(); } });
  q.oninput = function () {
    var s = q.value.trim().toLowerCase(); res.innerHTML = "";
    if (s.length < 2) return;
    var hits = window.SEARCH.filter(function (x) { return x.t.toLowerCase().indexOf(s) >= 0; }).slice(0, 12);
    res.innerHTML = hits.map(function (x) { return '<a href="' + x.h + '">' + x.c + " · " + x.t.replace(/</g, "&lt;") + "</a>"; }).join("") || "<em>No match</em>";
  };
})();
