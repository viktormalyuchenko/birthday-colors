export type ColorCardFormat = "post" | "story";

type Card = {
  colorHex: string;
  colorName: string;
  colorEnName: string;
  dateText: string;
  feature: string;
};

const ink = "#201c27";
const paper = "#faf7f1";
const sans = "Arial, sans-serif";
const serif = "Georgia, serif";

export function renderColorCard(canvas: HTMLCanvasElement, card: Card, format: ColorCardFormat) {
  const width = 1080;
  const height = format === "story" ? 1920 : 1350;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");

  const hex = /^#[a-f0-9]{6}$/i.test(card.colorHex) ? card.colorHex.toUpperCase() : "#CCCCCC";
  const color = Number.parseInt(hex.slice(1), 16);
  const rgb = [color >> 16, (color >> 8) & 255, color & 255];
  const mix = (target: number, amount: number) =>
    `rgb(${rgb.map((channel) => Math.round(channel + (target - channel) * amount)).join(",")})`;

  const round = (x: number, y: number, w: number, h: number, radius: number, fill: string | CanvasGradient) => {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.fillStyle = fill;
    ctx.fill();
  };

  const text = (value: string, x: number, y: number, font: string, color = ink, max = 920) => {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.fillText(value, x, y, max);
  };
  const wrap = (value: string, maxWidth: number, maxLines: number) => {
    const lines: string[] = [];
    let line = "";
    for (const word of value.trim().split(/\s+/u)) {
      const next = line ? `${line} ${word}` : word;
      if (line && ctx.measureText(next).width > maxWidth) {
        lines.push(line);
        if (lines.length === maxLines) {
          let last = lines[maxLines - 1];
          while (last && ctx.measureText(last + "…").width > maxWidth) last = last.slice(0, -1);
          lines[maxLines - 1] = last + "…";
          return lines;
        }
        line = word;
      } else {
        line = next;
      }
    }
    if (line) lines.push(line);
    return lines;
  };

  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, width, height);
  ctx.textBaseline = "alphabetic";
  const isStory = format === "story";
  const top = isStory ? 196 : 74;
  const bottom = isStory ? 1720 : 1272;
  const stageY = top + 66;
  const stageH = isStory ? 760 : 530;
  const rule = (y: number) => {
    ctx.fillStyle = "#ded6cf";
    ctx.fillRect(72, y, 936, 2);
  };

  text("COLORSTROLOGY", 72, top, `bold 31px ${sans}`);
  ctx.textAlign = "right";
  text(card.dateText.toLocaleUpperCase("ru") || "ПАЛИТРА", 1008, top, `bold 31px ${sans}`, ink, 360);
  ctx.textAlign = "left";
  rule(top + 27);

  const gradient = ctx.createLinearGradient(72, stageY, 1008, stageY + stageH);
  gradient.addColorStop(0, mix(255, .67));
  gradient.addColorStop(.49, hex);
  gradient.addColorStop(1, mix(0, .43));
  round(72, stageY, 936, stageH, 46, gradient);
  ctx.save();
  ctx.clip();
  const midX = 540;
  const midY = stageY + stageH * .48;
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    ctx.ellipse(midX, midY, 231 + i * 22, (isStory ? 250 : 176) + i * 15, -.45, 0, Math.PI * 2);
    ctx.strokeStyle = i % 2 ? "rgba(255,255,255,.28)" : "rgba(255,255,255,.46)";
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  const halo = ctx.createRadialGradient(470, midY - 65, 20, 540, midY, 256);
  halo.addColorStop(0, "rgba(255,255,255,.55)");
  halo.addColorStop(1, "rgba(255,255,255,.12)");
  ctx.beginPath();
  ctx.arc(midX, midY, isStory ? 209 : 171, 0, Math.PI * 2);
  ctx.fillStyle = halo;
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,.62)";
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(midX, midY, isStory ? 170 : 134, 0, Math.PI * 2);
  ctx.fillStyle = hex;
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,.82)";
  ctx.stroke();
  ctx.restore();

  round(102, stageY + stageH - 88, 208, 58, 29, paper);
  ctx.textAlign = "center";
  text(hex, 206, stageY + stageH - 49, "bold 30px monospace");
  ctx.textAlign = "left";

  const titleTop = stageY + stageH + (isStory ? 125 : 104);
  const label = card.dateText ? "МОЙ ЦВЕТ РОЖДЕНИЯ" : "МОЙ ЦВЕТ";
  text(label, 72, titleTop - 46, `bold 26px ${sans}`, "#635765");
  let size = 106;
  let lines: string[];
  do {
    ctx.font = `bold ${size}px ${serif}`;
    lines = wrap(card.colorName, 936, 3);
    if (lines.length <= 2 || size <= 66) break;
    size -= 8;
  } while (true);

  const titleEnd = titleTop + 61 + (lines.length - 1) * (size * 1.04);
  lines.forEach((line, i) => text(line, 72, titleTop + 61 + i * size * 1.04, `bold ${size}px ${serif}`));
  let y = titleEnd + 60;
  if (card.colorEnName) {
    text(card.colorEnName, 76, y, `italic 36px ${serif}`, "#635765");
    y += 62;
  }
  const footerRule = bottom - 56;
  const paletteY = bottom - 135;
  const textLimit = paletteY - 26;
  const featureLineHeight = 42;
  if (y <= textLimit && card.feature) {
    ctx.font = `32px ${sans}`;
    const count = Math.min(3, 1 + Math.floor((textLimit - y) / featureLineHeight));
    wrap(card.feature, 910, count).forEach((line, i) =>
      text(line, 76, y + i * featureLineHeight, `32px ${sans}`));
  }
  [mix(255, .73), mix(255, .38), hex, mix(0, .23), mix(0, .45)].forEach((shade, i) => {
    round(72 + i * 189, paletteY, 180, 45, 12, shade);
    ctx.strokeStyle = "rgba(32,28,39,.13)";
    ctx.lineWidth = 2;
    ctx.stroke();
  });
  rule(footerRule);
  text(card.dateText ? "А какого цвета твой день рождения?" : "Найди свой оттенок", 72, bottom, `bold 28px ${sans}`, ink, 650);
  ctx.textAlign = "right";
  text("colorstrology.ru", 1008, bottom, `bold 28px ${sans}`);
}
