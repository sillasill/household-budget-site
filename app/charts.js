// Canvas charts, drawn by hand with no library: a spending donut and a
// grouped monthly bar chart. Both size themselves to the element's layout
// box and scale for high-density screens, so they stay sharp on a phone.

function setupCanvas(canvas) {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const width = Math.max(1, Math.round(rect.width));
  const height = Math.max(1, Math.round(rect.height));
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, width, height };
}

function moneyShort(value) {
  if (value >= 1000) return '$' + (value / 1000).toFixed(1) + 'k';
  return '$' + Math.round(value);
}

// Donut of spending by category. `slices` is [{ label, value, color }].
// The centre shows the total; the legend is plain HTML next to the canvas.
export function drawDonut(canvas, slices) {
  const { ctx, width, height } = setupCanvas(canvas);
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  const cx = width / 2;
  const cy = height / 2;
  const outer = Math.min(width, height) / 2 - 6;
  const inner = outer * 0.62;
  ctx.clearRect(0, 0, width, height);
  if (total <= 0) {
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.arc(cx, cy, outer, 0, Math.PI * 2);
    ctx.arc(cx, cy, inner, 0, Math.PI * 2, true);
    ctx.fill();
  } else {
    let start = -Math.PI / 2;
    for (const slice of slices) {
      const sweep = (slice.value / total) * Math.PI * 2;
      ctx.fillStyle = slice.color;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, outer, start, start + sweep);
      ctx.closePath();
      ctx.fill();
      start += sweep;
    }
    ctx.fillStyle = '#fffdf8';
    ctx.beginPath();
    ctx.arc(cx, cy, inner, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#1f2937';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 22px Georgia, serif';
  ctx.fillText(moneyShort(total), cx, cy - 9);
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = '#64748b';
  ctx.fillText('spent in November', cx, cy + 13);
}

// Grouped bars: income (teal) beside spending (amber) for each month.
// `months` is [{ month, income, spending }].
export function drawBars(canvas, months) {
  const { ctx, width, height } = setupCanvas(canvas);
  const padLeft = 46;
  const padRight = 8;
  const padTop = 26;
  const padBottom = 30;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const maxValue = Math.max(1000, ...months.flatMap((m) => [m.income, m.spending]));
  const top = Math.ceil(maxValue / 2000) * 2000;
  ctx.clearRect(0, 0, width, height);

  // Gridlines and value labels.
  ctx.font = '11px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let step = 0; step <= 4; step++) {
    const value = (top / 4) * step;
    const y = padTop + plotH - (value / top) * plotH;
    ctx.strokeStyle = step === 0 ? '#94a3b8' : '#e2e8f0';
    ctx.beginPath();
    ctx.moveTo(padLeft, y);
    ctx.lineTo(width - padRight, y);
    ctx.stroke();
    ctx.fillStyle = '#64748b';
    ctx.fillText(moneyShort(value), padLeft - 6, y);
  }

  const groupW = plotW / months.length;
  const barW = Math.min(22, (groupW - 18) / 2);
  months.forEach((m, i) => {
    const groupX = padLeft + i * groupW;
    const incomeH = (m.income / top) * plotH;
    const spendH = (m.spending / top) * plotH;
    ctx.fillStyle = '#0f766e';
    ctx.fillRect(groupX + (groupW - barW * 2 - 4) / 2, padTop + plotH - incomeH, barW, incomeH);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(groupX + (groupW - barW * 2 - 4) / 2 + barW + 4, padTop + plotH - spendH, barW, spendH);
    ctx.fillStyle = '#334155';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(m.month, groupX + groupW / 2, padTop + plotH + 8);
  });

  // Legend.
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#0f766e';
  ctx.fillRect(padLeft, 6, 12, 12);
  ctx.fillStyle = '#334155';
  ctx.fillText('Income', padLeft + 18, 12);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(padLeft + 82, 6, 12, 12);
  ctx.fillStyle = '#334155';
  ctx.fillText('Spending', padLeft + 100, 12);
}
