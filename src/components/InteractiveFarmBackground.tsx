import React, { useEffect, useRef } from 'react';

type PlantSpecies = 'maize' | 'wheat' | 'sorghum' | 'gram';

interface CropPlant {
  xRatio: number;
  layer: number; // 0 = mid-field, 1 = near-field, 2 = foreground
  species: PlantSpecies;
  height: number;
  phase: number;
  bend: number;
  bendVel: number;
  bloom: number;
  flowerColor: string;
  scale: number;
}

interface GravelPebble {
  xRatio: number;
  yOffset: number;
  rx: number;
  ry: number;
  rot: number;
  tone: string;
}

interface PollenParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: string;
}

const FLOWER_COLORS = ['#fef08a', '#fb923c', '#f8fafc', '#f472b6', '#facc15'];
const GRAVEL_TONES = ['#78716c', '#a8a29e', '#57534e', '#d6d3d1', '#856d57'];

export const InteractiveFarmBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    // Real photographic farmland backdrop
    const backdropImg = new Image();
    let backdropLoaded = false;
    backdropImg.onload = () => {
      backdropLoaded = true;
    };
    backdropImg.src = '/images/real-farm-bg.jpg';

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // Realistic mixed crop field: Maize, Wheat, Sorghum (Jowar), and Gram/Blossoms
    const speciesPattern: PlantSpecies[] = [
      'wheat',
      'wheat',
      'maize',
      'sorghum',
      'gram',
      'wheat',
      'maize',
      'sorghum',
    ];
    const totalPlants = Math.min(82, Math.max(44, Math.floor(width / 19)));
    const plants: CropPlant[] = [];
    for (let i = 0; i < totalPlants; i++) {
      const layer = i % 3;
      const species = speciesPattern[i % speciesPattern.length];
      const baseH =
        species === 'sorghum'
          ? 165
          : species === 'maize'
            ? 150
            : species === 'wheat'
              ? 122
              : 92;
      plants.push({
        xRatio: (i + 0.15 + Math.random() * 0.7) / totalPlants,
        layer,
        species,
        height:
          (baseH + Math.random() * 38) *
          (layer === 0 ? 0.56 : layer === 1 ? 0.78 : 1.04),
        phase: Math.random() * Math.PI * 2,
        bend: 0,
        bendVel: 0,
        bloom: 0.35,
        flowerColor: FLOWER_COLORS[i % FLOWER_COLORS.length],
        scale: layer === 0 ? 0.68 : layer === 1 ? 0.86 : 1.08,
      });
    }
    plants.sort((a, b) => a.layer - b.layer);

    // Natural farm gravel pebbles along the soil foreground edge
    const pebbles: GravelPebble[] = Array.from({ length: 75 }, (_, i) => ({
      xRatio: (i + Math.random() * 0.85) / 75,
      yOffset: 4 + Math.random() * 32,
      rx: 3 + Math.random() * 6.5,
      ry: 2 + Math.random() * 3.5,
      rot: (Math.random() - 0.5) * 0.9,
      tone: GRAVEL_TONES[i % GRAVEL_TONES.length],
    }));

    const particles: PollenParticle[] = Array.from({ length: 22 }, (_, i) => ({
      x: Math.random() * width,
      y: height * (0.5 + Math.random() * 0.42),
      vx: (Math.random() - 0.3) * 0.3,
      vy: -0.12 - Math.random() * 0.25,
      size: 1.4 + Math.random() * 2,
      alpha: 0.3 + Math.random() * 0.4,
      life: Math.random() * 200,
      maxLife: 240 + Math.random() * 120,
      color: i % 2 === 0 ? '#fef08a' : '#dcfce7',
    }));

    const pointer = { x: -9999, y: -9999, prevX: -9999, vx: 0, active: false };

    const spawnPollen = (x: number, y: number, color: string) => {
      if (particles.length > 65) return;
      particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 1.1,
        vy: -0.5 - Math.random() * 0.9,
        size: 1.8 + Math.random() * 1.8,
        alpha: 0.8,
        life: 0,
        maxLife: 65 + Math.random() * 40,
        color,
      });
    };

    const handleMove = (cx: number, cy: number) => {
      pointer.vx =
        pointer.prevX > -9000
          ? Math.max(-24, Math.min(24, cx - pointer.prevX))
          : 0;
      pointer.prevX = cx;
      pointer.x = cx;
      pointer.y = cy;
      pointer.active = true;
    };

    const onMouseMove = (e: MouseEvent) => handleMove(e.clientX, e.clientY);
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches[0]) handleMove(e.touches[0].clientX, e.touches[0].clientY);
    };
    const onLeave = () => {
      pointer.active = false;
      pointer.vx = 0;
    };

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('mouseleave', onLeave);

    /** Draw realistic tapering leaf blade with central midrib vein */
    const drawRealisticLeafBlade = (
      ox: number,
      oy: number,
      side: number,
      len: number,
      drop: number,
      widthMax: number,
      darkHex: string,
      lightHex: string,
      ribHex: string
    ) => {
      const tipX = ox + side * len;
      const tipY = oy + drop;
      const ctrlX = ox + side * len * 0.52;
      const ctrlY = oy - len * 0.28;

      const grad = ctx.createLinearGradient(ox, oy, tipX, tipY);
      grad.addColorStop(0, darkHex);
      grad.addColorStop(0.55, lightHex);
      grad.addColorStop(1, darkHex);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.quadraticCurveTo(ctrlX, ctrlY - widthMax * 0.5, tipX, tipY);
      ctx.quadraticCurveTo(ctrlX, ctrlY + widthMax * 0.75, ox, oy + 3);
      ctx.closePath();
      ctx.fill();

      // Natural pale midrib vein
      ctx.strokeStyle = ribHex;
      ctx.lineWidth = Math.max(0.8, widthMax * 0.14);
      ctx.beginPath();
      ctx.moveTo(ox, oy + 1);
      ctx.quadraticCurveTo(ctrlX, ctrlY + 1, tipX, tipY);
      ctx.stroke();
    };

    /** Draw detailed Wheat bearded ear-head (spikelets + awns) */
    const drawWheatHead = (
      tipX: number,
      tipY: number,
      angle: number,
      scale: number,
      bloomGlow: number
    ) => {
      ctx.save();
      ctx.translate(tipX, tipY);
      ctx.rotate(angle);

      const spikeLen = 34 * scale;
      const grains = 9;
      for (let g = 0; g < grains; g++) {
        const y = -g * (spikeLen / grains);
        const side = g % 2 === 0 ? -1 : 1;
        // Golden grain kernel
        ctx.fillStyle = g % 3 === 0 ? '#eab308' : '#ca8a04';
        ctx.beginPath();
        ctx.ellipse(side * 2.5 * scale, y, 2.4 * scale, 4.2 * scale, side * 0.35, 0, Math.PI * 2);
        ctx.fill();

        // Fine wheat awn whisker
        ctx.strokeStyle = bloomGlow > 0.7 ? '#fef08a' : 'rgba(253, 224, 71, 0.8)';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(side * 3 * scale, y - 2 * scale);
        ctx.lineTo(side * 7 * scale, y - 14 * scale);
        ctx.stroke();
      }
      ctx.restore();
    };

    /** Draw dense Sorghum (Jowar) grain panicle head */
    const drawSorghumPanicle = (
      tipX: number,
      tipY: number,
      angle: number,
      scale: number
    ) => {
      ctx.save();
      ctx.translate(tipX, tipY);
      ctx.rotate(angle);

      const seedColors = ['#fde68a', '#f59e0b', '#fef3c7', '#d97706'];
      for (let i = 0; i < 18; i++) {
        const row = Math.floor(i / 3);
        const col = (i % 3) - 1;
        const sx = col * 3.8 * scale + Math.sin(i) * 1.4;
        const sy = -row * 4.5 * scale - 4;
        ctx.fillStyle = seedColors[i % seedColors.length];
        ctx.beginPath();
        ctx.arc(sx, sy, 2.6 * scale, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    /** Draw Maize tassel */
    const drawMaizeTassel = (tipX: number, tipY: number, angle: number, scale: number) => {
      ctx.save();
      ctx.translate(tipX, tipY);
      ctx.rotate(angle);
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 1.6 * scale;
      for (let b = -2; b <= 2; b++) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(b * 6 * scale, -10 * scale, b * 11 * scale, -20 * scale);
        ctx.stroke();
      }
      ctx.restore();
    };

    /** Draw Gram / Farm Blossom that opens on cursor hover */
    const drawBotanicalFlower = (
      fx: number,
      fy: number,
      bloomScale: number,
      color: string,
      scale: number
    ) => {
      const r = 6.2 * scale * bloomScale;
      ctx.save();
      ctx.translate(fx, fy);

      if (bloomScale > 0.72) {
        const aura = ctx.createRadialGradient(0, 0, 1, 0, 0, r * 2.2);
        aura.addColorStop(0, 'rgba(254, 240, 138, 0.45)');
        aura.addColorStop(1, 'rgba(254, 240, 138, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(0, 0, r * 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = color;
      for (let p = 0; p < 6; p++) {
        const ang = (p / 6) * Math.PI * 2 + bloomScale * 0.35;
        ctx.save();
        ctx.rotate(ang);
        ctx.beginPath();
        ctx.ellipse(r * 0.78, 0, r * 0.65, r * 0.38, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = '#d97706';
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(2, r * 0.36), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    let rafId = 0;
    let time = 0;

    const render = () => {
      time += prefersReduced ? 0.004 : 0.02;
      pointer.vx *= 0.86;

      // 1. Photorealistic Farm Backdrop Image (cover-fitted with natural morning vignette)
      if (backdropLoaded) {
        const imgAspect = backdropImg.width / Math.max(1, backdropImg.height);
        const viewAspect = width / Math.max(1, height);
        let drawW = width;
        let drawH = height;
        let drawX = 0;
        let drawY = 0;

        if (viewAspect > imgAspect) {
          drawW = width;
          drawH = width / imgAspect;
          drawY = (height - drawH) * 0.6;
        } else {
          drawH = height;
          drawW = height * imgAspect;
          drawX = (width - drawW) * 0.5;
        }

        ctx.drawImage(backdropImg, drawX, drawY, drawW, drawH);

        // Soft daylight readability wash so glass cards remain crisp
        const wash = ctx.createLinearGradient(0, 0, 0, height);
        wash.addColorStop(0, 'rgba(236, 253, 245, 0.42)');
        wash.addColorStop(0.55, 'rgba(220, 252, 231, 0.22)');
        wash.addColorStop(1, 'rgba(6, 44, 34, 0.35)');
        ctx.fillStyle = wash;
        ctx.fillRect(0, 0, width, height);
      } else {
        const sky = ctx.createLinearGradient(0, 0, 0, height);
        sky.addColorStop(0, '#dcfce7');
        sky.addColorStop(0.55, '#bbf7d0');
        sky.addColorStop(1, '#14532d');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, width, height);
      }

      // 2. Foreground Soil & Gravel Mulch Strip
      const soilTop = height * 0.88;
      const soilGrad = ctx.createLinearGradient(0, soilTop, 0, height);
      soilGrad.addColorStop(0, 'rgba(68, 44, 24, 0.72)');
      soilGrad.addColorStop(0.5, 'rgba(46, 30, 17, 0.88)');
      soilGrad.addColorStop(1, 'rgba(24, 16, 10, 0.95)');
      ctx.fillStyle = soilGrad;
      ctx.fillRect(0, soilTop, width, height - soilTop);

      // Gravel pebbles embedded in foreground soil
      for (const pb of pebbles) {
        ctx.save();
        ctx.translate(pb.xRatio * width, soilTop + pb.yOffset);
        ctx.rotate(pb.rot);
        ctx.fillStyle = pb.tone;
        ctx.globalAlpha = 0.78;
        ctx.beginPath();
        ctx.ellipse(0, 0, pb.rx, pb.ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.globalAlpha = 1;

      // 3. Interactive Multi-Species Botanical Crops (Maize, Wheat, Sorghum, Gram)
      for (const p of plants) {
        const baseX = p.xRatio * width;
        const baseY =
          p.layer === 0
            ? height * 0.90
            : p.layer === 1
              ? height * 0.945
              : height * 0.995;

        const midY = baseY - p.height * 0.55;
        const dx = pointer.x - baseX;
        const dy = pointer.y - midY;
        const dist = Math.hypot(dx, dy);

        const breeze =
          Math.sin(time * 1.1 + p.phase + p.xRatio * 7) *
          (p.layer === 2 ? 8 : 4.5);

        let targetBloom = 0.36;
        const radius = 155;
        if (pointer.active && dist < radius) {
          const prox = 1 - dist / radius;
          const pushDir = dx >= 0 ? -1 : 1;
          const force = pushDir * prox * 25 + pointer.vx * prox * 0.4;
          p.bendVel += (force - p.bend) * 0.08;
          targetBloom = 0.45 + prox * 0.9;
          if (prox > 0.55 && Math.random() < 0.05) {
            spawnPollen(baseX + p.bend, baseY - p.height, p.flowerColor);
          }
        }

        p.bendVel += (breeze - p.bend) * 0.045;
        p.bendVel *= 0.84;
        p.bend += p.bendVel;
        p.bloom += (targetBloom - p.bloom) * 0.12;

        const tipX = baseX + p.bend;
        const tipY = baseY - p.height;
        const tipAngle = Math.atan2(p.bend, p.height) * 0.7;

        // Stalk gradient
        const stalkColor =
          p.species === 'wheat'
            ? '#a3a83b'
            : p.species === 'sorghum'
              ? '#15803d'
              : p.species === 'maize'
                ? '#166534'
                : '#15803d';

        ctx.strokeStyle = stalkColor;
        ctx.lineWidth =
          p.species === 'wheat'
            ? 2.2 * p.scale
            : p.species === 'gram'
              ? 2.5 * p.scale
              : 4.5 * p.scale;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(baseX, baseY);
        ctx.quadraticCurveTo(
          baseX + p.bend * 0.35,
          baseY - p.height * 0.55,
          tipX,
          tipY
        );
        ctx.stroke();

        // Species-specific realistic botanical leaves & heads
        if (p.species === 'maize') {
          const leafCount = 4;
          for (let l = 1; l <= leafCount; l++) {
            const frac = l / (leafCount + 0.5);
            const lx = baseX + p.bend * frac * 0.85;
            const ly = baseY - p.height * frac;
            const side = l % 2 === 0 ? 1 : -1;
            drawRealisticLeafBlade(
              lx,
              ly,
              side,
              (44 - l * 3) * p.scale,
              14 + Math.sin(time + p.phase + l) * 3,
              9.5 * p.scale,
              '#14532d',
              '#22c55e',
              'rgba(187, 247, 208, 0.7)'
            );
          }
          drawMaizeTassel(tipX, tipY, tipAngle, p.scale);
        } else if (p.species === 'sorghum') {
          for (let l = 1; l <= 4; l++) {
            const frac = l / 4.8;
            const lx = baseX + p.bend * frac * 0.85;
            const ly = baseY - p.height * frac;
            const side = l % 2 === 0 ? -1 : 1;
            drawRealisticLeafBlade(
              lx,
              ly,
              side,
              (48 - l * 4) * p.scale,
              16 + Math.cos(time + p.phase + l) * 3,
              11 * p.scale,
              '#166534',
              '#4ade80',
              'rgba(220, 252, 231, 0.75)'
            );
          }
          drawSorghumPanicle(tipX, tipY, tipAngle, p.scale);
        } else if (p.species === 'wheat') {
          for (let l = 1; l <= 3; l++) {
            const frac = l / 4.2;
            const lx = baseX + p.bend * frac * 0.85;
            const ly = baseY - p.height * frac;
            const side = l % 2 === 0 ? 1 : -1;
            drawRealisticLeafBlade(
              lx,
              ly,
              side,
              28 * p.scale,
              9,
              4.2 * p.scale,
              '#65a30d',
              '#a3e635',
              'rgba(254, 249, 195, 0.5)'
            );
          }
          drawWheatHead(tipX, tipY, tipAngle, p.scale, p.bloom);
        } else {
          // Gram / Legume compound leaflets + blossom
          for (let l = 1; l <= 3; l++) {
            const frac = l / 3.8;
            const lx = baseX + p.bend * frac * 0.85;
            const ly = baseY - p.height * frac;
            drawRealisticLeafBlade(lx, ly, -1, 22 * p.scale, 6, 5.5 * p.scale, '#15803d', '#4ade80', 'rgba(220,252,231,0.5)');
            drawRealisticLeafBlade(lx, ly, 1, 22 * p.scale, 6, 5.5 * p.scale, '#15803d', '#4ade80', 'rgba(220,252,231,0.5)');
          }
          drawBotanicalFlower(tipX, tipY, p.bloom, p.flowerColor, p.scale);
        }
      }

      // 4. Sunlit Pollen Motes
      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.x += pt.vx + Math.sin(time + i) * 0.14;
        pt.y += pt.vy;
        pt.life += 1;
        if (pt.life > pt.maxLife || pt.y < 0) {
          if (particles.length <= 22) {
            pt.x = Math.random() * width;
            pt.y = height * (0.68 + Math.random() * 0.25);
            pt.life = 0;
          } else {
            particles.splice(i, 1);
            continue;
          }
        }
        const fade = Math.sin((pt.life / pt.maxLife) * Math.PI);
        ctx.fillStyle = pt.color;
        ctx.globalAlpha = Math.max(0, pt.alpha * fade);
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (!prefersReduced) {
        rafId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
};
