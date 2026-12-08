import * as THREE from 'three';
import {makeCard, paperTextures} from 'papercraft/lib/paperkit-3d.js';
import {shade} from 'papercraft/lib/paperkit-2d.js';
import {ellipse, createPaperTools} from '/runtime/assets/paper.mjs';
import {createLayeredRig} from '/runtime/characters/layered-rig.mjs';
import {createRegistry} from '/runtime/assets/registry.mjs';

const BASE_COLORS = {
  ivory: '#E5D8C1',
  ink: '#2F353B',
  wood: '#8E5B3E',
  teal: '#4E6E6B',
  kraft: '#C8B89E',
  duyCoat: '#566B7A',
  chiMaiCoat: '#8B5548',
  coHoaCoat: '#5A7060',
  haShirt: '#EFE8DA',
  chiVanCoat: '#A87B64',
  skinWarm: '#CC9872',
  skinLight: '#DEB08C',
  skinMid: '#C08D68',
  felt: '#F5EFE2',
  brass: '#C9A45C',
  sky: '#D4DFDF',
  street: '#B8B0A2',
};

function makeCanvasTex(w, h, drawFn) {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d');
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function buildAssets(H) {
  const palette = H.productionProfile?.color?.palette || [
    BASE_COLORS.ivory, BASE_COLORS.ink, BASE_COLORS.wood, BASE_COLORS.teal, BASE_COLORS.kraft,
  ];
  const C = {
    ...BASE_COLORS,
    ivory: palette[0],
    ink: palette[1],
    wood: palette[2],
    teal: palette[3],
    kraft: palette[4],
  };

  const {card, panel, foldedSides, box} = createPaperTools(
    {THREE, makeCard, paperTextures, shade},
    H,
    {
      seed: 202470,
      texture: {color: '#F6F0E4', seed: 202470, unitsPerTile: 4, normalStrength: 0.24, fibres: 0.17, mottle: 0.006},
      thickness: 0.045,
      edgeWidth: 0.007,
      pxPerUnit: 96,
      normalScale: 0.08,
      tone: 0.007,
      labelColor: C.ivory,
      labelInk: C.ink,
    }
  );

  const root = new THREE.Group();
  root.name = 'ai-giu-lich-hen-full-v7-root';
  H.scene.add(root);

  // Reusable sheet-music texture for upright pianos
  const sheetMusicTex = makeCanvasTex(256, 180, (ctx, w, h) => {
    ctx.fillStyle = '#FCF8EE';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#3A3E42';
    ctx.lineWidth = 1.5;
    for (let st = 0; st < 3; st++) {
      const y0 = 26 + st * 52;
      for (let l = 0; l < 5; l++) {
        ctx.beginPath();
        ctx.moveTo(18, y0 + l * 6);
        ctx.lineTo(w - 18, y0 + l * 6);
        ctx.stroke();
      }
      ctx.fillStyle = '#262C31';
      for (let n = 0; n < 8; n++) {
        ctx.beginPath();
        ctx.ellipse(32 + n * 26, y0 + ((n * 7 + st * 3) % 24), 4.5, 3.2, -0.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  });

  function buildUprightPiano(parent, name, x, z, rotY = 0, bodyColor = '#3A2A24') {
    const g = new THREE.Group();
    g.name = name;
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    parent.add(g);
    box(g, 3.3, 3.05, 1.05, bodyColor, 0, 0, -0.25);
    box(g, 3.2, 0.26, 0.72, shade(bodyColor, 0.08), 0, 1.55, 0.52);
    panel(g, 2.86, 0.42, '#FAF7F0', 0, 1.83, 0.62).rotation.x = -Math.PI / 2;
    for (let i = 0; i < 12; i++) {
      if (i % 7 === 2 || i % 7 === 6) continue;
      box(g, 0.09, 0.05, 0.24, C.ink, -1.2 + i * 0.21, 1.83, 0.46);
    }
    for (const px of [-0.28, 0, 0.28]) {
      box(g, 0.08, 0.10, 0.22, C.brass, px, 0.08, 0.36);
    }
    // Crisp printed sheet music on stand
    const musicMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.98, 0.64),
      new THREE.MeshStandardMaterial({map: sheetMusicTex, roughness: 0.9})
    );
    musicMesh.position.set(0, 2.38, 0.29);
    g.add(musicMesh);
    // Piano bench cleanly spaced in front
    const bench = new THREE.Group();
    bench.position.set(0, 0, 1.48);
    g.add(bench);
    for (const sx of [-0.62, 0.62]) {
      for (const sz of [-0.24, 0.24]) {
        box(bench, 0.11, 1.18, 0.11, shade(bodyColor, 0.06), sx, 0, sz);
      }
    }
    box(bench, 1.48, 0.14, 0.68, bodyColor, 0, 1.18, 0);
    return g;
  }

  // v7 expressive character builder: 3D paper nose, catchlight 2-axis eyes, blinking/squinting eyelids,
  // 5 replacement paper mouths (with refined slim horizontal 'talk'), asymmetric brows, clean rear head, sculpted thumb hands!
  function buildCharacter(id, coatColor, hairStyle, skinColor, pantsColor = '#2F353B', scale = 1.0) {
    const g = new THREE.Group();
    g.name = id;
    g.scale.setScalar(scale);
    root.add(g);

    const torso = new THREE.Group();
    g.add(torso);
    const coat = [[-0.47, 1.42], [0.47, 1.42], [0.51, 2.46], [0.31, 2.68], [-0.29, 2.68], [-0.52, 2.42]];
    const coatBack = P => {
      P.fill(coatColor);
      P.layer([[-0.45, 2.40], [0.45, 2.40], [0.28, 2.60], [-0.28, 2.60]], shade(coatColor, -0.12), {depth: 0.16});
      P.layer([[-0.42, 1.45], [0.42, 1.45], [0.42, 1.53], [-0.42, 1.53]], shade(coatColor, -0.15), {depth: 0.1});
    };
    card(torso, coat, coatColor, 0, 0, 0, P => {
      P.layer([[-0.44, 1.48], [-0.17, 1.48], [-0.21, 2.55], [-0.39, 2.44]], shade(coatColor, -0.16), {depth: 0.22});
      P.layer([[-0.03, 1.46], [0.07, 1.46], [0.06, 2.56], [-0.02, 2.56]], shade(coatColor, 0.12), {depth: 0.15});
      P.layer([[-0.27, 2.65], [-0.01, 2.38], [0.03, 2.65]], C.ivory, {depth: 0.20});
      P.layer([[0.03, 2.65], [0.26, 2.63], [0.11, 2.38]], shade(C.ivory, -0.09), {depth: 0.20});
      if (id === 'an' || id === 'duy') {
        P.layer([[0.15, 2.02], [0.36, 2.02], [0.36, 2.26], [0.15, 2.26]], shade(coatColor, 0.11), {depth: 0.18});
        P.draw(ctx => {
          ctx.fillStyle = id === 'an' ? C.brass : C.ivory;
          ctx.fillRect(0.20, 2.22, 0.028, 0.14);
          ctx.fillStyle = C.ink;
          ctx.fillRect(0.26, 2.22, 0.024, 0.12);
          ctx.fillStyle = C.ivory;
          for (let i = 0; i < 4; i++) {
            ctx.beginPath();
            ctx.arc(0.02, 1.62 + i * 0.21, 0.022, 0, Math.PI * 2);
            ctx.fill();
          }
        });
      } else {
        P.layer([[-0.18, 2.58], [0.18, 2.58], [0.06, 2.32], [-0.06, 2.32]], '#F2E7D3', {depth: 0.14});
        P.draw(ctx => {
          ctx.fillStyle = '#7A5238';
          for (let i = 0; i < 4; i++) {
            ctx.beginPath();
            ctx.arc(0.02, 1.60 + i * 0.20, 0.024, 0, Math.PI * 2);
            ctx.fill();
          }
        });
      }
    }, null, coatBack);
    card(torso, coat, coatColor, 0, 0, -0.22, coatBack, null, coatBack);
    foldedSides(torso, coat, -0.026, -0.194, shade(coatColor, -0.08));

    const legs = [];
    for (const s of [-1, 1]) {
      const leg = new THREE.Group();
      leg.position.set(s * 0.22, 1.48, -0.035);
      g.add(leg);
      card(leg, [[-0.17, 0], [0.17, 0], [0.14, -1.32], [-0.16, -1.32]], pantsColor);
      card(leg, [[-0.19, -1.30], [0.17, -1.30], [0.25, -1.43], [-0.22, -1.43]], C.ink, 0, 0, 0.06);
      legs.push(leg);
    }

    panel(torso, 0.26, 0.34, shade(skinColor, -0.06), 0, 2.51, 0.01);
    const head = new THREE.Group();
    head.position.set(0, 2.88, 0.08);
    torso.add(head);

    // Clean tucked rear head (zero dark chin ring at oblique angles!)
    const headOutline = ellipse(0.47, 0.54, 0.03, 24);
    card(head, headOutline, C.ink, 0, 0.02, -0.21);
    foldedSides(head, headOutline, -0.025, -0.185, shade(skinColor, -0.18));

    card(head, ellipse(0.48, 0.56, 0.02, 26), skinColor, 0, 0, 0, P => {
      P.layer([[-0.44, -0.10], [-0.28, -0.37], [0.06, -0.48], [-0.19, -0.48], [-0.42, -0.33]], shade(skinColor, -0.13), {depth: 0.14});
      P.draw(ctx => {
        ctx.fillStyle = 'rgba(206, 126, 102, 0.22)';
        ctx.beginPath();
        ctx.ellipse(-0.24, -0.09, 0.085, 0.045, 0, 0, Math.PI * 2);
        ctx.ellipse(0.24, -0.09, 0.085, 0.045, 0, 0, Math.PI * 2);
        ctx.fill();
      });
    });

    for (const s of [-1, 1]) card(head, ellipse(0.105, 0.145, 0, 14), shade(skinColor, -0.05), s * 0.46, -0.01, -0.01);

    // 3D paper nose
    card(head, [[0.0, 0.07], [0.075, -0.09], [-0.02, -0.11]], shade(skinColor, -0.16), 0.01, -0.01, 0.135);

    if (hairStyle === 'short') {
      card(head, [[-0.49, 0.12], [-0.49, 0.47], [-0.24, 0.64], [0.22, 0.62], [0.47, 0.40], [0.45, 0.15], [0.21, 0.32], [-0.08, 0.25], [-0.31, 0.35]], C.ink, 0, 0, 0.08, P => {
        P.layer([[-0.38, 0.42], [-0.15, 0.54], [0.22, 0.52], [0.34, 0.40], [-0.04, 0.43]], '#4D5258', {depth: 0.10});
      });
    } else if (hairStyle === 'bun' || hairStyle === 'low-bun') {
      card(head, [[-0.50, 0.04], [-0.50, 0.45], [-0.29, 0.63], [0.21, 0.64], [0.50, 0.41], [0.48, 0.02], [0.33, 0.22], [0.20, 0.38], [-0.08, 0.26], [-0.35, 0.30]], C.ink, 0, 0, 0.08, P => {
        P.layer([[-0.32, 0.44], [0.02, 0.56], [0.30, 0.44], [0.0, 0.45]], '#4C4642', {depth: 0.10});
      });
      card(head, ellipse(0.22, 0.21, 0, 16), C.ink, 0.38, hairStyle === 'bun' ? 0.34 : 0.06, -0.26);
    } else if (hairStyle === 'bob') {
      card(head, [[-0.52, -0.18], [-0.50, 0.45], [-0.28, 0.63], [0.22, 0.63], [0.50, 0.41], [0.52, -0.18], [0.34, 0.14], [0.20, 0.38], [-0.08, 0.26], [-0.36, 0.24]], C.ink, 0, 0, 0.08, P => {
        P.layer([[-0.34, 0.44], [0.0, 0.55], [0.30, 0.44], [0.0, 0.45]], '#4C4642', {depth: 0.10});
      });
    } else {
      card(head, [[-0.56, 0.06], [-0.52, 0.58], [0, 0.72], [0.52, 0.58], [0.56, 0.06], [0.44, 0.14], [-0.44, 0.14]], '#505A63', 0, 0, 0.09);
    }

    const eyes = [];
    const eyelids = [];
    const brows = [];
    const browBaseY = 0.205;
    for (const s of [-1, 1]) {
      const eye = new THREE.Group();
      eye.position.set(s * 0.18, 0.065, 0.105);
      head.add(eye);
      card(eye, ellipse(0.084, 0.060, 0, 16), '#FAF6ED');
      const pupilGroup = new THREE.Group();
      pupilGroup.position.set(0, 0, 0.036);
      eye.add(pupilGroup);
      card(pupilGroup, ellipse(0.035, 0.045, 0, 14), '#1D2227');
      const catchlight = new THREE.Mesh(
        new THREE.CircleGeometry(0.011, 10),
        new THREE.MeshBasicMaterial({color: '#FFFFFF'})
      );
      catchlight.position.set(0.013, 0.016, 0.028);
      pupilGroup.add(catchlight);
      eyes.push(pupilGroup);

      const lid = new THREE.Mesh(
        new THREE.PlaneGeometry(0.168, 0.118),
        new THREE.MeshStandardMaterial({color: shade(skinColor, -0.05), roughness: 0.96})
      );
      lid.position.set(0, 0.125, 0.068);
      eye.add(lid);
      eyelids.push(lid);

      const brow = card(head, [[-0.088, 0], [0.088, 0], [0.078, 0.034], [-0.078, 0.042]], C.ink, s * 0.18, browBaseY, 0.135);
      brows.push(brow);
    }

    // 5 paper mouths — refined slim horizontal 'talk' (0.070 x 0.024) per user approval!
    const lipColor = '#74483A';
    const mouthNeutral = card(head, [[-0.095, 0.008], [0.095, 0.008], [0.085, -0.014], [-0.085, -0.014]], lipColor, 0.01, -0.25, 0.118);
    const mouthSmile = card(head, [[-0.12, 0.015], [0, -0.032], [0.12, 0.02], [0.095, -0.025], [0, -0.065], [-0.095, -0.032]], lipColor, 0.01, -0.24, 0.118);
    const mouthTalk = card(head, ellipse(0.070, 0.024, 0, 14), '#4A2B24', 0.01, -0.252, 0.120);
    const mouthConcern = card(head, [[-0.105, -0.024], [-0.02, 0.012], [0.07, 0.014], [0.11, -0.012], [0.07, -0.016], [-0.02, -0.014]], lipColor, 0.01, -0.255, 0.118);
    const mouthPursed = card(head, [[-0.062, 0.010], [0.062, 0.010], [0.052, -0.018], [-0.052, -0.018]], lipColor, 0.01, -0.255, 0.118);
    const mouths = {neutral: mouthNeutral, smile: mouthSmile, talk: mouthTalk, concern: mouthConcern, pursed: mouthPursed};

    const arms = {};
    for (const s of [-1, 1]) {
      const shoulder = new THREE.Vector3(s * 0.47, 2.42, 0.035);
      const upper = new THREE.Group();
      const fore = new THREE.Group();
      g.add(upper, fore);
      card(upper, [[-0.14, 0], [0.14, 0], [0.12, 0.70], [-0.12, 0.70]], shade(coatColor, -0.05), 0, 0, 0);
      card(fore, [[-0.11, 0], [0.11, 0], [0.095, 0.68], [-0.095, 0.68]], shade(coatColor, -0.10), 0, 0, 0, P => {
        P.layer([[-0.10, 0.57], [0.10, 0.57], [0.095, 0.68], [-0.095, 0.68]], shade(coatColor, 0.14), {depth: 0.12});
        if ((id === 'an' || id === 'duy') && s === -1) {
          P.layer([[-0.10, 0.52], [0.10, 0.52], [0.10, 0.57], [-0.10, 0.57]], '#3A2E28', {depth: 0.16});
        }
      });
      const handPts = s === 1
        ? [[-0.10, -0.15], [0.10, -0.15], [0.13, 0.01], [0.09, 0.15], [-0.06, 0.14], [-0.15, 0.04], [-0.16, -0.03]]
        : [[-0.10, -0.15], [0.10, -0.15], [0.16, -0.03], [0.15, 0.04], [0.06, 0.14], [-0.09, 0.15], [-0.13, 0.01]];
      const hand = card(g, handPts, skinColor, 0, 0, 0.14);
      arms[s] = {shoulder, upper, fore, hand};
    }

    const {arm, pose, anchor} = createLayeredRig(
      THREE,
      {arms, head, eyes, brows, mouth: mouthSmile, questioningMouth: mouthConcern, legs},
      {
        upperLength: 0.70, foreLength: 0.68, minReach: 0.05, maxReach: 1.37, handOffset: 0.06,
        eyeTravel: 0.034, browAngle: 0.24, mouthAngle: 0.06, smileThreshold: 0.5,
        defaultPose: {
          left: [-0.54, 1.12, 0.14], right: [0.54, 1.12, 0.14],
          headYaw: 0, headTilt: 0, gaze: 0, concern: 0, smile: 0.4, stride: 0,
        },
      }
    );

    function setExpression({
      blink = 0, squint = 0, gazeX = 0, gazeY = 0,
      mouthShape = 'neutral', browTiltL = 0, browTiltR = 0, browLiftL = 0, browLiftR = 0,
    } = {}) {
      for (const p of eyes) {
        p.position.x = gazeX * 0.034;
        p.position.y = gazeY * 0.022;
      }
      const squintClose = squint > 0.34 ? (squint - 0.34) * 0.45 : 0;
      const closeAmount = Math.max(blink, squintClose);
      const lidY = 0.125 - closeAmount * 0.122;
      for (const lid of eyelids) {
        lid.position.y = lidY;
        lid.visible = closeAmount > 0.06;
      }
      brows[0].rotation.z = browTiltL;
      brows[1].rotation.z = browTiltR;
      brows[0].position.y = browBaseY + browLiftL;
      brows[1].position.y = browBaseY + browLiftR;
      for (const [k, m] of Object.entries(mouths)) {
        m.visible = k === mouthShape;
        m.rotation.z = 0;
      }
    }

    pose();
    setExpression();
    return {id, g, head, torso, arms, pose, arm, anchor, setExpression, eyes, eyelids, brows, mouths};
  }

  // Warm interior lighting shared cleanly across sets
  H.lamp(-1.0, 5.4, 2.0, 1.50, 15);
  H.lamp(3.5, 5.2, 1.5, 1.30, 13);
  H.lamp(-5.2, 5.0, -0.5, 1.15, 12);
  H.lamp(0.5, 5.8, -8.5, 1.25, 14);

  // =========================================================================
  // ENVIRONMENT 1: Xưởng sửa đàn An & Thu (`xuong-dan-an-thu`) — v7 craft detail
  // =========================================================================
  const envXuong = new THREE.Group();
  envXuong.name = 'xuong-dan-an-thu';
  root.add(envXuong);

  panel(envXuong, 120, 120, C.kraft, 0, 0, 10).rotation.x = -Math.PI / 2;
  panel(envXuong, 18, 13, '#BFA98B', 0, 0.02, 0.5).rotation.x = -Math.PI / 2;
  panel(envXuong, 28, 10, C.street, 0, 0.01, -11.5).rotation.x = -Math.PI / 2;
  panel(envXuong, 6.2, 7.6, C.ivory, -5.9, 0, -6.0);
  panel(envXuong, 6.2, 7.6, C.ivory, 5.9, 0, -6.0);
  panel(envXuong, 5.6, 2.0, C.ivory, 0, 5.6, -6.0);
  box(envXuong, 0.22, 5.6, 0.26, C.wood, -2.8, 0, -5.95);
  box(envXuong, 0.22, 5.6, 0.26, C.wood, 2.8, 0, -5.95);
  box(envXuong, 5.8, 0.22, 0.26, C.wood, 0, 5.5, -5.95);
  box(envXuong, 0.12, 5.6, 0.16, C.wood, 0, 0, -5.95);
  panel(envXuong, 16, 7.6, shade(C.ivory, -0.05), -9.0, 0, 1.0).rotation.y = Math.PI / 2;
  panel(envXuong, 16, 7.6, shade(C.ivory, -0.07), 9.0, 0, 1.0).rotation.y = -Math.PI / 2;
  panel(envXuong, 44, 18, C.sky, 0, 0, -24.0);
  box(envXuong, 6.5, 9.5, 1.2, '#C7B69E', -7.2, 0, -19.5);
  box(envXuong, 7.2, 11.0, 1.2, '#D8C7AE', 0.5, 0, -20.5);
  box(envXuong, 6.8, 8.8, 1.2, '#BFA98E', 8.0, 0, -19.0);
  box(envXuong, 0.35, 3.2, 0.35, '#6C5340', -3.6, 0, -14.2);
  card(envXuong, ellipse(1.7, 1.35, 0.05, 14), '#5B7664', -3.6, 3.6, -14.1);
  box(envXuong, 0.65, 0.68, 0.65, '#9F6445', 3.45, 0, -5.2);
  card(envXuong, ellipse(0.55, 0.68, 0, 12), '#52705D', 3.45, 1.15, -5.2);

  // Pegboard + framed piano hammer schematic
  box(envXuong, 3.2, 2.0, 0.12, C.wood, -5.6, 3.0, -5.85);
  for (let i = 0; i < 6; i++) box(envXuong, 0.09, 0.72, 0.08, C.ink, -6.7 + i * 0.44, 3.6, -5.74);
  const diagramTex = makeCanvasTex(512, 320, (ctx, w, h) => {
    ctx.fillStyle = '#F3EAD7'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#6A4E3A'; ctx.lineWidth = 10; ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.strokeStyle = '#3B4248'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(60, 230); ctx.lineTo(440, 230); ctx.moveTo(150, 230); ctx.lineTo(240, 120); ctx.lineTo(310, 130); ctx.stroke();
    ctx.fillStyle = '#E5D8C1'; ctx.fillRect(295, 95, 42, 65); ctx.strokeRect(295, 95, 42, 65);
    ctx.fillStyle = '#4E6E6B'; ctx.font = '600 22px sans-serif'; ctx.fillText('BỘ MÁY ĐÀN CƠ · ACTION', 42, 54);
  });
  const diagramMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.3), new THREE.MeshStandardMaterial({map: diagramTex, roughness: 0.9}));
  diagramMesh.position.set(5.4, 4.15, -5.86);
  envXuong.add(diagramMesh);

  box(envXuong, 3.6, 2.5, 1.1, C.teal, 5.6, 0, -5.3);
  box(envXuong, 3.8, 0.14, 1.2, C.wood, 5.6, 2.5, -5.3);
  for (let i = 0; i < 5; i++) box(envXuong, 0.22, 0.85, 0.65, i % 2 === 0 ? C.kraft : C.wood, 4.4 + i * 0.32, 2.64, -5.35);

  // Piano action workbench (16 felt hammers)
  const pianoStand = new THREE.Group();
  pianoStand.position.set(-5.2, 0, -1.2);
  pianoStand.rotation.y = 0.42;
  envXuong.add(pianoStand);
  for (const sx of [-1.85, 1.85]) for (const sz of [-0.58, 0.58]) box(pianoStand, 0.18, 1.85, 0.18, shade(C.wood, -0.15), sx, 0, sz);
  box(pianoStand, 4.2, 0.14, 1.55, C.wood, 0, 1.85, 0);
  const pianoAction = new THREE.Group();
  pianoAction.position.set(0, 1.99, 0);
  pianoStand.add(pianoAction);
  box(pianoAction, 3.6, 0.24, 0.95, C.ink, 0, 0, 0);
  box(pianoAction, 3.5, 0.12, 0.16, C.brass, 0, 0.24, -0.22);
  for (let i = 0; i < 16; i++) {
    const hx = -1.5 + i * 0.20;
    box(pianoAction, 0.06, 0.52, 0.06, C.kraft, hx, 0.24, -0.05);
    box(pianoAction, 0.13, 0.22, 0.22, C.felt, hx, 0.74, 0.04);
  }

  // Central desk + brass lamp + tea mug + tuning hammer
  const desk = new THREE.Group();
  desk.position.set(-0.6, 0, 0.6);
  envXuong.add(desk);
  for (const sx of [-1.95, 1.95]) for (const sz of [-0.85, 0.85]) box(desk, 0.18, 1.85, 0.18, shade(C.wood, -0.18), sx, 0, sz);
  box(desk, 4.4, 0.14, 2.1, C.wood, 0, 1.85, 0);
  box(desk, 0.36, 0.08, 0.36, C.ink, -1.78, 1.99, -0.58);
  box(desk, 0.06, 0.68, 0.06, C.brass, -1.78, 2.07, -0.58);
  box(desk, 0.38, 0.24, 0.38, '#D7A54A', -1.65, 2.66, -0.52);
  box(desk, 0.24, 0.28, 0.24, '#EAE0CF', -1.25, 1.99, -0.62);
  box(desk, 0.18, 0.03, 0.18, '#6B4E37', -1.25, 2.26, -0.62);
  const hammer = new THREE.Group();
  hammer.position.set(1.52, 2.02, 0.25);
  hammer.rotation.y = -0.35;
  desk.add(hammer);
  box(hammer, 0.56, 0.07, 0.08, '#6B4229', 0, 0, 0);
  box(hammer, 0.05, 0.05, 0.34, '#7A838A', 0.25, 0.01, -0.18);

  // Detailed Printer stand (x=4.65 -> left edge at x=3.72, clear of Thu!)
  const printerStand = new THREE.Group();
  printerStand.position.set(4.65, 0, -0.45);
  envXuong.add(printerStand);
  box(printerStand, 1.85, 1.85, 1.55, shade(C.wood, -0.1), 0, 0, 0);
  box(printerStand, 1.52, 0.62, 1.14, '#E3DED4', 0, 1.85, 0);
  box(printerStand, 0.92, 0.42, 0.08, '#FBF8F0', 0, 2.42, -0.38).rotation.x = -0.22;
  box(printerStand, 1.24, 0.10, 0.46, '#3B4045', 0, 1.98, 0.54);
  box(printerStand, 1.06, 0.14, 0.08, '#1A1E22', 0, 2.08, 0.55);
  box(printerStand, 0.46, 0.07, 0.24, '#343A40', -0.44, 2.47, 0.34);
  box(printerStand, 0.09, 0.04, 0.09, '#C8B89E', -0.58, 2.54, 0.34);
  box(printerStand, 0.09, 0.04, 0.09, '#8E5B3E', -0.44, 2.54, 0.34);
  const printerLedMat = new THREE.MeshBasicMaterial({color: '#4E6E6B'});
  const printerLed = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.045, 0.11), printerLedMat);
  printerLed.position.set(-0.29, 2.56, 0.34);
  printerStand.add(printerLed);

  // Exterior motorbike & stool grouped so they appear ONLY when xe-om is present (C01 & C05)!
  const xeOmPropGroup = new THREE.Group();
  envXuong.add(xeOmPropGroup);
  const motorbike = new THREE.Group();
  motorbike.position.set(1.45, 0, -9.6);
  motorbike.rotation.y = 0.22;
  xeOmPropGroup.add(motorbike);
  box(motorbike, 2.35, 0.56, 0.70, '#4A525B', 0, 0.66, 0);
  box(motorbike, 0.44, 0.76, 0.56, C.ink, -0.86, 1.12, 0);
  for (const wx of [-0.90, 0.90]) {
    card(motorbike, ellipse(0.45, 0.45, 0, 14), C.ink, wx, 0.45, 0.32);
    card(motorbike, ellipse(0.45, 0.45, 0, 14), C.ink, wx, 0.45, -0.32);
  }
  box(xeOmPropGroup, 0.56, 0.68, 0.56, '#47657A', -0.25, 0, -9.55);
  box(xeOmPropGroup, 0.90, 0.08, 0.10, '#7C858C', 0.25, 0.34, -9.15);

  const samplePiano24m = buildUprightPiano(envXuong, 'dan-mau-24tr', -5.2, 3.2, 0.85, '#4A3127');
  samplePiano24m.visible = false;

  // =========================================================================
  // ENVIRONMENT 2: Trường nhạc (`truong-nhac`) — C02, C03, C04, C08
  // =========================================================================
  const envTruong = new THREE.Group();
  envTruong.name = 'truong-nhac';
  root.add(envTruong);

  panel(envTruong, 120, 120, '#D4C8B4', 0, 0, 10).rotation.x = -Math.PI / 2;
  panel(envTruong, 20, 14, '#D9CCB5', 0, 0.02, 0).rotation.x = -Math.PI / 2;
  panel(envTruong, 6.5, 7.8, '#EAE0CE', -6.8, 0, -6.2);
  panel(envTruong, 6.5, 7.8, '#EAE0CE', 6.8, 0, -6.2);
  panel(envTruong, 7.2, 2.2, '#EAE0CE', 0, 5.6, -6.2);
  panel(envTruong, 7.2, 1.6, '#EAE0CE', 0, 0, -6.2);
  box(envTruong, 7.2, 0.18, 0.24, C.wood, 0, 1.6, -6.1);
  box(envTruong, 7.2, 0.18, 0.24, C.wood, 0, 5.5, -6.1);
  for (const wx of [-3.5, 0, 3.5]) box(envTruong, 0.16, 4.0, 0.22, C.wood, wx, 1.6, -6.1);
  panel(envTruong, 18, 7.8, '#E1D5C0', -9.8, 0, 1.0).rotation.y = Math.PI / 2;
  panel(envTruong, 18, 7.8, '#DFD2BC', 9.8, 0, 1.0).rotation.y = -Math.PI / 2;
  panel(envTruong, 44, 18, '#CDE0DC', 0, 0, -22.0);
  // Real chalk music-staff board
  const boardTex = makeCanvasTex(512, 280, (ctx, w, h) => {
    ctx.fillStyle = '#2E473E'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#7A5438'; ctx.lineWidth = 14; ctx.strokeRect(7, 7, w - 14, h - 14);
    ctx.strokeStyle = 'rgba(245,240,226,0.75)'; ctx.lineWidth = 2;
    for (let st = 0; st < 2; st++) {
      const y0 = 64 + st * 105;
      for (let l = 0; l < 5; l++) {
        ctx.beginPath(); ctx.moveTo(40, y0 + l * 14); ctx.lineTo(w - 40, y0 + l * 14); ctx.stroke();
      }
      ctx.fillStyle = '#FAF5E8';
      for (let n = 0; n < 7; n++) {
        ctx.beginPath(); ctx.ellipse(90 + n * 52, y0 + ((n * 11 + st * 9) % 48), 8, 6, -0.3, 0, Math.PI * 2); ctx.fill();
      }
    }
  });
  const boardMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.0), new THREE.MeshStandardMaterial({map: boardTex, roughness: 0.92}));
  boardMesh.position.set(-6.6, 3.8, -6.04);
  envTruong.add(boardMesh);
  for (let i = 0; i < 4; i++) box(envTruong, 0.28, 0.12, 0.42, i % 2 === 0 ? '#6E5544' : '#4C6470', 4.6 + i * 0.52, 0, -4.9);
  box(envTruong, 1.2, 0.72, 0.65, C.wood, 7.2, 0, -4.7);
  buildUprightPiano(envTruong, 'dan-truong-1', -3.2, -3.0, 0.22, '#2F2623');
  buildUprightPiano(envTruong, 'dan-truong-2', 3.6, -2.6, -0.35, '#4A2F24');

  // =========================================================================
  // ENVIRONMENT 3: Nhà chị Vân & góc làm việc của Duy (`nha-chi-van`) — C10, C12
  // =========================================================================
  const envNha = new THREE.Group();
  envNha.name = 'nha-chi-van';
  root.add(envNha);

  panel(envNha, 120, 120, '#C8B8A2', 0, 0, 10).rotation.x = -Math.PI / 2;
  panel(envNha, 18, 13, '#C7AE90', 0, 0.02, 0.5).rotation.x = -Math.PI / 2;
  panel(envNha, 18, 7.6, '#E8DCC6', 0, 0, -5.8);
  panel(envNha, 16, 7.6, '#E0D2BA', -8.8, 0, 1.0).rotation.y = Math.PI / 2;
  panel(envNha, 16, 7.6, '#DDD0B8', 8.8, 0, 1.0).rotation.y = -Math.PI / 2;
  buildUprightPiano(envNha, 'dan-chi-van', -3.6, -3.2, 0.22, '#543528');
  const homeDesk = new THREE.Group();
  homeDesk.position.set(2.4, 0, -0.6);
  envNha.add(homeDesk);
  for (const sx of [-1.55, 1.55]) for (const sz of [-0.72, 0.72]) box(homeDesk, 0.15, 1.82, 0.15, shade(C.wood, -0.12), sx, 0, sz);
  box(homeDesk, 3.6, 0.14, 1.8, C.wood, 0, 1.82, 0);
  // Warm desk lamp & mug on Duy's desk
  box(homeDesk, 0.32, 0.07, 0.32, C.ink, 1.38, 1.96, -0.52);
  box(homeDesk, 0.05, 0.62, 0.05, C.brass, 1.38, 2.03, -0.52);
  box(homeDesk, 0.34, 0.22, 0.34, '#D7A54A', 1.28, 2.56, -0.48);
  box(homeDesk, 0.22, 0.26, 0.22, '#EAE0CF', 0.92, 1.96, -0.55);
  box(envNha, 2.8, 4.2, 0.85, shade(C.wood, -0.15), 5.6, 0, -5.1);
  for (let row = 0; row < 3; row++) {
    for (let b = 0; b < 5; b++) {
      box(envNha, 0.24, 0.72, 0.52, (row + b) % 2 === 0 ? C.teal : C.kraft, 4.6 + b * 0.44, 0.9 + row * 1.15, -5.0);
    }
  }

  const environments = {'xuong-dan-an-thu': envXuong, 'truong-nhac': envTruong, 'nha-chi-van': envNha};

  // =========================================================================
  // READABLE STORYTELLING PROPS
  // =========================================================================
  // 1. Workshop Schedule Sheet (refined slim ink strike line = 0.015!)
  const scheduleSheet = new THREE.Group();
  scheduleSheet.position.set(-0.65, 2.02, 0.52);
  root.add(scheduleSheet);
  const scheduleTex = makeCanvasTex(1024, 680, (ctx, w, h) => {
    ctx.fillStyle = '#FCF7EB'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#2F353B'; ctx.lineWidth = 6; ctx.strokeRect(24, 24, w - 48, h - 48);
    ctx.fillStyle = '#4E6E6B'; ctx.fillRect(24, 24, w - 48, 72);
    ctx.fillStyle = '#FAF4E8'; ctx.font = '700 30px -apple-system, Arial, sans-serif';
    ctx.fillText('LỊCH XƯỞNG AN – THU  ·  2024', 52, 70);
    const cols = ['T2', 'T3', 'T4', 'T5', 'T6'];
    const left = 48, top = 118, gridW = w - 96, gridH = h - 166, colW = gridW / 5;
    ctx.fillStyle = 'rgba(78, 110, 107, 0.16)'; ctx.fillRect(left + colW * 3, top, colW, gridH);
    ctx.strokeStyle = '#2F353B'; ctx.lineWidth = 4; ctx.strokeRect(left, top, gridW, gridH);
    ctx.beginPath(); ctx.moveTo(left, top + 64); ctx.lineTo(left + gridW, top + 64); ctx.stroke();
    for (let i = 0; i < 5; i++) {
      const cx = left + i * colW;
      if (i > 0) { ctx.beginPath(); ctx.moveTo(cx, top); ctx.lineTo(cx, top + gridH); ctx.stroke(); }
      ctx.fillStyle = i === 3 ? '#2F4D4A' : '#2F353B';
      ctx.font = '700 32px -apple-system, Arial, sans-serif';
      ctx.fillText(cols[i], cx + colW * 0.36, top + 45);
    }
    const t5x = left + colW * 3 + 18;
    ctx.fillStyle = '#262C31'; ctx.font = '700 34px Georgia, serif'; ctx.fillText('An', t5x, top + 148);
    ctx.fillStyle = '#5B524A'; ctx.font = '500 21px -apple-system, Arial, sans-serif';
    ctx.fillText('Trường nhạc', t5x, top + 365); ctx.fillText('4 cây đàn', t5x, top + 398);
  });
  const sMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.56, 1.04), new THREE.MeshStandardMaterial({map: scheduleTex, roughness: 0.92}));
  sMesh.rotation.x = -Math.PI / 2; sMesh.position.y = 0.008;
  scheduleSheet.add(sMesh);

  const duyTex = makeCanvasTex(256, 96, ctx => {
    ctx.clearRect(0, 0, 256, 96);
    ctx.fillStyle = '#1E464A'; ctx.font = 'italic 700 60px Georgia, serif'; ctx.fillText('Duy', 10, 66);
  });
  const duyNameLine = new THREE.Group();
  duyNameLine.position.set(0.14, 0.013, 0.05);
  scheduleSheet.add(duyNameLine);
  const duyMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.09), new THREE.MeshBasicMaterial({map: duyTex, transparent: true, depthWrite: false}));
  duyMesh.rotation.x = -Math.PI / 2; duyMesh.position.x = 0.12;
  duyNameLine.add(duyMesh);

  // Refined slim ballpoint ink stroke (0.015 height, sits flush on paper!)
  const strikeLine = new THREE.Group();
  strikeLine.position.set(0.10, 0.015, 0.01);
  scheduleSheet.add(strikeLine);
  const strikeMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.015), new THREE.MeshBasicMaterial({color: '#1E4B4F'}));
  strikeMesh.rotation.x = -Math.PI / 2; strikeMesh.position.x = 0.18;
  strikeLine.add(strikeMesh);

  // 2. Pen
  const pen = new THREE.Group();
  root.add(pen);
  box(pen, 0.028, 0.34, 0.028, C.teal, 0, 0.04, 0);
  box(pen, 0.018, 0.04, 0.018, C.brass, 0, 0, 0);

  // 3. Printed Sheet ("XƯỞNG ĐÀN AN – THU · Kỹ thuật: An, Duy")
  const printedTex = makeCanvasTex(512, 680, (ctx, w, h) => {
    ctx.fillStyle = '#FDF9F0'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#3B4248'; ctx.lineWidth = 4; ctx.strokeRect(20, 20, w - 40, h - 40);
    ctx.fillStyle = '#4E6E6B'; ctx.fillRect(20, 20, w - 40, 84);
    ctx.fillStyle = '#FAF4E8'; ctx.font = '700 28px -apple-system, Arial, sans-serif'; ctx.fillText('XƯỞNG ĐÀN AN – THU', 44, 72);
    ctx.fillStyle = '#262C31'; ctx.font = '700 26px Georgia, serif'; ctx.fillText('Lịch hẹn: Sáng Thứ Năm', 44, 162);
    ctx.fillStyle = '#554E46'; ctx.font = '500 22px -apple-system, Arial, sans-serif';
    ctx.fillText('Địa điểm: Trường nhạc (Chị Mai)', 44, 212); ctx.fillText('Hạng mục: Xem 4 cây đàn piano cơ', 44, 250);
    ctx.fillStyle = 'rgba(78, 110, 107, 0.16)'; ctx.fillRect(40, 290, w - 80, 96);
    ctx.fillStyle = '#224548'; ctx.font = '700 26px -apple-system, Arial, sans-serif'; ctx.fillText('Kỹ thuật: An, Duy', 58, 348);
    ctx.strokeStyle = '#B8B0A2'; ctx.lineWidth = 2;
    for (let r = 0; r < 4; r++) { ctx.beginPath(); ctx.moveTo(44, 440 + r * 44); ctx.lineTo(w - 44, 440 + r * 44); ctx.stroke(); }
  });
  const printedSheet = new THREE.Group();
  root.add(printedSheet);
  printedSheet.add(new THREE.Mesh(
    new THREE.BoxGeometry(0.54, 0.72, 0.012),
    [
      new THREE.MeshStandardMaterial({color: '#EFE9DC'}), new THREE.MeshStandardMaterial({color: '#EFE9DC'}),
      new THREE.MeshStandardMaterial({color: '#EFE9DC'}), new THREE.MeshStandardMaterial({color: '#EFE9DC'}),
      new THREE.MeshStandardMaterial({map: printedTex, roughness: 0.9}), new THREE.MeshStandardMaterial({color: '#F5EFE2', roughness: 0.9}),
    ]
  ));

  // 4. Financial / Quote Sheet for C05 / C09 / C11 ("BÁO GIÁ 32 TR · LỊCH TIỀN THÁNG 6")
  const quoteTex = makeCanvasTex(512, 680, (ctx, w, h) => {
    ctx.fillStyle = '#FCF8EE'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#3B4248'; ctx.lineWidth = 4; ctx.strokeRect(20, 20, w - 40, h - 40);
    ctx.fillStyle = '#8E5B3E'; ctx.fillRect(20, 20, w - 40, 82);
    ctx.fillStyle = '#FAF4E8'; ctx.font = '700 26px -apple-system, Arial, sans-serif'; ctx.fillText('BÁO GIÁ & LỊCH TIỀN', 44, 70);
    ctx.fillStyle = '#262C31'; ctx.font = '700 24px Georgia, serif'; ctx.fillText('Hợp đồng trường: 32 triệu', 44, 155);
    ctx.fillStyle = '#554E46'; ctx.font = '500 21px -apple-system, Arial, sans-serif';
    ['• Sửa bộ máy 2 cây (xưởng): An', '• Chỉnh 2 cây tại trường: Duy (8 tr)', '• Tồn quỹ 18/6: 6 triệu', '• Dự chi vận hành 22/6: 4 triệu'].forEach((l, i) => ctx.fillText(l, 44, 215 + i * 44));
  });
  const quoteSheet = new THREE.Group();
  root.add(quoteSheet);
  const qMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 1.12), new THREE.MeshStandardMaterial({map: quoteTex, roughness: 0.92}));
  qMesh.rotation.x = -Math.PI / 2;
  quoteSheet.add(qMesh);

  // 5. Phones (hand-locked when used, flat on desk or hidden when unused — NEVER floating!)
  const phoneCamTex = makeCanvasTex(256, 440, (ctx, w, h) => {
    ctx.fillStyle = '#23282D'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#EBDDC4'; ctx.fillRect(24, 62, w - 48, 250);
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3; ctx.strokeRect(38, 78, w - 76, 218);
    ctx.fillStyle = '#4E6E6B'; ctx.fillRect(46, 86, w - 92, 24);
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(w / 2, 375, 28, 0, Math.PI * 2); ctx.fill();
  });
  const phoneAn = new THREE.Group();
  root.add(phoneAn);
  box(phoneAn, 0.24, 0.42, 0.045, C.ink, 0, -0.21, 0);
  const phoneAnScreenMat = new THREE.MeshBasicMaterial({color: '#3A4146'});
  const phoneAnScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.19, 0.34), phoneAnScreenMat);
  phoneAnScreen.position.set(0, 0, 0.027);
  phoneAn.add(phoneAnScreen);

  const phoneDuy = new THREE.Group();
  root.add(phoneDuy);
  box(phoneDuy, 0.24, 0.42, 0.045, '#262C32', 0, -0.21, 0);
  const phoneDuyScreenMat = new THREE.MeshBasicMaterial({color: '#DCE6E5'});
  const phoneDuyScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.19, 0.34), phoneDuyScreenMat);
  phoneDuyScreen.position.set(0, 0, 0.027);
  phoneDuy.add(phoneDuyScreen);

  // 6. Duy's toolbox, notebook ("SỔ BÁO GIÁ · DUY"), and piano practice book ("TẬP PIANO CƠ BẢN")
  const toolBoxDuy = new THREE.Group();
  root.add(toolBoxDuy);
  box(toolBoxDuy, 0.92, 0.52, 0.42, '#4A5D6A', 0, 0, 0);
  box(toolBoxDuy, 0.36, 0.12, 0.08, C.ink, 0, 0.52, 0);

  const notebookTex = makeCanvasTex(320, 420, (ctx, w, h) => {
    ctx.fillStyle = '#334C56'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#E5D8C1'; ctx.fillRect(34, 86, w - 68, 120);
    ctx.fillStyle = '#262C31'; ctx.font = '700 28px Georgia, serif'; ctx.fillText('SỔ BÁO GIÁ', 64, 142);
    ctx.fillStyle = '#4E6E6B'; ctx.font = '600 22px sans-serif'; ctx.fillText('DUY · THỢ ĐÀN', 64, 182);
  });
  const duyNotebook = new THREE.Group();
  root.add(duyNotebook);
  box(duyNotebook, 0.68, 0.06, 0.88, '#334C56', 0, 0, 0);
  const nbTop = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.86), new THREE.MeshStandardMaterial({map: notebookTex, roughness: 0.9}));
  nbTop.rotation.x = -Math.PI / 2; nbTop.position.y = 0.095;
  duyNotebook.add(nbTop);

  const practiceTex = makeCanvasTex(340, 440, (ctx, w, h) => {
    ctx.fillStyle = '#DFCDAE'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#6A4E3A'; ctx.lineWidth = 6; ctx.strokeRect(18, 18, w - 36, h - 36);
    ctx.fillStyle = '#2F353B'; ctx.font = '700 30px Georgia, serif'; ctx.fillText('TẬP PIANO', 78, 150);
    ctx.font = '500 22px sans-serif'; ctx.fillText('CƠ BẢN', 120, 194);
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = '#FAF5E8'; ctx.fillRect(70 + i * 40, 260, 36, 95);
      ctx.strokeStyle = '#2F353B'; ctx.lineWidth = 2; ctx.strokeRect(70 + i * 40, 260, 36, 95);
    }
  });
  const practiceBook = new THREE.Group();
  root.add(practiceBook);
  box(practiceBook, 0.74, 0.08, 0.96, '#DFCDAE', 0, 0, 0);
  const pbTop = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.94), new THREE.MeshStandardMaterial({map: practiceTex, roughness: 0.9}));
  pbTop.rotation.x = -Math.PI / 2; pbTop.position.y = 0.115;
  practiceBook.add(pbTop);

  // =========================================================================
  // 8 CHARACTERS (all v7 expressive!)
  // =========================================================================
  const characters = {
    an: buildCharacter('an', C.teal, 'short', C.skinWarm, '#2F353B', 1.0),
    thu: buildCharacter('thu', C.kraft, 'bun', C.skinLight, '#4A433D', 0.98),
    duy: buildCharacter('duy', C.duyCoat, 'short', C.skinMid, '#343C44', 1.0),
    xeOm: buildCharacter('xe-om', '#525C64', 'helmet', C.skinMid, '#3A3E42', 1.0),
    chiMai: buildCharacter('chi-mai', C.chiMaiCoat, 'bob', C.skinLight, '#3C3535', 0.98),
    coHoa: buildCharacter('co-hoa', C.coHoaCoat, 'low-bun', C.skinLight, '#353D39', 0.98),
    ha: buildCharacter('ha', C.haShirt, 'bob', C.skinLight, '#3B4856', 0.86),
    chiVan: buildCharacter('chi-van', C.chiVanCoat, 'bob', C.skinLight, '#4A403A', 0.98),
  };

  const prov = {source: 'films/ai-giu-lich-hen/source.txt', sha256: '72c6b55f8258b715dfba486450678461d063f35d9c27148e017fad89d1892fd9'};
  const makeDef = (id, kind, anchors) => ({
    id, version: '2.1.0', kind, provenance: prov, coordinates: 'Y_UP_RIGHT_HANDED',
    scale: 1, dependencies: [], variants: ['default'],
    material_ref: 'matte-paper-v7', geometry_ref: 'papercraft-layered-v7',
    compatibility: {runtime: 'phase-02'}, anchors,
  });
  const registry = createRegistry([
    makeDef('an', 'character', {root: [0, 0, 0]}),
    makeDef('thu', 'character', {root: [0, 0, 0]}),
    makeDef('duy', 'character', {root: [0, 0, 0]}),
    makeDef('xe-om', 'character', {root: [0, 0, 0]}),
    makeDef('chi-mai', 'character', {root: [0, 0, 0]}),
    makeDef('co-hoa', 'character', {root: [0, 0, 0]}),
    makeDef('ha', 'character', {root: [0, 0, 0]}),
    makeDef('chi-van', 'character', {root: [0, 0, 0]}),
    makeDef('xuong-dan-an-thu', 'environment', {origin: [0, 0, 0]}),
    makeDef('truong-nhac', 'environment', {origin: [0, 0, 0]}),
    makeDef('nha-chi-van', 'environment', {origin: [0, 0, 0]}),
  ]);

  return {
    root,
    environments,
    xeOmPropGroup,
    samplePiano24m,
    printerLedMat,
    phoneAnScreenMat,
    phoneDuyScreenMat,
    phoneCamTex,
    characters,
    props: {
      scheduleSheet, duyNameLine, strikeLine, pen, printedSheet, quoteSheet,
      phoneAn, phoneDuy, toolBoxDuy, duyNotebook, practiceBook,
    },
    panel,
    registry,
  };
}
