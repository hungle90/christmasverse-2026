import {
  CARD_PALETTES,
  CARD_TEMPLATES,
  type GreetingCardData,
} from './codec';

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const paragraphs = text.split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    if (!para.trim()) {
      lines.push('');
      continue;
    }
    const words = para.split(/\s+/);
    let current = '';
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = word;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

export function exportGreetingCardPng(data: GreetingCardData): boolean {
  const width = 1200;
  const height = 750;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

  const tpl = CARD_TEMPLATES.find((t) => t.id === data.template) ?? CARD_TEMPLATES[0];
  const accent = CARD_PALETTES.find((p) => p.id === data.palette)?.hex ?? tpl.defaultAccent;

  // Gradient background
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, tpl.bgFrom);
  grad.addColorStop(0.55, tpl.bgVia);
  grad.addColorStop(1, tpl.bgTo);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Aurora ribbons for aurora / newyear / village templates
  if (data.template === 'aurora' || data.template === 'newyear') {
    const wave = ctx.createLinearGradient(100, 0, width - 100, 320);
    wave.addColorStop(0, 'rgba(52, 211, 153, 0.25)');
    wave.addColorStop(0.5, 'rgba(56, 189, 248, 0.22)');
    wave.addColorStop(1, 'rgba(167, 139, 250, 0.22)');
    ctx.fillStyle = wave;
    ctx.beginPath();
    ctx.moveTo(0, 180);
    ctx.bezierCurveTo(320, 40, 760, 280, width, 110);
    ctx.lineTo(width, 280);
    ctx.bezierCurveTo(800, 400, 360, 180, 0, 320);
    ctx.closePath();
    ctx.fill();
  }

  // Soft bokeh circles
  if (data.decorations.bokeh) {
    for (let i = 0; i < 16; i += 1) {
      const rx = ((Math.sin(i * 19.3) * 10000) % 1 + 1) % 1;
      const ry = ((Math.sin(i * 73.1) * 10000) % 1 + 1) % 1;
      const rad = 28 + (i % 5) * 18;
      ctx.fillStyle = `${accent}1a`;
      ctx.beginPath();
      ctx.arc(rx * width, ry * height, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Snowfall dots
  if (data.decorations.snowfall) {
    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    for (let i = 0; i < 95; i += 1) {
      const rx = ((Math.sin(i * 41.7 + 1.2) * 10000) % 1 + 1) % 1;
      const ry = ((Math.sin(i * 89.3 + 0.7) * 10000) % 1 + 1) % 1;
      const r = 1.6 + (i % 4) * 1.05;
      ctx.beginPath();
      ctx.arc(rx * width, ry * height, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Decorative stars
  if (data.decorations.stars) {
    ctx.fillStyle = accent;
    ctx.font = '32px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('✦   ★   ✦', width / 2, 108);
  }

  // Ornamental border
  if (data.decorations.border) {
    ctx.strokeStyle = `${accent}88`;
    ctx.lineWidth = 3;
    ctx.strokeRect(42, 42, width - 84, height - 84);
    ctx.strokeStyle = `${accent}38`;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(56, 56, width - 112, height - 112);
  }

  // Message text (Unicode Vietnamese friendly)
  ctx.fillStyle = '#f8fafc';
  ctx.textAlign = 'center';
  ctx.font = '500 30px "Segoe UI", Roboto, Inter, system-ui, sans-serif';
  const lines = wrapLines(ctx, data.message, width - 220);
  const lineHeight = 44;
  const startY = Math.max(200, (height - lines.length * lineHeight) / 2);

  lines.forEach((line, idx) => {
    ctx.fillText(line, width / 2, startY + idx * lineHeight);
  });

  // Sender signature
  if (data.sender.trim()) {
    ctx.fillStyle = accent;
    ctx.font = 'italic 600 28px Georgia, "Times New Roman", serif';
    const fromLabel = data.language === 'vi' ? 'Thân gửi từ' : 'With warm wishes from';
    ctx.fillText(`${fromLabel} ${data.sender.trim()}`, width / 2, height - 112);
  }

  // Footer watermark
  ctx.fillStyle = 'rgba(226,232,240,0.6)';
  ctx.font = '600 14px system-ui, sans-serif';
  ctx.fillText('CHRISTMASVERSE 2026 · 2027', width / 2, height - 74);

  try {
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `christmasverse-2026-card-${data.template}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    return true;
  } catch {
    return false;
  }
}
