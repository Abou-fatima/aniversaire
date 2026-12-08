(function () {
  var cv = document.getElementById("c"),
    ctx = cv.getContext("2d"),
    W,
    H,
    rockets = [],
    parts = [];
  function size() {
    var d = Math.min(window.devicePixelRatio || 1, 1.5);
    W = innerWidth;
    H = innerHeight;
    cv.width = W * d;
    cv.height = H * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
  }
  size();
  addEventListener("resize", size);
  function rnd(a, b) {
    return a + Math.random() * (b - a);
  }
  function launch(tx, ty) {
    rockets.push({
      x: tx != null ? tx : rnd(W * 0.15, W * 0.85),
      y: H,
      tx: tx,
      ty: ty != null ? ty : rnd(H * 0.12, H * 0.5),
      h: rnd(0, 360),
      v: rnd(9, 13),
    });
  }
  function burst(x, y, h) {
    var n = 60,
      kind = Math.floor(rnd(0, 3));
    for (var i = 0; i < n; i++) {
      var a = (Math.PI * 2 * i) / n,
        s = kind == 1 ? rnd(5, 5.1) : rnd(1, 6.5);
      if (kind == 2) {
        var k = 1 + 0.4 * Math.sin(a * 5);
        s *= k;
      }
      parts.push({
        x: x,
        y: y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        l: 1,
        d: rnd(0.008, 0.018),
        h: h + rnd(-25, 25),
        sp: Math.random() < 0.2,
      });
    }
  }
  function frame() {
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = "rgba(0,0,0,.2)";
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter";
    for (var i = rockets.length - 1; i >= 0; i--) {
      var r = rockets[i];
      r.y -= r.v;
      r.v *= 0.985;
      if (r.tx != null) r.x += (r.tx - r.x) * 0.05;
      ctx.fillStyle = "hsl(" + r.h + ",100%,75%)";
      ctx.beginPath();
      ctx.arc(r.x, r.y, 2.5, 0, 7);
      ctx.fill();
      if (r.y <= r.ty || r.v < 2) {
        burst(r.x, r.y, r.h);
        rockets.splice(i, 1);
      }
    }
    for (var j = parts.length - 1; j >= 0; j--) {
      var p = parts[j];
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.985;
      p.vy = p.vy * 0.985 + 0.06;
      p.l -= p.d;
      if (p.l <= 0) {
        parts.splice(j, 1);
        continue;
      }
      ctx.fillStyle =
        "hsla(" + p.h + ",100%," + (p.sp ? 90 : 60) + "%," + p.l + ")";
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.sp ? 2.4 : 1.8, 0, 7);
      ctx.fill();
    }
    requestAnimationFrame(frame);
  }
  frame();
  document.addEventListener("pointerdown", function (e) {
    launch(e.clientX, e.clientY);
  });
  // Cycle automatique : ça monte fort, ça diminue peu à peu, puis ça recommence
  var CYCLE = 26000,
    acc = 0,
    last = performance.now();
  function intensity(t) {
    // t en ms dans le cycle
    var x = t / CYCLE;
    if (x < 0.12) return x / 0.12; // montée rapide
    if (x < 0.85) return Math.pow(1 - (x - 0.12) / 0.73, 1.6); // diminution douce
    return 0; // calme avant de reprendre
  }
  function auto(now) {
    var dt = now - last;
    last = now;
    var I = intensity(now % CYCLE);
    acc += dt * (0.0008 + I * 0.005); // fusées par ms
    while (acc >= 1) {
      acc -= 1;
      if (parts.length < 500 && rockets.length < 6) launch();
    }
    requestAnimationFrame(auto);
  }
  requestAnimationFrame(auto);
  // XP
  var XP = 25000000,
    MAX = 25000000,
    xe = document.getElementById("xp"),
    t0 = performance.now();
  setTimeout(function () {
    document.getElementById("bar").style.width =
      Math.min(100, (XP / MAX) * 100) + "%";
  }, 400);
  (function cx(n) {
    var p = Math.min(1, (n - t0) / 3000),
      e = 1 - Math.pow(1 - p, 3);
    xe.textContent = Math.round(XP * e).toLocaleString("fr-FR");
    if (p < 1) requestAnimationFrame(cx);
  })(t0);
})();
