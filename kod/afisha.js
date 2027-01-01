(function () {
  var z = {}; document.querySelectorAll(".fan li").forEach(function (l, i) { ["pointerenter", "pointerdown"].forEach(function (n) { l.addEventListener(n, function () { z[i] = 1; if (Object.keys(z).length >= 4 && window.PASHALKY) PASHALKY.znaishov("viialo"); }); }); });
})();
