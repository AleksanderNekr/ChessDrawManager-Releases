(function () {
  "use strict";
  var menu = document.getElementById("menu");
  menu.addEventListener("click", function () {
    var open = document.body.classList.toggle("nav-open");
    menu.setAttribute("aria-expanded", open);
  });
  var current = document.querySelector("nav [aria-current]");
  if (current && window.innerWidth > 900) current.scrollIntoView({ block: "nearest" });

  var field = document.getElementById("q"), box = document.getElementById("found");
  function plain(s) { return s.toLowerCase().replace(/ё/g, "е"); }
  var pages = (window.PAGES || []).map(function (p) {
    return { p: p, t: plain(p.t), d: plain(p.d), x: plain(p.x) };
  });
  // Окончания в русском меняются, поэтому длинные слова ищем без последних двух букв.
  function stem(w) { return w.length > 5 ? w.slice(0, -2) : w; }
  function find(text) {
    var words = plain(text).split(/\s+/).filter(Boolean).map(stem);
    if (!words.length) return [];
    return pages.map(function (e) {
      var score = 0;
      for (var i = 0; i < words.length; i++) {
        var w = words[i], s = (e.t.indexOf(w) >= 0 ? 20 : 0) + (e.d.indexOf(w) >= 0 ? 8 : 0) + Math.min(e.x.split(w).length - 1, 6);
        if (!s) return null;
        score += s;
      }
      return { e: e, s: score, w: words[0] };
    }).filter(Boolean).sort(function (a, b) { return b.s - a.s; }).slice(0, 8);
  }
  function show() {
    box.textContent = "";
    var text = field.value.trim();
    box.hidden = text.length < 2;
    if (box.hidden) return;
    var hits = find(text);
    if (!hits.length) {
      var none = document.createElement("p");
      none.textContent = "Ничего не нашлось. Попробуйте другое слово.";
      box.appendChild(none);
    }
    hits.forEach(function (h) {
      var a = document.createElement("a"), b = document.createElement("strong"), s = document.createElement("span");
      a.href = h.e.p.u;
      b.textContent = h.e.p.t;
      var at = h.e.x.indexOf(h.w), from = Math.max(0, at - 30);
      s.textContent = at < 0 ? h.e.p.d : (from ? "…" : "") + h.e.p.x.slice(from, from + 110) + "…";
      a.appendChild(b); a.appendChild(s); box.appendChild(a);
    });
  }
  field.addEventListener("input", show);
  field.addEventListener("focus", show);
  field.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { field.value = ""; show(); }
    if (e.key === "Enter") { var a = box.querySelector("a"); if (a) a.click(); }
  });
  document.addEventListener("click", function (e) { if (!e.target.closest(".search")) box.hidden = true; });
})();
