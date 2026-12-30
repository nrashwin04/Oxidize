// The editor is live behind the outgoing landing page throughout the transition.
const blue = "#3776ab";
const orange = "#ff9852";
const cream = "#ffe0c2";

function mix(from: number, to: number, progress: number) {
  return from + (to - from) * progress;
}

function phase(time: number, start: number, end: number) {
  const t = Math.max(0, Math.min(1, (time - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

// The two hooks in oxidise-lockup.png are rotated copies. Coordinates are
// relative to the blue hook's 225 x 277 bounding box in the original PNG.
function hook(ctx: CanvasRenderingContext2D, flatten: number) {
  const x = (value: number) => mix(value, 225, flatten);
  const y = (value: number) => mix(value, 277, flatten);
  ctx.beginPath();
  ctx.moveTo(0, 97);
  ctx.quadraticCurveTo(0, 0, 97 * (1 - flatten), 0);
  ctx.lineTo(225, 0);
  ctx.lineTo(225, 34);
  ctx.lineTo(x(195), 34);
  ctx.lineTo(x(195), 66);
  ctx.lineTo(x(102), 66);
  ctx.quadraticCurveTo(x(75), 66, x(75), 96);
  ctx.lineTo(x(75), 183);
  ctx.quadraticCurveTo(x(75), 203, x(90), 209);
  ctx.lineTo(x(90), y(230));
  ctx.lineTo(54, y(230));
  ctx.lineTo(54, 277);
  ctx.quadraticCurveTo(0, y(250), 0, y(187));
  ctx.closePath();
}

function drawLockup(ctx: CanvasRenderingContext2D, time: number, logo: DOMRect,
  width: number, height: number, split: number, papers: string[]) {
  const scale = logo.width / 1094;
  const center = phase(time, 100, 320);
  const separate = phase(time, 330, 620);
  const flatten = phase(time, 680, 870);
  const grow = phase(time, 720, 1040);
  const cy = mix(logo.top + logo.height / 2, height / 2, center);
  const cx = mix(logo.left + 156.5 * scale, width / 2, center);
  const gap = 38 * scale + separate * Math.min(width * .09, 280 * scale);

  for (const side of [0, 1]) {
    const direction = side === 0 ? -1 : 1;
    const left = side === 0 ? 0 : split;
    const paneWidth = side === 0 ? split : width - split;
    const halfWidth = mix(225 * scale, paneWidth, grow);
    const halfHeight = mix(277 * scale, height, grow);
    const middle = mix(cx + direction * gap, left + paneWidth / 2, grow);
    ctx.save();
    ctx.translate(middle, cy);
    ctx.scale(direction * -halfWidth / 225, direction * -halfHeight / 277);
    ctx.translate(-112.5, -138.5);
    hook(ctx, flatten);
    ctx.fillStyle = side === 0 ? blue : orange;
    ctx.fill();
    ctx.fillStyle = papers[side];
    ctx.globalAlpha = phase(time, 710, 1020);
    ctx.fill();
    ctx.restore();
  }
}

function drawExtensions(ctx: CanvasRenderingContext2D, time: number, hero: DOMRect,
  width: number, height: number, split: number, papers: string[], tabs: DOMRect[]) {
  const spread = phase(time, 180, 475);
  const dock = phase(time, 575, 910);
  const font = '700 100px "IBM Plex Sans Condensed", sans-serif';
  ctx.font = font;
  const first = ctx.measureText(".py to .rs");
  const second = ctx.measureText("Transpiler");
  const inkHeight = first.actualBoundingBoxAscent + 112 + second.actualBoundingBoxDescent;
  const scale = Math.min(hero.height * .82 / inkHeight, hero.width * .88 / second.width);
  const baseline = hero.top + hero.height / 2 + (first.actualBoundingBoxAscent - inkHeight / 2) * scale;
  ctx.textAlign = "center";
  for (const side of [0, 1]) {
    const left = side === 0 ? 0 : split;
    const right = side === 0 ? split : width;
    ctx.globalAlpha = phase(time, 500, 820);
    ctx.fillStyle = papers[side];
    ctx.fillRect(left, 0, right - left, height);
    const label = side === 0 ? ".py" : ".rs";
    const tab = tabs[side];
    const offset = (first.width - ctx.measureText(label).width) * scale / 2;
    const start = hero.left + hero.width / 2 + (side === 0 ? -offset : offset);
    const x = mix(mix(start, (left + right) / 2, spread), tab.left + tab.width / 2, dock);
    const y = mix(baseline, tab.top + tab.height / 2 + 5, dock);
    ctx.save();
    ctx.translate(x, y);
    const size = mix(scale, .13, dock);
    ctx.scale(size, size);
    ctx.globalAlpha = 1;
    ctx.fillStyle = cream;
    ctx.fillText(label, 0, 0);
    ctx.globalAlpha = phase(time, 190, 430);
    ctx.fillStyle = side === 0 ? blue : orange;
    ctx.fillText(label, 0, 0);
    ctx.restore();
  }
}

export function playEditorEntrance(landing: HTMLElement, finish: () => void) {
  const trigger = landing.querySelector<HTMLElement>(".glyph-trigger");
  const logo = trigger?.querySelector("img")?.getBoundingClientRect();
  const panes = Array.from(document.querySelectorAll<HTMLElement>(".editors .pane"));
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx || !trigger || !logo || panes.length !== 2) {
    finish();
    return;
  }
  const description = trigger.dataset.word === "description";
  const hero = trigger.getBoundingClientRect();
  const width = window.innerWidth;
  const height = window.innerHeight;
  const papers = panes.map(pane => getComputedStyle(pane).getPropertyValue("--paper").trim());
  const mobileTabs = document.querySelectorAll(".file-tabs button");
  // On phones the hidden Rust pane still occupies the full editor width.
  const tabbed = mobileTabs[0]?.getBoundingClientRect().width > 0;
  const split = tabbed ? width / 2 : panes[1].getBoundingClientRect().left;
  const tabs = panes.map((pane, index) => {
    const tab = tabbed ? mobileTabs[index] : pane.querySelector(".code-block-tab");
    return (tab ?? pane).getBoundingClientRect();
  });
  const dpr = Math.min(2, window.devicePixelRatio);
  canvas.className = "editor-entrance";
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  ctx.scale(dpr, dpr);
  landing.append(canvas);
  const start = performance.now();
  const backdrop = getComputedStyle(landing).backgroundColor;
  const reveal = description ? 880 : 1040;
  let frame: number;
  const render = (now: number) => {
    const time = now - start;
    ctx.clearRect(0, 0, width, height);
    ctx.globalAlpha = phase(time, 0, 170);
    ctx.fillStyle = backdrop;
    ctx.fillRect(0, 0, width, height);
    ctx.globalAlpha = 1;
    if (description) drawExtensions(ctx, time, hero, width, height, split, papers, tabs);
    else drawLockup(ctx, time, logo, width, height, split, papers);
    landing.style.opacity = String(1 - phase(time, reveal, reveal + 240));
    if (time >= reveal + 240) finish();
    else frame = requestAnimationFrame(render);
  };
  frame = requestAnimationFrame(render);
  window.addEventListener("resize", finish);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  reduced.addEventListener("change", finish);
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("resize", finish);
    reduced.removeEventListener("change", finish);
    landing.style.opacity = "";
    canvas.remove();
  };
}
