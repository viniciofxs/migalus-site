// Chuva de distrações da página inicial: ícones genéricos (sem marcas de outras empresas)
// caem, tocam o círculo de respiração e se desfazem em pontinhos de luz.
// Mesma ideia da abertura do app (iOS/UI/Onboarding/WelcomeHero.swift).
(function () {
  "use strict";

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (reduce.matches) return;

  const canvas = document.querySelector(".hero .rain");
  const bubble = document.querySelector(".hero .bubble");
  if (!canvas || !bubble || !canvas.getContext) return;
  const ctx = canvas.getContext("2d");

  // Desenhos simples em 24x24 (inspirados nos símbolos do app).
  const P = (d) => new Path2D(d);
  const ICONS = [
    { color: "#3b296b", glyph: [P("M9 6.5v11l9-5.5z")] },                                                         // vídeo
    { color: "#ff6b6b", glyph: [P("M4 8.5h3.2l1.4-2h6.8l1.4 2H20v10H4z M12 10.2a3.3 3.3 0 1 0 .01 0z")], evenodd: true }, // câmera
    { color: "#33c759", glyph: [P("M12 5c-4.4 0-8 2.9-8 6.5 0 2 1.1 3.8 2.9 5L6 19.5l3.6-1.8c.8.2 1.6.3 2.4.3 4.4 0 8-2.9 8-6.5S16.4 5 12 5z")] }, // mensagem
    { color: "#ff2e54", glyph: [P("M12 19s-7-4.4-7-9.2C5 7.2 6.9 5.5 9 5.5c1.3 0 2.4.7 3 1.7.6-1 1.7-1.7 3-1.7 2.1 0 4 1.7 4 4.3C19 14.6 12 19 12 19z")] }, // coração
    { color: "#ff9e0a", glyph: [P("M12 4.5c-2.8 0-5 2.2-5 5V13l-1.5 2.5v1h13v-1L17 13V9.5c0-2.8-2.2-5-5-5z M10 18a2 2 0 0 0 4 0z")] }, // sino
    { color: "#0a85ff", glyph: [P("M3.5 5.5h11v7.5H8.2l-3.2 2.6V13H3.5z M10 14.5h6.2V9H20.5v7.5H19v2.6l-3.2-2.6H10z")] }, // conversa
    { color: "#2b2b2e", glyph: [P("M10 6.5l9-2v10.3a2.5 2.5 0 1 1-1.5-2.3V8.2l-6 1.3v7.3A2.5 2.5 0 1 1 10 14.5z")] }, // música
    { color: "#30b0c7", glyph: [P("M4.5 6h15v12h-15z M6.5 16l3.5-4.5 2.5 3 2-2.5 3 4z M15.5 8.2a1.3 1.3 0 1 0 .01 0z")], evenodd: true }, // fotos
    { color: "#5e5ce6", glyph: [P("M7.5 8h9c2.2 0 3.5 2 3.5 4.5S19.3 17 17.8 17c-1.3 0-2-1-2.8-2H9c-.8 1-1.5 2-2.8 2C4.7 17 4 15 4 12.5S5.3 8 7.5 8z M7.2 11.3h1.1v-1.1h1.4v1.1h1.1v1.4H9.7v1.1H8.3v-1.1H7.2z M15.8 10.4a.9.9 0 1 0 .01 0z M17.3 12.6a.9.9 0 1 0 .01 0z")], evenodd: true }, // jogo
    { color: "#ffcc00", glyph: [P("M3.5 5h3.3l.6 2.2H20.5l-2 7.3H9.2L6.6 6.5H3.5z M10 16.2a1.5 1.5 0 1 0 .01 0z M16.5 16.2a1.5 1.5 0 1 0 .01 0z")], dark: true } // compras
  ];

  // Cada ícone vira uma imagem pronta (desenhar o mesmo bitmap é bem mais leve).
  let SIZE = 44;
  let tiles = [];
  function makeTiles(dpr) {
    const pad = 10;
    tiles = ICONS.map((icon) => {
      const c = document.createElement("canvas");
      c.width = c.height = Math.ceil((SIZE + pad * 2) * dpr);
      const g = c.getContext("2d");
      g.scale(dpr, dpr);
      g.translate(pad, pad);
      // Sombra e "squircle" do app, com o degradê da cor.
      g.shadowColor = "rgba(0,0,0,0.35)";
      g.shadowBlur = 6;
      g.shadowOffsetY = 2;
      const grad = g.createLinearGradient(0, 0, 0, SIZE);
      grad.addColorStop(0, shade(icon.color, 0.12));
      grad.addColorStop(1, icon.color);
      g.fillStyle = grad;
      roundRect(g, 0, 0, SIZE, SIZE, SIZE * 0.25);
      g.fill();
      g.shadowColor = "transparent";
      // Símbolo no meio.
      const s = SIZE / 24 * 0.62;
      g.translate(SIZE / 2 - 12 * s, SIZE / 2 - 12 * s);
      g.scale(s, s);
      g.fillStyle = icon.dark ? "rgba(0,0,0,0.8)" : "#fff";
      icon.glyph.forEach((p) => g.fill(p, icon.evenodd ? "evenodd" : "nonzero"));
      return { canvas: c, pad, color: icon.color };
    });
  }

  function roundRect(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }

  function shade(hex, amount) {
    const n = parseInt(hex.slice(1), 16);
    const mix = (v) => Math.round(v + (255 - v) * amount);
    return "rgb(" + mix(n >> 16) + "," + mix((n >> 8) & 255) + "," + mix(n & 255) + ")";
  }

  const rand = (a, b) => a + Math.random() * (b - a);
  const DISSOLVE = 0.6, SPARK_LIFE = 1.1;
  let items = [], sparks = [], nextSpawn = 0, last = 0, width = 0, height = 0;
  const start = performance.now();

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = canvas.getBoundingClientRect();
    width = r.width; height = r.height;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    SIZE = width < 600 ? 40 : 46;
    makeTiles(dpr);
  }

  /** Centro e raio do círculo, no sistema do canvas, acompanhando a respiração do CSS (8 s). */
  function circle(now) {
    const c = canvas.getBoundingClientRect(), b = bubble.getBoundingClientRect();
    const t = ((now - start) / 1000 % 8) / 8;
    const breath = (1 - Math.cos(t * 2 * Math.PI)) / 2;
    // .ring usa scale(0.94) → scale(1); o getBoundingClientRect do .bubble não muda.
    return { x: b.left - c.left + b.width / 2, y: b.top - c.top + b.height / 2, r: b.width / 2 * (0.94 + 0.06 * breath) };
  }

  function step(now) {
    const dt = Math.min((now - (last || now)) / 1000, 1 / 20);
    last = now;
    const C = circle(now);

    // Novos ícones, em ritmo calmo. Só na "coluna" do círculo: nunca cruzam o texto ao lado.
    if (now >= nextSpawn && width > 0) {
      const spread = Math.random() < 0.75 ? C.r : C.r * 1.4;
      const minX = Math.max(SIZE, C.x - spread), maxX = Math.min(width - SIZE, C.x + spread);
      items.push({
        k: Math.floor(Math.random() * tiles.length),
        x: rand(minX, maxX), y: -SIZE,
        v: rand(85, 145), a: rand(-20, 20), spin: rand(-35, 35), dead: 0
      });
      nextSpawn = now + rand(450, 900);
    }

    for (const it of items) {
      if (it.dead) continue;
      it.y += it.v * dt;
      it.a += it.spin * dt;
      const dx = it.x - C.x, dy = it.y - C.y;
      if (Math.sqrt(dx * dx + dy * dy) <= C.r + SIZE * 0.35) {
        it.dead = now;
        burst(it.x, it.y, tiles[it.k].color, now);
      }
    }
    // Quem não tocou no círculo some logo depois dele (não desce por cima do texto).
    const limit = C.y + C.r + 70;
    items = items.filter((it) => it.dead ? now - it.dead < DISSOLVE * 1000 : it.y < limit + 40);
    for (const s of sparks) { s.x += s.vx * dt; s.y += s.vy * dt; }
    sparks = sparks.filter((s) => now - s.born < SPARK_LIFE * 1000);
    draw(now, limit);
  }

  function burst(x, y, color, now) {
    for (let i = 0; i < 10; i++) {
      const a = Math.random() * Math.PI * 2, v = rand(20, 60);
      sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 15, born: now, color });
    }
  }

  function draw(now, limit) {
    ctx.clearRect(0, 0, width, height);
    // Pontinhos de luz
    for (const s of sparks) {
      const life = (now - s.born) / 1000 / SPARK_LIFE, r = 2.2 * (1 - life * 0.5);
      ctx.globalAlpha = Math.max(0, 0.5 - life * 0.5);
      ctx.fillStyle = s.color;
      ctx.beginPath(); ctx.arc(s.x, s.y, r * 2, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = Math.max(0, 1 - life);
      ctx.fillStyle = "#fff";
      ctx.beginPath(); ctx.arc(s.x, s.y, r, 0, Math.PI * 2); ctx.fill();
    }
    // Ícones
    for (const it of items) {
      const tile = tiles[it.k];
      let alpha = Math.min(1, (it.y + SIZE) / 50); // aparece de leve no topo
      let scale = 1;
      if (it.dead) {
        const p = Math.min(1, (now - it.dead) / 1000 / DISSOLVE);
        alpha *= 1 - p; scale = 1 - 0.4 * p;
      } else if (it.y > limit - 40) {
        alpha *= Math.max(0, (limit + 40 - it.y) / 80);
      }
      if (alpha <= 0) continue;
      ctx.globalAlpha = alpha;
      ctx.save();
      ctx.translate(it.x, it.y);
      ctx.rotate(it.a * Math.PI / 180);
      ctx.scale(scale, scale);
      const full = SIZE + tile.pad * 2;
      ctx.drawImage(tile.canvas, -full / 2, -full / 2, full, full);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  // Só anima com a primeira dobra visível e a aba aberta (economiza bateria).
  let visible = true, raf = 0;
  function loop(now) { step(now); raf = requestAnimationFrame(loop); }
  function run() {
    const should = visible && !document.hidden;
    if (should && !raf) { last = 0; raf = requestAnimationFrame(loop); }
    if (!should && raf) { cancelAnimationFrame(raf); raf = 0; }
  }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((e) => { visible = e[0].isIntersecting; run(); }).observe(canvas);
  }
  document.addEventListener("visibilitychange", run);
  reduce.addEventListener && reduce.addEventListener("change", () => { if (reduce.matches) { cancelAnimationFrame(raf); raf = 0; ctx.clearRect(0, 0, width, height); } });
  window.addEventListener("resize", resize);
  resize();
  run();
})();
