'use client';

import * as THREE from 'three';

export interface HaramTextures {
  kiswaWall: THREE.CanvasTexture;
  kiswaDoorWall: THREE.CanvasTexture;
  matafMarble: THREE.CanvasTexture;
  stoneTerrain: THREE.CanvasTexture;
  dispose: () => void;
}

function drawGeometricBorder(
  ctx: CanvasRenderingContext2D,
  y: number,
  width: number,
  height: number
) {
  ctx.save();
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 3;
  ctx.strokeRect(0, y, width, height);

  ctx.strokeStyle = 'rgba(245, 215, 110, 0.7)';
  ctx.lineWidth = 1.5;
  const step = 32;
  for (let x = 0; x < width; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + step / 2, y + height / 2);
    ctx.lineTo(x + step, y);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x, y + height);
    ctx.lineTo(x + step / 2, y + height / 2);
    ctx.lineTo(x + step, y + height);
    ctx.stroke();
  }
  ctx.restore();
}

function drawKiswaBase(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  withDoor: boolean
) {
  // Deep woven obsidian silk gradient
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#0c0e12');
  bg.addColorStop(0.5, '#12161c');
  bg.addColorStop(1, '#080a0d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle woven silk jacquard chevron & diamond motif
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.035)';
  ctx.lineWidth = 1.2;
  const cell = 32;
  for (let y = 0; y < h; y += cell) {
    for (let x = 0; x < w; x += cell) {
      ctx.beginPath();
      ctx.moveTo(x + cell / 2, y + 3);
      ctx.lineTo(x + cell - 3, y + cell / 2);
      ctx.lineTo(x + cell / 2, y + cell - 3);
      ctx.lineTo(x + 3, y + cell / 2);
      ctx.closePath();
      ctx.stroke();
    }
  }

  // Golden Hizam (Embroidered Belt)
  const hizamY = Math.floor(h * 0.28);
  const hizamH = Math.floor(h * 0.14);
  const goldGrad = ctx.createLinearGradient(0, hizamY, w, hizamY + hizamH);
  goldGrad.addColorStop(0, '#9c7822');
  goldGrad.addColorStop(0.25, '#e8c55a');
  goldGrad.addColorStop(0.5, '#b88f2d');
  goldGrad.addColorStop(0.75, '#f2d572');
  goldGrad.addColorStop(1, '#9c7822');

  ctx.fillStyle = 'rgba(20, 16, 8, 0.92)';
  ctx.fillRect(0, hizamY, w, hizamH);

  ctx.fillStyle = goldGrad;
  ctx.fillRect(0, hizamY, w, 6);
  ctx.fillRect(0, hizamY + hizamH - 6, w, 6);

  // Stylized geometric Kufic calligraphy strokes inside Hizam
  ctx.strokeStyle = goldGrad;
  ctx.lineWidth = 3.2;
  const panelCount = 4;
  const panelW = w / panelCount;
  for (let p = 0; p < panelCount; p++) {
    const px = p * panelW;
    ctx.strokeRect(px + 8, hizamY + 10, panelW - 16, hizamH - 20);
    // Ornamental vertical & horizontal Kufic-inspired strokes
    for (let k = px + 20; k < px + panelW - 22; k += 16) {
      const top = hizamY + 18;
      const bot = hizamY + hizamH - 18;
      ctx.beginPath();
      ctx.moveTo(k, bot);
      ctx.lineTo(k, top + ((k / 16) % 2 === 0 ? 0 : 12));
      if ((k / 16) % 3 === 0) {
        ctx.lineTo(k + 10, top + 12);
      }
      ctx.stroke();
    }
  }

  // Samadiyah medallions below the Hizam
  const medY = hizamY + hizamH + 44;
  for (let m = 0; m < 3; m++) {
    const cx = (w / 4) * (m + 1);
    if (withDoor && m === 1) continue;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, medY, 20, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(212, 175, 55, 0.14)';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#d4af37';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, medY, 12, 0, Math.PI * 2);
    ctx.strokeStyle = '#f2d572';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }

  // Lower golden decorative border
  drawGeometricBorder(ctx, h - 22, w, 16);

  // Bab Al-Kaaba (Golden Door) & Sitara curtain on front-east wall
  if (withDoor) {
    const doorW = Math.floor(w * 0.22);
    const doorH = Math.floor(h * 0.44);
    const doorX = Math.floor(w * 0.36);
    const doorY = Math.floor(h * 0.46);

    // Sitara embroidered frame above door
    const doorGrad = ctx.createLinearGradient(doorX, doorY, doorX + doorW, doorY + doorH);
    doorGrad.addColorStop(0, '#b98f28');
    doorGrad.addColorStop(0.5, '#f5d976');
    doorGrad.addColorStop(1, '#9b741b');

    ctx.fillStyle = '#1b1407';
    ctx.fillRect(doorX - 8, doorY - 12, doorW + 16, doorH + 12);

    ctx.fillStyle = doorGrad;
    ctx.fillRect(doorX, doorY, doorW, doorH);

    // Double door center line and geometric panels
    ctx.strokeStyle = '#6c4d0d';
    ctx.lineWidth = 3;
    ctx.strokeRect(doorX + 6, doorY + 6, doorW - 12, doorH - 12);
    ctx.beginPath();
    ctx.moveTo(doorX + doorW / 2, doorY + 6);
    ctx.lineTo(doorX + doorW / 2, doorY + doorH - 6);
    ctx.stroke();

    // Arch ornament on top of door
    ctx.fillStyle = '#241a07';
    ctx.beginPath();
    ctx.arc(doorX + doorW / 2, doorY + 34, doorW * 0.26, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = '#f5d976';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

export function createHaramTextures(): HaramTextures {
  // 1. Kiswa Standard Wall
  const wallCanvas = document.createElement('canvas');
  wallCanvas.width = 512;
  wallCanvas.height = 512;
  const wallCtx = wallCanvas.getContext('2d');
  if (wallCtx) drawKiswaBase(wallCtx, 512, 512, false);
  const kiswaWall = new THREE.CanvasTexture(wallCanvas);
  kiswaWall.colorSpace = THREE.SRGBColorSpace;
  kiswaWall.anisotropy = 4;

  // 2. Kiswa Door Wall
  const doorCanvas = document.createElement('canvas');
  doorCanvas.width = 512;
  doorCanvas.height = 512;
  const doorCtx = doorCanvas.getContext('2d');
  if (doorCtx) drawKiswaBase(doorCtx, 512, 512, true);
  const kiswaDoorWall = new THREE.CanvasTexture(doorCanvas);
  kiswaDoorWall.colorSpace = THREE.SRGBColorSpace;
  kiswaDoorWall.anisotropy = 4;

  // 3. Mataf Radial Marble Floor
  const matafCanvas = document.createElement('canvas');
  matafCanvas.width = 1024;
  matafCanvas.height = 1024;
  const mCtx = matafCanvas.getContext('2d');
  if (mCtx) {
    const cx = 512;
    const cy = 512;
    const radGrad = mCtx.createRadialGradient(cx, cy, 40, cx, cy, 512);
    radGrad.addColorStop(0, '#f5efe2');
    radGrad.addColorStop(0.55, '#ede4d2');
    radGrad.addColorStop(1, '#ddd2be');
    mCtx.fillStyle = radGrad;
    mCtx.fillRect(0, 0, 1024, 1024);

    // Subtle concentric marble rings
    mCtx.strokeStyle = 'rgba(180, 155, 108, 0.25)';
    mCtx.lineWidth = 2;
    for (let r = 90; r <= 490; r += 40) {
      mCtx.beginPath();
      mCtx.arc(cx, cy, r, 0, Math.PI * 2);
      mCtx.stroke();
    }

    // Subtle radial tile seams
    mCtx.strokeStyle = 'rgba(160, 140, 110, 0.16)';
    mCtx.lineWidth = 1.2;
    for (let i = 0; i < 48; i++) {
      const angle = (i / 48) * Math.PI * 2;
      mCtx.beginPath();
      mCtx.moveTo(cx + Math.cos(angle) * 90, cy + Math.sin(angle) * 90);
      mCtx.lineTo(cx + Math.cos(angle) * 512, cy + Math.sin(angle) * 512);
      mCtx.stroke();
    }
  }
  const matafMarble = new THREE.CanvasTexture(matafCanvas);
  matafMarble.colorSpace = THREE.SRGBColorSpace;
  matafMarble.anisotropy = 4;

  // 4. Sandstone / Mountain Texture for Safa & Marwa
  const stoneCanvas = document.createElement('canvas');
  stoneCanvas.width = 256;
  stoneCanvas.height = 256;
  const sCtx = stoneCanvas.getContext('2d');
  if (sCtx) {
    sCtx.fillStyle = '#c8b89d';
    sCtx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 420; i++) {
      const x = (i * 73) % 256;
      const y = (i * 137) % 256;
      const r = 4 + (i % 14);
      sCtx.fillStyle =
        i % 2 === 0 ? 'rgba(145, 125, 98, 0.28)' : 'rgba(235, 224, 205, 0.28)';
      sCtx.beginPath();
      sCtx.arc(x, y, r, 0, Math.PI * 2);
      sCtx.fill();
    }
  }
  const stoneTerrain = new THREE.CanvasTexture(stoneCanvas);
  stoneTerrain.colorSpace = THREE.SRGBColorSpace;

  return {
    kiswaWall,
    kiswaDoorWall,
    matafMarble,
    stoneTerrain,
    dispose: () => {
      kiswaWall.dispose();
      kiswaDoorWall.dispose();
      matafMarble.dispose();
      stoneTerrain.dispose();
    },
  };
}
