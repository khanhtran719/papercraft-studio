import * as THREE from 'three';
import {makeCard, paperTextures} from 'papercraft/lib/paperkit-3d.js';
import {shade} from 'papercraft/lib/paperkit-2d.js';
import {ellipse, createPaperTools} from '/runtime/assets/paper.mjs';
import {createLayeredRig} from '/runtime/characters/layered-rig.mjs';
import {createRegistry} from '/runtime/assets/registry.mjs';

const DALAT_COLORS = {
  cream: '#EFE6D5',
  ink: '#2D3338',
  pineWood: '#9A6B49',
  pineGreen: '#3F5E52',
  mistBlue: '#7E99A3',
  roofRust: '#8E4E3B',
  hydrangeaBlue: '#7B9BC4',
  hydrangeaLilac: '#9D9EC8',
  skinLight: '#E5BCA0',
  skinWarm: '#D6A481',
  skinMid: '#C79471',
  hairDark: '#262322',
  hairBrown: '#3A2E2A',
  silver: '#B8B4AE',
  brass: '#C9A45C',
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
    DALAT_COLORS.cream, DALAT_COLORS.ink, DALAT_COLORS.pineWood, DALAT_COLORS.pineGreen, DALAT_COLORS.mistBlue,
  ];
  const C = {
    ...DALAT_COLORS,
    cream: palette[0],
    ink: palette[1],
    pineWood: palette[2],
    pineGreen: palette[3],
    mistBlue: palette[4],
  };

  const {card, panel, foldedSides, box} = createPaperTools(
    {THREE, makeCard, paperTextures, shade},
    H,
    {
      seed: 202415,
      texture: {color: '#F7F1E5', seed: 202415, unitsPerTile: 4, normalStrength: 0.24, fibres: 0.17, mottle: 0.006},
      thickness: 0.045,
      edgeWidth: 0.007,
      pxPerUnit: 96,
      normalScale: 0.08,
      tone: 0.007,
      labelColor: C.cream,
      labelInk: C.ink,
    }
  );

  const root = new THREE.Group();
  root.name = 'bon-phong-mot-can-nha-root';
  H.scene.add(root);

  // =========================================================================
  // REUSABLE DA LAT NATURE & FURNITURE HELPERS
  // =========================================================================
  function buildPineTree(parent, x, y, z, scale = 1.0, color = '#38564B') {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.scale.setScalar(scale);
    parent.add(g);
    box(g, 0.36, 2.4, 0.36, '#5D4433', 0, 0, 0);
    // 4 layered conical papercraft tiers
    const tiers = [
      {y0: 1.8, w: 2.3, h: 2.2, col: shade(color, -0.08)},
      {y0: 3.2, w: 1.9, h: 2.1, col: color},
      {y0: 4.5, w: 1.45, h: 1.9, col: shade(color, 0.06)},
      {y0: 5.7, w: 0.95, h: 1.6, col: shade(color, 0.12)},
    ];
    for (const t of tiers) {
      card(g, [[-t.w, 0], [t.w, 0], [0, t.h]], t.col, 0, t.y0, 0.05);
      card(g, [[-t.w * 0.85, 0], [t.w * 0.85, 0], [0, t.h * 0.95]], shade(t.col, -0.10), 0, t.y0, -0.12);
    }
    return g;
  }

  function buildHydrangeaPot(parent, x, y, z, bloomColor = C.hydrangeaBlue, scale = 1.0) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.scale.setScalar(scale);
    parent.add(g);
    box(g, 0.56, 0.48, 0.56, '#A96647', 0, 0, 0);
    box(g, 0.64, 0.10, 0.64, '#B97353', 0, 0.44, 0);
    // Leafy clusters
    card(g, ellipse(0.46, 0.34, 0.04, 14), '#486B51', 0, 0.72, 0.04);
    card(g, ellipse(0.38, 0.28, 0.04, 12), '#3D5D46', -0.16, 0.66, -0.08);
    // Iconic Da Lat hydrangea pom-pom blooms!
    card(g, ellipse(0.22, 0.20, 0, 12), bloomColor, -0.18, 0.96, 0.10);
    card(g, ellipse(0.24, 0.22, 0, 12), shade(bloomColor, 0.09), 0.12, 1.04, 0.12);
    card(g, ellipse(0.18, 0.17, 0, 12), C.hydrangeaLilac, 0.26, 0.86, 0.06);
    return g;
  }

  function buildWoodChair(parent, x, y, z, rotY = 0, woodCol = '#8E5E3D') {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    parent.add(g);
    for (const sx of [-0.34, 0.34]) {
      for (const sz of [-0.32, 0.32]) {
        box(g, 0.09, 1.05, 0.09, shade(woodCol, -0.10), sx, 0, sz);
      }
    }
    box(g, 0.84, 0.11, 0.80, woodCol, 0, 1.05, 0);
    // Backrest posts + slatted Da Lat timber back
    for (const sx of [-0.34, 0.34]) box(g, 0.09, 1.15, 0.09, shade(woodCol, -0.06), sx, 1.16, -0.32);
    box(g, 0.78, 0.22, 0.08, woodCol, 0, 2.02, -0.32);
    box(g, 0.78, 0.14, 0.08, shade(woodCol, 0.05), 0, 1.62, -0.32);
    return g;
  }

  function buildRattanChair(parent, x, y, z, rotY = 0) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    parent.add(g);
    const rattan = '#CFA876';
    for (const sx of [-0.36, 0.36]) {
      for (const sz of [-0.34, 0.34]) {
        box(g, 0.07, 1.02, 0.07, '#A98153', sx, 0, sz);
      }
    }
    box(g, 0.88, 0.10, 0.84, rattan, 0, 1.02, 0);
    box(g, 0.76, 0.10, 0.72, '#F4ECDD', 0, 1.12, 0.02); // cream seat cushion
    // Rounded woven rattan backrest arch
    card(g, ellipse(0.46, 0.48, 0, 18), rattan, 0, 1.56, -0.34, P => {
      P.draw(ctx => {
        ctx.strokeStyle = '#9E7546';
        ctx.lineWidth = 0.025;
        for (let i = -3; i <= 3; i++) {
          ctx.beginPath();
          ctx.moveTo(i * 0.11, -0.38);
          ctx.lineTo(i * 0.11, 0.38);
          ctx.stroke();
        }
      });
    });
    return g;
  }

  // =========================================================================
  // DISTINCT MALE & FEMALE v7 EXPRESSIVE CHARACTER BUILDER
  // =========================================================================
  function buildCharacter({
    id, gender = 'female', coatColor, innerColor = '#F3EBDC', skirtColor = null,
    pantsColor = '#333940', hairStyle = 'ponytail', hairColor = C.hairDark,
    greyStreaks = false, scarfColor = null, apronColor = null, capColor = null,
    skinColor = C.skinLight, scale = 1.0,
  }) {
    const isFem = gender === 'female';
    const g = new THREE.Group();
    g.name = id;
    g.scale.setScalar(scale);
    root.add(g);

    const torso = new THREE.Group();
    g.add(torso);

    // Distinct gender torso polygon (female: tapered waist & softer shoulder; male: broad square shoulders)
    const coat = isFem
      ? [[-0.41, 1.40], [0.41, 1.40], [0.35, 1.92], [0.43, 2.42], [0.25, 2.66], [-0.25, 2.66], [-0.43, 2.42], [-0.35, 1.92]]
      : [[-0.49, 1.42], [0.49, 1.42], [0.54, 2.48], [0.33, 2.70], [-0.33, 2.70], [-0.54, 2.48]];

    const coatBack = P => {
      P.fill(coatColor);
      P.layer([[-0.38, 2.38], [0.38, 2.38], [0.24, 2.60], [-0.24, 2.60]], shade(coatColor, -0.11), {depth: 0.14});
      P.layer([[-0.38, 1.44], [0.38, 1.44], [0.38, 1.52], [-0.38, 1.52]], shade(coatColor, -0.14), {depth: 0.1});
    };

    card(torso, coat, coatColor, 0, 0, 0, P => {
      if (isFem) {
        // Soft open cardigan / knit blouse layers + inner turtleneck/blouse
        P.layer([[-0.18, 1.44], [0.18, 1.44], [0.17, 2.64], [-0.17, 2.64]], innerColor, {depth: 0.16});
        // Cardigan lapels left & right
        P.layer([[-0.41, 1.44], [-0.15, 1.44], [-0.13, 2.60], [-0.39, 2.40]], shade(coatColor, -0.06), {depth: 0.22});
        P.layer([[0.15, 1.44], [0.41, 1.44], [0.39, 2.40], [0.13, 2.60]], shade(coatColor, 0.05), {depth: 0.22});
        // Delicate cardigan buttons or apron
        if (apronColor) {
          P.layer([[-0.35, 1.40], [0.35, 1.40], [0.31, 2.18], [-0.31, 2.18]], apronColor, {depth: 0.26});
          P.layer([[-0.18, 1.56], [0.18, 1.56], [0.18, 1.82], [-0.18, 1.82]], shade(apronColor, -0.10), {depth: 0.28});
          P.layer([[-0.37, 2.08], [0.37, 2.08], [0.37, 2.16], [-0.37, 2.16]], shade(apronColor, -0.18), {depth: 0.29});
        } else {
          P.draw(ctx => {
            ctx.fillStyle = '#EFE6D5';
            for (let i = 0; i < 4; i++) {
              ctx.beginPath();
              ctx.arc(0.18, 1.58 + i * 0.20, 0.022, 0, Math.PI * 2);
              ctx.fill();
            }
          });
        }
        // Soft highland scarf for Me Thu / Quynh
        if (scarfColor) {
          P.layer([[-0.25, 2.58], [0.25, 2.58], [0.28, 2.34], [-0.28, 2.34]], scarfColor, {depth: 0.30});
          P.layer([[0.04, 2.38], [0.23, 2.38], [0.25, 1.92], [0.06, 1.95]], shade(scarfColor, -0.07), {depth: 0.32});
        }
      } else {
        // Male structured jacket / knit vest + shirt collar + chest pocket
        P.layer([[-0.47, 1.48], [-0.18, 1.48], [-0.22, 2.56], [-0.43, 2.44]], shade(coatColor, -0.14), {depth: 0.20});
        P.layer([[-0.03, 1.46], [0.06, 1.46], [0.05, 2.56], [-0.03, 2.56]], shade(coatColor, 0.10), {depth: 0.14});
        // Crisp collared shirt V-neck
        P.layer([[-0.24, 2.68], [0.24, 2.68], [0.0, 2.26]], innerColor, {depth: 0.22});
        P.layer([[-0.24, 2.68], [-0.04, 2.42], [-0.14, 2.36]], shade(innerColor, -0.10), {depth: 0.25});
        P.layer([[0.24, 2.68], [0.04, 2.42], [0.14, 2.36]], shade(innerColor, -0.10), {depth: 0.25});
        // Utility chest pockets for thoSua or jacket pocket for khachNam
        P.layer([[0.17, 2.02], [0.39, 2.02], [0.39, 2.28], [0.17, 2.28]], shade(coatColor, 0.11), {depth: 0.20});
        if (id === 'thoSua') {
          P.layer([[-0.39, 2.02], [-0.17, 2.02], [-0.17, 2.28], [-0.39, 2.28]], shade(coatColor, 0.11), {depth: 0.20});
          P.draw(ctx => {
            ctx.fillStyle = C.brass; ctx.fillRect(0.22, 2.24, 0.035, 0.15);
            ctx.fillStyle = '#EFE6D5'; ctx.fillRect(0.28, 2.24, 0.030, 0.13);
          });
        }
        P.draw(ctx => {
          ctx.fillStyle = shade(coatColor, -0.22);
          for (let i = 0; i < 4; i++) {
            ctx.beginPath();
            ctx.arc(0.01, 1.58 + i * 0.20, 0.024, 0, Math.PI * 2);
            ctx.fill();
          }
        });
      }
    }, null, coatBack);
    card(torso, coat, coatColor, 0, 0, -0.22, coatBack, null, coatBack);
    foldedSides(torso, coat, -0.026, -0.194, shade(coatColor, -0.08));

    // Optional A-line midi skirt for feminine characters (vy, quynh, khachNu) — unmistakable feminine silhouette!
    if (isFem && skirtColor) {
      const skirtPoly = [[-0.39, 1.48], [0.39, 1.48], [0.54, 0.64], [-0.54, 0.64]];
      const skirtDraw = P => {
        P.fill(skirtColor);
        P.layer([[-0.40, 1.40], [0.40, 1.40], [0.40, 1.48], [-0.40, 1.48]], shade(skirtColor, -0.16), {depth: 0.12});
        P.draw(ctx => {
          ctx.strokeStyle = shade(skirtColor, -0.18);
          ctx.lineWidth = 0.018;
          for (const px of [-0.22, 0, 0.22]) {
            ctx.beginPath(); ctx.moveTo(px * 0.72, 1.40); ctx.lineTo(px, 0.66); ctx.stroke();
          }
        });
      };
      card(torso, skirtPoly, skirtColor, 0, 0, 0.025, skirtDraw, null, skirtDraw);
      card(torso, skirtPoly, skirtColor, 0, 0, -0.225, skirtDraw, null, skirtDraw);
      foldedSides(torso, skirtPoly, 0.0, -0.20, shade(skirtColor, -0.10));
    }

    // Legs (slimmer ankle/boots under skirt for women; tailored straight trousers for men & trousers-wearing women)
    const legs = [];
    for (const s of [-1, 1]) {
      const leg = new THREE.Group();
      leg.position.set(s * (isFem ? 0.19 : 0.23), 1.48, -0.035);
      g.add(leg);
      if (isFem && skirtColor) {
        // Slim tights/lower leg + ankle boot
        card(leg, [[-0.11, -0.68], [0.11, -0.68], [0.095, -1.26], [-0.095, -1.26]], '#4E433C');
        card(leg, [[-0.13, -1.22], [0.13, -1.22], [0.19, -1.43], [-0.15, -1.43]], '#3F2D24', 0, 0, 0.05);
      } else {
        const wTop = isFem ? 0.15 : 0.18;
        const wBot = isFem ? 0.125 : 0.155;
        card(leg, [[-wTop, 0], [wTop, 0], [wBot, -1.31], [-wBot, -1.31]], pantsColor);
        card(leg, [[-wBot - 0.03, -1.29], [wBot + 0.02, -1.29], [wBot + 0.09, -1.43], [-wBot - 0.04, -1.43]], C.ink, 0, 0, 0.06);
      }
      legs.push(leg);
    }

    // Neck & Head
    panel(torso, isFem ? 0.22 : 0.28, 0.34, shade(skinColor, -0.06), 0, 2.51, 0.01);
    const head = new THREE.Group();
    head.position.set(0, 2.88, 0.08);
    torso.add(head);

    const rx = isFem ? 0.45 : 0.48;
    const ry = isFem ? 0.54 : 0.56;
    const headOutline = ellipse(rx - 0.01, ry - 0.02, 0.025, 24);
    card(head, headOutline, hairColor, 0, 0.02, -0.21);
    foldedSides(head, headOutline, -0.025, -0.185, shade(skinColor, -0.16));

    // Back flowing hair layers for women (visible from front, 3/4, and back!)
    if (hairStyle === 'ponytail') {
      // Soft shoulder-length flowing back hair + side ponytail sweep
      card(head, [[-0.50, 0.20], [0.50, 0.20], [0.56, -0.62], [0.12, -0.72], [-0.12, -0.72], [-0.56, -0.62]], hairColor, 0, 0, -0.16);
      card(head, [[0.14, 0.26], [0.52, 0.12], [0.64, -0.54], [0.42, -0.74], [0.22, -0.34]], shade(hairColor, -0.08), 0.16, 0.02, -0.24);
      // Hair tie accent (cream ribbon)
      card(head, ellipse(0.11, 0.08, 0, 10), '#EFE6D5', 0.36, 0.18, -0.20);
    } else if (hairStyle === 'long-loose') {
      card(head, [[-0.54, 0.24], [0.54, 0.24], [0.62, -0.66], [0.24, -0.78], [-0.24, -0.78], [-0.62, -0.66]], hairColor, 0, 0, -0.15);
    } else if (hairStyle === 'wavy-bob') {
      card(head, [[-0.54, 0.24], [0.54, 0.24], [0.60, -0.34], [0.44, -0.50], [-0.44, -0.50], [-0.60, -0.34]], hairColor, 0, 0, -0.15);
    } else if (hairStyle === 'low-bun') {
      card(head, ellipse(0.24, 0.23, 0, 16), hairColor, 0.36, -0.08, -0.26);
      card(head, ellipse(0.22, 0.21, 0, 14), hairColor, -0.36, -0.08, -0.26);
    } else if (hairStyle === 'clip-bun') {
      card(head, ellipse(0.24, 0.24, 0, 16), hairColor, 0.34, 0.22, -0.26);
      card(head, [[-0.10, -0.06], [0.10, -0.06], [0.08, 0.08], [-0.08, 0.08]], '#9A6B49', 0.38, 0.22, -0.22);
    }

    // Face front card
    card(head, ellipse(rx, ry, 0.02, 26), skinColor, 0, 0, 0, P => {
      P.layer([[-rx + 0.04, -0.10], [-0.26, -0.36], [0.06, -0.47], [-0.18, -0.47], [-rx + 0.05, -0.32]], shade(skinColor, -0.11), {depth: 0.12});
      P.draw(ctx => {
        ctx.fillStyle = isFem ? 'rgba(218, 120, 108, 0.28)' : 'rgba(195, 124, 100, 0.16)';
        ctx.beginPath();
        ctx.ellipse(-0.23, -0.09, 0.088, 0.048, 0, 0, Math.PI * 2);
        ctx.ellipse(0.23, -0.09, 0.088, 0.048, 0, 0, Math.PI * 2);
        ctx.fill();
      });
    });

    // Ears (+ tiny pearl/gold earrings for women!)
    for (const s of [-1, 1]) {
      card(head, ellipse(0.098, 0.135, 0, 14), shade(skinColor, -0.05), s * (rx - 0.01), -0.02, -0.01);
      if (isFem) {
        const earring = new THREE.Mesh(
          new THREE.CircleGeometry(0.024, 10),
          new THREE.MeshBasicMaterial({color: id === 'vy' || id === 'meThu' ? '#F5EFE2' : C.brass})
        );
        earring.position.set(s * (rx + 0.01), -0.125, 0.03);
        head.add(earring);
      }
    }

    // 3D paper nose
    card(head, [[0.0, 0.065], [0.068, -0.085], [-0.02, -0.105]], shade(skinColor, -0.15), 0.01, -0.01, 0.132);

    // Front Hair / Bangs & Optional Cap
    if (isFem) {
      // Soft parted feminine front bangs framing face cleanly
      const sideDrop = hairStyle === 'wavy-bob' || hairStyle === 'long-loose' ? -0.22 : (hairStyle === 'ponytail' ? -0.08 : 0.04);
      card(head, [
        [-rx - 0.05, sideDrop], [-rx - 0.03, 0.44], [-0.24, 0.62], [0.22, 0.62],
        [rx + 0.03, 0.42], [rx + 0.05, sideDrop], [rx - 0.09, 0.16], [0.16, 0.36],
        [-0.08, 0.24], [-rx + 0.10, 0.26],
      ], hairColor, 0, 0, 0.082, P => {
        P.layer([[-0.30, 0.44], [0.02, 0.56], [0.28, 0.44], [0.0, 0.44]], shade(hairColor, 0.18), {depth: 0.10});
        if (greyStreaks) {
          P.layer([[-0.44, 0.14], [-0.36, 0.36], [-0.26, 0.34], [-0.34, 0.12]], C.silver, {depth: 0.14});
          P.layer([[0.36, 0.14], [0.44, 0.34], [0.34, 0.34], [0.28, 0.12]], C.silver, {depth: 0.14});
        }
      });
    } else {
      // Crisp short male hair with clean sideburns
      card(head, [
        [-0.49, 0.06], [-0.49, 0.47], [-0.24, 0.64], [0.22, 0.63], [0.48, 0.42],
        [0.48, 0.06], [0.38, 0.14], [0.26, 0.34], [-0.08, 0.28], [-0.34, 0.35], [-0.40, 0.14],
      ], hairColor, 0, 0, 0.082, P => {
        P.layer([[-0.34, 0.44], [-0.10, 0.56], [0.24, 0.52], [0.34, 0.40], [-0.04, 0.43]], shade(hairColor, 0.18), {depth: 0.10});
        if (greyStreaks) {
          P.layer([[-0.48, 0.08], [-0.48, 0.30], [-0.38, 0.28], [-0.39, 0.08]], C.silver, {depth: 0.15});
          P.layer([[0.38, 0.08], [0.48, 0.08], [0.48, 0.28], [0.38, 0.28]], C.silver, {depth: 0.15});
        }
      });
      if (capColor) {
        // Practical technician work cap
        card(head, [[-0.50, 0.32], [-0.44, 0.64], [0.0, 0.74], [0.44, 0.64], [0.50, 0.32]], capColor, 0, 0.04, 0.11);
        box(head, 0.88, 0.06, 0.34, shade(capColor, -0.14), 0.02, 0.34, 0.22);
      }
    }

    // Catchlight 2-axis eyes + delicate feminine outer lashes + clean blinks + asymmetric brows
    const eyes = [];
    const eyelids = [];
    const brows = [];
    const browBaseY = 0.205;
    for (const s of [-1, 1]) {
      const eye = new THREE.Group();
      eye.position.set(s * 0.175, 0.062, 0.105);
      head.add(eye);
      card(eye, ellipse(0.082, isFem ? 0.062 : 0.056, 0, 16), '#FAF6ED');
      if (isFem) {
        // Subtle feminine upper lash accent on outer edge
        card(eye, [[-0.082, 0.036], [0.082, 0.036], [s * 0.105, 0.064], [s * 0.065, 0.056], [-0.075, 0.052]], '#1D2227', 0, 0.01, 0.046);
      }
      const pupilGroup = new THREE.Group();
      pupilGroup.position.set(0, 0, 0.036);
      eye.add(pupilGroup);
      card(pupilGroup, ellipse(0.034, 0.044, 0, 14), '#1D2227');
      const catchlight = new THREE.Mesh(
        new THREE.CircleGeometry(0.011, 10),
        new THREE.MeshBasicMaterial({color: '#FFFFFF'})
      );
      catchlight.position.set(0.012, 0.015, 0.028);
      pupilGroup.add(catchlight);
      eyes.push(pupilGroup);

      const lid = new THREE.Mesh(
        new THREE.PlaneGeometry(0.168, 0.118),
        new THREE.MeshStandardMaterial({color: shade(skinColor, -0.05), roughness: 0.96})
      );
      lid.position.set(0, 0.125, 0.068);
      lid.visible = false;
      eye.add(lid);
      eyelids.push(lid);

      const browH = isFem ? 0.026 : 0.040;
      const brow = card(head, [[-0.086, 0], [0.086, 0], [0.076, browH], [-0.076, browH + 0.006]], hairColor, s * 0.175, browBaseY, 0.135);
      brows.push(brow);
    }

    // Subtle mature moustache for Bo
    if (id === 'bo') {
      card(head, [[-0.14, -0.02], [-0.04, 0.025], [0.04, 0.025], [0.14, -0.02], [0.10, -0.045], [-0.10, -0.045]], '#5D5A56', 0.01, -0.175, 0.126);
    }

    // 5 paper replacement mouths (refined v7 slim horizontal 'talk')
    const lipColor = isFem ? '#9C544D' : '#74483A';
    const mouthNeutral = card(head, [[-0.090, 0.008], [0.090, 0.008], [0.080, -0.014], [-0.080, -0.014]], lipColor, 0.01, -0.245, 0.118);
    const mouthSmile = card(head, [[-0.115, 0.015], [0, -0.030], [0.115, 0.020], [0.090, -0.024], [0, -0.062], [-0.090, -0.030]], lipColor, 0.01, -0.238, 0.118);
    const mouthTalk = card(head, ellipse(0.068, 0.024, 0, 14), '#4A2B24', 0.01, -0.248, 0.120);
    const mouthConcern = card(head, [[-0.100, -0.022], [-0.02, 0.012], [0.07, 0.014], [0.105, -0.012], [0.07, -0.015], [-0.02, -0.013]], lipColor, 0.01, -0.250, 0.118);
    const mouthPursed = card(head, [[-0.060, 0.010], [0.060, 0.010], [0.050, -0.018], [-0.050, -0.018]], lipColor, 0.01, -0.250, 0.118);
    const mouths = {neutral: mouthNeutral, smile: mouthSmile, talk: mouthTalk, concern: mouthConcern, pursed: mouthPursed};

    // Arms & sculpted thumb hands
    const arms = {};
    const shX = isFem ? 0.42 : 0.49;
    const armW = isFem ? 0.12 : 0.145;
    for (const s of [-1, 1]) {
      const shoulder = new THREE.Vector3(s * shX, 2.40, 0.035);
      const upper = new THREE.Group();
      const fore = new THREE.Group();
      g.add(upper, fore);
      card(upper, [[-armW, 0], [armW, 0], [armW * 0.86, 0.70], [-armW * 0.86, 0.70]], shade(coatColor, -0.05), 0, 0, 0);
      card(fore, [[-armW * 0.80, 0], [armW * 0.80, 0], [armW * 0.68, 0.68], [-armW * 0.68, 0.68]], shade(coatColor, -0.10), 0, 0, 0, P => {
        P.layer([[-armW * 0.72, 0.57], [armW * 0.72, 0.57], [armW * 0.68, 0.68], [-armW * 0.68, 0.68]], shade(coatColor, 0.14), {depth: 0.12});
      });
      const handPts = s === 1
        ? [[-0.095, -0.145], [0.095, -0.145], [0.125, 0.01], [0.085, 0.145], [-0.055, 0.135], [-0.145, 0.04], [-0.155, -0.03]]
        : [[-0.095, -0.145], [0.095, -0.145], [0.155, -0.03], [0.145, 0.04], [0.055, 0.135], [-0.085, 0.145], [-0.125, 0.01]];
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
          left: [-shX - 0.07, 1.12, 0.14], right: [shX + 0.07, 1.12, 0.14],
          headYaw: 0, headTilt: 0, gaze: 0, concern: 0, smile: 0.55, stride: 0,
        },
      }
    );

    function setExpression({
      blink = 0, squint = 0, gazeX = 0, gazeY = 0,
      mouthShape = 'smile', browTiltL = 0, browTiltR = 0, browLiftL = 0, browLiftR = 0,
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
    return {id, gender, g, head, torso, arms, pose, arm, anchor, setExpression};
  }

  // Warm Da Lat interior/exterior lamps
  H.lamp(-2.0, 5.8, 3.0, 1.45, 18);
  H.lamp(4.0, 5.6, 2.2, 1.35, 16);
  H.lamp(-5.0, 5.2, -1.5, 1.20, 15);
  H.lamp(0.5, 6.2, -7.5, 1.30, 18);

  // =========================================================================
  // AUTHENTIC ĐÀ LẠT HOMESTAY DECOR HELPERS (Rugs, Pendant Lamps, Art, Vines, Fairy Lights, Encaustic Tiles!)
  // =========================================================================
  function buildWovenRug(parent, x, z, w, d, primary = '#C8A882', accent = '#8B4E3B') {
    const tex = makeCanvasTex(512, 320, (ctx, cw, ch) => {
      ctx.fillStyle = primary; ctx.fillRect(0, 0, cw, ch);
      ctx.fillStyle = '#EFE6D5'; ctx.fillRect(18, 18, cw - 36, ch - 36);
      ctx.fillStyle = primary; ctx.fillRect(34, 34, cw - 68, ch - 68);
      // Warm highland kilim geometric bands
      ctx.fillStyle = accent;
      ctx.fillRect(34, 62, cw - 68, 22);
      ctx.fillRect(34, ch - 84, cw - 68, 22);
      ctx.fillStyle = '#3F5E52';
      for (let i = 0; i < 8; i++) {
        const cx = 64 + i * 54;
        ctx.beginPath();
        ctx.moveTo(cx, ch / 2 - 28); ctx.lineTo(cx + 22, ch / 2);
        ctx.lineTo(cx, ch / 2 + 28); ctx.lineTo(cx - 22, ch / 2);
        ctx.closePath(); ctx.fill();
      }
      // Subtle woven thread lines
      ctx.strokeStyle = 'rgba(70, 52, 36, 0.14)'; ctx.lineWidth = 2;
      for (let y = 10; y < ch; y += 12) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(cw, y); ctx.stroke(); }
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({map: tex, roughness: 0.96}));
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, 0.045, z);
    parent.add(m);
    return m;
  }

  function buildPendantLamp(parent, x, y, z, cordH = 2.0) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    parent.add(g);
    box(g, 0.04, cordH, 0.04, '#3A322C', 0, 0.35, 0);
    // Woven rattan shade tiers
    box(g, 0.56, 0.16, 0.56, '#C89B62', 0, 0.24, 0);
    box(g, 0.86, 0.24, 0.86, '#D6AA72', 0, 0.04, 0);
    // Warm glowing Edison bulb underneath
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 12, 10),
      new THREE.MeshBasicMaterial({color: '#FFE9A8'})
    );
    bulb.position.set(0, 0.02, 0);
    g.add(bulb);
    return g;
  }

  function buildFramedArt(parent, x, y, z, rotY = 0, w = 1.35, h = 1.7, motif = 'pines') {
    const tex = makeCanvasTex(360, 440, (ctx, cw, ch) => {
      ctx.fillStyle = '#FAF5EA'; ctx.fillRect(0, 0, cw, ch);
      ctx.strokeStyle = '#754B30'; ctx.lineWidth = 18; ctx.strokeRect(9, 9, cw - 18, ch - 18);
      if (motif === 'pines') {
        ctx.fillStyle = '#D9E6E8'; ctx.fillRect(34, 34, cw - 68, ch - 68);
        ctx.fillStyle = '#8AA8A0';
        ctx.beginPath(); ctx.moveTo(34, ch - 130); ctx.lineTo(140, 175); ctx.lineTo(250, 225); ctx.lineTo(cw - 34, 160); ctx.lineTo(cw - 34, ch - 34); ctx.lineTo(34, ch - 34); ctx.fill();
        ctx.fillStyle = '#3A584C';
        for (const px of [95, 165, 240]) {
          ctx.beginPath(); ctx.moveTo(px - 36, ch - 55); ctx.lineTo(px, 195); ctx.lineTo(px + 36, ch - 55); ctx.fill();
        }
        ctx.fillStyle = '#F5DFAA'; ctx.beginPath(); ctx.arc(255, 105, 28, 0, Math.PI * 2); ctx.fill();
      } else {
        // Botanical fern / hydrangea watercolor
        ctx.fillStyle = '#F5EFE2'; ctx.fillRect(34, 34, cw - 68, ch - 68);
        ctx.strokeStyle = '#3F5E52'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(cw / 2, ch - 60); ctx.quadraticCurveTo(cw / 2 - 15, ch / 2, cw / 2 + 12, 95); ctx.stroke();
        ctx.fillStyle = '#5B7E65';
        for (let i = 0; i < 6; i++) {
          ctx.beginPath(); ctx.ellipse(cw / 2 - 34, 145 + i * 38, 28, 12, -0.45, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.ellipse(cw / 2 + 34, 130 + i * 38, 28, 12, 0.45, 0, Math.PI * 2); ctx.fill();
        }
      }
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({map: tex, roughness: 0.9}));
    m.position.set(x, y, z);
    m.rotation.y = rotY;
    parent.add(m);
    return m;
  }

  function buildIndoorPlant(parent, x, y, z, scale = 1.0) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.scale.setScalar(scale);
    parent.add(g);
    box(g, 0.54, 0.62, 0.54, '#D9CCB8', 0, 0, 0); // woven basket/ceramic planter
    box(g, 0.58, 0.10, 0.58, '#A97852', 0, 0.54, 0);
    const leaves = [
      [-0.24, 1.15, 0.08, 0.35, 0.52, '#3D6149'],
      [0.26, 1.25, 0.05, 0.32, 0.48, '#4D7458'],
      [0.0, 1.48, -0.04, 0.30, 0.54, '#365842'],
      [-0.14, 0.92, 0.14, 0.28, 0.36, '#5A8163'],
    ];
    for (const [lx, ly, lz, rx, ry, col] of leaves) {
      card(g, ellipse(rx, ry, 0.03, 12), col, lx, ly, lz);
    }
    return g;
  }

  function buildStringLights(parent, x0, x1, y0, sag, z, count = 11) {
    const g = new THREE.Group();
    parent.add(g);
    for (let i = 0; i < count; i++) {
      const u = i / Math.max(1, count - 1);
      const x = x0 + (x1 - x0) * u;
      const y = y0 - Math.sin(u * Math.PI) * sag;
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 10, 8),
        new THREE.MeshBasicMaterial({color: '#FFECA8'})
      );
      bulb.position.set(x, y, z);
      g.add(bulb);
      if (i < count - 1) {
        const u2 = (i + 1) / Math.max(1, count - 1);
        const x2 = x0 + (x1 - x0) * u2;
        const y2 = y0 - Math.sin(u2 * Math.PI) * sag;
        const wire = new THREE.Mesh(
          new THREE.BoxGeometry(Math.hypot(x2 - x, y2 - y), 0.025, 0.025),
          new THREE.MeshBasicMaterial({color: '#2F2A26'})
        );
        wire.position.set((x + x2) / 2, (y + y2) / 2 + 0.08, z);
        wire.rotation.z = Math.atan2(y2 - y, x2 - x);
        g.add(wire);
      }
    }
    return g;
  }

  function buildYellowDaisies(parent, x, y, z, scale = 1.0) {
    // Iconic Da Lat wild sunflowers (`hoa dã quỳ`) & daisies!
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.scale.setScalar(scale);
    parent.add(g);
    card(g, ellipse(0.62, 0.44, 0.04, 14), '#3F6349', 0, 0.55, 0);
    for (const [fx, fy, fz] of [[-0.32, 0.85, 0.12], [0.05, 0.98, 0.14], [0.34, 0.80, 0.10], [-0.12, 0.68, 0.16]]) {
      card(g, ellipse(0.16, 0.16, 0, 10), '#E6B945', fx, fy, fz);
      card(g, ellipse(0.06, 0.06, 0, 8), '#6C4726', fx, fy, fz + 0.03);
    }
    return g;
  }

  function buildNeighborHouse(parent, x, y, z, rotY, {w = 7.2, h = 5.4, d = 5.2, wallCol = '#EAE0C8', roofCol = '#7E4D3B', shutterCol = '#476A61', twoStory = false} = {}) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    parent.add(g);
    const totalH = twoStory ? h * 1.45 : h;
    box(g, w, totalH, d, wallCol, 0, 0, 0);
    // Pitched hip/gable roof
    const rL = box(g, w * 0.64, 0.24, d + 0.9, roofCol, -w * 0.26, totalH + 1.15, 0);
    rL.rotation.z = 0.44;
    const rR = box(g, w * 0.64, 0.24, d + 0.9, roofCol, w * 0.26, totalH + 1.15, 0);
    rR.rotation.z = -0.44;
    card(g, [[-w * 0.50, 0], [w * 0.50, 0], [0, 2.2]], shade(wallCol, -0.06), 0, totalH, d * 0.50 + 0.02);
    // Classic Da Lat shuttered windows (front & side)
    const floors = twoStory ? [1.7, 5.0] : [1.8];
    for (const fy of floors) {
      for (const wx of [-w * 0.26, w * 0.26]) {
        box(g, 1.15, 1.35, 0.12, '#5E4230', wx, fy, d * 0.50 + 0.02);
        const wGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 1.12), new THREE.MeshBasicMaterial({color: '#F5E4BA'}));
        wGlow.position.set(wx, fy + 0.67, d * 0.50 + 0.11);
        g.add(wGlow);
        // Classic green/blue wooden louver shutters flanking window!
        box(g, 0.34, 1.35, 0.08, shutterCol, wx - 0.74, fy, d * 0.50 + 0.04);
        box(g, 0.34, 1.35, 0.08, shutterCol, wx + 0.74, fy, d * 0.50 + 0.04);
      }
    }
    if (twoStory) {
      // Neighbor 2nd-floor mini-balcony + railing
      box(g, w * 0.72, 0.16, 1.1, '#7D5438', 0, 4.45, d * 0.50 + 0.55);
      box(g, w * 0.72, 0.08, 0.08, '#5E3D28', 0, 5.45, d * 0.50 + 1.05);
    }
    // Low perimeter yard fence
    box(g, w + 1.4, 0.95, 0.16, '#C8BEB0', 0, 0, d * 0.50 + 1.6);
    return g;
  }

  // =========================================================================
  // ENVIRONMENT 1: Nhà Homestay 2 Tầng Đà Lạt trên Con Ngõ Dốc & Xóm Hàng Xóm (`hien-vuon-ngo`)
  // =========================================================================
  const envHien = new THREE.Group();
  envHien.name = 'hien-vuon-ngo';
  root.add(envHien);

  // Broad sloping hillside base ground
  panel(envHien, 180, 180, '#7E906E', 0, -0.35, 10).rotation.x = -Math.PI / 2;

  // ELEVATED HOMESTAY TERRACE (`nền nhà trên đồi` at y = 1.6) + CLASSIC DA LAT STONE RETAINING WALL (`kè đá chẻ`)!
  const terraceTex = makeCanvasTex(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#8F877B'; ctx.fillRect(0, 0, w, h);
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 10; c++) {
        const x = c * 54 + (r % 2) * 26 - 10;
        const y = r * 44;
        ctx.fillStyle = (r + c) % 3 === 0 ? '#7D766B' : ((r + c) % 2 === 0 ? '#9C9487' : '#8A8276');
        ctx.fillRect(x + 2, y + 2, 48, 38);
        ctx.strokeStyle = '#5E584F'; ctx.lineWidth = 3; ctx.strokeRect(x + 2, y + 2, 48, 38);
      }
    }
  });
  // Elevated lawn yard on top of stone terrace (y = 1.6)
  box(envHien, 18.8, 1.95, 16.5, '#738764', -3.6, -0.35, -3.2);
  // Textured stone retaining walls facing front (z=5.06) & facing the sloped alley (x=5.82)
  const frontWall = new THREE.Mesh(new THREE.PlaneGeometry(18.8, 1.95), new THREE.MeshStandardMaterial({map: terraceTex, roughness: 0.94}));
  frontWall.position.set(-3.6, 0.62, 5.08);
  envHien.add(frontWall);
  const sideWall = new THREE.Mesh(new THREE.PlaneGeometry(16.5, 1.95), new THREE.MeshStandardMaterial({map: terraceTex, roughness: 0.94}));
  sideWall.position.set(5.84, 0.62, -3.2);
  sideWall.rotation.y = Math.PI / 2;
  envHien.add(sideWall);

  // REAL UPHILL DA LAT COBBLESTONE ALLEY (`CON NGÕ DỐC` climbing from z=+16 y=0.0 up to z=-14 y=3.6!)
  const alleyTex = makeCanvasTex(512, 1024, (ctx, w, h) => {
    ctx.fillStyle = '#9D968B'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#B4ADA2'; ctx.fillRect(0, 0, 34, h); ctx.fillRect(w - 34, 0, 34, h);
    ctx.strokeStyle = 'rgba(72,66,58,0.28)'; ctx.lineWidth = 3;
    for (let y = 0; y < h; y += 44) {
      ctx.beginPath(); ctx.moveTo(34, y); ctx.lineTo(w - 34, y); ctx.stroke();
      for (let x = 34; x < w - 34; x += 68) {
        ctx.beginPath(); ctx.moveTo(x + (y % 88 === 0 ? 0 : 34), y); ctx.lineTo(x + (y % 88 === 0 ? 0 : 34), y + 44); ctx.stroke();
      }
    }
  });
  const alleyGroup = new THREE.Group();
  alleyGroup.position.set(8.8, 1.75, 1.0);
  alleyGroup.rotation.x = 0.125; // genuine ~7.2° uphill Da Lat slope!
  envHien.add(alleyGroup);
  const alleySurface = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 32),
    new THREE.MeshStandardMaterial({map: alleyTex, roughness: 0.95})
  );
  alleySurface.rotation.x = -Math.PI / 2;
  alleyGroup.add(alleySurface);
  // Low stone curbs flanking both sides of the uphill alley
  box(alleyGroup, 0.34, 0.34, 32, '#857E73', -2.75, 0, 0);
  box(alleyGroup, 0.34, 0.34, 32, '#857E73', 2.75, 0, 0);
  // Concrete drainage gutter strips & utility pole along the slope
  box(envHien, 0.26, 7.6, 0.26, '#6E6962', 11.4, 0.4, 5.4);
  box(envHien, 1.55, 0.12, 0.12, '#5C5750', 11.4, 7.2, 5.4);
  box(envHien, 0.34, 0.42, 0.34, '#FFE8A3', 10.6, 6.8, 5.4); // warm alley streetlight!
  box(envHien, 0.26, 7.6, 0.26, '#6E6962', 11.4, 2.2, -9.5);

  // Welcoming stone steps & timber homestay gate connecting the uphill alley (x=6.0, z=2.2, y=1.6) to yard!
  for (let s = 0; s < 5; s++) {
    box(envHien, 1.25, 0.10, 0.72, '#C2B9A9', 5.1 - s * 0.78, 1.60, 2.6 - s * 0.45);
  }
  // Wooden archway gate at top of alley entry!
  box(envHien, 0.32, 3.4, 0.32, '#6A442C', 5.65, 1.60, 1.45);
  box(envHien, 0.32, 3.4, 0.32, '#6A442C', 5.65, 1.60, 3.85);
  box(envHien, 0.44, 0.24, 3.1, '#583723', 5.65, 4.95, 2.65);
  box(envHien, 0.40, 0.48, 0.40, '#FFE7A3', 5.65, 3.7, 3.85); // warm gate lantern!

  // Misty Da Lat sky + layered pine-mountain ridges (wrapping both rear & right-side views!)
  panel(envHien, 140, 52, '#C8DCE0', 0, -2, -32.0);
  panel(envHien, 120, 52, '#C8DCE0', 36.0, -2, 0).rotation.y = -Math.PI / 2;
  panel(envHien, 120, 52, '#C8DCE0', -36.0, -2, 0).rotation.y = Math.PI / 2;
  card(envHien, [[-56, 0], [-32, 16], [-12, 12], [8, 19], [28, 14], [56, 17], [56, 0]], '#8FA9A3', 0, 0, -26.0);
  card(envHien, [[-54, 0], [-26, 12], [-6, 14], [14, 11], [34, 15], [54, 0]], '#618076', 0, 0, -21.0);
  const sideHill = card(envHien, [[-45, 0], [-20, 13], [0, 10], [22, 15], [45, 0]], '#7D9991', 30.0, 0, 0);
  sideHill.rotation.y = -Math.PI / 2;

  // STEPPED DA LAT HILLSIDE NEIGHBORHOOD (`hàng xóm xung quanh trên triền dốc`)!
  buildNeighborHouse(envHien, -17.8, 2.1, -6.5, 0.24, {w: 7.4, h: 4.8, d: 5.4, wallCol: '#EFE2C2', roofCol: '#95533E', shutterCol: '#3F655B', twoStory: true});
  buildNeighborHouse(envHien, -16.2, 0.8, 6.2, 0.38, {w: 6.2, h: 4.2, d: 4.8, wallCol: '#E5DDD0', roofCol: '#5B6F7B', shutterCol: '#7B543C', twoStory: false});
  buildNeighborHouse(envHien, 17.5, 1.6, -2.5, -0.22, {w: 7.4, h: 4.7, d: 5.4, wallCol: '#E8E2D4', roofCol: '#546E7A', shutterCol: '#4E6B5E', twoStory: true});
  buildNeighborHouse(envHien, 17.2, -0.2, 10.5, -0.34, {w: 6.4, h: 4.2, d: 4.8, wallCol: '#EFE4CE', roofCol: '#8C523D', shutterCol: '#5A736A', twoStory: false});
  buildNeighborHouse(envHien, 12.2, 3.6, -15.5, -0.10, {w: 6.8, h: 4.4, d: 4.8, wallCol: '#E2E6E2', roofCol: '#7D4A39', shutterCol: '#426056', twoStory: false});

  // Layered Da Lat pine trees framing the neighborhood & hills
  const pines = [
    [-12.5, 1.8, -14.5, 1.75, '#2D483E'], [-7.8, 2.0, -15.2, 1.95, '#37554A'], [-1.8, 2.2, -15.6, 1.70, '#2E4C41'],
    [5.2, 2.4, -15.0, 1.85, '#37554A'], [19.0, 2.2, -12.5, 1.75, '#2C463C'], [-22.5, 2.2, -11.5, 1.8, '#3A584C'],
    [-11.8, 1.6, -1.5, 1.25, '#3E5E51'], [12.8, 1.4, 3.8, 1.20, '#365448'], [-11.5, 0.5, 9.5, 1.15, '#426356'],
  ];
  for (const [px, py, pz, sc, col] of pines) buildPineTree(envHien, px, py, pz, sc, col);

  // =========================================================================
  // TRUE 2-STORY DA LAT FAMILY HOMESTAY ("Nhà Bốn Phòng" at y = 1.60 terrace!)
  // =========================================================================
  const house = new THREE.Group();
  house.position.set(-2.2, 1.60, -4.8);
  envHien.add(house);

  // --- TẦNG 1 (Ground Floor: Family living room, kitchen, wide wooden porch & string lights) ---
  box(house, 12.8, 4.1, 5.8, C.cream, 0, 0.44, -2.9);
  box(house, 12.9, 1.25, 5.88, '#9F714D', 0, 0.44, -2.9); // warm pine lower siding
  // Wide warm wooden porch deck (`hiên gỗ tầng 1`)
  box(house, 13.8, 0.46, 3.6, '#8B5D3C', 0, 0, 1.8);
  box(house, 2.8, 0.24, 0.72, '#754C30', 3.4, 0, 3.92); // wooden porch steps
  // Ground-floor double French glass living-room doors & bay window with flower box
  box(house, 2.65, 3.25, 0.14, '#5E3B25', -3.4, 0.46, 0.04);
  const gfDoorGlow = new THREE.Mesh(new THREE.PlaneGeometry(2.32, 2.95), new THREE.MeshBasicMaterial({color: '#FFEBB5'}));
  gfDoorGlow.position.set(-3.4, 2.08, 0.15);
  house.add(gfDoorGlow);
  box(house, 0.08, 3.00, 0.05, '#5E3B25', -3.4, 0.56, 0.17);
  for (const hy of [1.45, 2.45]) box(house, 2.38, 0.07, 0.05, '#5E3B25', -3.4, hy, 0.17);

  box(house, 2.55, 1.90, 0.14, '#5E3B25', 0.2, 1.68, 0.04);
  const gfBayGlow = new THREE.Mesh(new THREE.PlaneGeometry(2.28, 1.62), new THREE.MeshBasicMaterial({color: '#FFE5A4'}));
  gfBayGlow.position.set(0.2, 2.62, 0.15);
  house.add(gfBayGlow);
  for (const mx of [-0.55, 0.2, 0.95]) box(house, 0.06, 1.66, 0.05, '#5E3B25', mx, 1.78, 0.17);
  box(house, 2.32, 0.06, 0.05, '#5E3B25', 0.2, 2.60, 0.17);
  box(house, 2.25, 0.32, 0.36, '#7A4F33', 0.2, 1.36, 0.24);
  for (const fx of [-0.45, 0.2, 0.85]) card(house, ellipse(0.22, 0.18, 0, 10), '#E6B945', fx, 1.80, 0.32);

  // Ground-floor garden room glass door (right side)
  box(house, 1.55, 3.15, 0.14, '#5E3B25', 3.6, 0.46, 0.04);
  const gfSideGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 2.00), new THREE.MeshBasicMaterial({color: '#FCE3A2'}));
  gfSideGlow.position.set(3.6, 2.38, 0.15);
  house.add(gfSideGlow);
  box(house, 1.22, 0.06, 0.05, '#5E3B25', 3.6, 2.38, 0.17);
  box(house, 0.06, 2.04, 0.05, '#5E3B25', 3.6, 1.36, 0.17);

  // Porch timber posts supporting 2nd-floor balcony + climbing vines + Edison string lights!
  for (const px of [-6.4, -2.2, 2.2, 6.4]) {
    box(house, 0.22, 4.18, 0.22, '#6A4329', px, 0.46, 3.45);
  }
  box(house, 13.6, 0.24, 3.7, '#7D5134', 0, 4.52, 1.80); // 2nd-floor balcony slab!
  for (let v = 0; v < 8; v++) {
    card(house, ellipse(0.42, 0.26, 0.04, 12), v % 2 === 0 ? '#42684D' : '#537C5D', -6.0 + v * 1.1, 4.46 - (v % 2) * 0.14, 3.62);
  }
  buildStringLights(house, -6.3, 2.1, 4.28, 0.48, 3.62, 10);
  buildStringLights(house, 2.2, 6.3, 4.28, 0.36, 3.62, 6);

  // Cozy ground-floor porch lounge (woven rug, rattan chairs, timber table, teapot)
  buildWovenRug(house, -2.4, 1.85, 3.8, 2.2, '#C9AC87', '#3F5E52');
  box(house, 1.45, 0.10, 1.15, '#7D5134', -2.4, 1.45, 1.85);
  for (const sx of [-0.52, 0.52]) for (const sz of [-0.40, 0.40]) box(house, 0.09, 1.02, 0.09, '#5F3B24', -2.4 + sx, 0.46, 1.85 + sz);
  box(house, 0.28, 0.24, 0.28, '#EFE6D5', -2.52, 1.55, 1.85);
  buildRattanChair(house, -4.05, 0.46, 1.90, 1.15);
  buildRattanChair(house, -0.75, 0.46, 1.90, -1.15);
  // Porch railing on left half (right half open to garden steps)
  box(house, 8.6, 0.10, 0.12, '#734A2E', -2.1, 1.62, 3.45);
  for (let r = 0; r < 10; r++) box(house, 0.07, 1.15, 0.07, '#946543', -6.0 + r * 0.86, 0.46, 3.45);

  // --- TẦNG 2 (Full 2nd Floor: Timber siding, 3 upstairs homestay balcony doors, flower boxes & pitched terracotta roof!) ---
  box(house, 12.8, 3.85, 5.6, '#A8764F', 0, 4.54, -2.8); // rich warm Da Lat pine timber upper floor!
  box(house, 12.9, 0.20, 5.7, '#6B442A', 0, 4.54, -2.8);
  // 2nd-floor balcony posts + full wooden balustrade + hydrangea flower boxes!
  for (const px of [-6.4, -2.2, 2.2, 6.4]) {
    box(house, 0.18, 3.75, 0.18, '#6A4329', px, 4.76, 3.45);
  }
  box(house, 13.0, 0.12, 0.14, '#6A4329', 0, 5.95, 3.45);
  for (let r = 0; r < 16; r++) box(house, 0.07, 1.18, 0.07, '#9A6B49', -6.1 + r * 0.81, 4.76, 3.45);
  // Hanging balcony flower boxes with blue & lilac hydrangeas!
  for (const bx of [-4.3, 0.0, 4.3]) {
    box(house, 2.0, 0.34, 0.38, '#7A4F33', bx, 5.72, 3.68);
    for (const dx of [-0.6, 0, 0.6]) {
      card(house, ellipse(0.24, 0.20, 0, 10), dx === 0 ? C.hydrangeaLilac : C.hydrangeaBlue, bx + dx, 6.20, 3.76);
    }
  }
  // 3 warm glowing upstairs homestay room glass doors/windows on 2nd floor!
  for (const ux of [-4.1, 0.0, 4.1]) {
    box(house, 2.05, 2.85, 0.14, '#5A3823', ux, 4.76, 0.02);
    const upGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.74, 2.52), new THREE.MeshBasicMaterial({color: '#FFE8AD'}));
    upGlow.position.set(ux, 6.18, 0.14);
    house.add(upGlow);
    box(house, 0.07, 2.56, 0.05, '#5A3823', ux, 4.90, 0.16);
    for (const hy of [5.65, 6.55]) box(house, 1.78, 0.06, 0.05, '#5A3823', ux, hy, 0.16);
    // Warm brass wall sconce lantern beside each room door
    box(house, 0.22, 0.32, 0.22, '#FFEBA8', ux + 1.28, 6.75, 0.14);
  }

  // Classic Da Lat 2-Story Pitched Terracotta Roof overhanging the entire 2nd-floor balcony (tucked cleanly under ridge!)
  card(house, [[-6.5, 0], [6.5, 0], [0, 2.55]], '#875738', 0, 8.38, 0.02);
  card(house, [[-6.5, 0], [6.5, 0], [0, 2.55]], '#72492F', 0, 8.38, -5.58);
  const topRoofFront = box(house, 14.8, 0.30, 5.8, C.roofRust, 0, 9.75, 0.95);
  topRoofFront.rotation.x = 0.42;
  const topRoofBack = box(house, 14.8, 0.30, 5.8, shade(C.roofRust, -0.08), 0, 9.75, -4.45);
  topRoofBack.rotation.x = -0.42;
  box(house, 14.8, 0.28, 0.38, '#6B3829', 0, 11.05, -1.75); // roof ridge beam
  // Small charming Da Lat brick chimney
  box(house, 0.95, 2.2, 0.95, '#965A46', -4.2, 9.6, -2.8);
  box(house, 1.15, 0.18, 1.15, '#7A4636', -4.2, 11.75, -2.8);

  // Tasteful wooden homestay signboard mounted cleanly on 2nd-floor balcony fascia (`"Nhà Bốn Phòng"`)
  const signTex = makeCanvasTex(512, 160, (ctx, w, h) => {
    ctx.fillStyle = '#533522'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#E8D6B7'; ctx.lineWidth = 6; ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = '#FAF4E6'; ctx.font = 'italic 700 40px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('Nhà Bốn Phòng', w / 2, 74);
    ctx.fillStyle = '#DBC49E'; ctx.font = '600 21px sans-serif';
    ctx.fillText('HOMESTAY GIA ĐÌNH · ĐÀ LẠT', w / 2, 118);
  });
  const signMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 0.90), new THREE.MeshStandardMaterial({map: signTex, roughness: 0.88}));
  signMesh.position.set(4.3, 4.92, 3.74);
  house.add(signMesh);

  // Mom's lush Da Lat garden on the y=1.60 terrace in front of porch!
  box(envHien, 5.0, 0.48, 2.1, '#785035', -7.2, 1.60, 2.2);
  box(envHien, 4.7, 0.10, 1.8, '#544032', -7.2, 2.04, 2.2);
  for (let k = 0; k < 5; k++) {
    card(envHien, ellipse(0.54, 0.42, 0.05, 12), k % 2 === 0 ? '#4B7053' : '#587E5F', -8.8 + k * 0.82, 2.42, 2.2 + (k % 2) * 0.3);
  }
  buildHydrangeaPot(envHien, -3.5, 1.60, 1.6, C.hydrangeaBlue, 1.25);
  buildHydrangeaPot(envHien, -2.1, 1.60, 2.2, C.hydrangeaLilac, 1.10);
  buildHydrangeaPot(envHien, 4.1, 1.60, 0.2, C.hydrangeaBlue, 1.15);
  buildYellowDaisies(envHien, -10.5, 1.60, 1.5, 1.2);
  buildYellowDaisies(envHien, 4.5, 1.60, 3.6, 1.05);
  // Wooden front yard picket fence along stone retaining wall edge
  for (let f = 0; f < 14; f++) {
    box(envHien, 0.12, 0.88, 0.08, '#E6DDCB', -11.4 + f * 1.18, 1.60, 4.88);
  }
  box(envHien, 15.8, 0.09, 0.08, '#DCD1BC', -3.6, 2.22, 4.88);
  // Suitcase on the sloped alley for guest pulling luggage uphill!
  const alleySuitcase = new THREE.Group();
  alleySuitcase.position.set(7.9, 1.16, 6.4);
  alleySuitcase.rotation.set(0.12, -0.25, 0);
  envHien.add(alleySuitcase);
  box(alleySuitcase, 0.72, 1.05, 0.38, '#536A76', 0, 0.08, 0);
  box(alleySuitcase, 0.32, 0.46, 0.05, C.ink, 0, 1.13, 0);

  // =========================================================================
  // ENVIRONMENT 2: Phòng khách & bếp chung homestay ấm cúng (`bep-phong-khach`)
  // =========================================================================
  const envBep = new THREE.Group();
  envBep.name = 'bep-phong-khach';
  root.add(envBep);

  panel(envBep, 120, 120, '#C5B095', 0, 0, 10).rotation.x = -Math.PI / 2;
  panel(envBep, 20, 14, '#B5895E', 0, 0.02, 0.5).rotation.x = -Math.PI / 2; // honey pine wood floor
  // Warm cream plaster walls + Da Lat pine wood wainscoting (`ốp gỗ chân tường`)!
  panel(envBep, 5.2, 7.6, C.cream, -7.2, 0, -5.8);
  panel(envBep, 8.6, 7.6, C.cream, 5.5, 0, -5.8);
  panel(envBep, 5.8, 2.0, C.cream, -1.7, 5.6, -5.8);
  panel(envBep, 5.8, 1.7, C.cream, -1.7, 0, -5.8);
  // Timber wainscoting along all interior walls!
  box(envBep, 19.2, 1.65, 0.12, '#A1744F', 0, 0, -5.74);
  box(envBep, 0.12, 1.65, 16.0, '#9B6E4A', -9.52, 0, 1.0);
  box(envBep, 0.12, 1.65, 16.0, '#9B6E4A', 9.52, 0, 1.0);

  // Big sunlit Da Lat timber lattice window + sheer linen curtains + pine canopy outside!
  box(envBep, 5.9, 0.20, 0.24, '#6F472D', -1.7, 1.7, -5.72);
  box(envBep, 5.9, 0.20, 0.24, '#6F472D', -1.7, 5.5, -5.72);
  for (const wx of [-4.6, -1.7, 1.2]) box(envBep, 0.18, 3.9, 0.24, '#6F472D', wx, 1.7, -5.72);
  box(envBep, 5.8, 0.10, 0.14, '#6F472D', -1.7, 3.6, -5.70);
  // Draped linen curtains framing the window!
  box(envBep, 0.72, 4.3, 0.14, '#F1E9DC', -4.55, 1.45, -5.50);
  box(envBep, 0.72, 4.3, 0.14, '#F1E9DC', 1.15, 1.45, -5.50);

  panel(envBep, 28, 14, '#CDE0E4', -1.5, 0, -14.0);
  buildPineTree(envBep, -4.2, 0, -10.5, 1.15, '#3A584D');
  buildPineTree(envBep, -0.8, 0, -11.2, 1.35, '#2E493F');
  buildPineTree(envBep, 2.4, 0, -10.2, 1.10, '#46685B');
  panel(envBep, 16, 7.6, shade(C.cream, -0.03), -9.6, 0, 1.0).rotation.y = Math.PI / 2;
  panel(envBep, 16, 7.6, shade(C.cream, -0.04), 9.6, 0, 1.0).rotation.y = -Math.PI / 2;
  for (const bz of [-3.5, 0.0, 3.5]) box(envBep, 19.2, 0.26, 0.28, '#7A4F33', 0, 7.1, bz);

  // Woven Kilim Rug under family dining table + Hanging Woven Rattan Pendant Lamps!
  buildWovenRug(envBep, -2.4, -0.6, 6.2, 4.4, '#D2B590', '#8E4E3B');
  buildPendantLamp(envBep, -2.4, 5.15, -0.6, 2.1);
  buildPendantLamp(envBep, 4.2, 5.25, 1.3, 2.0);

  // Framed Da Lat pine watercolor & botanical prints + cozy wooden bookshelf on left!
  buildFramedArt(envBep, -7.2, 4.15, -5.70, 0, 1.45, 1.85, 'pines');
  buildFramedArt(envBep, 9.44, 4.15, 2.55, -Math.PI / 2, 1.35, 1.75, 'botanical');
  // Warm wooden homestay bookshelf with colorful books & trailing plant (left back corner)
  box(envBep, 2.2, 3.8, 0.72, '#7D5134', -7.8, 0, -5.2);
  for (let row = 0; row < 3; row++) {
    for (let b = 0; b < 5; b++) {
      const bCols = ['#3F5E52', '#B56E55', '#E5D8C1', '#5D7484', '#C9A45C'];
      box(envBep, 0.24, 0.62, 0.45, bCols[(row + b) % bCols.length], -8.45 + b * 0.34, 0.8 + row * 1.02, -5.12);
    }
  }
  buildIndoorPlant(envBep, -6.1, 0, -4.85, 1.15);

  // Family dining table (warm sunlight + vase of hydrangeas + tea tray + wooden chairs!)
  const diningTable = new THREE.Group();
  diningTable.position.set(-2.4, 0, -0.6);
  envBep.add(diningTable);
  for (const sx of [-1.7, 1.7]) for (const sz of [-0.95, 0.95]) box(diningTable, 0.16, 1.82, 0.16, '#754B30', sx, 0, sz);
  box(diningTable, 4.0, 0.14, 2.3, C.pineWood, 0, 1.82, 0);
  // Woven table runner across dining table!
  box(diningTable, 3.8, 0.03, 0.62, '#E8DEC9', 0, 1.96, 0);
  box(diningTable, 0.28, 0.42, 0.28, '#EAE2D2', -1.28, 1.98, -0.25);
  card(diningTable, ellipse(0.28, 0.24, 0, 12), C.hydrangeaBlue, -1.28, 2.57, -0.20);
  card(diningTable, ellipse(0.22, 0.20, 0, 12), '#F8F4EA', -1.10, 2.68, -0.17);
  box(diningTable, 0.85, 0.06, 0.56, '#7F5538', 0.95, 1.98, 0.22);
  box(diningTable, 0.26, 0.24, 0.26, '#EFE6D5', 0.78, 2.04, 0.22);
  box(diningTable, 0.14, 0.14, 0.14, '#EFE6D5', 1.15, 2.04, 0.28);
  buildWoodChair(envBep, -2.4, 0, -2.2, 0.0);
  buildWoodChair(envBep, -4.8, 0, -0.6, 1.55);
  buildWoodChair(envBep, -2.4, 0, 1.1, Math.PI);

  // Shared Kitchen along back-right with AUTHENTIC DA LAT ENCAUSTIC TILE BACKSPLASH (`gạch bông`)!
  const tileTex = makeCanvasTex(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#EFE8DA'; ctx.fillRect(0, 0, w, h);
    const sz = 64;
    for (let y = 0; y < h; y += sz) {
      for (let x = 0; x < w; x += sz) {
        ctx.strokeStyle = '#C9BFA9'; ctx.lineWidth = 2; ctx.strokeRect(x, y, sz, sz);
        ctx.fillStyle = ((x / sz + y / sz) % 2 === 0) ? '#3F5E52' : '#9A6B49';
        ctx.beginPath();
        ctx.moveTo(x + sz / 2, y + 10); ctx.lineTo(x + sz - 10, y + sz / 2);
        ctx.lineTo(x + sz / 2, y + sz - 10); ctx.lineTo(x + 10, y + sz / 2);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#EFE8DA'; ctx.beginPath(); ctx.arc(x + sz / 2, y + sz / 2, 8, 0, Math.PI * 2); ctx.fill();
      }
    }
  });
  const tileMesh = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 1.95), new THREE.MeshStandardMaterial({map: tileTex, roughness: 0.85}));
  tileMesh.position.set(4.6, 3.12, -5.70);
  envBep.add(tileMesh);

  box(envBep, 5.2, 2.05, 1.45, '#8A5D3E', 4.6, 0, -4.95);
  box(envBep, 5.4, 0.12, 1.55, '#F0E8DA', 4.6, 2.05, -4.95);
  box(envBep, 0.48, 0.42, 0.42, '#D7DCE0', 3.1, 2.17, -4.85); // kettle
  box(envBep, 0.42, 0.34, 0.42, '#A85E45', 4.4, 2.17, -4.85); // ceramic crock
  box(envBep, 3.4, 0.12, 0.46, '#7C5134', 4.6, 4.18, -5.45); // open wooden kitchen shelf
  for (let d = 0; d < 5; d++) box(envBep, 0.24, 0.32, 0.24, d % 2 === 0 ? '#F5EFE2' : '#7E99A3', 3.4 + d * 0.45, 4.30, -5.42);
  card(envBep, ellipse(0.32, 0.26, 0, 10), '#4B7255', 5.8, 4.45, -5.32); // trailing shelf plant!
  box(envBep, 1.55, 3.95, 1.45, '#6C8A80', 8.15, 0, -4.95); // retro sage-green homestay fridge!

  // Vy's Reception & Reconciliation Desk + Readable Wall Calendar `"LỊCH 4 PHÒNG · 2024"`
  const vyDesk = new THREE.Group();
  vyDesk.position.set(4.2, 0, 1.4);
  vyDesk.rotation.y = -0.32;
  envBep.add(vyDesk);
  for (const sx of [-1.45, 1.45]) for (const sz of [-0.68, 0.68]) box(vyDesk, 0.14, 1.82, 0.14, '#6F482F', sx, 0, sz);
  box(vyDesk, 3.4, 0.14, 1.7, C.pineWood, 0, 1.82, 0);
  box(vyDesk, 0.32, 0.10, 0.32, '#5C4434', 1.25, 1.96, -0.45);
  box(vyDesk, 0.06, 0.56, 0.06, C.brass, 1.25, 2.06, -0.45);
  box(vyDesk, 0.44, 0.32, 0.44, '#FFE5A3', 1.25, 2.55, -0.45);
  buildIndoorPlant(envBep, 7.6, 0, 1.2, 1.05);

  const CHAPTER_CAL_DATA = {
    c01: {title: 'LỊCH 4 PHÒNG · ĐÀ LẠT 2024', mode: 'c01'},
    c02: {title: 'LỊCH THÁNG 3 · TUẦN T2–T5 TRỐNG', mode: 'c02'},
    c03: {title: 'LỊCH THÁNG 3 · 28 ĐÊM / 4 PHÒNG', mode: 'c03'},
    c04: {title: 'LỊCH THÁNG 4 · QUỲNH Ở 5 ĐÊM', mode: 'c04'},
    c05: {title: 'LỊCH THÁNG 7 · KHÓA P1 (12 ĐÊM)', mode: 'c05'},
    c06: {title: 'LỊCH THU · GIỮ PHẦN GIA ĐÌNH', mode: 'c06'},
    c07: {title: 'LỊCH NĂM SAU · KHÓA 3 NGÀY CẢ NHÀ', mode: 'c07'},
  };

  function buildCalTex(cid) {
    const info = CHAPTER_CAL_DATA[cid] || CHAPTER_CAL_DATA.c01;
    return makeCanvasTex(768, 512, (ctx, w, h) => {
      ctx.fillStyle = '#FCF8EE'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#754B30'; ctx.lineWidth = 14; ctx.strokeRect(7, 7, w - 14, h - 14);
      ctx.fillStyle = cid === 'c05' ? '#8E4E3B' : '#3F5E52'; ctx.fillRect(14, 14, w - 28, 76);
      ctx.fillStyle = '#FAF4E8'; ctx.font = '700 30px sans-serif';
      ctx.fillText(info.title, 34, 62);
      const rows = ['P1 (Vườn)', 'P2 (Hiên)', 'P3 (Sáng)', 'P4 (Góc)'];
      const cols = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
      const gx = 165, gy = 135, cw = (w - 195) / 7, rh = 82;
      ctx.font = '700 22px sans-serif';
      cols.forEach((c, i) => { ctx.fillStyle = '#2D3338'; ctx.fillText(c, gx + i * cw + 24, 122); });
      rows.forEach((r, ri) => {
        const y = gy + ri * rh;
        ctx.fillStyle = '#2D3338'; ctx.font = '700 22px sans-serif'; ctx.fillText(r, 28, y + 48);
        for (let ci = 0; ci < 7; ci++) {
          const x = gx + ci * cw;
          let fill = '#F6F1E5';
          let tag = '';
          if (cid === 'c02') {
            if (ci >= 4) fill = '#9AC0AE';
            else { fill = '#FAF6EC'; if (ri === 1 && ci === 1) tag = 'TRỐNG'; }
          } else if (cid === 'c03') {
            if (ci >= 5 && ri < 3) fill = '#9AC0AE';
            if (ri === 1 && ci === 2) { fill = '#D9B98A'; tag = '350k'; }
          } else if (cid === 'c04') {
            if (ci >= 5) fill = '#9AC0AE';
            if (ri === 2 && ci <= 4) { fill = '#6E95A8'; if (ci === 2) tag = '5 ĐÊM'; }
          } else if (cid === 'c05') {
            if (ri === 0) { fill = '#C97B63'; if (ci === 2) tag = 'KHÓA'; }
            else if (ci >= 4) fill = '#9AC0AE';
          } else if (cid === 'c06') {
            if (ci >= 4 && ri !== 1) fill = '#9AC0AE';
            if (ri === 3 && ci <= 2) fill = '#8EAAB8';
          } else if (cid === 'c07') {
            if (ci >= 1 && ci <= 3) { fill = '#D4B06A'; if (ci === 2 && ri === 1) tag = 'NHÀ'; }
            else if (ci >= 5) fill = '#9AC0AE';
          } else {
            if (ci >= 4) fill = '#9AC0AE';
            if (ri === 2 && ci <= 4) fill = '#9CB4C2';
            if (ri === 0 && ci === 1) fill = '#D4A592';
          }
          ctx.fillStyle = fill; ctx.fillRect(x + 3, y + 3, cw - 6, rh - 6);
          ctx.strokeStyle = '#B8AEA0'; ctx.lineWidth = 2; ctx.strokeRect(x, y, cw, rh);
          if (tag) {
            ctx.fillStyle = '#23282D'; ctx.font = '700 15px sans-serif';
            ctx.fillText(tag, x + 10, y + 48);
          }
        }
      });
    });
  }

  const calTextures = {};
  const calMat = new THREE.MeshStandardMaterial({map: (calTextures.c01 = buildCalTex('c01')), roughness: 0.9});
  const calMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 2.3), calMat);
  calMesh.position.set(9.42, 4.15, -1.35);
  calMesh.rotation.y = -Math.PI / 2;
  envBep.add(calMesh);

  const CHAPTER_LEDGER_DATA = {
    c01: {
      header: 'SỔ VỐN & ĐỐI SOÁT',
      lead: 'Tích lũy: 340 triệu',
      lines: ['• Vốn kinh doanh: 260 tr', '• Giữ riêng an toàn: 80 tr', '• Sửa & sắm 4 phòng: 180 tr', '• Quỹ đệm vận hành: 80 tr'],
      foot1: '✗ Bữa sáng (không hứa)',
      foot2: '✗ Bồn tắm → ưu tiên điện nước',
    },
    c02: {
      header: 'ĐỐI SOÁT THÁNG 2 (TẾT)',
      lead: 'Tiền phòng: > 45 triệu',
      lines: ['• Đã bán: 76 đêm phòng', '• Trừ: phí kênh, điện, giặt', '• Tách riêng: dự phòng thuế', '• Chưa tính công chờ khuya'],
      foot1: '→ Mở lịch tháng 3:',
      foot2: 'Thứ 2 – Thứ 5: CHƯA CÓ KHÁCH',
    },
    c03: {
      header: 'ĐỐI SOÁT THÁNG 3',
      lead: 'Hạ giá: 500k → 350k/đêm',
      lines: ['• Trừ phí kênh, thuế, giặt', '• Còn góp chi cố định: ~180k', '• Cuối tháng: 28 đêm · >12 tr', '• Thiếu chi tháng → lấy quỹ đệm'],
      foot1: '✗ Cất biển giảm giá chung',
      foot2: '→ Tìm đúng chuyến đi phù hợp',
    },
    c04: {
      header: 'GÓI Ở DÀI NGÀY (T4–T6)',
      lead: 'Quỳnh: 5 đêm liên tiếp',
      lines: ['• Đổi ghế chắc · Chuyển bàn', '• Báo rõ giờ sinh hoạt chung', '• 1 lượt đón · 1 lượt tháo ga', '• T5–T6: thêm khách 3–4 đêm'],
      foot1: '✓ Giữ nguyên giá cuối tuần',
      foot2: '✓ Chị Dung cố định lịch giặt',
    },
    c05: {
      header: 'CHI SỬA PHÒNG ẨM (T7)',
      lead: 'Khóa P1 sát vườn: 12 đêm',
      lines: ['• Sửa đường nước thấm: 12 tr', '• Thiết bị kiểm soát ẩm: 8 tr', '• Tiền chuyển thành vật liệu', '• Tháng 7 thiếu → bù từ tháng khá'],
      foot1: '✗ Hủy mua bàn ghế chụp ảnh',
      foot2: '✓ Tự ngủ kiểm phòng trước mở bán',
    },
    c06: {
      header: 'CHÍNH SÁCH & RANH GIỚI',
      lead: 'Tách 2 lựa chọn đặt phòng',
      lines: ['• Giá thấp hơn: hủy chặt', '• Giá cao hơn: đổi/hủy linh hoạt', '• Thuê nguyên căn: TỪ CHỐI', '• Giữ nguyên phần của bố mẹ'],
      foot1: '✓ Đối chiếu thực thu từng kênh',
      foot2: '✓ Không hứa dịch vụ ngoài tầm',
    },
    c07: {
      header: 'TỔNG KẾT NĂM ĐẦU',
      lead: 'Tiền phòng cả năm: ~300 tr',
      lines: ['• Sau chi, sửa & thuế: > 90 tr', '• Rút sinh hoạt cả năm: 60 tr', '• Quỹ vận hành còn: ~100 tr', '• (Chưa tính công & hao mòn)'],
      foot1: '✓ Khóa 3 ngày lịch năm sau',
      foot2: '→ Cả nhà cùng đi thăm cô',
    },
  };

  function buildLedgerTex(cid) {
    const d = CHAPTER_LEDGER_DATA[cid] || CHAPTER_LEDGER_DATA.c01;
    return makeCanvasTex(480, 600, (ctx, w, h) => {
      ctx.fillStyle = '#FCF7EB'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#3F5E52'; ctx.lineWidth = 12; ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.fillStyle = cid === 'c05' ? '#8E4E3B' : '#3F5E52'; ctx.fillRect(16, 16, w - 32, 86);
      ctx.fillStyle = '#FAF4E8'; ctx.font = '700 28px sans-serif'; ctx.fillText(d.header, 38, 70);
      ctx.fillStyle = '#2D3338'; ctx.font = '700 26px Georgia, serif'; ctx.fillText(d.lead, 38, 160);
      ctx.fillStyle = '#4B5258'; ctx.font = '600 21px sans-serif';
      d.lines.forEach((l, i) => ctx.fillText(l, 38, 222 + i * 52));
      ctx.strokeStyle = '#9A6B49'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(38, 446); ctx.lineTo(w - 38, 446); ctx.stroke();
      ctx.fillStyle = '#8E4E3B'; ctx.font = '700 21px sans-serif';
      ctx.fillText(d.foot1, 38, 502);
      ctx.fillText(d.foot2, 38, 542);
    });
  }

  const ledgerTextures = {};
  const ledgerMat = new THREE.MeshStandardMaterial({map: (ledgerTextures.c01 = buildLedgerTex('c01')), roughness: 0.9});
  const vyLedger = new THREE.Group();
  vyLedger.position.set(-0.25, 1.97, 0.05);
  vyDesk.add(vyLedger);
  box(vyLedger, 0.88, 0.06, 1.12, '#3F5E52', 0, 0, 0);
  const vlTop = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 1.10), ledgerMat);
  vlTop.rotation.x = -Math.PI / 2; vlTop.position.y = 0.095;
  vyLedger.add(vlTop);

  let activePropChapter = 'c01';
  function setChapterProps(cid) {
    if (!cid || cid === activePropChapter) return;
    activePropChapter = cid;
    if (!calTextures[cid]) calTextures[cid] = buildCalTex(cid);
    if (!ledgerTextures[cid]) ledgerTextures[cid] = buildLedgerTex(cid);
    calMat.map = calTextures[cid]; calMat.needsUpdate = true;
    ledgerMat.map = ledgerTextures[cid]; ledgerMat.needsUpdate = true;
  }

  // =========================================================================
  // ENVIRONMENT 3: Phòng ngủ boutique homestay Đà Lạt (`phong-ngu-homestay`)
  // =========================================================================
  const envPhong = new THREE.Group();
  envPhong.name = 'phong-ngu-homestay';
  root.add(envPhong);

  panel(envPhong, 120, 120, '#C8B69F', 0, 0, 10).rotation.x = -Math.PI / 2;
  panel(envPhong, 16, 12, '#B68A5E', 0, 0.02, 0.5).rotation.x = -Math.PI / 2;
  // Warm cream plaster + pine wainscoting
  panel(envPhong, 6.4, 7.4, C.cream, -4.8, 0, -5.2);
  panel(envPhong, 5.2, 7.4, C.cream, 5.4, 0, -5.2);
  panel(envPhong, 4.4, 2.0, C.cream, 0.6, 5.4, -5.2);
  panel(envPhong, 4.4, 1.6, C.cream, 0.6, 0, -5.2);
  box(envPhong, 16.0, 1.55, 0.12, '#9E714C', 0, 0, -5.14);
  // Vertical Pine Wood Slat Accent Wall (`vách lam gỗ đầu giường`) behind the bed!
  for (let s = 0; s < 14; s++) {
    box(envPhong, 0.18, 5.2, 0.12, s % 2 === 0 ? '#A4754F' : '#966844', -6.8 + s * 0.34, 1.55, -5.10);
  }
  // Floating timber headboard shelf + framed mountain watercolor + mini candle & plant!
  box(envPhong, 3.8, 0.12, 0.42, '#7B4F32', -4.6, 3.45, -4.88);
  buildFramedArt(envPhong, -5.3, 4.42, -5.00, 0, 1.15, 1.45, 'pines');
  buildFramedArt(envPhong, -3.7, 4.35, -5.00, 0, 0.98, 1.30, 'botanical');
  box(envPhong, 0.22, 0.28, 0.22, '#F6EFE0', -2.9, 3.57, -4.85);
  card(envPhong, ellipse(0.24, 0.22, 0, 10), '#4B7255', -2.9, 3.98, -4.82);

  // Tall wooden French window + sheer linen curtains + pine canopy outside!
  box(envPhong, 4.5, 0.18, 0.22, '#6F472D', 0.6, 1.6, -5.12);
  box(envPhong, 4.5, 0.18, 0.22, '#6F472D', 0.6, 5.35, -5.12);
  for (const wx of [-1.6, 0.6, 2.8]) box(envPhong, 0.16, 3.8, 0.22, '#6F472D', wx, 1.6, -5.12);
  box(envPhong, 4.4, 0.08, 0.12, '#6F472D', 0.6, 3.5, -5.10);
  box(envPhong, 0.74, 4.3, 0.14, '#F1E9DC', -1.55, 1.35, -4.88);
  box(envPhong, 0.74, 4.3, 0.14, '#F1E9DC', 2.75, 1.35, -4.88);
  panel(envPhong, 24, 14, '#CDE0E4', 0.6, 0, -13.0);
  buildPineTree(envPhong, -0.8, 0, -9.8, 1.25, '#3C5C4F');
  buildPineTree(envPhong, 2.4, 0, -10.5, 1.35, '#2E493F');

  panel(envPhong, 14, 7.4, shade(C.cream, -0.03), -8.0, 0, 0.5).rotation.y = Math.PI / 2;
  panel(envPhong, 14, 7.4, shade(C.cream, -0.04), 8.0, 0, 0.5).rotation.y = -Math.PI / 2;

  // Woven bedroom rug + Hanging Rattan Pendant Lamp over bedside + Potted Monstera!
  buildWovenRug(envPhong, -3.2, 0.2, 5.4, 4.4, '#D6BFA0', '#A85E45');
  buildPendantLamp(envPhong, -2.0, 4.55, -2.6, 2.4);
  buildIndoorPlant(envPhong, -6.9, 0, -1.6, 1.25);

  // Cozy Layered Homestay Bed (slatted pine headboard + white duvet + chunky terracotta throw + 3 layered cushions!)
  const bed = new THREE.Group();
  bed.position.set(-4.3, 0, -2.1);
  envPhong.add(bed);
  box(bed, 3.7, 2.45, 0.18, '#7F5336', 0, 0, -2.05);
  box(bed, 3.7, 0.72, 4.2, '#9A6B49', 0, 0, 0);
  box(bed, 3.5, 0.46, 4.0, '#FAF6EE', 0, 0.72, 0.04);
  box(bed, 3.54, 0.16, 1.45, '#B26146', 0, 1.15, 1.12); // rich terracotta woven throw!
  box(bed, 3.54, 0.08, 0.36, '#DFC8A6', 0, 1.26, 0.65); // cream knit accent band
  box(bed, 1.30, 0.28, 0.68, '#F4EDE0', -0.80, 1.16, -1.42);
  box(bed, 1.30, 0.28, 0.68, '#F4EDE0', 0.80, 1.16, -1.42);
  box(bed, 0.95, 0.26, 0.42, '#4E6E6B', 0, 1.22, -0.95); // pine-green accent lumbar pillow!

  // Bedside table + warm glowing ceramic lamp + wall outlet
  box(envPhong, 0.95, 1.25, 0.85, '#8A5B3B', -1.85, 0, -3.55);
  box(envPhong, 0.28, 0.36, 0.28, '#DFD4C0', -1.85, 1.25, -3.55);
  box(envPhong, 0.44, 0.28, 0.44, '#FFE49C', -1.85, 1.61, -3.55);
  box(envPhong, 0.28, 0.22, 0.04, '#E8E3D8', -1.25, 1.05, -5.06);

  // Wooden blanket/towel ladder leaning on right wall (classic boutique homestay touch!)
  const ladder = new THREE.Group();
  ladder.position.set(5.6, 0, -4.55);
  ladder.rotation.x = -0.18;
  envPhong.add(ladder);
  for (const lx of [-0.45, 0.45]) box(ladder, 0.08, 3.6, 0.08, '#85583A', lx, 0, 0);
  for (const ly of [0.8, 1.6, 2.4, 3.1]) box(ladder, 0.96, 0.07, 0.07, '#9A6B49', 0, ly, 0);
  box(ladder, 0.68, 0.56, 0.14, '#E8DFCE', 0, 2.0, 0.04); // folded cream linen towel

  // Window-side wooden work desk + open laptop + rattan chair & sturdy wooden chair (C04!)
  const workDesk = new THREE.Group();
  workDesk.position.set(1.8, 0, -2.5);
  envPhong.add(workDesk);
  for (const sx of [-1.45, 1.45]) for (const sz of [-0.65, 0.65]) box(workDesk, 0.13, 1.80, 0.13, '#754C30', sx, 0, sz);
  box(workDesk, 3.3, 0.13, 1.55, C.pineWood, 0, 1.80, 0);
  box(workDesk, 0.92, 0.05, 0.64, '#3D444C', -0.25, 1.93, 0.05);
  const lapScreen = box(workDesk, 0.90, 0.62, 0.04, '#353C43', -0.25, 1.98, -0.26);
  lapScreen.rotation.x = -0.18;
  const lapDisp = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.52), new THREE.MeshBasicMaterial({color: '#DCE7EA'}));
  lapDisp.position.set(-0.25, 2.28, -0.22);
  lapDisp.rotation.x = -0.18;
  workDesk.add(lapDisp);
  box(workDesk, 0.22, 0.26, 0.22, '#EAE0CF', 0.72, 1.93, 0.12);
  box(workDesk, 0.24, 0.34, 0.24, '#E5DCCB', 1.15, 1.93, -0.28);
  card(workDesk, ellipse(0.22, 0.18, 0, 10), C.hydrangeaBlue, 1.15, 2.40, -0.24);

  buildWoodChair(envPhong, 1.55, 0, -1.55, Math.PI);
  buildRattanChair(envPhong, 4.45, 0, -1.65, -0.75);

  const suitcase = new THREE.Group();
  suitcase.position.set(5.4, 0, 1.4);
  suitcase.rotation.y = -0.45;
  envPhong.add(suitcase);
  box(suitcase, 0.92, 1.38, 0.48, '#536A76', 0, 0.08, 0);
  box(suitcase, 0.40, 0.52, 0.06, C.ink, 0, 1.46, 0);

  // =========================================================================
  // ENVIRONMENT 4: Phòng homestay sát vườn mùa mưa tháng 7 đang sửa chống ẩm (`phong-sat-vuon-am` — C05)
  // =========================================================================
  const envAm = new THREE.Group();
  envAm.name = 'phong-sat-vuon-am';
  root.add(envAm);

  panel(envAm, 120, 120, '#A5A29B', 0, 0, 10).rotation.x = -Math.PI / 2;
  panel(envAm, 16, 12, '#9E7956', 0, 0.02, 0.5).rotation.x = -Math.PI / 2;

  // Same homestay room architecture with organic creeping moisture stain along garden-facing wall!
  const dampWallTex = makeCanvasTex(1024, 512, (ctx, w, h) => {
    ctx.fillStyle = '#E6DEC9'; ctx.fillRect(0, 0, w, h);
    const g1 = ctx.createRadialGradient(w * 0.28, h * 0.94, 30, w * 0.28, h * 0.80, 310);
    g1.addColorStop(0, 'rgba(58, 58, 48, 0.88)');
    g1.addColorStop(0.50, 'rgba(92, 90, 76, 0.56)');
    g1.addColorStop(1, 'rgba(230, 222, 201, 0)');
    ctx.fillStyle = g1; ctx.fillRect(0, h * 0.28, w, h * 0.72);
    const g2 = ctx.createRadialGradient(w * 0.56, h * 0.96, 20, w * 0.54, h * 0.84, 240);
    g2.addColorStop(0, 'rgba(54, 58, 50, 0.82)');
    g2.addColorStop(0.55, 'rgba(88, 92, 80, 0.44)');
    g2.addColorStop(1, 'rgba(230, 222, 201, 0)');
    ctx.fillStyle = g2; ctx.fillRect(0, h * 0.35, w, h * 0.65);
    ctx.strokeStyle = 'rgba(72, 68, 60, 0.36)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(w * 0.24, h * 0.72); ctx.lineTo(w * 0.34, h * 0.84); ctx.lineTo(w * 0.42, h * 0.78); ctx.stroke();
  });
  const dampWall = new THREE.Mesh(new THREE.PlaneGeometry(10.0, 7.4), new THREE.MeshStandardMaterial({map: dampWallTex, roughness: 0.95}));
  dampWall.position.set(-3.0, 3.7, -5.18);
  envAm.add(dampWall);

  // Remaining wood slat trim on upper-left wall + hanging rattan lamp so it reads as THE SAME cozy homestay room!
  for (let s = 0; s < 6; s++) box(envAm, 0.16, 4.8, 0.10, '#8E6444', -7.2 + s * 0.34, 1.8, -5.12);
  buildPendantLamp(envAm, -2.5, 4.95, -2.0, 2.2);

  // Rainy garden French window with pulled-back linen curtains & rain-streaked glass!
  panel(envAm, 2.2, 7.4, '#E5DCCA', 6.9, 0, -5.2);
  panel(envAm, 3.8, 2.0, '#E5DCCA', 3.9, 5.4, -5.2);
  panel(envAm, 3.8, 1.6, '#E5DCCA', 3.9, 0, -5.2);
  box(envAm, 3.9, 0.18, 0.22, '#6A472F', 3.9, 1.6, -5.14);
  box(envAm, 3.9, 0.18, 0.22, '#6A472F', 3.9, 5.35, -5.14);
  for (const wx of [2.0, 3.9, 5.8]) box(envAm, 0.16, 3.8, 0.22, '#6A472F', wx, 1.6, -5.14);
  box(envAm, 0.62, 4.2, 0.12, '#DFD6C5', 1.95, 1.35, -4.92);
  box(envAm, 0.62, 4.2, 0.12, '#DFD6C5', 5.85, 1.35, -4.92);
  panel(envAm, 20, 14, '#9FB2BA', 3.9, 0, -12.5);
  buildPineTree(envAm, 2.6, 0, -9.2, 1.2, '#2B443B');
  buildPineTree(envAm, 5.2, 0, -9.6, 1.35, '#243B33');
  const rainTex = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(235, 245, 250, 0.52)'; ctx.lineWidth = 2;
    for (let i = 0; i < 42; i++) {
      const rx = (i * 37) % w, ry = (i * 53) % h;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 8, ry + 26); ctx.stroke();
    }
  });
  const rainGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(3.6, 3.6),
    new THREE.MeshBasicMaterial({map: rainTex, transparent: true, opacity: 0.78})
  );
  rainGlass.position.set(3.9, 3.5, -5.06);
  envAm.add(rainGlass);

  panel(envAm, 14, 7.4, '#DCD2BE', -8.0, 0, 0.5).rotation.y = Math.PI / 2;
  panel(envAm, 14, 7.4, '#D8CEBA', 8.0, 0, 0.5).rotation.y = -Math.PI / 2;

  // Rolled-up woven rug + framed artwork carefully taken down & leaning against shifted covered bed!
  box(envAm, 0.44, 0.44, 3.2, '#C8A882', -4.2, 0.02, -0.4); // rolled rug
  box(envAm, 3.4, 1.15, 3.8, '#E4DED2', -5.9, 0, 1.8); // bed covered with clean protective sheet
  buildFramedArt(envAm, -4.05, 1.15, 1.6, 0.45, 1.05, 1.32, 'pines'); // framed art leaning safely!

  // Protective floor tarp + waterproofing bucket + technician toolbox + Dehumidifier (`máy hút ẩm`)!
  panel(envAm, 5.2, 3.2, '#C7D1D6', -2.4, 0.04, -2.8).rotation.x = -Math.PI / 2;
  box(envAm, 0.78, 0.88, 0.78, '#EAE6DC', -3.6, 0.06, -3.4);
  box(envAm, 0.84, 0.10, 0.84, '#4E6E6B', -3.6, 0.94, -3.4);
  box(envAm, 1.05, 0.56, 0.48, '#3B5063', -1.8, 0.06, -3.1);
  const dehum = new THREE.Group();
  dehum.position.set(0.45, 0, -3.55);
  envAm.add(dehum);
  box(dehum, 0.95, 1.55, 0.66, '#F4F1EA', 0, 0, 0);
  box(dehum, 0.72, 0.24, 0.08, '#323A40', 0, 1.18, 0.33);
  const dehumLed = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 0.05), new THREE.MeshBasicMaterial({color: '#55C7A8'}));
  dehumLed.position.set(0.22, 1.28, 0.36);
  dehum.add(dehumLed);

  // Tasteful small wooden room-status plaque resting on side stool (no giant roadside billboard!)
  box(envAm, 1.15, 1.15, 0.95, '#8A5B3B', 4.2, 0, -2.6);
  const maintTex = makeCanvasTex(480, 260, (ctx, w, h) => {
    ctx.fillStyle = '#FAF4E8'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#8E4E3B'; ctx.lineWidth = 10; ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = '#8E4E3B'; ctx.fillRect(16, 16, w - 32, 68);
    ctx.fillStyle = '#FAF4E8'; ctx.font = '700 28px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('PHÒNG VƯỜN · TẠM KHÓA', w / 2, 60);
    ctx.fillStyle = '#2D3338'; ctx.font = '700 26px Georgia, serif';
    ctx.fillText('Chống ẩm tường · 12 đêm', w / 2, 162);
  });
  const maintMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 0.74), new THREE.MeshStandardMaterial({map: maintTex, roughness: 0.9}));
  maintMesh.position.set(4.15, 1.54, -2.55);
  maintMesh.rotation.y = -0.35;
  envAm.add(maintMesh);

  // =========================================================================
  // ENVIRONMENT 5: Quầy đặt phòng khách sạn Nha Trang — Hồi tưởng đen trắng (`khach-san-nha-trang`)
  // =========================================================================
  const envHotel = new THREE.Group();
  envHotel.name = 'khach-san-nha-trang';
  root.add(envHotel);

  panel(envHotel, 120, 120, '#9E9E9E', 0, 0, 10).rotation.x = -Math.PI / 2;
  panel(envHotel, 20, 14, '#B8B8B8', 0, 0.02, 0.5).rotation.x = -Math.PI / 2; // tiled hotel lobby floor
  panel(envHotel, 20, 7.6, '#DCDCDC', 0, 0, -5.8);
  panel(envHotel, 16, 7.6, '#D0D0D0', -9.6, 0, 1.0).rotation.y = Math.PI / 2;
  panel(envHotel, 16, 7.6, '#CFCFCF', 9.6, 0, 1.0).rotation.y = -Math.PI / 2;
  // Tall lobby glass wall on left with coastal palm silhouette outside (Nha Trang flashback!)
  box(envHotel, 5.4, 5.2, 0.16, '#484848', -5.4, 1.2, -5.68);
  const seaGlow = new THREE.Mesh(new THREE.PlaneGeometry(4.9, 4.7), new THREE.MeshBasicMaterial({color: '#ECECEC'}));
  seaGlow.position.set(-5.4, 3.8, -5.56);
  envHotel.add(seaGlow);
  // Stylized palm tree silhouette visible outside Nha Trang window
  box(envHotel, 0.24, 3.2, 0.08, '#4A4A4A', -6.2, 1.4, -5.50);
  for (const ang of [-0.9, -0.35, 0.35, 0.95]) {
    const frond = card(envHotel, [[0, 0], [1.1, 0.24], [1.5, -0.18], [0.4, -0.12]], '#3C3C3C', -6.2, 4.5, -5.48);
    frond.rotation.z = ang;
  }
  // Hotel Reception Backboard + Key Cubbies + Wall Clock (`"ĐẶT PHÒNG · KHÁCH SẠN NHA TRANG"`)
  const hotelSignTex = makeCanvasTex(640, 160, (ctx, w, h) => {
    ctx.fillStyle = '#2C2C2C'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#E0E0E0'; ctx.lineWidth = 6; ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = '#F5F5F5'; ctx.font = '700 34px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('BỘ PHẬN ĐẶT PHÒNG · NHA TRANG', w / 2, 74);
    ctx.fillStyle = '#CCCCCC'; ctx.font = '500 22px sans-serif';
    ctx.fillText('HỒI ỨC 5 NĂM LÀM KHÁCH SẠN', w / 2, 120);
  });
  const hotelSign = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.4), new THREE.MeshStandardMaterial({map: hotelSignTex, roughness: 0.85}));
  hotelSign.position.set(2.0, 5.2, -5.66);
  envHotel.add(hotelSign);
  // Hotel room-key rack grid on rear wall
  box(envHotel, 3.6, 2.2, 0.24, '#505050', 2.0, 2.2, -5.55);
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 6; c++) {
      box(envHotel, 0.42, 0.48, 0.14, (r + c) % 2 === 0 ? '#D4D4D4' : '#787878', 0.65 + c * 0.54, 2.45 + r * 0.62, -5.40);
    }
  }
  // Hotel Reception Booking Counter (waist-high so Vy's torso & face stay 100% unobstructed!)
  const hotelDesk = new THREE.Group();
  hotelDesk.position.set(0.8, 0, -0.4);
  envHotel.add(hotelDesk);
  box(hotelDesk, 6.4, 1.78, 1.65, '#464646', 0, 0, 0);
  box(hotelDesk, 6.6, 0.12, 1.85, '#DFDFDF', 0, 1.78, 0);
  // Booking computer monitor placed neatly on LEFT wing of counter, angled toward lobby/camera so it NEVER blocks Vy!
  const pmsTex = makeCanvasTex(560, 360, (ctx, w, h) => {
    ctx.fillStyle = '#F4F4F4'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1E1E1E'; ctx.fillRect(0, 0, w, 62);
    ctx.fillStyle = '#FFFFFF'; ctx.font = '700 24px sans-serif'; ctx.fillText('LỊCH PHÒNG KHÁCH SẠN · PMS', 22, 39);
    ctx.fillStyle = '#4A4A4A'; ctx.font = '600 16px sans-serif';
    ctx.fillText('NGÀY · LOẠI GIƯỜNG · ĐÃ CỌC · GHI CHÚ', 22, 86);
    const cols = ['101', '102', '201', '202', '301'];
    const labels = ['ĐÃ CỌC', 'TRỐNG', 'GIA ĐÌNH', 'TRỐNG', 'ĐẶT CỌC'];
    cols.forEach((c, i) => {
      const y = 104 + i * 48;
      ctx.fillStyle = '#1A1A1A'; ctx.font = '700 20px sans-serif'; ctx.fillText('P.' + c, 20, y + 28);
      for (let j = 0; j < 4; j++) {
        const filled = (i + j) % 3 === 0;
        const hold = (i + j) % 2 === 0;
        ctx.fillStyle = filled ? '#383838' : (hold ? '#9C9C9C' : '#E0E0E0');
        ctx.fillRect(98 + j * 110, y + 3, 100, 34);
        if (j === (i % 4)) {
          ctx.fillStyle = filled ? '#FFFFFF' : '#1E1E1E';
          ctx.font = '700 13px sans-serif';
          ctx.fillText(labels[i], 106 + j * 110, y + 25);
        }
      }
    });
  });
  const monGroup = new THREE.Group();
  monGroup.position.set(-1.85, 1.90, -0.05);
  monGroup.rotation.y = 0.36;
  hotelDesk.add(monGroup);
  box(monGroup, 0.22, 0.24, 0.22, '#343434', 0, 0, -0.06);
  box(monGroup, 1.26, 0.84, 0.07, '#222222', 0, 0.22, -0.05);
  const pmsMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.16, 0.74), new THREE.MeshBasicMaterial({map: pmsTex}));
  pmsMesh.position.set(0, 0.64, 0.06);
  monGroup.add(pmsMesh);
  // Hotel landline desk phone + handover clipboard on center-right of counter!
  box(hotelDesk, 0.56, 0.18, 0.48, '#2F2F2F', 1.35, 1.90, 0.15);
  box(hotelDesk, 0.54, 0.10, 0.14, '#1F1F1F', 1.35, 2.08, 0.12);
  box(hotelDesk, 0.68, 0.06, 0.86, '#DCDCDC', 0.20, 1.90, 0.20);

  const environments = {
    'hien-vuon-ngo': envHien,
    'bep-phong-khach': envBep,
    'phong-ngu-homestay': envPhong,
    'phong-sat-vuon-am': envAm,
    'khach-san-nha-trang': envHotel,
  };

  // =========================================================================
  // 8 CHARACTERS (5 FEMALE, 3 MALE — CLEAR GENDER, AGE & DA LAT WARDROBE)
  // =========================================================================
  const characters = {
    // --- FEMALE (5) ---
    vy: buildCharacter({
      id: 'vy', gender: 'female',
      coatColor: C.pineGreen, innerColor: '#F5EDE0', skirtColor: '#C5B090',
      hairStyle: 'ponytail', hairColor: '#2B221E', skinColor: C.skinLight, scale: 0.96,
    }),
    meThu: buildCharacter({
      id: 'meThu', gender: 'female',
      coatColor: '#8E5B45', innerColor: '#EFE6D5', pantsColor: '#3C3632',
      hairStyle: 'low-bun', hairColor: '#2E2A28', greyStreaks: true,
      scarfColor: '#E8DAC2', skinColor: C.skinWarm, scale: 0.94,
    }),
    chiDung: buildCharacter({
      id: 'chiDung', gender: 'female',
      coatColor: '#627973', innerColor: '#EFE7DA', pantsColor: '#353C40',
      hairStyle: 'clip-bun', hairColor: '#282320', apronColor: '#E5D9C3',
      skinColor: C.skinWarm, scale: 0.95,
    }),
    quynh: buildCharacter({
      id: 'quynh', gender: 'female',
      coatColor: '#5B7484', innerColor: '#F6F0E4', skirtColor: '#3E464E',
      hairStyle: 'wavy-bob', hairColor: '#252120', scarfColor: '#C9AD8C',
      skinColor: C.skinLight, scale: 0.97,
    }),
    khachNu: buildCharacter({
      id: 'khachNu', gender: 'female',
      coatColor: '#B36D5A', innerColor: '#F5EDE0', skirtColor: '#D9CBB5',
      hairStyle: 'long-loose', hairColor: '#332722', skinColor: C.skinLight, scale: 0.95,
    }),

    // --- MALE (3) ---
    bo: buildCharacter({
      id: 'bo', gender: 'male',
      coatColor: '#5D5248', innerColor: '#EFE6D5', pantsColor: '#2E3338',
      hairStyle: 'short', hairColor: '#2C2A29', greyStreaks: true,
      skinColor: C.skinMid, scale: 1.02,
    }),
    thoSua: buildCharacter({
      id: 'thoSua', gender: 'male',
      coatColor: '#3B5166', innerColor: '#DCE2E6', pantsColor: '#2A323A',
      hairStyle: 'short', hairColor: '#252322', capColor: '#2B3D4E',
      skinColor: C.skinMid, scale: 1.01,
    }),
    khachNam: buildCharacter({
      id: 'khachNam', gender: 'male',
      coatColor: '#6C7356', innerColor: '#EAE0CC', pantsColor: '#313B45',
      hairStyle: 'short', hairColor: '#2B2420', skinColor: C.skinWarm, scale: 1.02,
    }),
  };

  const prov = {source: 'films/bon-phong-mot-can-nha/source.txt', sha256: '005da22f402c0e24031256aac950f97ad4d647fa1bd60a25d8af9c7b4a5eb2e8'};
  const makeDef = (id, kind, anchors) => ({
    id, version: '1.0.0', kind, provenance: prov, coordinates: 'Y_UP_RIGHT_HANDED',
    scale: 1, dependencies: [], variants: ['default'],
    material_ref: 'matte-paper-dalat-v7', geometry_ref: 'papercraft-layered-v7',
    compatibility: {runtime: 'phase-02'}, anchors,
  });
  const registry = createRegistry([
    ...Object.keys(characters).map(k => makeDef(k, 'character', {root: [0, 0, 0]})),
    ...Object.keys(environments).map(k => makeDef(k, 'environment', {origin: [0, 0, 0]})),
  ]);

  return {root, environments, characters, panel, registry, setChapterProps};
}
