import { getClubAssets } from '../data/assets';
import { MatchChronicle } from '../types/game';

function loadImageSafe(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 4,
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) {
        lines.push(current);
        if (lines.length >= maxLines) {
          return lines;
        }
      }
      current = word;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export async function downloadElGraficoPng(params: {
  chronicle: MatchChronicle;
  photos: Record<string, string>;
}): Promise<{ ok: boolean; filename: string }> {
  const { chronicle, photos } = params;
  const W = 1080;
  const H = 1350;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return { ok: false, filename: '' };
  }

  // 1. Aged Newsprint Paper Background (#f3e6c8 -> #dec79b)
  const bgGrad = ctx.createRadialGradient(W / 2, H / 2, 120, W / 2, H / 2, 920);
  bgGrad.addColorStop(0, '#f5ead0');
  bgGrad.addColorStop(0.68, '#ebd8b0');
  bgGrad.addColorStop(1, '#d8be8a');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle vintage paper fiber grain
  ctx.fillStyle = 'rgba(72, 49, 24, 0.045)';
  for (let i = 0; i < 2400; i += 1) {
    const gx = (i * 193) % W;
    const gy = (i * 97) % H;
    ctx.fillRect(gx, gy, 2, 2);
  }

  // Outer double editorial ink frame
  ctx.strokeStyle = '#1d140d';
  ctx.lineWidth = 6;
  ctx.strokeRect(26, 26, W - 52, H - 52);
  ctx.lineWidth = 2;
  ctx.strokeRect(38, 38, W - 76, H - 76);

  // Top meta bar
  const dateLabel = new Date(chronicle.dateIso).toLocaleDateString('es-AR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
  ctx.fillStyle = '#2b1d12';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(`EDICIÓN HISTÓRICA N° ${String(chronicle.editionNumber).padStart(3, '0')}`, 60, 68);
  ctx.textAlign = 'center';
  ctx.fillText(
    chronicle.mode === 'draft'
      ? 'EDICIÓN ESPECIAL · DRAFT 1 VS 1'
      : chronicle.mode === 'torre'
        ? 'SUPLEMENTO LA TORRE'
        : 'CRÓNICA OFICIAL DEL PARTIDO',
    W / 2,
    68,
  );
  ctx.textAlign = 'right';
  ctx.fillText(dateLabel.toUpperCase(), W - 60, 68);

  // Classic EL GRÁFICO Red Banner Box
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(58, 92, W - 116, 128);
  ctx.strokeStyle = '#1d140d';
  ctx.lineWidth = 4;
  ctx.strokeRect(58, 92, W - 116, 128);

  // Club color dual accent bar right under the masthead
  ctx.fillStyle = chronicle.winnerClubPrimary || '#dc2626';
  ctx.fillRect(58, 224, (W - 116) / 2, 12);
  ctx.fillStyle = chronicle.winnerClubSecondary || '#111111';
  ctx.fillRect(58 + (W - 116) / 2, 224, (W - 116) / 2, 12);

  // Masthead Typography
  ctx.fillStyle = '#fef6e4';
  ctx.font = '900 94px "Oswald", Impact, Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('EL GRÁFICO', W / 2, 160);

  // Main Headline
  ctx.fillStyle = '#18110b';
  ctx.font = '900 54px "Oswald", Impact, Georgia, serif';
  const headlineLines = wrapTextLines(ctx, chronicle.headline.toUpperCase(), W - 124, 2);
  let cursorY = 278;
  for (const line of headlineLines) {
    ctx.fillText(line, W / 2, cursorY);
    cursorY += 58;
  }

  // Subheadline
  ctx.fillStyle = '#3d2a1a';
  ctx.font = 'italic 24px Georgia, serif';
  const subLines = wrapTextLines(ctx, chronicle.subheadline, W - 140, 2);
  for (const line of subLines) {
    ctx.fillText(line, W / 2, cursorY + 4);
    cursorY += 30;
  }

  const contentTopY = Math.max(410, cursorY + 18);

  // Divider rule
  ctx.strokeStyle = '#1d140d';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(58, contentTopY);
  ctx.lineTo(W - 58, contentTopY);
  ctx.stroke();

  // Left Column: Compact Framed Photo Card (330px wide) + Hero Caption
  const photoBoxX = 60;
  const photoBoxY = contentTopY + 24;
  const photoBoxW = 326;
  const photoBoxH = 385;

  ctx.fillStyle = '#1d140d';
  ctx.fillRect(photoBoxX, photoBoxY, photoBoxW, photoBoxH);

  const heroClubId = chronicle.winnerClubShort === 'CARC' ? 'carc' : 'nob';
  const fallbackAssets = getClubAssets(heroClubId);
  const heroSrc =
    (chronicle.heroTemplateId && photos[`player:${chronicle.heroTemplateId}`]) ||
    (chronicle.heroCoachId && photos[`coach:${chronicle.heroCoachId}`]) ||
    (chronicle.heroTemplateId
      ? fallbackAssets.defaultPlayerPortrait
      : fallbackAssets.defaultCoachPortrait);

  const heroImg = await loadImageSafe(heroSrc);
  if (heroImg) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(photoBoxX + 8, photoBoxY + 8, photoBoxW - 16, photoBoxH - 68);
    ctx.clip();

    const targetW = photoBoxW - 16;
    const targetH = photoBoxH - 68;
    const scale = Math.max(targetW / heroImg.width, targetH / heroImg.height);
    const drawW = heroImg.width * scale;
    const drawH = heroImg.height * scale;
    const dx = photoBoxX + 8 + (targetW - drawW) / 2;
    const dy = photoBoxY + 8 + (targetH - drawH) * 0.18;
    ctx.filter = 'sepia(0.28) contrast(1.06)';
    ctx.drawImage(heroImg, dx, dy, drawW, drawH);
    ctx.filter = 'none';
    ctx.restore();
  }

  ctx.fillStyle = '#f5ead0';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.textAlign = 'center';
  const heroCaption = wrapTextLines(ctx, chronicle.heroTitle, photoBoxW - 24, 2);
  heroCaption.forEach((l, idx) => {
    ctx.fillText(l, photoBoxX + photoBoxW / 2, photoBoxY + photoBoxH - 40 + idx * 20);
  });

  // Right Column: Match Scoreboard & Data Ledger (612px wide)
  const rightX = 412;
  const rightW = W - 60 - rightX;

  // Scoreboard Card
  drawRoundedRect(ctx, rightX, photoBoxY, rightW, 134, 8);
  ctx.fillStyle = '#e5cf9f';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#1d140d';
  ctx.stroke();

  ctx.fillStyle = '#7f1d1d';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('MARCADOR OFICIAL · PUNTOS DE GOL RESTANTES', rightX + rightW / 2, photoBoxY + 22);

  // Player side score
  ctx.textAlign = 'left';
  ctx.fillStyle = '#1d140d';
  ctx.font = 'bold 24px "Oswald", Impact, sans-serif';
  ctx.fillText(chronicle.playerName.toUpperCase(), rightX + 18, photoBoxY + 56, 200);
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillStyle = '#3d2a1a';
  ctx.fillText(chronicle.playerClubName, rightX + 18, photoBoxY + 82, 215);
  ctx.font = '14px Georgia, serif';
  ctx.fillStyle = '#5c4028';
  ctx.fillText(
    `DT ${chronicle.playerCoachName} · ${chronicle.playerSeasonLabel}`,
    rightX + 18,
    photoBoxY + 104,
    225,
  );

  // Center Score Figures
  ctx.textAlign = 'center';
  ctx.fillStyle = '#b91c1c';
  ctx.font = '900 44px "Oswald", Impact, sans-serif';
  ctx.fillText(
    `${chronicle.playerRemainingGol} - ${chronicle.rivalRemainingGol}`,
    rightX + rightW / 2,
    photoBoxY + 62,
  );

  // Rival side score
  ctx.textAlign = 'right';
  ctx.fillStyle = '#1d140d';
  ctx.font = 'bold 24px "Oswald", Impact, sans-serif';
  ctx.fillText(chronicle.rivalName.toUpperCase(), rightX + rightW - 18, photoBoxY + 56, 200);
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillStyle = '#3d2a1a';
  ctx.fillText(chronicle.rivalClubName, rightX + rightW - 18, photoBoxY + 82, 215);
  ctx.font = '14px Georgia, serif';
  ctx.fillStyle = '#5c4028';
  ctx.fillText(
    `DT ${chronicle.rivalCoachName} · ${chronicle.rivalSeasonLabel}`,
    rightX + rightW - 18,
    photoBoxY + 104,
    225,
  );

  // Match Data Table Box
  const tableY = photoBoxY + 150;
  const tableH = 235;
  ctx.fillStyle = '#f8efd9';
  ctx.fillRect(rightX, tableY, rightW, tableH);
  ctx.strokeStyle = '#1d140d';
  ctx.lineWidth = 2;
  ctx.strokeRect(rightX, tableY, rightW, tableH);

  ctx.fillStyle = '#1d140d';
  ctx.fillRect(rightX, tableY, rightW, 34);
  ctx.fillStyle = '#f5ead0';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('PLANILLA Y DATOS DEL PARTIDO', rightX + 16, tableY + 18);

  const ledgerRows: Array<[string, string]> = [
    ['Ganador Oficial', `${chronicle.winnerName} (${chronicle.winnerClubShort})`],
    ['Duración del Encuentro', `${chronicle.turns} turnos disputados`],
    [
      'Goles Directos al Arco',
      `${chronicle.playerName}: ${chronicle.playerDamageDealt} · ${chronicle.rivalName}: ${chronicle.rivalDamageDealt}`,
    ],
    [
      'Cartas Convocadas',
      `${chronicle.playerName}: ${chronicle.playerCardsPlayed} · ${chronicle.rivalName}: ${chronicle.rivalCardsPlayed}`,
    ],
    ['Goleadores Clave', chronicle.topScorerSummary],
  ];

  ledgerRows.forEach(([label, value], idx) => {
    const ry = tableY + 56 + idx * 36;
    if (idx > 0) {
      ctx.strokeStyle = 'rgba(29,20,13,0.18)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(rightX + 14, ry - 18);
      ctx.lineTo(rightX + rightW - 14, ry - 18);
      ctx.stroke();
    }
    ctx.fillStyle = '#5c4028';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(label, rightX + 16, ry);

    ctx.fillStyle = '#18110b';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(value, rightX + rightW - 16, ry, 385);
  });

  // Spicy Editorial Quote Box
  const quoteY = photoBoxY + photoBoxH + 26;
  ctx.fillStyle = '#1d140d';
  ctx.fillRect(60, quoteY, W - 120, 128);
  ctx.strokeStyle = '#b91c1c';
  ctx.lineWidth = 4;
  ctx.strokeRect(60, quoteY, W - 120, 128);

  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('LA FRASE PICANTE DE LA REDACCIÓN', W / 2, quoteY + 26);

  ctx.fillStyle = '#fef6e4';
  ctx.font = 'italic bold 26px Georgia, serif';
  const quoteLines = wrapTextLines(ctx, chronicle.piquantQuote, W - 180, 2);
  quoteLines.forEach((ql, idx) => {
    ctx.fillText(ql, W / 2, quoteY + 64 + idx * 32);
  });

  // Summary Chronicle Paragraph
  const summaryY = quoteY + 154;
  ctx.fillStyle = '#24180f';
  ctx.font = '22px Georgia, serif';
  ctx.textAlign = 'left';
  const summaryLines = wrapTextLines(ctx, chronicle.summaryParagraph, W - 124, 4);
  summaryLines.forEach((sl, idx) => {
    ctx.fillText(sl, 62, summaryY + idx * 32);
  });

  // Footer Bar
  ctx.strokeStyle = '#1d140d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(58, H - 84);
  ctx.lineTo(W - 58, H - 84);
  ctx.stroke();

  ctx.fillStyle = '#47311e';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('ARCHIVO DE CRÓNICAS HISTÓRICAS · EL GRÁFICO', 60, H - 58);
  ctx.textAlign = 'right';
  ctx.fillText(`${chronicle.playerClubName} vs ${chronicle.rivalClubName}`.toUpperCase(), W - 60, H - 58);

  const filename = `El-Grafico-Edicion-${String(chronicle.editionNumber).padStart(3, '0')}.png`;
  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  return { ok: true, filename };
}
