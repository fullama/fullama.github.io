(() => {
  const stages = [...document.querySelectorAll(".atlas-stage")];
  if (!stages.length) return;

  const COLORS = { HumanSample: "#FF6B5A", AnimalSample: "#F5B83D", EnvironmentalSample: "#2DD4BF", OceanSample: "#5AA9FF" };
  const TYPE_NAMES = { HumanSample: "human", AnimalSample: "animal", EnvironmentalSample: "environmental", OceanSample: "ocean" };
  const FILTER_NAMES = { mags: "yielded genomes (SPIRE)", viruses: "yielded viruses (VIRE)", eukaryotes: "had eukaryotes detected (EIRE)" };
  const STUDY_URL = "https://spire.embl.de/spire/v1/study/";
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fmt = (n) => n.toLocaleString("en-GB");

  function prepare(json) {
    const col = Object.fromEntries(json.columns.map((c, i) => [c, i]));
    return json.sites.map((r) => {
      const counts = json.types.map((t) => r[col[t]]);
      const total = counts.reduce((a, b) => a + b, 0);
      return {
        x: r[col.x], y: r[col.y], counts, total,
        color: COLORS[json.types[counts.indexOf(Math.max(...counts))]],
        mags: r[col.mags], viruses: r[col.viruses], eukaryotes: r[col.eukaryotes],
        studies: r[col.n_studies], top: r[col.top_study], country: r[col.country], year: r[col.first_year] ?? 0,
      };
    });
  }

  function mount(stage, data, sites) {
    const canvas = stage.querySelector("canvas");
    const ctx = canvas.getContext("2d");
    const interactive = stage.hasAttribute("data-interactive");
    const ambient = stage.classList.contains("is-ambient");
    const tip = stage.querySelector(".tip");
    const yearLabel = stage.querySelector(".atlas-year");
    const scope = stage.closest(".project-visual") || document;
    const buttons = interactive ? [...scope.querySelectorAll(".filters button")] : [];

    let scale = 1, filter = stage.dataset.filter || "all", hovered = null, pinned = null;
    let cursorYear = interactive && !reduceMotion ? 1999 : Infinity;

    const value = (s) => (filter === "all" ? s.total : s[filter]);
    const radius = (n) => (ambient ? 0.9 + 1.5 * Math.log10(n) : 1.1 + 2.1 * Math.log10(n)) * Math.sqrt(scale);

    function resize() {
      const box = canvas.getBoundingClientRect();
      if (!box.width) return;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(box.width * dpr);
      canvas.height = Math.round(box.height * dpr);
      scale = box.width / data.width;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.globalCompositeOperation = ambient ? "lighter" : "source-over";
      for (const s of sites) {
        const n = value(s);
        if (!n || s.year > cursorYear) continue;
        ctx.beginPath();
        ctx.arc(s.x * scale, s.y * scale, radius(n), 0, Math.PI * 2);
        ctx.globalAlpha = ambient ? 0.45 : 0.6;
        ctx.fillStyle = s.color;
        ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      const focus = pinned || hovered;
      if (focus && value(focus)) {
        ctx.beginPath();
        ctx.arc(focus.x * scale, focus.y * scale, radius(value(focus)) + 3, 0, Math.PI * 2);
        ctx.lineWidth = 2;
        ctx.strokeStyle = "#FFFFFF";
        ctx.stroke();
      }
    }

    new ResizeObserver(resize).observe(canvas);
    if (!interactive) return;

    function siteAt(px, py) {
      let best = null, bestD = Infinity;
      for (const s of sites) {
        const n = value(s);
        if (!n || s.year > cursorYear) continue;
        const d = Math.hypot(s.x * scale - px, s.y * scale - py);
        if (d < radius(n) + 4 && d < bestD) { best = s; bestD = d; }
      }
      return best;
    }

    function showTip(s) {
      if (!s) { tip.hidden = true; return; }
      const parts = data.types.map((t, i) => (s.counts[i] ? `<li>${fmt(s.counts[i])} ${TYPE_NAMES[t]}</li>` : "")).join("");
      const others = s.studies > 1 ? ` and ${s.studies - 1} other ${s.studies === 2 ? "study" : "studies"}` : "";
      const filtered = filter === "all" ? "" : `<p class="muted">${fmt(s[filter])} ${FILTER_NAMES[filter]}</p>`;
      tip.innerHTML =
        `<strong>${s.country || "Unnamed location"}</strong>` +
        `<span>${fmt(s.total)} ${s.total === 1 ? "sample" : "samples"}</span><ul>${parts}</ul>${filtered}` +
        `<span>From <a href="${STUDY_URL}${encodeURIComponent(s.top)}">${s.top.replace(/_/g, " ")}</a>${others}</span>`;
      tip.hidden = false;
      const w = stage.clientWidth, tw = tip.offsetWidth, th = tip.offsetHeight;
      let left = s.x * scale + 14;
      if (left + tw > w) left = s.x * scale - tw - 14;
      tip.style.left = `${Math.max(4, left)}px`;
      tip.style.top = `${Math.max(4, Math.min(stage.clientHeight - th - 4, s.y * scale - th / 2))}px`;
    }

    const at = (e) => {
      const box = canvas.getBoundingClientRect();
      return siteAt(e.clientX - box.left, e.clientY - box.top);
    };

    canvas.addEventListener("pointermove", (e) => {
      if (pinned || e.pointerType === "touch") return;
      const s = at(e);
      if (s !== hovered) { hovered = s; showTip(s); draw(); }
    });
    canvas.addEventListener("pointerleave", () => { if (!pinned) { hovered = null; showTip(null); draw(); } });
    canvas.addEventListener("click", (e) => {
      const s = at(e);
      pinned = s && s !== pinned ? s : null;
      hovered = s;
      showTip(pinned || hovered);
      draw();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && pinned) { pinned = null; showTip(null); draw(); }
    });

    buttons.forEach((b) => b.addEventListener("click", () => {
      filter = b.dataset.filter;
      buttons.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (pinned && !value(pinned)) { pinned = null; showTip(null); } else if (pinned) showTip(pinned);
      draw();
    }));

    function grow() {
      if (reduceMotion) { cursorYear = Infinity; draw(); return; }
      pinned = null; showTip(null);
      const start = performance.now(), duration = 3200;
      yearLabel.hidden = false;
      const step = (now) => {
        const t = Math.min(1, (now - start) / duration);
        cursorYear = Math.floor(2000 + 20 * (1 - Math.pow(1 - t, 2)));
        yearLabel.textContent = cursorYear;
        draw();
        if (t < 1) requestAnimationFrame(step);
        else { cursorYear = Infinity; draw(); setTimeout(() => { yearLabel.hidden = true; }, 1200); }
      };
      requestAnimationFrame(step);
    }
    scope.querySelector(".replay")?.addEventListener("click", grow);

    const seen = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) { seen.disconnect(); grow(); }
    }, { threshold: 0.3 });
    seen.observe(stage);

    const fig = stage.parentElement;
    if (fig.scrollWidth > fig.clientWidth) fig.scrollLeft = stage.clientWidth * 0.52 - fig.clientWidth / 2;
  }

  fetch("/assets/data/atlas.json")
    .then((r) => r.json())
    .then((json) => {
      const sites = prepare(json);
      stages.forEach((stage) => mount(stage, json, sites));
    });
})();
