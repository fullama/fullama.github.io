(() => {
  const host = document.querySelector(".tracks");
  const source = document.getElementById("track-data");
  if (!host || !source) return;

  const data = JSON.parse(source.textContent);
  const detail = document.querySelector(".detail");
  const locus = document.querySelector(".locus output");
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const NS = "http://www.w3.org/2000/svg";

  const toYear = (s) => {
    const [y, m = 1, d = 1] = String(s).split("-").map(Number);
    return y + (m - 1) / 12 + (d - 1) / 365;
  };
  const today = toYear(data.today);
  const monthYear = (t) => `${MONTHS[Math.min(11, Math.floor((t % 1) * 12))]} ${Math.floor(t)}`;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  const roles = data.roles.map((r, i) => ({
    key: `role-${i}`, kind: "role", item: r, start: toYear(r.start), end: r.end === "now" ? today : toYear(r.end),
  }));
  const resources = data.resources.map((r, i) => ({
    key: `res-${i}`, kind: "resource", item: r, start: toYear(r.released), end: today,
  })).sort((a, b) => a.start - b.start);
  const papers = data.papers.map((p, i) => ({
    key: `paper-${i}`, kind: "paper", item: p, start: toYear(p.date || `${p.year}`) + 0.02,
  })).sort((a, b) => a.start - b.start);
  const citations = Object.entries(data.citations).map(([y, n]) => ({
    key: `cite-${y}`, kind: "citations", item: { year: +y, n }, start: +y, end: Math.min(+y + 1, today),
  }));
  const maxCites = Math.max(...citations.map((c) => c.item.n));
  const features = new Map([...roles, ...resources, ...papers, ...citations].map((f) => [f.key, f]));

  const FULL = [Math.min(...roles.map((r) => r.start)) - 0.4, today + 0.5];
  let domain = [...FULL];
  let selected = roles[0].key;
  let width = 0;

  const svg = document.createElementNS(NS, "svg");
  host.appendChild(svg);

  function layout() {
    const narrow = width < 640;
    const L = narrow ? 0 : 128;
    const x = (t) => L + ((t - domain[0]) / (domain[1] - domain[0])) * (width - L);
    return { narrow, L, x };
  }

  function ticks(x) {
    const span = domain[1] - domain[0];
    const pxPerYear = (width) / span;
    const out = [];
    const yearStep = pxPerYear < 45 ? 2 : 1;
    const monthStep = pxPerYear > 700 ? 1 : pxPerYear > 260 ? 3 : pxPerYear > 120 ? 6 : 0;
    for (let y = Math.ceil(domain[0]); y <= domain[1]; y++) {
      if (y % yearStep === 0) out.push({ t: y, label: String(y), major: true });
      if (monthStep) for (let m = monthStep; m < 12; m += monthStep) {
        const t = y + m / 12;
        if (t > domain[0] && t < domain[1]) out.push({ t, label: MONTHS[m], major: false });
      }
    }
    return out.filter((k) => x(k.t) >= layout().L - 1);
  }

  function pile(items, x, minW) {
    const rows = [];
    for (const f of items) {
      const x0 = x(f.start);
      let row = rows.findIndex((end) => end + 2 <= x0);
      if (row === -1) { row = rows.length; rows.push(0); }
      rows[row] = x0 + minW;
      f.row = row;
    }
    return rows.length;
  }

  function render() {
    width = host.clientWidth - parseFloat(getComputedStyle(host).paddingLeft) * 2;
    if (width <= 0) return;
    const { narrow, L, x } = layout();
    const clipL = L;
    const parts = [];
    const visible = (a, b) => b >= domain[0] && a <= domain[1];
    let y = 0;

    const label = (text, yy, sub) => {
      if (narrow) return `<text class="track-label" x="0" y="${yy - 6}">${text}${sub ? ` <tspan class="track-scale">${sub}</tspan>` : ""}</text>`;
      return `<text class="track-label" x="0" y="${yy + 14}">${text}</text>` + (sub ? `<text class="track-scale" x="0" y="${yy + 29}">${sub}</text>` : "");
    };
    const gap = narrow ? 30 : 16;

    y = 22;
    const tk = ticks(x);
    const rulerTop = y;
    parts.push(`<line class="divider" x1="${clipL}" x2="${width}" y1="${y}" y2="${y}"/>`);
    for (const k of tk) {
      const xx = x(k.t);
      parts.push(`<g class="tick${k.major ? " major" : ""}"><line x1="${xx}" x2="${xx}" y1="${y - (k.major ? 8 : 4)}" y2="${y}"/>` +
        `<text x="${xx + 3}" y="${y - 10}">${k.label}</text></g>`);
    }
    y += gap;

    const covH = 46;
    parts.push(label("Citations", y, `0–${maxCites.toLocaleString("en-GB")} per year`));
    for (const c of citations) {
      if (!visible(c.start, c.end)) continue;
      const x0 = Math.max(clipL, x(c.start) + 1), x1 = Math.min(width, x(c.end) - 1);
      const h = (c.item.n / maxCites) * covH;
      parts.push(`<g class="feature" data-key="${c.key}" tabindex="0" role="button" aria-label="${c.item.n} citations in ${c.item.year}">` +
        `<rect class="shape coverage" x="${x0}" y="${y + covH - h}" width="${Math.max(0, x1 - x0)}" height="${h}"/></g>`);
    }
    y += covH + gap;

    const roleH = 26;
    parts.push(label("Roles", y));
    for (const r of roles) {
      if (!visible(r.start, r.end)) continue;
      const x0 = Math.max(clipL, x(r.start)), x1 = Math.min(width, x(r.end));
      const w = Math.max(2, x1 - x0);
      const fits = (s) => s.length * 7.6 + 14 <= w;
      const brief = r.item.short.split(",")[0];
      const name = fits(r.item.short) ? r.item.short : fits(brief) ? brief : "";
      parts.push(`<g class="feature" data-key="${r.key}" tabindex="0" role="button" aria-label="${esc(r.item.title)}, ${esc(r.item.short)}">` +
        `<rect class="shape role-block${r.item.short.startsWith("PhD") ? " phd" : ""}" x="${x0}" y="${y}" width="${w}" height="${roleH}" rx="2"/>` +
        (name ? `<text class="role-label" x="${x0 + 7}" y="${y + 17.5}">${esc(name)}</text>` : "") + `</g>`);
    }
    y += roleH + gap;

    const resRow = 30;
    parts.push(label("Resources", y));
    resources.forEach((r, i) => {
      const yy = y + i * resRow + 18;
      if (!visible(r.start, r.end)) return;
      const x0 = Math.max(clipL, x(r.start)), x1 = Math.min(width, x(r.end));
      const ex1 = Math.min(x1, x(r.start + 0.33));
      let chevrons = "";
      for (let cx = Math.max(ex1 + 14, clipL + 8); cx < x1 - 8; cx += 26) {
        chevrons += `<path class="res-chevron" d="M${cx - 3} ${yy - 4}L${cx + 1} ${yy}L${cx - 3} ${yy + 4}"/>`;
      }
      const textW = r.item.name.length * 7.4;
      const endAnchored = Math.max(clipL + 2, x(r.start)) + textW > width;
      const labelX = endAnchored ? x1 : Math.max(clipL + 2, x(r.start));
      parts.push(`<g class="feature" data-key="${r.key}" tabindex="0" role="button" aria-label="${esc(r.item.name)}, released ${monthYear(r.start)}">` +
        `<rect x="${x0}" y="${yy - 12}" width="${Math.max(1, x1 - x0)}" height="24" fill="transparent"/>` +
        `<line class="shape res-line" x1="${x0}" x2="${x1}" y1="${yy}" y2="${yy}"/>${chevrons}` +
        (ex1 > x0 ? `<rect class="shape res-exon" x="${x0}" y="${yy - 7}" width="${ex1 - x0}" height="14"/>` : "") +
        `<text class="res-label" x="${labelX}" y="${yy - 11}"${endAnchored ? ' text-anchor="end"' : ""}>${esc(r.item.name)}</text></g>`);
    });
    y += resources.length * resRow + gap;

    const paperH = 7, paperW = Math.max(5, x(domain[0] + 0.1) - x(domain[0]));
    const shown = papers.filter((p) => visible(p.start, p.start + 0.1));
    const rows = pile(shown, x, paperW);
    parts.push(label("Papers", y, "red: first author"));
    for (const p of shown) {
      const x0 = x(p.start);
      if (x0 + paperW < clipL) continue;
      parts.push(`<g class="feature" data-key="${p.key}" tabindex="0" role="button" aria-label="${esc(p.item.title)}">` +
        `<rect class="shape paper${p.item.lead ? " lead" : ""}" x="${Math.max(clipL, x0)}" y="${y + p.row * (paperH + 2)}" width="${paperW}" height="${paperH}"/></g>`);
    }
    y += Math.max(1, rows) * (paperH + 2) + 8;

    if (today >= domain[0] && today <= domain[1]) {
      const tx = x(today);
      parts.unshift(`<g class="today"><line x1="${tx}" x2="${tx}" y1="${rulerTop}" y2="${y}"/></g>`);
    }

    svg.setAttribute("viewBox", `0 0 ${width} ${y}`);
    svg.setAttribute("height", y);
    svg.innerHTML = parts.join("");
    markSelected();
    locus.textContent = `${monthYear(Math.max(domain[0], FULL[0]))} – ${monthYear(Math.min(domain[1], today))}`;
  }

  function markSelected() {
    svg.querySelectorAll(".feature").forEach((g) => g.classList.toggle("selected", g.dataset.key === selected));
  }

  function showDetail(f) {
    const it = f.item;
    let kind, swatch, body;
    const zoom = f.end ? `<button type="button" data-zoomto="${f.key}">Zoom to this</button>` : "";
    if (f.kind === "role") {
      kind = "Role"; swatch = "k-role";
      body = `<h3>${esc(it.title)}</h3><p class="meta">${esc(it.org)}<br>${monthYear(f.start)} – ${it.end === "now" ? "now" : monthYear(f.end)}</p>` +
        `<p>${esc(it.text)}</p>${it.highlights ? `<ul>${it.highlights.map((h) => `<li>${esc(h)}</li>`).join("")}</ul>` : ""}` +
        `<p class="actions">${zoom}<a href="${it.url}">${esc(it.org.split(",")[0])}</a></p>`;
    } else if (f.kind === "resource") {
      kind = "Resource"; swatch = "k-resource";
      body = `<h3>${esc(it.name)}</h3><p class="meta">Released ${monthYear(f.start)}, maintained since</p><p>${esc(it.summary)}</p>` +
        `<p class="meta">${esc(it.role)}</p><p class="actions">${zoom}<a href="${it.url}">Read the case study</a></p>`;
    } else if (f.kind === "paper") {
      kind = it.lead ? "First-author paper" : "Paper"; swatch = it.lead ? "k-lead" : "k-paper";
      const authors = esc(it.authors).replace("Fullam A", "<strong>Fullam A</strong>");
      body = `<h3>${it.title}</h3><p class="meta">${authors}. ${esc(it.journal)}, ${it.year}</p>` +
        `<p class="actions"><a href="https://doi.org/${it.doi}">Read the paper</a></p>`;
    } else {
      kind = "Citations"; swatch = "k-coverage";
      body = `<h3>${it.n.toLocaleString("en-GB")} citations in ${it.year}</h3><p class="meta">Google Scholar, all papers</p>`;
    }
    detail.innerHTML = `<p class="kind"><i class="${swatch}"></i>${kind}</p><div>${body}</div>`;
  }

  function select(key) {
    selected = key;
    markSelected();
    showDetail(features.get(key));
  }

  function setDomain(a, b) {
    const minSpan = 0.75, full = FULL[1] - FULL[0];
    let span = Math.min(full, Math.max(minSpan, b - a));
    let mid = (a + b) / 2;
    a = Math.max(FULL[0], Math.min(FULL[1] - span, mid - span / 2));
    domain = [a, a + span];
    render();
  }

  function zoomBy(factor) {
    const mid = (domain[0] + domain[1]) / 2, half = ((domain[1] - domain[0]) * factor) / 2;
    setDomain(mid - half, mid + half);
  }

  document.querySelectorAll("[data-zoom]").forEach((b) =>
    b.addEventListener("click", () => {
      const z = b.dataset.zoom;
      if (z === "all") setDomain(...FULL);
      else zoomBy(z === "in" ? 1 / 1.6 : 1.6);
    })
  );

  detail.addEventListener("click", (e) => {
    const b = e.target.closest("[data-zoomto]");
    if (!b) return;
    const f = features.get(b.dataset.zoomto);
    const pad = Math.max(0.3, (f.end - f.start) * 0.08);
    setDomain(f.start - pad, f.end + pad);
  });

  let drag = null, moved = false;
  svg.addEventListener("pointerdown", (e) => {
    drag = { x: e.clientX, domain: [...domain] };
    moved = false;
  });
  window.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (Math.abs(dx) > 4) { moved = true; svg.classList.add("dragging"); }
    if (!moved) return;
    const { L } = layout();
    const dt = (dx / (width - L)) * (drag.domain[1] - drag.domain[0]);
    setDomain(drag.domain[0] - dt, drag.domain[1] - dt);
  });
  window.addEventListener("pointerup", () => { drag = null; svg.classList.remove("dragging"); });

  svg.addEventListener("click", (e) => {
    if (moved) return;
    const g = e.target.closest(".feature");
    if (g) select(g.dataset.key);
  });
  svg.addEventListener("keydown", (e) => {
    const g = e.target.closest(".feature");
    if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); select(g.dataset.key); }
  });

  new ResizeObserver(render).observe(host);
  showDetail(features.get(selected));
})();
