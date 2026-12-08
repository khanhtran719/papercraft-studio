// Cinematic WebGL typography & 3D-tracked slanted character-intro callouts (v8) for "Bốn phòng, một căn nhà".
// - Opening title framed cleanly in upper-left misty-sky negative space (NEVER covering faces or focal windows!)
// - Chapter titles tucked cleanly away from focal subjects
// - First-appearance slanted character callout tag ("VY", "MẸ THU", "BỐ", "NGƯỜI THỢ", "BẠN NGỦ THỬ") tracking 3D head position!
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

  function drawCinematicScrim(scrimAlpha, style = 'upper-left') {
    if (scrimAlpha <= 0.001) return;
    ctx.save();
    if (style === 'upper-left') {
      // Soft localized upper-left sky scrim so opening text pops while lower-right house stays 100% clear & vibrant!
      const rad = ctx.createRadialGradient(W * 0.24, H * 0.22, W * 0.04, W * 0.26, H * 0.24, W * 0.52);
      rad.addColorStop(0, `rgba(16, 22, 24, ${0.72 * scrimAlpha})`);
      rad.addColorStop(0.62, `rgba(16, 22, 24, ${0.38 * scrimAlpha})`);
      rad.addColorStop(1, 'rgba(16, 22, 24, 0)');
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, W, H);
    } else if (style === 'lower-left') {
      const grad = ctx.createLinearGradient(0, H * 0.52, 0, H);
      grad.addColorStop(0, 'rgba(18, 22, 26, 0)');
      grad.addColorStop(0.55, `rgba(18, 22, 26, ${0.46 * scrimAlpha})`);
      grad.addColorStop(1, `rgba(18, 22, 26, ${0.82 * scrimAlpha})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, H * 0.52, W, H * 0.48);
    } else {
      ctx.fillStyle = `rgba(18, 22, 26, ${0.48 * scrimAlpha})`;
      ctx.fillRect(0, 0, W, H);
      const rad = ctx.createRadialGradient(W * 0.5, H * 0.48, W * 0.18, W * 0.5, H * 0.5, W * 0.68);
      rad.addColorStop(0, 'rgba(18, 22, 26, 0)');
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

  function drawCharacterCallout(tag) {
    if (!tag || (tag.alpha ?? 0) <= 0.01) return;
    const alpha = Math.max(0, Math.min(1, tag.alpha));
    const prog = Math.max(0, Math.min(1, tag.progress ?? 1));
    const side = tag.side === 'left' ? -1 : 1; // +1 floats upper-right of head, -1 floats upper-left

    // Anchor near character's temple/head edge, clamped safely inside frame!
    const ax = Math.max(260, Math.min(W - 260, tag.screenX + side * 42));
    const ay = Math.max(210, Math.min(H - 220, tag.screenY - 24));
    const dx = side * 126 * prog;
    const dy = -82 * prog;
    const bx = Math.max(190, Math.min(W - 430, ax + dx));
    const by = Math.max(92, Math.min(H - 180, ay + dy));

    ctx.save();
    ctx.globalAlpha = alpha;

    // 1. Subtle glowing pointer dot & sleek slanted diagonal leader line
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#E8C984';
    ctx.beginPath();
    ctx.arc(ax, ay, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#F3DFAD';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(bx + (side === 1 ? 10 : 250), by + 34);
    ctx.stroke();

    // 2. Slightly slanted editorial kraft-paper/ink callout badge (`xéo xéo trên đầu nhân vật`)
    const badgeW = Math.max(280, Math.min(430, Math.max(tag.name.length * 26, (tag.role || '').length * 13.5) + 64));
    const badgeH = tag.role ? 88 : 56;
    const cx = side === 1 ? bx + badgeW * 0.5 : bx + 250 - badgeW * 0.5;
    const cy = by + 18;
    const tiltRad = side === 1 ? -0.105 : 0.105; // crisp ~6° editorial slant!

    ctx.translate(cx, cy);
    ctx.rotate(tiltRad);
    ctx.scale(0.88 + 0.12 * prog, 0.88 + 0.12 * prog);

    // Warm paper-card drop shadow + dark editorial card with brass accent edge
    ctx.shadowColor = 'rgba(0, 0, 0, 0.48)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = 'rgba(34, 41, 46, 0.90)';
    ctx.fillRect(-badgeW / 2, -badgeH / 2, badgeW, badgeH);

    // Warm brass left accent bar & subtle paper outline
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#D4AE60';
    ctx.fillRect(-badgeW / 2, -badgeH / 2, 8, badgeH);
    ctx.strokeStyle = 'rgba(239, 230, 213, 0.55)';
    ctx.lineWidth = 2;
    ctx.strokeRect(-badgeW / 2, -badgeH / 2, badgeW, badgeH);

    // Character Name + Role subtitle
    ctx.textAlign = 'left';
    ctx.fillStyle = '#FAF4E8';
    ctx.font = '700 32px Georgia, "Times New Roman", serif';
    ctx.fillText(tag.name, -badgeW / 2 + 26, tag.role ? -4 : 10);

    if (tag.role) {
      ctx.fillStyle = '#E6CFA2';
      ctx.font = '500 21px -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif';
      ctx.fillText(tag.role, -badgeW / 2 + 26, 28);
    }

    ctx.restore();
  }

  function render(spec) {
    fitToCamera();
    const hasCard = spec && spec.kind && spec.kind !== 'none';
    const hasCallout = spec && spec.callout && (spec.callout.alpha ?? 0) > 0.01;
    const hasFlashTag = spec && spec.flashbackBadge && (spec.flashbackBadge.alpha ?? 0) > 0.01;

    if (!hasCard && !hasCallout && !hasFlashTag) {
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

      // Upper-left sky negative-space framing: NEVER covers the 2-story house or faces in lower-right!
      drawCinematicScrim(scrimA, 'upper-left');

      if (txtA > 0.001) {
        ctx.save();
        ctx.globalAlpha = txtA;
        ctx.textAlign = 'left';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 3;

        const x0 = 112;
        ctx.font = '600 21px -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif';
        ctx.fillStyle = '#E8D2A6';
        ctx.fillText('Đ À   L Ạ T   ·   C U Ố I   2 0 2 3 – 2 0 2 4', x0, 146 + driftY * 0.5);

        ctx.font = '700 78px Georgia, "Times New Roman", serif';
        ctx.fillStyle = '#FAF4E8';
        ctx.fillText('Bốn phòng, một căn nhà', x0, 240 + driftY);

        const lw = Math.max(2, 140 * lineU);
        ctx.shadowBlur = 6;
        ctx.fillStyle = '#C9A45C';
        ctx.fillRect(x0, 268 + driftY, lw, 3.5);

        ctx.shadowBlur = 14;
        ctx.font = '400 26px -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif';
        ctx.fillStyle = 'rgba(248, 242, 230, 0.94)';
        ctx.fillText('Chuyện một năm mở homestay trong căn nhà gia đình', x0, 316 + driftY);

        // Subtle fiction notice along bottom edge with dark strip
        ctx.shadowBlur = 12;
        ctx.font = '400 19px -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif';
        ctx.fillStyle = 'rgba(238, 232, 220, 0.82)';
        ctx.fillText(
          'Câu chuyện hư cấu · Nhân vật, căn nhà, giao dịch và số tiền là mô phỏng; không phải báo giá hay lời khuyên đầu tư',
          x0,
          1016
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
        ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 3;

        if (layout === 'center') {
          ctx.textAlign = 'center';
          ctx.font = '600 23px -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif';
          ctx.fillStyle = '#E8D2A6';
          ctx.fillText(spec.eyebrow || `C H Ư Ơ N G   ${spec.number}   /   7`, W / 2, 420 + driftY * 0.6);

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
          ctx.textAlign = 'left';
          const x = 112;
          const yBase = 910 + driftY;
          ctx.fillStyle = '#C9A45C';
          ctx.fillRect(x, yBase - 82, Math.max(2, 74 * lineU), 4);

          ctx.font = '600 21px -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif';
          ctx.fillStyle = '#E8D2A6';
          ctx.fillText(`C H Ư Ơ N G   ${spec.number}`, x, yBase - 98);

          ctx.font = '700 62px Georgia, "Times New Roman", serif';
          ctx.fillStyle = '#FAF4E8';
          ctx.fillText(spec.title, x, yBase);

          if (spec.meta) {
            ctx.font = '400 24px -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif';
            ctx.fillStyle = 'rgba(242, 234, 220, 0.88)';
            ctx.fillText(spec.meta, x, yBase + 42);
          }
        }
        ctx.restore();
      }

      drawDarkVeil(darkA);
    }

    // Subtle filmic upper-right corner timestamp badge during B&W flashback (avoids left wall signs & callouts!)
    if (hasFlashTag) {
      const fb = spec.flashbackBadge;
      ctx.save();
      ctx.globalAlpha = fb.alpha;
      const bw = 420;
      const bx = W - bw - 72;
      ctx.fillStyle = 'rgba(20, 22, 24, 0.72)';
      ctx.fillRect(bx, 56, bw, 48);
      ctx.fillStyle = '#E5E5E5';
      ctx.fillRect(bx + bw - 6, 56, 6, 48);
      ctx.font = '600 20px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillStyle = '#F2F2F2';
      ctx.textAlign = 'right';
      ctx.fillText(fb.text, bx + bw - 22, 87);
      ctx.restore();
    }

    // First-appearance slanted character callout tag!
    if (hasCallout) {
      drawCharacterCallout(spec.callout);
    }

    tex.needsUpdate = true;
  }

  return {render, mesh};
}
