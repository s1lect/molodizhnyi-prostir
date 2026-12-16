/* Простий безпечний формат статей для Медіакутка:
   ## Підзаголовок   **жирний**   *курсив*   - пункт списку   > цитата
   [текст](https://посилання)   ![підпис](https://картинка або foto:ID)   порожній рядок = новий абзац */
(function () {
  "use strict";
  function esc(s) { return String(s || "").replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function safeUrl(u) { u = String(u || "").trim(); return /^https:\/\/[^\s"'<>]+$/.test(u) ? u : ""; }
  function inline(s) {
    s = esc(s);
    s = s.replace(/!\[([^\]]*)\]\(foto:([a-f0-9]{12})\)/g, function (m, alt, id) { return '<figure><img class="ft-zoom" data-foto="' + id + '" alt="' + alt + '">' + (alt ? "<figcaption>" + alt + "</figcaption>" : "") + "</figure>"; });
    s = s.replace(/!\[([^\]]*)\]\((https:\/\/[^)\s]+)\)/g, function (m, alt, u) { u = safeUrl(u.replace(/&amp;/g, "&")); return u ? '<figure><img src="' + esc(u) + '" alt="' + alt + '" loading="lazy">' + (alt ? "<figcaption>" + alt + "</figcaption>" : "") + "</figure>" : ""; });
    s = s.replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g, function (m, t, u) { u = safeUrl(u.replace(/&amp;/g, "&")); return u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + t + "</a>" : t; });
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>");
    return s;
  }
  function render(md) {
    var lines = String(md || "").replace(/\r/g, "").split("\n"), out = [], para = [], list = null;
    function flush() { if (para.length) { var t = inline(para.join(" ")); out.push(/^<figure>.*<\/figure>$/.test(t) ? t : "<p>" + t + "</p>"); para = []; } if (list) { out.push("<ul>" + list.map(function (x) { return "<li>" + inline(x) + "</li>"; }).join("") + "</ul>"); list = null; } }
    lines.forEach(function (l) {
      var t = l.trim();
      if (!t) return flush();
      var h = t.match(/^(#{2,3})\s+(.+)/);
      if (h) { flush(); out.push("<h" + h[1].length + ">" + inline(h[2]) + "</h" + h[1].length + ">"); return; }
      if (/^>\s?/.test(t)) { flush(); out.push("<blockquote>" + inline(t.replace(/^>\s?/, "")) + "</blockquote>"); return; }
      if (/^[-•]\s+/.test(t)) { if (para.length) { var keep = list; list = null; flush(); list = keep; } (list = list || []).push(t.replace(/^[-•]\s+/, "")); return; }
      if (list) flush();
      para.push(t);
    });
    flush();
    return out.join("\n");
  }
  function plain(md) { return String(md || "").replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/[#>*_-]/g, " ").replace(/\s+/g, " ").trim(); }
  function chas(md) { var n = plain(md).split(" ").length; return Math.max(1, Math.round(n / 180)); }
  window.TEKST = { render: render, plain: plain, chas: chas, esc: esc, safeUrl: safeUrl };
})();
