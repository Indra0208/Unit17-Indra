import { getSceneAtTime, TOTAL_DURATION, formatTimecode } from './timeline';

export interface RenderOptions {
  time: number;
  reducedMotion: boolean;
  interactiveHelmetStep?: number; // 0 = автомат, 1 = 2 хуруу, 2 = V оосор, 3 = 1 хуруу
}

interface RiderConfig {
  name: 'Маяа' | 'Лео' | 'Сэм';
  x: number;
  y: number;
  scale?: number;
  pedalPhase: number;
  helmetOn: boolean;
  helmetTilt?: number;
  helmetStickers?: boolean;
  expression: 'happy' | 'surprised' | 'proud' | 'oops';
  bikeColor: string;
  jerseyColor: string;
  skinColor: string;
  hairColor: string;
  helmetColor: string;
  hasGlasses?: boolean;
  wobbleAngle?: number;
  waveArm?: boolean;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawCloud(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.arc(24, -10, 30, 0, Math.PI * 2);
  ctx.arc(54, -4, 24, 0, Math.PI * 2);
  ctx.arc(28, 12, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTree(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, sway: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#78350F';
  drawRoundedRect(ctx, -8, -48, 16, 52, 4);
  ctx.fill();

  ctx.translate(sway, 0);
  ctx.fillStyle = '#15803D';
  ctx.beginPath();
  ctx.arc(0, -78, 38, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#22C55E';
  ctx.beginPath();
  ctx.arc(-16, -64, 26, 0, Math.PI * 2);
  ctx.arc(18, -62, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  mood: string,
  scrollSpeed: number,
  reducedMotion: boolean
) {
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.72);
  if (mood === 'finale') {
    sky.addColorStop(0, '#1D4ED8');
    sky.addColorStop(0.55, '#FB923C');
    sky.addColorStop(1, '#FDE68A');
  } else if (mood === 'curious') {
    sky.addColorStop(0, '#7DD3FC');
    sky.addColorStop(1, '#E0F2FE');
  } else {
    sky.addColorStop(0, '#38BDF8');
    sky.addColorStop(1, '#BAE6FD');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  const sunX = mood === 'finale' ? w * 0.76 : w * 0.14;
  const sunY = mood === 'finale' ? h * 0.36 : h * 0.18;
  const sunGlow = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 85);
  sunGlow.addColorStop(0, 'rgba(253, 224, 71, 0.95)');
  sunGlow.addColorStop(0.5, 'rgba(253, 224, 71, 0.35)');
  sunGlow.addColorStop(1, 'rgba(253, 224, 71, 0)');
  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 85, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = mood === 'finale' ? '#FBBF24' : '#FDE047';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 32, 0, Math.PI * 2);
  ctx.fill();

  const cloudDrift = reducedMotion ? 0 : t * (8 + scrollSpeed * 0.18);
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 290 - cloudDrift) % (w + 200) + (w + 200)) % (w + 200) - 100;
    const cy = 62 + (i % 2) * 38;
    drawCloud(ctx, cx, cy, 0.85 + (i % 3) * 0.12);
  }

  ctx.fillStyle = mood === 'finale' ? '#4D7C0F' : '#86EFAC';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.65);
  for (let x = 0; x <= w; x += 40) {
    const hillOffset = reducedMotion ? 0 : t * scrollSpeed * 0.25;
    const y = h * 0.61 + Math.sin((x + hillOffset) * 0.008) * 24;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  const treeDrift = reducedMotion ? 0 : t * scrollSpeed * 0.7;
  for (let i = 0; i < 6; i++) {
    const tx = ((i * 210 - treeDrift) % (w + 180) + (w + 180)) % (w + 180) - 90;
    const sway = reducedMotion ? 0 : Math.sin(t * 2 + i) * 2.5;
    drawTree(ctx, tx, h * 0.68, 0.8 + (i % 2) * 0.2, sway);
  }

  ctx.fillStyle = '#4ADE80';
  ctx.fillRect(0, h * 0.67, w, h * 0.33);

  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(0, h * 0.72, w, h * 0.18);
  ctx.fillStyle = '#94A3B8';
  ctx.fillRect(0, h * 0.72, w, 4);
  ctx.fillRect(0, h * 0.9 - 4, w, 4);

  ctx.fillStyle = '#F8FAFC';
  const dashOffset = reducedMotion ? 0 : (t * scrollSpeed * 2.2) % 72;
  for (let dx = -72; dx < w + 72; dx += 72) {
    drawRoundedRect(ctx, dx - dashOffset, h * 0.805, 36, 5, 2.5);
    ctx.fill();
  }
}

function drawBikeAndRider(ctx: CanvasRenderingContext2D, cfg: RiderConfig, t: number) {
  const s = cfg.scale ?? 1;
  ctx.save();
  ctx.translate(cfg.x, cfg.y);
  ctx.scale(s, s);
  if (cfg.wobbleAngle) {
    ctx.rotate(cfg.wobbleAngle);
  }

  ctx.fillStyle = 'rgba(15, 23, 42, 0.18)';
  ctx.beginPath();
  ctx.ellipse(0, 62, 54, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  const wheelY = 34;
  [-36, 36].forEach((wx) => {
    ctx.save();
    ctx.translate(wx, wheelY);
    ctx.rotate(cfg.pedalPhase);

    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 2;
    for (let a = 0; a < 4; a++) {
      const ang = (a * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * -21, Math.sin(ang) * -21);
      ctx.lineTo(Math.cos(ang) * 21, Math.sin(ang) * 21);
      ctx.stroke();
    }

    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(0, -13, 3.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  ctx.strokeStyle = cfg.bikeColor;
  ctx.lineWidth = 5.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-36, wheelY);
  ctx.lineTo(-4, wheelY);
  ctx.lineTo(24, 2);
  ctx.lineTo(-14, 2);
  ctx.closePath();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(36, wheelY);
  ctx.lineTo(20, -12);
  ctx.lineTo(28, -14);
  ctx.stroke();

  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-14, 2);
  ctx.lineTo(-18, -12);
  ctx.stroke();
  ctx.fillStyle = '#0F172A';
  drawRoundedRect(ctx, -28, -16, 20, 7, 3.5);
  ctx.fill();

  const pedalX = -4 + Math.cos(cfg.pedalPhase) * 11;
  const pedalY = wheelY + Math.sin(cfg.pedalPhase) * 11;
  ctx.strokeStyle = '#1E3A8A';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-14, -10);
  ctx.lineTo(pedalX * 0.4, 14);
  ctx.lineTo(pedalX, pedalY);
  ctx.stroke();

  ctx.fillStyle = cfg.jerseyColor;
  ctx.save();
  ctx.translate(-8, -28);
  ctx.rotate(0.22);
  drawRoundedRect(ctx, -13, -18, 26, 36, 11);
  ctx.fill();
  ctx.restore();

  const pedalX2 = -4 + Math.cos(cfg.pedalPhase + Math.PI) * 11;
  const pedalY2 = wheelY + Math.sin(cfg.pedalPhase + Math.PI) * 11;
  ctx.strokeStyle = '#2563EB';
  ctx.lineWidth = 7.5;
  ctx.beginPath();
  ctx.moveTo(-12, -10);
  ctx.lineTo(pedalX2 * 0.45 + 6, 14);
  ctx.lineTo(pedalX2, pedalY2);
  ctx.stroke();

  ctx.strokeStyle = cfg.skinColor;
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.moveTo(-2, -38);
  if (cfg.waveArm) {
    const waveY = -62 + Math.sin(t * 7) * 6;
    ctx.lineTo(8, -50);
    ctx.lineTo(16, waveY);
  } else {
    ctx.lineTo(14, -22);
    ctx.lineTo(26, -14);
  }
  ctx.stroke();

  ctx.save();
  ctx.translate(2, -62);

  ctx.fillStyle = cfg.hairColor;
  ctx.beginPath();
  ctx.arc(-4, -2, 18, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = cfg.skinColor;
  ctx.beginPath();
  ctx.arc(0, 0, 17, 0, Math.PI * 2);
  ctx.fill();

  if (!cfg.helmetOn) {
    ctx.fillStyle = cfg.hairColor;
    ctx.beginPath();
    ctx.moveTo(-14, -8);
    ctx.lineTo(-10, -24);
    ctx.lineTo(-2, -16);
    ctx.lineTo(5, -26);
    ctx.lineTo(10, -15);
    ctx.lineTo(17, -20);
    ctx.lineTo(14, -6);
    ctx.closePath();
    ctx.fill();
  }

  const blink = Math.sin(t * 1.8 + cfg.x) > 0.96;
  ctx.fillStyle = '#0F172A';
  if (blink) {
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#0F172A';
    ctx.beginPath();
    ctx.moveTo(2, -3);
    ctx.lineTo(7, -3);
    ctx.moveTo(10, -3);
    ctx.lineTo(14, -3);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(5, -3, 2.3, 0, Math.PI * 2);
    ctx.arc(12, -3, 2.3, 0, Math.PI * 2);
    ctx.fill();
  }

  if (cfg.hasGlasses) {
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(5, -3, 4.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(12, -3, 4.2, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.strokeStyle = '#991B1B';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  if (cfg.expression === 'surprised' || cfg.expression === 'oops') {
    ctx.fillStyle = '#991B1B';
    ctx.arc(8, 6, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.arc(8, 4, 5.5, 0.15, Math.PI - 0.15);
    ctx.stroke();
  }

  if (cfg.helmetOn) {
    ctx.save();
    if (cfg.helmetTilt) {
      ctx.rotate(cfg.helmetTilt);
    }
    ctx.fillStyle = cfg.helmetColor;
    ctx.beginPath();
    ctx.arc(0, -6, 20.5, Math.PI * 1.02, Math.PI * 2.02);
    ctx.lineTo(22, -4);
    ctx.lineTo(-20, -4);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    drawRoundedRect(ctx, -10, -19, 12, 4, 2);
    ctx.fill();

    if (cfg.helmetStickers) {
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(-6, -12, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#F43F5E';
      ctx.beginPath();
      ctx.arc(7, -11, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-6, -4);
    ctx.lineTo(1, 14);
    ctx.lineTo(8, -4);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
  ctx.restore();
}

function drawPipSquirrel(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  signText?: string
) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 4) * 3);

  ctx.fillStyle = '#B45309';
  ctx.beginPath();
  ctx.ellipse(-18, -8, 13, 20, -0.45, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#D97706';
  ctx.beginPath();
  ctx.ellipse(0, 0, 12, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FDE68A';
  ctx.beginPath();
  ctx.ellipse(3, 2, 7, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#D97706';
  ctx.beginPath();
  ctx.arc(2, -18, 11, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#78350F';
  ctx.beginPath();
  ctx.arc(2, -21, 11.5, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#451A03';
  drawRoundedRect(ctx, 0, -35, 4, 5, 2);
  ctx.fill();

  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.arc(7, -19, 2, 0, Math.PI * 2);
  ctx.fill();

  if (signText) {
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 2.5;
    drawRoundedRect(ctx, -56, -68, 160, 32, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0F172A';
    ctx.font = '700 12.5px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(signText, 24, -48);
  }

  ctx.restore();
}

function drawPopBadge(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  text: string,
  bgColor: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = bgColor;
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, -78, -20, 156, 40, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 15px "Outfit", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 1);
  ctx.restore();
}

export function renderAnimationFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  opts: RenderOptions
): void {
  const { time: t, reducedMotion } = opts;
  const scene = getSceneAtTime(t);
  const localT = t - scene.start;

  ctx.clearRect(0, 0, w, h);

  if (scene.id === 1) {
    // 1. Өглөөний гараа (0 - 30s)
    drawBackdrop(ctx, w, h, t, scene.mood, 45, reducedMotion);

    const mayaX = w * 0.62 + Math.sin(t * 1.1) * 18;
    const leoX = w * 0.42 + Math.cos(t * 0.9) * 16;
    const samX = w * 0.22 + Math.sin(t * 1.3) * 12;

    drawBikeAndRider(ctx, {
      name: 'Маяа',
      x: mayaX,
      y: h * 0.72,
      pedalPhase: t * 5.2,
      helmetOn: true,
      expression: 'happy',
      bikeColor: '#0D9488',
      jerseyColor: '#14B8A6',
      skinColor: '#C68642',
      hairColor: '#1E293B',
      helmetColor: '#8B5CF6',
      waveArm: t > 6 && t < 13,
    }, t);

    drawBikeAndRider(ctx, {
      name: 'Лео',
      x: leoX,
      y: h * 0.75,
      pedalPhase: t * 5.4,
      helmetOn: true,
      expression: 'happy',
      bikeColor: '#EA580C',
      jerseyColor: '#F59E0B',
      skinColor: '#7C4A2D',
      hairColor: '#0F172A',
      helmetColor: '#2563EB',
    }, t);

    drawBikeAndRider(ctx, {
      name: 'Сэм',
      x: samX,
      y: h * 0.77,
      pedalPhase: t * 5.0,
      helmetOn: false,
      expression: t > 20 ? 'proud' : 'happy',
      bikeColor: '#DC2626',
      jerseyColor: '#FB7185',
      skinColor: '#FCD5B5',
      hairColor: '#C2410C',
      helmetColor: '#16A34A',
      hasGlasses: true,
    }, t);

    drawPipSquirrel(ctx, w * 0.84, h * 0.68, t, t < 15 ? 'Түгж & Давхи!' : 'Дуулга чинь хаана вэ?');

    if (t >= 8.5 && t <= 12.5) {
      drawPopBadge(ctx, mayaX, h * 0.46, 'ЧИК! АЮУЛГҮЙ!', '#7C3AED');
    }
    if (t >= 15.5 && t <= 19.5) {
      drawPopBadge(ctx, leoX + 20, h * 0.49, 'ДИНГ-ДОНГ!', '#2563EB');
    }
  } else if (scene.id === 2) {
    // 2. Зөөлөн төсөөлөл (30 - 65s)
    drawBackdrop(ctx, w, h, t, scene.mood, 25, reducedMotion);

    drawBikeAndRider(ctx, {
      name: 'Сэм',
      x: w * 0.16,
      y: h * 0.76,
      scale: 0.92,
      pedalPhase: t * 2.5,
      helmetOn: false,
      expression: 'surprised',
      bikeColor: '#DC2626',
      jerseyColor: '#FB7185',
      skinColor: '#FCD5B5',
      hairColor: '#C2410C',
      helmetColor: '#16A34A',
      hasGlasses: true,
    }, t);

    drawPipSquirrel(ctx, w * 0.08, h * 0.69, t);

    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 4;
    drawRoundedRect(ctx, w * 0.28, h * 0.1, w * 0.66, h * 0.66, 28);
    ctx.fill();
    ctx.stroke();

    [0.24, 0.21].forEach((rx, idx) => {
      ctx.beginPath();
      ctx.arc(w * rx, h * (0.56 + idx * 0.06), 11 - idx * 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    const bx = w * 0.31;
    const by = h * 0.14;
    const bw = w * 0.6;
    const bh = h * 0.58;

    ctx.fillStyle = '#F0F9FF';
    drawRoundedRect(ctx, bx, by, bw, bh, 20);
    ctx.fill();

    ctx.fillStyle = '#86EFAC';
    ctx.fillRect(bx, by + bh * 0.68, bw, bh * 0.32);

    ctx.fillStyle = '#78350F';
    ctx.beginPath();
    ctx.ellipse(bx + bw * 0.42, by + bh * 0.71, 24, 10, 0, Math.PI, 0);
    ctx.fill();

    ctx.fillStyle = '#22C55E';
    ctx.beginPath();
    ctx.arc(bx + bw * 0.78, by + bh * 0.66, 46, 0, Math.PI * 2);
    ctx.arc(bx + bw * 0.85, by + bh * 0.68, 36, 0, Math.PI * 2);
    ctx.fill();
    [[0.75, 0.6], [0.81, 0.58], [0.86, 0.66]].forEach(([dx, dy]) => {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(bx + bw * dx, by + bh * dy, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(bx + bw * dx, by + bh * dy, 2.5, 0, Math.PI * 2);
      ctx.fill();
    });

    const progress = Math.min(1, localT / 22);
    const riderX = bx + bw * (0.15 + progress * 0.6);
    const hitRoot = progress > 0.42;
    const wobble = hitRoot && !reducedMotion ? Math.sin(t * 14) * 0.22 : 0;
    const arcY = hitRoot ? Math.sin(Math.min(1, (progress - 0.42) / 0.45) * Math.PI) * -45 : 0;

    drawBikeAndRider(ctx, {
      name: 'Сэм',
      x: riderX,
      y: by + bh * 0.6 + arcY,
      scale: 0.78,
      pedalPhase: t * 6,
      helmetOn: false,
      expression: hitRoot ? 'oops' : 'happy',
      bikeColor: '#DC2626',
      jerseyColor: '#FB7185',
      skinColor: '#FCD5B5',
      hairColor: '#C2410C',
      helmetColor: '#16A34A',
      hasGlasses: true,
      wobbleAngle: wobble,
    }, t);

    if (localT > 22) {
      ctx.fillStyle = '#0F172A';
      ctx.font = '700 18px "Outfit", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Тархи чинь бүх инээд, тоглоом, дурсамжийг удирддаг!', bx + bw * 0.5, by + 44);
      drawPopBadge(ctx, bx + bw * 0.5, by + 95, 'ТҮҮНИЙГ ХАМГААЛ!', '#2563EB');
    } else if (hitRoot) {
      drawPopBadge(ctx, bx + bw * 0.52, by + 56, 'БӨМ! НАЙГААД УНАЛАА!', '#D97706');
    }
    ctx.restore();
  } else if (scene.id === 3) {
    // 3. Тарвасны туршилт (65 - 105s) + AE Glow Shockwave Ripple
    drawBackdrop(ctx, w, h, t, scene.mood, 0, reducedMotion);

    ctx.fillStyle = '#0F172A';
    drawRoundedRect(ctx, w * 0.2, 24, w * 0.6, 46, 12);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 19px "Outfit", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ТАРВАСНЫ ДУУЛГА ХАМГААЛАХ ТУРШИЛТ', w * 0.5, 54);

    ctx.fillStyle = '#94A3B8';
    drawRoundedRect(ctx, w * 0.24, h * 0.78, w * 0.52, 24, 6);
    ctx.fill();

    const melonAX = w * 0.36;
    const dropAStart = 12;
    const dropADur = 2.4;
    let melonAY = h * 0.32;
    let melonACracked = false;

    if (localT >= dropAStart) {
      const p = Math.min(1, (localT - dropAStart) / dropADur);
      melonAY = h * 0.32 + p * p * (h * 0.41);
      if (p >= 1) melonACracked = true;
    }

    ctx.fillStyle = '#1E293B';
    ctx.font = '700 16px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('А тарвас: Дуулгагүй', melonAX, h * 0.21);

    if (!melonACracked) {
      ctx.fillStyle = '#16A34A';
      ctx.beginPath();
      ctx.arc(melonAX, melonAY, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#14532D';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(melonAX, melonAY, 24, -0.8, 0.8);
      ctx.stroke();
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(melonAX - 10, melonAY - 4, 3, 0, Math.PI * 2);
      ctx.arc(melonAX + 10, melonAY - 4, 3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#F43F5E';
      ctx.beginPath();
      ctx.ellipse(melonAX, h * 0.76, 56, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#16A34A';
      ctx.beginPath();
      ctx.arc(melonAX - 24, h * 0.75, 16, 0, Math.PI);
      ctx.arc(melonAX + 22, h * 0.75, 16, 0, Math.PI);
      ctx.fill();
      drawPopBadge(ctx, melonAX, h * 0.54, 'ПИС! ХАГАРЛАА!', '#DC2626');
    }

    const melonBX = w * 0.64;
    const dropBStart = 25;
    let melonBY = h * 0.32;
    let melonBSafe = false;

    if (localT >= dropBStart) {
      const elapsed = localT - dropBStart;
      if (elapsed < 2.2) {
        const p = elapsed / 2.2;
        melonBY = h * 0.32 + p * p * (h * 0.41);
      } else {
        const b = Math.abs(Math.sin((elapsed - 2.2) * 4)) * Math.exp(-(elapsed - 2.2) * 1.1) * 55;
        melonBY = h * 0.73 - b;
        melonBSafe = true;
      }
    }

    ctx.fillStyle = '#1E293B';
    ctx.font = '700 16px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Б тарвас: Дуулгатай', melonBX, h * 0.21);

    // AE Glow Shockwave Ripple when Melon B bounces safely
    if (melonBSafe && !reducedMotion) {
      const glowRadius = 52 + ((localT * 40) % 28);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(melonBX, melonBY, glowRadius, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = '#16A34A';
    ctx.beginPath();
    ctx.arc(melonBX, melonBY, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(melonBX - 10, melonBY + 2, 3, 0, Math.PI * 2);
    ctx.arc(melonBX + 10, melonBY + 2, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(melonBX, melonBY + 6, 8, 0.2, Math.PI - 0.2);
    ctx.stroke();

    ctx.fillStyle = '#2563EB';
    ctx.beginPath();
    ctx.arc(melonBX, melonBY - 8, 40, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(melonBX - 36, melonBY - 6);
    ctx.lineTo(melonBX, melonBY + 38);
    ctx.lineTo(melonBX + 36, melonBY - 6);
    ctx.stroke();

    if (melonBSafe) {
      drawPopBadge(ctx, melonBX, h * 0.5, 'ЭНХ ТҮНХ ОЙЛОО!', '#059669');
    }

    drawPipSquirrel(ctx, w * 0.86, h * 0.74, t, 'Шинжлэх ухаан!');
  } else if (scene.id === 4) {
    // 4. 2-V-1 зөв өмсөх дүрэм (105 - 145s)
    drawBackdrop(ctx, w, h, t, scene.mood, 0, reducedMotion);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, w * 0.48, h * 0.12, w * 0.46, h * 0.74, 20);
    ctx.fill();
    ctx.stroke();

    const activeStep =
      opts.interactiveHelmetStep && opts.interactiveHelmetStep > 0
        ? opts.interactiveHelmetStep
        : localT < 17
        ? 0
        : localT < 25
        ? 1
        : localT < 32
        ? 2
        : 3;

    ctx.fillStyle = '#0F172A';
    ctx.font = '700 22px "Outfit", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Дуулга шалгах 2-V-1 Дүрэм', w * 0.52, h * 0.21);

    const rules = [
      { num: '2', title: 'Хөмсөгнөөс 2 хуруу дээр', desc: 'Нүдийг халхлахгүйгээр духыг бүтэн хамгаална.' },
      { num: 'V', title: 'Чихний доор V хэлбэртэй оосор', desc: 'Хажуугийн оосор чихний яг доор тэгш уулзана.' },
      { num: '1', title: 'Эрүүний доор 1 хуруу зай', desc: 'Тав тухтай бөгөөд хөдлөхгүй — Чик!' },
    ];

    rules.forEach((r, idx) => {
      const ry = h * (0.28 + idx * 0.18);
      const isLit = activeStep >= idx + 1;
      ctx.fillStyle = isLit ? '#EFF6FF' : '#F8FAFC';
      ctx.strokeStyle = isLit ? '#2563EB' : '#E2E8F0';
      ctx.lineWidth = isLit ? 2.5 : 1.5;
      drawRoundedRect(ctx, w * 0.52, ry, w * 0.38, h * 0.14, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isLit ? '#2563EB' : '#64748B';
      ctx.font = '700 26px "Outfit", sans-serif';
      ctx.fillText(r.num, w * 0.545, ry + 36);

      ctx.fillStyle = '#0F172A';
      ctx.font = '700 15px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(r.title, w * 0.59, ry + 26);

      ctx.fillStyle = '#475569';
      ctx.font = '500 12.5px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(r.desc, w * 0.59, ry + 48);
    });

    const cx = w * 0.26;
    const cy = h * 0.54;
    ctx.save();
    ctx.translate(cx, cy);

    ctx.fillStyle = '#FB7185';
    drawRoundedRect(ctx, -64, 52, 128, 86, 28);
    ctx.fill();

    ctx.fillStyle = '#FCD5B5';
    ctx.beginPath();
    ctx.arc(0, 0, 62, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(-18, -4, 6, 0, Math.PI * 2);
    ctx.arc(18, -4, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(-18, -4, 14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(18, -4, 14, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-28, -22);
    ctx.lineTo(-8, -24);
    ctx.moveTo(8, -24);
    ctx.lineTo(28, -22);
    ctx.stroke();

    ctx.strokeStyle = '#991B1B';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 18, 18, 0.2, Math.PI - 0.2);
    ctx.stroke();

    ctx.save();
    const tilt = activeStep === 0 ? -0.45 : 0;
    ctx.rotate(tilt);
    ctx.fillStyle = '#16A34A';
    ctx.beginPath();
    ctx.arc(0, -18, 69, Math.PI, 0);
    ctx.lineTo(72, -16);
    ctx.lineTo(-72, -16);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = activeStep >= 2 ? '#2563EB' : '#334155';
    ctx.lineWidth = activeStep >= 2 ? 6 : 4;
    ctx.beginPath();
    ctx.moveTo(-42, -16);
    ctx.lineTo(-34, 24);
    ctx.lineTo(-18, -16);
    ctx.moveTo(42, -16);
    ctx.lineTo(34, 24);
    ctx.lineTo(18, -16);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-34, 24);
    ctx.lineTo(0, 68);
    ctx.lineTo(34, 24);
    ctx.stroke();
    ctx.restore();

    if (activeStep === 1) {
      drawPopBadge(ctx, 0, -110, '2 ХУРУУ!', '#2563EB');
    } else if (activeStep === 2) {
      drawPopBadge(ctx, -90, 22, 'V ООСОР!', '#2563EB');
    } else if (activeStep === 3) {
      drawPopBadge(ctx, 0, 108, '1 ХУРУУ! ЧИК!', '#059669');
    } else {
      drawPopBadge(ctx, 0, -115, 'ХЭТ ХОЙШОО БАЙНА!', '#D97706');
    }

    ctx.restore();
  } else if (scene.id === 5) {
    // 5. Цэцэрлэгийн замаар (145 - 185s) + AE Protective Glow Ring
    drawBackdrop(ctx, w, h, t, scene.mood, 65, reducedMotion);

    if (localT >= 6 && localT <= 18) {
      const zX = w * 1.1 - (localT - 6) * 75;
      ctx.fillStyle = '#FFFFFF';
      for (let s = 0; s < 4; s++) {
        ctx.fillRect(zX, h * (0.73 + s * 0.042), 52, 10);
      }
    }

    const isGravel = localT >= 19 && localT <= 28;
    const samPostBounce = localT > 28;
    const samWobble = isGravel && !reducedMotion ? Math.sin(t * 16) * 0.32 : 0;
    const samYOffset = isGravel ? Math.sin(Math.min(1, (localT - 19) / 9) * Math.PI) * -28 : 0;

    drawBikeAndRider(ctx, {
      name: 'Маяа',
      x: w * 0.72,
      y: h * 0.73,
      pedalPhase: t * 6,
      helmetOn: true,
      expression: 'happy',
      bikeColor: '#0D9488',
      jerseyColor: '#14B8A6',
      skinColor: '#C68642',
      hairColor: '#1E293B',
      helmetColor: '#8B5CF6',
    }, t);

    drawBikeAndRider(ctx, {
      name: 'Лео',
      x: w * 0.5,
      y: h * 0.75,
      pedalPhase: t * 6,
      helmetOn: true,
      expression: 'happy',
      bikeColor: '#EA580C',
      jerseyColor: '#F59E0B',
      skinColor: '#7C4A2D',
      hairColor: '#0F172A',
      helmetColor: '#2563EB',
    }, t);

    drawBikeAndRider(ctx, {
      name: 'Сэм',
      x: w * 0.27,
      y: h * 0.77 + samYOffset,
      pedalPhase: isGravel ? t * 2 : t * 6,
      helmetOn: true,
      expression: isGravel ? 'oops' : 'happy',
      bikeColor: '#DC2626',
      jerseyColor: '#FB7185',
      skinColor: '#FCD5B5',
      hairColor: '#C2410C',
      helmetColor: '#16A34A',
      hasGlasses: true,
      wobbleAngle: samWobble,
      waveArm: samPostBounce,
    }, t);

    if (localT >= 9 && localT <= 14) {
      drawPopBadge(ctx, w * 0.52, h * 0.48, 'ДИНГ! ХОЁР ТИЙШ ХАР!', '#2563EB');
    } else if (isGravel) {
      ctx.save();
      ctx.shadowColor = '#22C55E';
      ctx.shadowBlur = 16;
      ctx.strokeStyle = '#22C55E';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.arc(w * 0.27, h * 0.77 + samYOffset - 68, 36, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      drawPopBadge(ctx, w * 0.27, h * 0.44, 'ДУУЛГА ЗӨӨЛӨВЧИЛЛӨӨ!', '#059669');
    } else if (samPostBounce) {
      drawPopBadge(ctx, w * 0.27, h * 0.46, 'БИ ЗҮВ ЗҮГЭЭР!', '#059669');
    }
  } else if (scene.id === 6) {
    // 6. Дуулга арчилгааны 3 дүрэм (185 - 215s) + AE Reflective Shimmer
    drawBackdrop(ctx, w, h, t, scene.mood, 12, reducedMotion);

    ctx.fillStyle = '#0F172A';
    ctx.font = '700 26px "Outfit", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Дуулгатай Баатрын 3 Алтан Зуршил', w * 0.5, 58);

    const cards = [
      { title: '1. Алхам бүрт түгж', body: 'Ойрхон хашаан дотор ч заавал дуулгаа өмсөж түгжээрэй!', color: '#2563EB' },
      { title: '2. Цохигдсон бол соль', body: 'Хөөс нэг удаагийн том цохилтыг даадаг. Том хүнээр шалгуулаарай!', color: '#D97706' },
      { title: '3. Тод & Гэрэлтдэг', body: 'Хөөрхөн наалт болон гэрэл ойлгогч наавал илүү тод харагдана!', color: '#059669' },
    ];

    cards.forEach((card, i) => {
      const visible = localT >= i * 8;
      if (!visible) return;
      const cx = w * (0.1 + i * 0.28);
      const cy = h * 0.21;
      const cw = w * 0.24;
      const ch = h * 0.44;

      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = card.color;
      ctx.lineWidth = 3;
      drawRoundedRect(ctx, cx, cy, cw, ch, 18);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = card.color;
      drawRoundedRect(ctx, cx + 16, cy + 20, cw - 32, 36, 10);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 14px "Outfit", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(card.title, cx + cw / 2, cy + 43);

      ctx.fillStyle = '#334155';
      ctx.font = '500 13.5px "Plus Jakarta Sans", sans-serif';
      const words = card.body.split(' ');
      let line = '';
      let ly = cy + 92;
      words.forEach((word) => {
        const test = line + word + ' ';
        if (ctx.measureText(test).width > cw - 28) {
          ctx.fillText(line.trim(), cx + cw / 2, ly);
          line = word + ' ';
          ly += 22;
        } else {
          line = test;
        }
      });
      ctx.fillText(line.trim(), cx + cw / 2, ly);
    });

    drawBikeAndRider(ctx, {
      name: 'Сэм',
      x: ((t * 55) % (w + 180)) - 90,
      y: h * 0.77,
      pedalPhase: t * 5.8,
      helmetOn: true,
      helmetStickers: true,
      expression: 'happy',
      bikeColor: '#DC2626',
      jerseyColor: '#FB7185',
      skinColor: '#FCD5B5',
      hairColor: '#C2410C',
      helmetColor: '#16A34A',
      hasGlasses: true,
      waveArm: true,
    }, t);
  } else {
    // 7. Төгсгөл: Аюулгүй давхицгаая! (215 - 240s)
    drawBackdrop(ctx, w, h, t, 'finale', 48, reducedMotion);

    if (!reducedMotion) {
      const colors = ['#FACC15', '#38BDF8', '#F43F5E', '#4ADE80', '#A78BFA'];
      for (let i = 0; i < 24; i++) {
        const cx = ((i * 67 + t * 28) % w);
        const cy = ((i * 53 + t * 65) % (h * 0.65));
        ctx.fillStyle = colors[i % colors.length];
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(t * 2 + i);
        ctx.fillRect(-5, -2.5, 10, 5);
        ctx.restore();
      }
    }

    drawBikeAndRider(ctx, {
      name: 'Маяа',
      x: w * 0.72,
      y: h * 0.73,
      pedalPhase: t * 5.5,
      helmetOn: true,
      expression: 'happy',
      bikeColor: '#0D9488',
      jerseyColor: '#14B8A6',
      skinColor: '#C68642',
      hairColor: '#1E293B',
      helmetColor: '#8B5CF6',
      waveArm: true,
    }, t);

    drawBikeAndRider(ctx, {
      name: 'Лео',
      x: w * 0.5,
      y: h * 0.75,
      pedalPhase: t * 5.5,
      helmetOn: true,
      expression: 'happy',
      bikeColor: '#EA580C',
      jerseyColor: '#F59E0B',
      skinColor: '#7C4A2D',
      hairColor: '#0F172A',
      helmetColor: '#2563EB',
    }, t);

    drawBikeAndRider(ctx, {
      name: 'Сэм',
      x: w * 0.28,
      y: h * 0.77,
      pedalPhase: t * 5.5,
      helmetOn: true,
      helmetStickers: true,
      expression: 'happy',
      bikeColor: '#DC2626',
      jerseyColor: '#FB7185',
      skinColor: '#FCD5B5',
      hairColor: '#C2410C',
      helmetColor: '#16A34A',
      hasGlasses: true,
      waveArm: true,
    }, t);

    drawPipSquirrel(ctx, w * 0.87, h * 0.71, t, 'Аюулгүй давхъя!');

    if (localT >= 14) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      drawRoundedRect(ctx, w * 0.16, h * 0.14, w * 0.68, h * 0.36, 20);
      ctx.fill();

      ctx.fillStyle = '#FACC15';
      ctx.font = '700 34px "Outfit", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('ДУУЛГАА ӨМСӨӨД АЮУЛГҮЙ ДАВХИЦГААЯ!', w * 0.5, h * 0.25);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Хүүхдийн Дугуйн Аюулгүй Байдлын Буяны Байгууллага · 7–9 нас (4:00)', w * 0.5, h * 0.33);

      ctx.fillStyle = '#CBD5E1';
      ctx.font = '500 13px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('100% Эх вектор & Web Audio синтез · After Effects Glow/Mask эффект · OFL/ISC лиценз', w * 0.5, h * 0.41);
    }
  }

  ctx.fillStyle = 'rgba(15, 23, 42, 0.74)';
  drawRoundedRect(ctx, 16, 14, 240, 30, 8);
  ctx.fill();
  ctx.fillStyle = '#F8FAFC';
  ctx.font = '600 12px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${scene.title.split(' (')[0]} · ${formatTimecode(t)}/${formatTimecode(TOTAL_DURATION)}`, 26, 29);
}
