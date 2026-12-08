// Cinematic transparent WebGL typography overlay over live moving 3D footage (v6).
// Zero PowerPoint slide boxes: subtle dark scrim/vignette + crisp serif typography with gentle drift & smooth alpha.
import * as THREE from 'three';

export function createCardOverlay(camera) {
  const W = 1920;
  const H = 1080;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;

  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
  });

  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
  mesh.renderOrder = 9999;
  mesh.frustumCulled = false;
  mesh.visible = false;
  camera.add(mesh);

  let lastKey = '';

  function fitToCamera() {
    const dist = 0.5;
    const vFov = (camera.fov * Math.PI) / 180;
    const h = 2 * Math.tan(vFov / 2) * dist;
    const w = h * camera.aspect;
    mesh.position.set(0, 0, -dist);
    mesh.scale.set(w, h, 1);
  }

  function drawCinematicScrim(scrimAlpha, style = 'center') {
    if (scrimAlpha <= 0.001) return;
    ctx.save();
    if (style === 'lower-left') {
      const grad = ctx.createLinearGradient(0, H * 0.45, 0, H);
      grad.addColorStop(0, `rgba(18, 22, 26, 0)`);
      grad.addColorStop(0.55, `rgba(18, 22, 26, ${0.42 * scrimAlpha})`);
      grad.addColorStop(1, `rgba(18, 22, 26, ${0.78 * scrimAlpha})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, H * 0.45, W, H * 0.55);
    } else {
      // Soft full-frame filmic dimming + gentle radial vignette so 3D workshop remains richly visible behind typography!
      ctx.fillStyle = `rgba(18, 22, 26, ${0.46 * scrimAlpha})`;
      ctx.fillRect(0, 0, W, H);
      const rad = ctx.createRadialGradient(W * 0.5, H * 0.48, W * 0.18, W * 0.5, H * 0.5, W * 0.68);
      rad.addColorStop(0, `rgba(18, 22, 26, 0)`);
      rad.addColorStop(1, `rgba(12, 15, 18, ${0.48 * scrimAlpha})`);
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();
  }

  function drawDarkVeil(darkAlpha) {
    if (darkAlpha <= 0.001) return;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, darkAlpha));
    ctx.fillStyle = '#14181C';
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  function render(spec) {
    fitToCamera();
    if (!spec || spec.kind === 'none') {
      mesh.visible = false;
      return;
    }
    const key = JSON.stringify(spec);
    mesh.visible = true;
    if (key === lastKey) return;
    lastKey = key;

    ctx.clearRect(0, 0, W, H);

    if (spec.kind === 'opening-3d') {
      const scrimA = spec.scrimAlpha ?? 0;
      const txtA = spec.textAlpha ?? 0;
      const darkA = spec.darkAlpha ?? 0;
      const driftY = spec.driftY ?? 0;
      const lineU = spec.lineU ?? 1;

      drawCinematicScrim(scrimA, 'center');

      if (txtA > 0.001) {
        ctx.save();
        ctx.globalAlpha = txtA;
        ctx.textAlign = 'center';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 3;

        // Wide-tracked location & period eyebrow
        ctx.font = '500 22px -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif';
        ctx.fillStyle = '#E6CFA2';
        ctx.fillText('H À   N Ộ I   ·   T H Á N G   2 – 6 / 2 0 2 4', W / 2, 372 + driftY * 0.6);

        // Main cinematic serif title
        ctx.font = '700 94px Georgia, "Times New Roman", serif';
        ctx.fillStyle = '#FAF4E8';
        ctx.fillText('Ai giữ lịch hẹn', W / 2, 488 + driftY);

        // Expanding warm brass hairline
        const lw = Math.max(2, 160 * lineU);
        ctx.shadowBlur = 6;
        ctx.fillStyle = '#C9A45C';
        ctx.fillRect(W / 2 - lw / 2, 526 + driftY, lw, 3);

        // Subtitle
        ctx.shadowBlur = 14;
        ctx.font = '400 30px -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif';
        ctx.fillStyle = 'rgba(245, 238, 224, 0.92)';
        ctx.fillText('Hai Ngã Rẽ — Chuyện về hai người thợ đàn piano cơ', W / 2, 586 + driftY);

        // Subtle fiction notice along bottom edge (discreet film credit style)
        ctx.shadowBlur = 10;
        ctx.font = '400 20px -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif';
        ctx.fillStyle = 'rgba(232, 224, 210, 0.72)';
        ctx.fillText(
          'Truyện hư cấu · Nhân vật, xưởng đàn, trường nhạc và giao dịch đều do tác giả xây dựng',
          W / 2,
          996
        );
        ctx.restore();
      }

      drawDarkVeil(darkA);
    } else if (spec.kind === 'chapter-3d') {
      const scrimA = spec.scrimAlpha ?? 0;
      const txtA = spec.textAlpha ?? 0;
      const darkA = spec.darkAlpha ?? 0;
      const driftY = spec.driftY ?? 0;
      const lineU = spec.lineU ?? 1;
      const layout = spec.layout || 'lower-left';

      drawCinematicScrim(scrimA, layout);

      if (txtA > 0.001) {
        ctx.save();
        ctx.globalAlpha = txtA;
        ctx.shadowColor = 'rgba(0, 0, 0, 0.60)';
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 3;

        if (layout === 'center') {
          ctx.textAlign = 'center';
          ctx.font = '600 23px -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif';
          ctx.fillStyle = '#E6CFA2';
          ctx.fillText(spec.eyebrow || `C H Ư Ơ N G   ${spec.number}   /   1 2`, W / 2, 420 + driftY * 0.6);

          ctx.font = '700 80px Georgia, "Times New Roman", serif';
          ctx.fillStyle = '#FAF4E8';
          ctx.fillText(spec.title, W / 2, 514 + driftY);

          const lw = Math.max(2, 120 * lineU);
          ctx.fillStyle = '#C9A45C';
          ctx.fillRect(W / 2 - lw / 2, 548 + driftY, lw, 3);

          if (spec.meta) {
            ctx.font = '400 27px -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif';
            ctx.fillStyle = 'rgba(242, 234, 220, 0.88)';
            ctx.fillText(spec.meta, W / 2, 602 + driftY);
          }
        } else {
          // Lower-left editorial documentary chapter super over live moving wide shot!
          ctx.textAlign = 'left';
          const x = 132;
          const yBase = 840 + driftY;
          ctx.fillStyle = '#C9A45C';
          ctx.fillRect(x, yBase - 84, Math.max(2, 76 * lineU), 4);

          ctx.font = '600 22px -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif';
          ctx.fillStyle = '#E6CFA2';
          ctx.fillText(`C H Ư Ơ N G   ${spec.number}`, x, yBase - 102);

          ctx.font = '700 66px Georgia, "Times New Roman", serif';
          ctx.fillStyle = '#FAF4E8';
          ctx.fillText(spec.title, x, yBase);

          if (spec.meta) {
            ctx.font = '400 25px -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif';
            ctx.fillStyle = 'rgba(242, 234, 220, 0.85)';
            ctx.fillText(spec.meta, x, yBase + 46);
          }
        }
        ctx.restore();
      }

      drawDarkVeil(darkA);
    }

    tex.needsUpdate = true;
  }

  return {render, mesh};
}
