import { POOL_IDS } from '../data/pools.js';
import {
  formatMatchDate,
  getLocalTodayISO,
  getLocalTomorrowISO,
} from './dateUtils.js';

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load ${src}`));
    img.src = src;
  });
}

async function resolvePlayerImage(name) {
  if (!name) return null;
  const lower = name.toLowerCase();
  const candidates = [
    `/players/${name}.jpg`,
    `/players/${name}.jpeg`,
    `/players/${lower}.jpg`,
    `/players/${lower}.jpeg`,
    `/players/${name}.png`,
    `/players/${lower}.png`,
    `/players/${name}.webp`,
    `/players/${lower}.webp`,
  ];

  for (const url of candidates) {
    try {
      const img = await loadImage(url);
      return img;
    } catch {
      // try next extension
    }
  }
  return null;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawPlayerCircle(ctx, img, name, cx, cy, radius, ringColor = '#e4e4e7') {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();

  if (img) {
    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    // Object-fit: cover with top-biased crop so faces stay cleanly framed
    const size = Math.min(iw, ih);
    const sx = (iw - size) / 2;
    const sy = ih > iw ? Math.max(0, (ih - size) * 0.12) : (ih - size) / 2;
    ctx.drawImage(img, sx, sy, size, size, cx - radius, cy - radius, radius * 2, radius * 2);
  } else {
    ctx.fillStyle = '#18181b';
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
    ctx.fillStyle = '#ffffff';
    ctx.font = `700 ${Math.round(radius * 0.85)}px "Barlow Condensed", Inter, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText((name || '?').slice(0, 2).toUpperCase(), cx, cy + 1);
  }
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = ringColor;
  ctx.stroke();
  ctx.restore();
}

function drawPill(ctx, text, x, y, w, h, bgColor, textColor, borderColor = null) {
  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = bgColor;
  ctx.fill();
  if (borderColor) {
    ctx.lineWidth = 1;
    ctx.strokeStyle = borderColor;
    ctx.stroke();
  }
  ctx.fillStyle = textColor;
  ctx.font = '700 9.5px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y + h / 2 + 0.5);
  ctx.restore();
}

function formatCompactScheduleDate(dateStr) {
  if (!dateStr) return 'LIVE';
  const today = getLocalTodayISO();
  const tomorrow = getLocalTomorrowISO();
  const shortDate = formatMatchDate(dateStr).replace(/, \d{4}$/, '');
  if (dateStr === today) return `Today · ${shortDate}`;
  if (dateStr === tomorrow) return `Tomorrow · ${shortDate}`;
  return shortDate;
}

export function getScheduledGroupMatches(matches) {
  return matches
    .filter((m) => (Boolean(m.date) || m.status === 'Live') && m.status !== 'Finished')
    .sort((a, b) => {
      if (a.date && b.date && a.date !== b.date) return a.date.localeCompare(b.date);
      return a.matchNumber - b.matchNumber;
    });
}

/**
 * Generates a high-resolution (2x DPR) sports-broadcast PNG poster containing
 * ONLY scheduled group-stage matches, organized pool-wise, with player photos,
 * names, Home/Away marks, and scheduled dates.
 */
export async function downloadFixturesImage(matches) {
  const scheduled = getScheduledGroupMatches(matches);
  if (scheduled.length === 0) {
    return { ok: false, reason: 'no_scheduled' };
  }

  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // proceed with fallback fonts
    }
  }

  const poolGroups = POOL_IDS.map((poolId) => ({
    poolId,
    matches: scheduled.filter((m) => m.pool === poolId),
  })).filter((g) => g.matches.length > 0);

  // Preload unique player photos in parallel
  const uniqueNames = Array.from(
    new Set(scheduled.flatMap((m) => [m.playerA, m.playerB]).filter(Boolean))
  );
  const loadedEntries = await Promise.all(
    uniqueNames.map(async (name) => [name, await resolvePlayerImage(name)])
  );
  const imageMap = Object.fromEntries(loadedEntries);

  const scale = 2;
  const isSinglePool = poolGroups.length === 1;
  const width = isSinglePool ? 800 : 1440;
  const paddingX = 48;
  const colGap = 36;
  const rowGap = 32;
  const colWidth = isSinglePool
    ? width - paddingX * 2
    : (width - paddingX * 2 - colGap) / 2;

  const headerHeight = 104;
  const poolHeaderH = 52;
  const matchRowH = 66;
  const matchRowGap = 10;
  const poolInnerPad = 18;

  const getPoolCardHeight = (count) =>
    poolHeaderH +
    poolInnerPad * 2 +
    count * matchRowH +
    Math.max(0, count - 1) * matchRowGap;

  // Group pool cards into visual rows (2 per row unless single pool)
  const rows = [];
  if (isSinglePool) {
    rows.push([poolGroups[0]]);
  } else {
    for (let i = 0; i < poolGroups.length; i += 2) {
      rows.push(poolGroups.slice(i, i + 2));
    }
  }

  const rowHeights = rows.map((rowItems) =>
    Math.max(...rowItems.map((g) => getPoolCardHeight(g.matches.length)))
  );

  const topMargin = 32;
  const bottomMargin = 42;
  const totalCardsHeight =
    rowHeights.reduce((acc, h) => acc + h, 0) +
    Math.max(0, rows.length - 1) * rowGap;
  const height = headerHeight + topMargin + totalCardsHeight + bottomMargin;

  const canvas = document.createElement('canvas');
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);

  // Background
  ctx.fillStyle = '#f4f4f5';
  ctx.fillRect(0, 0, width, height);

  // Dark Header Banner
  ctx.fillStyle = '#09090b';
  ctx.fillRect(0, 0, width, headerHeight);
  ctx.fillStyle = '#10b981';
  ctx.fillRect(0, headerHeight - 4, width, 4);

  // Main Heading: strictly "FIXTURE"
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 54px "Barlow Condensed", Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('FIXTURE', width / 2, headerHeight / 2);

  // Draw Pool Cards row by row
  let currentRowY = headerHeight + topMargin;

  rows.forEach((rowItems, rIdx) => {
    const rowH = rowHeights[rIdx];
    const singleInTwoColRow = !isSinglePool && rowItems.length === 1;

    rowItems.forEach((group, cIdx) => {
      const cardH = getPoolCardHeight(group.matches.length);
      const cardX = singleInTwoColRow
        ? (width - colWidth) / 2
        : paddingX + cIdx * (colWidth + colGap);
      const cardY = currentRowY;

      ctx.save();
      drawRoundedRect(ctx, cardX, cardY, colWidth, cardH, 16);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#e4e4e7';
      ctx.stroke();
      ctx.clip();

      // Pool Header
      ctx.fillStyle = '#09090b';
      ctx.fillRect(cardX, cardY, colWidth, poolHeaderH);

      drawRoundedRect(ctx, cardX + 18, cardY + 12, 28, 28, 6);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.fillStyle = '#09090b';
      ctx.font = '800 16px "Barlow Condensed", Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(group.poolId, cardX + 32, cardY + 27);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 20px "Barlow Condensed", Inter, sans-serif';
      ctx.fillText(`POOL ${group.poolId}`, cardX + 56, cardY + 27);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#a1a1aa';
      ctx.font = '600 11px Inter, sans-serif';
      const countLabel =
        group.matches.length === 1
          ? '1 SCHEDULED MATCH'
          : `${group.matches.length} SCHEDULED MATCHES`;
      ctx.fillText(countLabel, cardX + colWidth - 18, cardY + 27);

      // Draw Scheduled Match Rows
      let cursorY = cardY + poolHeaderH + poolInnerPad;
      group.matches.forEach((m) => {
        const rowX = cardX + poolInnerPad;
        const rowW = colWidth - poolInnerPad * 2;
        const centerY = cursorY + matchRowH / 2;
        const centerX = rowX + rowW / 2;

        drawRoundedRect(ctx, rowX, cursorY, rowW, matchRowH, 10);
        ctx.fillStyle = '#fafafa';
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = m.status === 'Live' ? '#10b981' : '#e4e4e7';
        ctx.stroke();

        const avatarR = 21;
        const leftAvatarX = rowX + 32;
        drawPlayerCircle(
          ctx,
          imageMap[m.playerA],
          m.playerA,
          leftAvatarX,
          centerY,
          avatarR,
          '#d4d4d8'
        );

        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#09090b';
        ctx.font = '700 15px Inter, sans-serif';
        ctx.fillText(m.playerA, leftAvatarX + avatarR + 12, centerY - 8);

        drawPill(
          ctx,
          'HOME',
          leftAvatarX + avatarR + 12,
          centerY + 4,
          40,
          16,
          '#09090b',
          '#ffffff'
        );

        // Center VS / Live + Date
        const isLive = m.status === 'Live';
        drawRoundedRect(ctx, centerX - 24, centerY - 21, 48, 24, 12);
        ctx.fillStyle = isLive ? '#09090b' : '#ffffff';
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = isLive ? '#10b981' : '#d4d4d8';
        ctx.stroke();
        ctx.fillStyle = isLive ? '#34d399' : '#52525b';
        ctx.font = '800 11px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(isLive ? 'LIVE' : 'VS', centerX, centerY - 8.5);

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#047857';
        ctx.font = '600 10px Inter, sans-serif';
        ctx.fillText(formatCompactScheduleDate(m.date), centerX, centerY + 17);

        // Right Away Player
        const rightAvatarX = rowX + rowW - 32;
        drawPlayerCircle(
          ctx,
          imageMap[m.playerB],
          m.playerB,
          rightAvatarX,
          centerY,
          avatarR,
          '#d4d4d8'
        );

        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#09090b';
        ctx.font = '700 15px Inter, sans-serif';
        ctx.fillText(m.playerB, rightAvatarX - avatarR - 12, centerY - 8);

        drawPill(
          ctx,
          'AWAY',
          rightAvatarX - avatarR - 12 - 40,
          centerY + 4,
          40,
          16,
          '#f4f4f5',
          '#52525b',
          '#d4d4d8'
        );

        cursorY += matchRowH + matchRowGap;
      });

      ctx.restore();
    });

    currentRowY += rowH + rowGap;
  });

  await exportCanvasPng(canvas, 'efootball-scheduled-fixture.png');
  return { ok: true, count: scheduled.length };
}

async function preloadPlayerImages(names) {
  const uniqueNames = Array.from(new Set(names.filter(Boolean)));
  const entries = await Promise.all(
    uniqueNames.map(async (name) => [name, await resolvePlayerImage(name)])
  );
  return Object.fromEntries(entries);
}

async function ensureFontsReady() {
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // proceed with fallback fonts
    }
  }
}

function exportCanvasPng(canvas, filename) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('Could not generate PNG image.'));
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      resolve();
    }, 'image/png');
  });
}

function drawCrownIcon(ctx, cx, cy, size = 14, color = '#fbbf24') {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  const w = size;
  const h = size * 0.72;
  ctx.moveTo(cx - w / 2, cy + h / 2);
  ctx.lineTo(cx - w / 2, cy - h / 4);
  ctx.lineTo(cx - w / 4, cy + h / 10);
  ctx.lineTo(cx, cy - h / 2);
  ctx.lineTo(cx + w / 4, cy + h / 10);
  ctx.lineTo(cx + w / 2, cy - h / 4);
  ctx.lineTo(cx + w / 2, cy + h / 2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Generates a high-resolution (2880px wide, 2x DPR) PNG poster of the current
 * 4-pool Points Tables (Pools A, B, C, D) with player photos and standings.
 */
export async function downloadPointsTableImage(standings) {
  await ensureFontsReady();

  const allPlayerNames = POOL_IDS.flatMap((pid) =>
    (standings[pid] || []).map((r) => r.player)
  );
  const imageMap = await preloadPlayerImages(allPlayerNames);

  const scale = 2;
  const width = 1440;
  const paddingX = 48;
  const colGap = 36;
  const rowGap = 32;
  const colWidth = (width - paddingX * 2 - colGap) / 2;

  const headerHeight = 104;
  const poolHeaderH = 52;
  const tableHeaderH = 38;
  const rowH = 58;
  const cardPadBottom = 10;
  const poolCardH = poolHeaderH + tableHeaderH + rowH * 4 + cardPadBottom;

  const topMargin = 32;
  const bottomMargin = 42;
  const height = headerHeight + topMargin + poolCardH * 2 + rowGap + bottomMargin;

  const canvas = document.createElement('canvas');
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);

  // Background
  ctx.fillStyle = '#f4f4f5';
  ctx.fillRect(0, 0, width, height);

  // Header Banner
  ctx.fillStyle = '#09090b';
  ctx.fillRect(0, 0, width, headerHeight);
  ctx.fillStyle = '#10b981';
  ctx.fillRect(0, headerHeight - 4, width, 4);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 54px "Barlow Condensed", Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('POINTS TABLE', width / 2, headerHeight / 2);

  // 2x2 Pools
  POOL_IDS.forEach((poolId, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const cardX = paddingX + col * (colWidth + colGap);
    const cardY = headerHeight + topMargin + row * (poolCardH + rowGap);

    ctx.save();
    drawRoundedRect(ctx, cardX, cardY, colWidth, poolCardH, 16);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#e4e4e7';
    ctx.stroke();
    ctx.clip();

    // Pool Header
    ctx.fillStyle = '#09090b';
    ctx.fillRect(cardX, cardY, colWidth, poolHeaderH);

    drawRoundedRect(ctx, cardX + 18, cardY + 12, 28, 28, 6);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.fillStyle = '#09090b';
    ctx.font = '800 16px "Barlow Condensed", Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(poolId, cardX + 32, cardY + 27);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 20px "Barlow Condensed", Inter, sans-serif';
    ctx.fillText(`POOL ${poolId} STANDINGS`, cardX + 56, cardY + 27);

    // Top 2 Qualify dot + label
    ctx.beginPath();
    ctx.arc(cardX + colWidth - 104, cardY + 26, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#34d399';
    ctx.fill();
    ctx.textAlign = 'right';
    ctx.fillStyle = '#a1a1aa';
    ctx.font = '600 11px Inter, sans-serif';
    ctx.fillText('TOP 2 QUALIFY', cardX + colWidth - 18, cardY + 27);

    // Column Header Strip
    const thY = cardY + poolHeaderH;
    ctx.fillStyle = '#fafafa';
    ctx.fillRect(cardX, thY, colWidth, tableHeaderH);
    ctx.strokeStyle = '#e4e4e7';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cardX, thY + tableHeaderH);
    ctx.lineTo(cardX + colWidth, thY + tableHeaderH);
    ctx.stroke();

    const cols = {
      rank: cardX + 26,
      player: cardX + 52,
      mp: cardX + colWidth - 332,
      w: cardX + colWidth - 288,
      d: cardX + colWidth - 244,
      l: cardX + colWidth - 200,
      gf: cardX + colWidth - 156,
      ga: cardX + colWidth - 112,
      gd: cardX + colWidth - 68,
      pts: cardX + colWidth - 24,
    };

    ctx.fillStyle = '#71717a';
    ctx.font = '700 10.5px Inter, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.fillText('#', cols.rank, thY + tableHeaderH / 2);
    ctx.textAlign = 'left';
    ctx.fillText('PLAYER', cols.player, thY + tableHeaderH / 2);
    ctx.textAlign = 'center';
    ctx.fillText('MP', cols.mp, thY + tableHeaderH / 2);
    ctx.fillText('W', cols.w, thY + tableHeaderH / 2);
    ctx.fillText('D', cols.d, thY + tableHeaderH / 2);
    ctx.fillText('L', cols.l, thY + tableHeaderH / 2);
    ctx.fillText('GF', cols.gf, thY + tableHeaderH / 2);
    ctx.fillText('GA', cols.ga, thY + tableHeaderH / 2);
    ctx.fillText('GD', cols.gd, thY + tableHeaderH / 2);
    ctx.fillStyle = '#09090b';
    ctx.fillText('PTS', cols.pts, thY + tableHeaderH / 2);

    // Rows
    const poolRows = standings[poolId] || [];
    poolRows.forEach((r, rIdx) => {
      const ry = thY + tableHeaderH + rIdx * rowH;
      const cy = ry + rowH / 2;
      const isTopTwo = rIdx < 2;

      if (isTopTwo) {
        ctx.fillStyle = 'rgba(16, 185, 129, 0.06)';
        ctx.fillRect(cardX, ry, colWidth, rowH);
        ctx.fillStyle = '#10b981';
        ctx.fillRect(cardX, ry + 8, 4, rowH - 16);
      }

      if (rIdx > 0) {
        ctx.strokeStyle = '#f4f4f5';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cardX + 12, ry);
        ctx.lineTo(cardX + colWidth - 12, ry);
        ctx.stroke();
      }

      // Rank
      ctx.fillStyle = isTopTwo ? '#047857' : '#71717a';
      ctx.font = '700 13px "JetBrains Mono", Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(r.rank), cols.rank, cy);

      // Avatar + Name
      drawPlayerCircle(
        ctx,
        imageMap[r.player],
        r.player,
        cols.player + 18,
        cy,
        17,
        isTopTwo ? '#10b981' : '#e4e4e7'
      );

      ctx.textAlign = 'left';
      ctx.fillStyle = '#09090b';
      ctx.font = '700 14px Inter, sans-serif';
      ctx.fillText(r.player, cols.player + 44, r.qualified ? cy - 6 : cy);

      if (r.qualified) {
        ctx.fillStyle = '#047857';
        ctx.font = '700 9.5px Inter, sans-serif';
        ctx.fillText('QUALIFIED', cols.player + 44, cy + 10);
      }

      // Numbers
      ctx.textAlign = 'center';
      ctx.fillStyle = '#3f3f46';
      ctx.font = '500 13px "JetBrains Mono", Inter, sans-serif';
      ctx.fillText(String(r.mp), cols.mp, cy);
      ctx.fillText(String(r.w), cols.w, cy);
      ctx.fillText(String(r.d), cols.d, cy);
      ctx.fillText(String(r.l), cols.l, cy);
      ctx.fillText(String(r.gf), cols.gf, cy);
      ctx.fillText(String(r.ga), cols.ga, cy);

      ctx.fillStyle = r.gd > 0 ? '#047857' : r.gd < 0 ? '#71717a' : '#3f3f46';
      ctx.font = '600 13px "JetBrains Mono", Inter, sans-serif';
      ctx.fillText(r.gd > 0 ? `+${r.gd}` : String(r.gd), cols.gd, cy);

      ctx.fillStyle = '#09090b';
      ctx.font = '800 15px "JetBrains Mono", Inter, sans-serif';
      ctx.fillText(String(r.pts), cols.pts, cy);
    });

    ctx.restore();
  });

  await exportCanvasPng(canvas, 'efootball-points-table.png');
  return { ok: true };
}

/**
 * Generates a combined 3-in-1 high-resolution PNG poster featuring:
 * Top Scorers, Most Wins, and Most Clean Sheets — with a spotlight topper card
 * for the #1 leader in each category.
 */
export async function downloadLeadersImage(statistics) {
  await ensureFontsReady();

  const categories = [
    {
      title: 'TOP SCORERS',
      subtitle: 'RECORDED GOALS',
      unit: 'GOALS',
      shortUnit: 'G',
      items: (statistics.topScorers || []).slice(0, 5),
      valueKey: 'recordedGoals',
      accent: '#10b981',
    },
    {
      title: 'MOST WINS',
      subtitle: 'MATCH VICTORIES',
      unit: 'WINS',
      shortUnit: 'W',
      items: (statistics.mostWins || []).slice(0, 5),
      valueKey: 'wins',
      accent: '#fbbf24',
    },
    {
      title: 'CLEAN SHEETS',
      subtitle: 'SHUTOUTS KEPT',
      unit: 'CLEAN SHEETS',
      shortUnit: 'CS',
      items: (statistics.mostCleanSheets || []).slice(0, 5),
      valueKey: 'cleanSheets',
      accent: '#38bdf8',
    },
  ];

  const allNames = categories.flatMap((c) => c.items.map((i) => i.name));
  const imageMap = await preloadPlayerImages(allNames);

  const scale = 2;
  const width = 1440;
  const paddingX = 48;
  const colGap = 28;
  const colWidth = (width - paddingX * 2 - colGap * 2) / 3;

  const headerHeight = 114;
  const catHeaderH = 58;
  const topperCardH = 190;
  const runnerRowH = 56;
  const runnerGap = 8;
  const cardPad = 18;
  const maxRunners = Math.max(
    1,
    ...categories.map((c) => Math.max(0, c.items.length - 1))
  );
  const colCardH =
    catHeaderH +
    cardPad +
    topperCardH +
    14 +
    maxRunners * runnerRowH +
    Math.max(0, maxRunners - 1) * runnerGap +
    cardPad;

  const topMargin = 32;
  const bottomMargin = 42;
  const height = headerHeight + topMargin + colCardH + bottomMargin;

  const canvas = document.createElement('canvas');
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);

  // Background
  ctx.fillStyle = '#f4f4f5';
  ctx.fillRect(0, 0, width, height);

  // Header
  ctx.fillStyle = '#09090b';
  ctx.fillRect(0, 0, width, headerHeight);
  ctx.fillStyle = '#10b981';
  ctx.fillRect(0, headerHeight - 4, width, 4);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 50px "Barlow Condensed", Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('TOURNAMENT LEADERS', width / 2, 46);

  ctx.fillStyle = '#a1a1aa';
  ctx.font = '700 12px Inter, sans-serif';
  ctx.fillText('TOP SCORER  ·  MOST WINS  ·  CLEAN SHEETS', width / 2, 82);

  // 3 Columns
  categories.forEach((cat, cIdx) => {
    const cardX = paddingX + cIdx * (colWidth + colGap);
    const cardY = headerHeight + topMargin;

    ctx.save();
    drawRoundedRect(ctx, cardX, cardY, colWidth, colCardH, 16);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#e4e4e7';
    ctx.stroke();
    ctx.clip();

    // Category Header
    ctx.fillStyle = '#09090b';
    ctx.fillRect(cardX, cardY, colWidth, catHeaderH);
    ctx.fillStyle = cat.accent;
    ctx.fillRect(cardX, cardY + catHeaderH - 3, colWidth, 3);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 22px "Barlow Condensed", Inter, sans-serif';
    ctx.fillText(cat.title, cardX + 20, cardY + 24);

    ctx.fillStyle = '#a1a1aa';
    ctx.font = '600 10px Inter, sans-serif';
    ctx.fillText(cat.subtitle, cardX + 20, cardY + 43);

    const innerX = cardX + cardPad;
    const innerW = colWidth - cardPad * 2;
    const topperY = cardY + catHeaderH + cardPad;

    if (cat.items.length === 0) {
      drawRoundedRect(ctx, innerX, topperY, innerW, topperCardH, 14);
      ctx.fillStyle = '#fafafa';
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = '#e4e4e7';
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#71717a';
      ctx.font = '700 14px Inter, sans-serif';
      ctx.fillText('Awaiting Match Results', innerX + innerW / 2, topperY + topperCardH / 2 - 8);
      ctx.fillStyle = '#a1a1aa';
      ctx.font = '500 11px Inter, sans-serif';
      ctx.fillText('Stats appear once recorded', innerX + innerW / 2, topperY + topperCardH / 2 + 14);
      ctx.restore();
      return;
    }

    // #1 Topper Spotlight Card
    const leader = cat.items[0];
    const leaderVal = leader[cat.valueKey];

    ctx.save();
    drawRoundedRect(ctx, innerX, topperY, innerW, topperCardH, 14);
    ctx.fillStyle = '#09090b';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = cat.accent;
    ctx.stroke();
    ctx.clip();

    // Subtle geometric diagonal highlight inside topper card
    ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
    ctx.beginPath();
    ctx.moveTo(innerX + innerW * 0.45, topperY);
    ctx.lineTo(innerX + innerW, topperY);
    ctx.lineTo(innerX + innerW, topperY + topperCardH);
    ctx.lineTo(innerX + innerW * 0.25, topperY + topperCardH);
    ctx.closePath();
    ctx.fill();

    // Crown + #1 LEADER pill
    drawCrownIcon(ctx, innerX + 26, topperY + 24, 15, cat.accent);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = cat.accent;
    ctx.font = '800 11px Inter, sans-serif';
    ctx.fillText('#1 TOURNAMENT LEADER', innerX + 40, topperY + 25);

    // Big Circular Avatar with Double Ring
    const bigAvatarX = innerX + 54;
    const bigAvatarY = topperY + 108;
    const bigR = 36;

    ctx.beginPath();
    ctx.arc(bigAvatarX, bigAvatarY, bigR + 5, 0, Math.PI * 2);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = cat.accent;
    ctx.stroke();

    drawPlayerCircle(
      ctx,
      imageMap[leader.name],
      leader.name,
      bigAvatarX,
      bigAvatarY,
      bigR,
      '#ffffff'
    );

    // Topper Name + Pool
    const infoX = bigAvatarX + bigR + 18;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 26px "Barlow Condensed", Inter, sans-serif';
    ctx.fillText(leader.name.toUpperCase(), infoX, topperY + 84);

    ctx.fillStyle = '#a1a1aa';
    ctx.font = '600 11px Inter, sans-serif';
    ctx.fillText(`POOL ${leader.pool}  ·  ${leader.mp} MP`, infoX, topperY + 108);

    // Topper Stat Value Badge
    const badgeW = innerX + innerW - 14 - infoX;
    drawRoundedRect(ctx, infoX, topperY + 124, badgeW, 40, 10);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.stroke();

    ctx.fillStyle = cat.accent;
    ctx.font = '800 22px "JetBrains Mono", Inter, sans-serif';
    ctx.textAlign = 'left';
    const valStr = String(leaderVal);
    ctx.fillText(valStr, infoX + 14, topperY + 145);
    const valWidth = ctx.measureText(valStr).width;

    ctx.fillStyle = '#d4d4d8';
    ctx.font = '700 10px Inter, sans-serif';
    ctx.fillText(cat.unit, infoX + 14 + valWidth + 10, topperY + 145);

    ctx.restore();

    // Runners-up (#2 - #5)
    let runnerY = topperY + topperCardH + 14;
    cat.items.slice(1, 5).forEach((item, rIdx) => {
      const rank = rIdx + 2;
      const cy = runnerY + runnerRowH / 2;

      drawRoundedRect(ctx, innerX, runnerY, innerW, runnerRowH, 10);
      ctx.fillStyle = '#fafafa';
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = '#e4e4e7';
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#71717a';
      ctx.font = '700 13px "JetBrains Mono", Inter, sans-serif';
      ctx.fillText(`#${rank}`, innerX + 22, cy);

      drawPlayerCircle(
        ctx,
        imageMap[item.name],
        item.name,
        innerX + 54,
        cy,
        17,
        '#d4d4d8'
      );

      ctx.textAlign = 'left';
      ctx.fillStyle = '#09090b';
      ctx.font = '700 14px Inter, sans-serif';
      ctx.fillText(item.name, innerX + 80, cy - 7);

      ctx.fillStyle = '#71717a';
      ctx.font = '500 10.5px Inter, sans-serif';
      ctx.fillText(`Pool ${item.pool} · ${item.mp} MP`, innerX + 80, cy + 9);

      // Right value pill
      drawRoundedRect(ctx, innerX + innerW - 64, cy - 14, 52, 28, 7);
      ctx.fillStyle = '#09090b';
      ctx.fill();

      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 13px "JetBrains Mono", Inter, sans-serif';
      ctx.fillText(`${item[cat.valueKey]}`, innerX + innerW - 38, cy + 0.5);

      runnerY += runnerRowH + runnerGap;
    });

    ctx.restore();
  });

  await exportCanvasPng(canvas, 'efootball-tournament-leaders.png');
  return { ok: true };
}
