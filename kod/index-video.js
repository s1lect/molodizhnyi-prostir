  // Німий ролик вертепу: вантажиться й грає, лише коли його видно
  (function () {
    var v = document.querySelector(".ver-ph video"); if (!v || !("IntersectionObserver" in window)) return;
    new IntersectionObserver(function (e) {
      var tykho = matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("calm");
      if (e[0].isIntersecting && !tykho) { if (!v.src) v.src = v.dataset.src; v.play().catch(function () {}); } else v.pause();
    }, { threshold: .25 }).observe(v);
  })();
