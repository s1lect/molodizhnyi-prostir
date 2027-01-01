/* Захист від клікджекінгу: чужий сайт не може показати наші сторінки у своїй рамці й підставити кнопки.
   Основний захист дає заголовок X-Frame-Options у Cloudflare (див. SECURITY.md), це запасний. */
(function () {
  if (window.top === window.self) return;
  document.documentElement.style.display = "none";
  try { window.top.location = window.self.location.href; } catch (e) {}
})();
