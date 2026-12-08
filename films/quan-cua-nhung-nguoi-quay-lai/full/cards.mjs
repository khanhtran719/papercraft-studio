// WebGL live-3D typography + 3D-tracked slanted character callouts + B&W flashback badge
// for Quán của những người quay lại (FLAGSHIP-016, Đà Lạt 2023–2024).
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
    map: tex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
  mesh.renderOrder = 9999;
  mesh.frustumCulled = false;
  mesh.visible = false;
  camera.add(mesh);

  function fitToCamera() {
    const dist = 0.5;
    const fovRad = (camera.fov * Math.PI) / 180;
    const h = 2 * dist * Math.tan(fovRad / 2);
    const w = h * (camera.aspect || W / H);
    mesh.position.set(0, 0, -dist);
    mesh.scale.set(w, h, 1);
  }

  let lastKey = '';

  function drawDarkVeil(alpha) {
    if (alpha <= 0.001) return;
    ctx.save();
    ctx.fillStyle = `rgba(22, 18, 16, ${Math.min(1, alpha).toFixed(4)})`;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  function drawCinematicScrim(alpha, layout = 'upper-left') {
    if (alpha <= 0.001) return;
    ctx.save();
    if (layout === 'upper-left') {
      const grad = ctx.createRadialGradient(340, 190, 40, 420, 260, 1080);
      grad.addColorStop(0, `rgba(20, 18, 16, ${(alpha * 0.68).toFixed(4)})`);
      grad.addColorStop(0.55, `rgba(20, 18, 16, ${(alpha * 0.30).toFixed(4)})`);
      grad.addColorStop(1, 'rgba(20, 18, 16, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
      const bGrad = ctx.createLinearGradient(0, H * 0.86, 0, H);
      bGrad.addColorStop(0, 'rgba(18, 16, 14, 0)');
      bGrad.addColorStop(1, `rgba(18, 16, 14, ${(alpha * 0.62).toFixed(4)})`);
      ctx.fillStyle = bGrad;
      ctx.fillRect(0, H * 0.86, W, H * 0.14);
    } else if (layout === 'lower-left') {
      const grad = ctx.createLinearGradient(0, H * 0.52, 0, H);
      grad.addColorStop(0, 'rgba(20, 18, 16, 0)');
      grad.addColorStop(0.55, `rgba(20, 18, 16, ${(alpha * 0.54).toFixed(4)})`);
      grad.addColorStop(1, `rgba(20, 18, 16, ${(alpha * 0.84).toFixed(4)})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
    } else {
      ctx.fillStyle = `rgba(20, 18, 16, ${(alpha * 0.48).toFixed(4)})`;
      ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();
  }

  function drawCharacterCallout(tag) {
    if (!tag || (tag.alpha ?? 0) <= 0.01) return;
    const alpha = Math.max(0, Math.min(1, tag.alpha));
    const prog = Math.max(0, Math.min(1, tag.progress ?? 1));
    const side = tag.side === 'left' ? -1 : 1;

    const ax = Math.max(260, Math.min(W - 260, tag.screenX + side * 42));
    const ay = Math.max(210, Math.min(H - 220, tag.screenY - 24));
    const bx = Math.max(190, Math.min(W - 440, ax + side * 126 * prog));
    const by = Math.max(92, Math.min(H - 180, ay - 82 * prog));

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#E8C984';
    ctx.beginPath(); ctx.arc(ax, ay, 7, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = '#F3DFAD';
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx + (side === 1 ? 10 : 250), by + 34); ctx.stroke();

    const badgeW = Math.max(280, Math.min(440, Math.max(tag.name.length * 26, (tag.role || '').length * 13.5) + 64));
    const badgeH = tag.role ? 88 : 56;
    const cx = side === 1 ? bx + badgeW * 0.5 : bx + 250 - badgeW * 0.5;
    const cy = by + 18;
    const tiltRad = side === 1 ? -0.105 : 0.105;

    ctx.translate(cx, cy);
    ctx.rotate(tiltRad);
    ctx.scale(0.88 + 0.12 * prog, 0.88 + 0.12 * prog);

    ctx.shadowColor = 'rgba(0, 0, 0, 0.48)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = 'rgba(38, 30, 26, 0.92)';
    ctx.fillRect(-badgeW / 2, -badgeH / 2, badgeW, badgeH);

    ctx.shadowBlur = 0;
    ctx.fillStyle = '#CFA052';
    ctx.fillRect(-badgeW / 2, -badgeH / 2, 8, badgeH);
    ctx.strokeStyle = 'rgba(244, 235, 221, 0.55)';
    ctx.lineWidth = 2;
    ctx.strokeRect(-badgeW / 2, -badgeH / 2, badgeW, badgeH);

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
        ctx.fillText('Đ À   L Ạ T   ·   2 0 2 3 – 2 0 2 4', x0, 146 + driftY * 0.5);

        ctx.font = '700 74px Georgia, "Times New Roman", serif';
        ctx.fillStyle = '#FAF4E8';
        ctx.fillText('Quán của những người quay lại', x0, 238 + driftY);

        const lw = Math.max(2, 140 * lineU);
        ctx.shadowBlur = 6;
        ctx.fillStyle = '#CFA052';
        ctx.fillRect(x0, 266 + driftY, lw, 3.5);

        ctx.shadowBlur = 14;
        ctx.font = '400 26px -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif';
        ctx.fillStyle = 'rgba(248, 242, 230, 0.94)';
        ctx.fillText('Chuyện một năm mở quán cà phê 24 chỗ trên phố dân cư', x0, 314 + driftY);

        ctx.shadowBlur = 12;
        ctx.font = '400 19px -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif';
        ctx.fillStyle = 'rgba(238, 232, 220, 0.82)';
        ctx.fillText(
          'Câu chuyện hư cấu tại Đà Lạt · Nhân vật, quán, giao dịch và số tiền là mô phỏng; không phải báo giá hay hồ sơ kinh doanh có thật',
          x0, 1016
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
          ctx.fillText(spec.eyebrow || `C H Ư Ơ N G   ${spec.number}   /   8`, W / 2, 420 + driftY * 0.6);

          ctx.font = '700 80px Georgia, "Times New Roman", serif';
          ctx.fillStyle = '#FAF4E8';
          ctx.fillText(spec.title, W / 2, 514 + driftY);

          const lw = Math.max(2, 120 * lineU);
          ctx.fillStyle = '#CFA052';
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
          ctx.fillStyle = '#CFA052';
          ctx.fillRect(x, yBase - 82, Math.max(2, 74 * lineU), 4);

          ctx.font = '600 21px -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif';
          ctx.fillStyle = '#E8D2A6';
          ctx.fillText(`C H Ư Ơ N G   ${spec.number}   /   8`, x, yBase - 98);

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

    if (hasFlashTag) {
      const fb = spec.flashbackBadge;
      ctx.save();
      ctx.globalAlpha = fb.alpha;
      const bw = 450;
      const bx = W - bw - 72;
      ctx.fillStyle = 'rgba(20, 22, 24, 0.74)';
      ctx.fillRect(bx, 56, bw, 48);
      ctx.fillStyle = '#E5E5E5';
      ctx.fillRect(bx + bw - 6, 56, 6, 48);
      ctx.font = '600 20px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillStyle = '#F2F2F2';
      ctx.textAlign = 'right';
      ctx.fillText(fb.text, bx + bw - 22, 87);
      ctx.restore();
    }

    if (hasCallout) drawCharacterCallout(spec.callout);
    tex.needsUpdate = true;
  }

  return {render, mesh};
}
