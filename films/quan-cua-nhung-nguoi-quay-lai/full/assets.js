// Shared 3D Papercraft asset registry for Quán của những người quay lại (FLAGSHIP-016, Đà Lạt 2023–2024).
// 7 distinct male/female characters + 5 rich multi-angle Da Lat neighborhood café & roastery environments
// + chapter-dynamic Vietnamese ledger & menu board props (C01–C08).
import * as THREE from 'three';
import {makeCard, paperTextures} from 'papercraft/lib/paperkit-3d.js';
import {shade} from 'papercraft/lib/paperkit-2d.js';
import {ellipse, createPaperTools} from '/runtime/assets/paper.mjs';
import {createLayeredRig} from '/runtime/characters/layered-rig.mjs';
import {createRegistry} from '/runtime/assets/registry.mjs';

const CAFE_COLORS = {
  cream: '#F4EBDD',
  espresso: '#3A2820',
  cedar: '#A46C43',
  pineTeal: '#32524C',
  mistSlate: '#7C8F99',
  terracotta: '#A85A42',
  brass: '#CFA052',
  skinLight: '#E8C0A4',
  skinWarm: '#D9A784',
  skinMid: '#C89674',
  hairDark: '#26201D',
  hairBrown: '#3A2C25',
  silver: '#B8B4AE',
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
  const C = {...CAFE_COLORS};
  const {card, panel, foldedSides, box} = createPaperTools(
    {THREE, makeCard, paperTextures, shade},
    H,
    {
      seed: 202416,
      texture: {color: '#F8F2E6', seed: 202416, unitsPerTile: 4, normalStrength: 0.24, fibres: 0.17, mottle: 0.006},
      thickness: 0.045,
      edgeWidth: 0.007,
      pxPerUnit: 96,
      normalScale: 0.08,
      tone: 0.007,
      labelColor: C.cream,
      labelInk: C.espresso,
    }
  );

  const root = new THREE.Group();
  root.name = 'quan-cua-nhung-nguoi-quay-lai-root';
  H.scene.add(root);

  // =========================================================================
  // REUSABLE DA LAT STREET & CAFÉ PROP HELPERS
  // =========================================================================
  function buildPineTree(parent, x, y, z, scale = 1.0, color = '#37554B') {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.scale.setScalar(scale);
    parent.add(g);
    box(g, 0.34, 2.3, 0.34, '#5A4132', 0, 0, 0);
    for (const t of [
      {y0: 1.7, w: 2.1, h: 2.1, col: shade(color, -0.08)},
      {y0: 3.1, w: 1.7, h: 2.0, col: color},
      {y0: 4.3, w: 1.3, h: 1.8, col: shade(color, 0.07)},
      {y0: 5.5, w: 0.85, h: 1.5, col: shade(color, 0.13)},
    ]) {
      card(g, [[-t.w, 0], [t.w, 0], [0, t.h]], t.col, 0, t.y0, 0.04);
      card(g, [[-t.w * 0.85, 0], [t.w * 0.85, 0], [0, t.h * 0.94]], shade(t.col, -0.10), 0, t.y0, -0.10);
    }
    return g;
  }

  function buildPottedPlant(parent, x, y, z, scale = 1.0, bloomCol = null) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.scale.setScalar(scale);
    parent.add(g);
    box(g, 0.56, 0.60, 0.56, '#A86E4E', 0, 0, 0);
    box(g, 0.62, 0.10, 0.62, '#8F593D', 0, 0.54, 0);
    for (const [lx, ly, lz, rx, ry, col] of [
      [-0.24, 1.12, 0.08, 0.32, 0.48, '#3B5F49'],
      [0.24, 1.22, 0.05, 0.30, 0.44, '#4B7259'],
      [0.0, 1.44, -0.04, 0.28, 0.50, '#325340'],
    ]) {
      card(g, ellipse(rx, ry, 0.03, 12), col, lx, ly, lz);
    }
    if (bloomCol) {
      card(g, ellipse(0.24, 0.22, 0, 12), bloomCol, -0.12, 1.32, 0.15);
      card(g, ellipse(0.20, 0.18, 0, 12), shade(bloomCol, 0.12), 0.14, 1.22, 0.18);
    }
    return g;
  }

  function buildPendantLamp(parent, x, yCeil, z, cordLen = 1.45, shadeCol = '#CFA052') {
    const g = new THREE.Group();
    g.position.set(x, yCeil, z);
    parent.add(g);
    box(g, 0.05, cordLen, 0.05, '#2B2521', 0, -cordLen, 0);
    box(g, 0.72, 0.34, 0.72, shadeCol, 0, -cordLen - 0.30, 0);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), new THREE.MeshBasicMaterial({color: '#FFF0BA'}));
    bulb.position.set(0, -cordLen - 0.34, 0);
    g.add(bulb);
    return g;
  }

  function buildCafeChair(parent, x, y, z, rotY = 0) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    parent.add(g);
    for (const sx of [-0.42, 0.42]) for (const sz of [-0.40, 0.40]) box(g, 0.09, 1.12, 0.09, '#744B31', sx, 0, sz);
    box(g, 1.04, 0.10, 0.98, '#A46C43', 0, 1.12, 0);
    for (const sx of [-0.42, 0.42]) box(g, 0.09, 1.18, 0.09, '#744B31', sx, 1.22, -0.42);
    box(g, 0.96, 0.42, 0.09, '#8E5B39', 0, 1.92, -0.42);
    return g;
  }

  function buildCafeTableSet(parent, x, y, z, withCup = false) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    parent.add(g);
    box(g, 0.22, 1.72, 0.22, '#4A362B', 0, 0, 0);
    box(g, 0.95, 0.08, 0.95, '#3E2E25', 0, 0, 0);
    box(g, 1.85, 0.12, 1.55, '#B27B52', 0, 1.72, 0);
    if (withCup) {
      box(g, 0.26, 0.04, 0.26, '#F4EBDD', 0.28, 1.84, 0.18);
      box(g, 0.16, 0.18, 0.16, '#EFE6D5', 0.28, 1.88, 0.18);
      box(g, 0.12, 0.03, 0.12, '#4A2C1D', 0.28, 2.04, 0.18);
    }
    buildCafeChair(g, -1.25, 0, 0, Math.PI / 2);
    buildCafeChair(g, 1.25, 0, 0, -Math.PI / 2);
    return g;
  }

  function buildMotorbike(parent, x, y, z, rotY = 0, bodyCol = '#3A5866') {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    parent.add(g);
    // Two wheels
    for (const wz of [-0.82, 0.82]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.16, 16), new THREE.MeshStandardMaterial({color: '#26282B', roughness: 0.9}));
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(0, 0.42, wz);
      g.add(wheel);
    }
    // Scooter chassis, seat, leg shield, handlebars, headlight
    box(g, 0.56, 0.55, 1.45, bodyCol, 0, 0.55, -0.05);
    box(g, 0.52, 0.18, 0.95, '#2E2622', 0, 1.12, -0.25); // dark saddle
    box(g, 0.58, 0.92, 0.28, bodyCol, 0, 0.65, 0.68); // front shield
    box(g, 0.92, 0.10, 0.10, '#34383C', 0, 1.56, 0.66); // handlebars
    box(g, 0.24, 0.20, 0.18, '#FFEBA8', 0, 1.48, 0.84); // headlight
    return g;
  }

  function buildSignboard(parent, w, h, x, y, z, rotY, bg, border, title, sub, accent = '#F4EBDD') {
    const tex = makeCanvasTex(640, 220, (ctx, cw, ch) => {
      ctx.fillStyle = bg; ctx.fillRect(0, 0, cw, ch);
      ctx.strokeStyle = border; ctx.lineWidth = 10; ctx.strokeRect(8, 8, cw - 16, ch - 16);
      ctx.fillStyle = accent; ctx.textAlign = 'center';
      ctx.font = '700 46px Georgia, serif';
      ctx.fillText(title, cw / 2, sub ? 105 : 128);
      if (sub) {
        ctx.fillStyle = '#E6D6B8';
        ctx.font = '600 24px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.fillText(sub, cw / 2, 162);
      }
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({map: tex, roughness: 0.88}));
    m.position.set(x, y, z);
    m.rotation.y = rotY;
    parent.add(m);
    return m;
  }

  function buildFramedCoffeeArt(parent, x, y, z, rotY = 0, w = 1.25, h = 1.60, motif = 'branch') {
    const tex = makeCanvasTex(320, 400, (ctx, cw, ch) => {
      ctx.fillStyle = '#FAF4E8'; ctx.fillRect(0, 0, cw, ch);
      ctx.strokeStyle = '#6D452B'; ctx.lineWidth = 16; ctx.strokeRect(8, 8, cw - 16, ch - 16);
      ctx.fillStyle = '#EFE6D5'; ctx.fillRect(30, 30, cw - 60, ch - 60);
      if (motif === 'branch') {
        ctx.strokeStyle = '#32524C'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(cw / 2 - 20, ch - 65); ctx.quadraticCurveTo(cw / 2 - 8, ch / 2, cw / 2 + 26, 85); ctx.stroke();
        ctx.fillStyle = '#4A705E';
        for (let i = 0; i < 5; i++) {
          ctx.beginPath(); ctx.ellipse(cw / 2 - 36, 130 + i * 42, 26, 12, -0.45, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.ellipse(cw / 2 + 34, 118 + i * 42, 26, 12, 0.45, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#A84838';
        for (const [bx, by] of [[cw / 2 - 6, 170], [cw / 2 + 8, 212], [cw / 2 - 12, 255]]) {
          ctx.beginPath(); ctx.arc(bx, by, 8, 0, Math.PI * 2); ctx.fill();
        }
      } else {
        ctx.fillStyle = '#A46C43';
        ctx.beginPath(); ctx.arc(cw / 2, ch / 2 + 10, 58, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#3A2820';
        ctx.beginPath(); ctx.arc(cw / 2, ch / 2 + 10, 44, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#F4EBDD'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(cw / 2 - 14, 115); ctx.quadraticCurveTo(cw / 2 - 24, 92, cw / 2 - 8, 72); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cw / 2 + 14, 115); ctx.quadraticCurveTo(cw / 2 + 4, 92, cw / 2 + 20, 72); ctx.stroke();
      }
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({map: tex, roughness: 0.9}));
    m.position.set(x, y, z);
    m.rotation.y = rotY;
    parent.add(m);
    return m;
  }

  function buildEspressoMachine(parent, x, y, z) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    parent.add(g);
    box(g, 1.50, 0.12, 0.95, '#2E2B2A', 0, 0, 0); // drip tray base
    box(g, 1.44, 0.68, 0.84, '#CFD4D6', 0, 0.12, -0.05); // brushed steel body
    box(g, 1.48, 0.18, 0.88, '#32524C', 0, 0.66, -0.05); // pine-teal accent crown
    box(g, 1.42, 0.05, 0.32, '#A6AEB2', 0, 0.12, 0.30); // stainless drip grate
    for (const gx of [-0.38, 0.38]) {
      box(g, 0.22, 0.16, 0.20, '#585E62', gx, 0.48, 0.39);
      box(g, 0.07, 0.07, 0.30, '#2A221E', gx, 0.44, 0.56);
    }
    const gauge = new THREE.Mesh(new THREE.CircleGeometry(0.09, 16), new THREE.MeshBasicMaterial({color: '#FAF4E8'}));
    gauge.position.set(0, 0.70, 0.42);
    g.add(gauge);
    for (const cx of [-0.42, -0.16, 0.12, 0.38]) {
      box(g, 0.16, 0.14, 0.16, '#FAF5EA', cx, 0.84, -0.08);
    }
    return g;
  }

  function buildCoffeeGrinder(parent, x, y, z, col = '#2F3337') {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    parent.add(g);
    box(g, 0.40, 0.50, 0.44, col, 0, 0, 0);
    box(g, 0.34, 0.34, 0.34, '#5E4433', 0, 0.50, 0); // hopper full of roasted beans!
    box(g, 0.40, 0.05, 0.40, '#25282B', 0, 0.84, 0); // hopper lid
    box(g, 0.16, 0.12, 0.14, '#C8CFD4', 0, 0.28, 0.24); // chute
    return g;
  }

  function buildV60Station(parent, x, y, z) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    parent.add(g);
    box(g, 0.36, 0.06, 0.36, '#2D3033', 0, 0, 0); // digital coffee scale
    box(g, 0.26, 0.32, 0.26, '#D8E3E6', 0, 0.06, 0); // glass server
    box(g, 0.22, 0.12, 0.22, '#5C3422', 0, 0.08, 0); // amber filter coffee inside!
    box(g, 0.30, 0.20, 0.30, '#F5EFE2', 0, 0.38, 0); // ceramic V60 cone
    // Gooseneck kettle beside it
    box(g, 0.28, 0.36, 0.28, '#2C3135', 0.46, 0, 0.04);
    box(g, 0.05, 0.26, 0.05, '#2C3135', 0.28, 0.12, 0.04);
    return g;
  }

  // =========================================================================
  // GENDER-CLEAR, EXPRESSIVE CHARACTER FACTORY (7 CHARACTERS: 4F / 3M)
  // =========================================================================
  function buildCharacter({
    id, gender = 'female', coatColor, innerColor = '#F4EBDD', skirtColor = null,
    pantsColor = '#333940', hairStyle = 'ponytail', hairColor = C.hairDark,
    greyStreaks = false, scarfColor = null, fullApronColor = null, halfApronColor = null,
    vestColor = null, capColor = null, skinColor = C.skinLight, scale = 1.0,
  }) {
    const isFem = gender === 'female';
    const g = new THREE.Group();
    g.name = id;
    g.scale.setScalar(scale);
    root.add(g);

    const torso = new THREE.Group();
    g.add(torso);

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
        P.layer([[-0.18, 1.44], [0.18, 1.44], [0.17, 2.64], [-0.17, 2.64]], innerColor, {depth: 0.16});
        P.layer([[-0.41, 1.44], [-0.15, 1.44], [-0.13, 2.60], [-0.39, 2.40]], shade(coatColor, -0.06), {depth: 0.22});
        P.layer([[0.15, 1.44], [0.41, 1.44], [0.39, 2.40], [0.13, 2.60]], shade(coatColor, 0.05), {depth: 0.22});
        if (fullApronColor) {
          // Full barista apron with chest bib, straps & pocket!
          P.layer([[-0.32, 1.40], [0.32, 1.40], [0.27, 2.40], [-0.27, 2.40]], fullApronColor, {depth: 0.27});
          P.layer([[-0.22, 2.38], [-0.16, 2.38], [-0.14, 2.64], [-0.20, 2.64]], shade(fullApronColor, -0.16), {depth: 0.29});
          P.layer([[0.16, 2.38], [0.22, 2.38], [0.20, 2.64], [0.14, 2.64]], shade(fullApronColor, -0.16), {depth: 0.29});
          P.layer([[-0.18, 1.58], [0.18, 1.58], [0.18, 1.84], [-0.18, 1.84]], shade(fullApronColor, 0.10), {depth: 0.30});
        } else if (halfApronColor) {
          P.layer([[-0.36, 1.40], [0.36, 1.40], [0.34, 1.98], [-0.34, 1.98]], halfApronColor, {depth: 0.27});
          P.layer([[-0.37, 1.92], [0.37, 1.92], [0.37, 2.00], [-0.37, 2.00]], shade(halfApronColor, -0.18), {depth: 0.29});
          P.layer([[-0.17, 1.52], [0.17, 1.52], [0.17, 1.76], [-0.17, 1.76]], shade(halfApronColor, 0.08), {depth: 0.30});
        } else {
          P.draw(ctx => {
            ctx.fillStyle = '#EFE6D5';
            for (let i = 0; i < 4; i++) {
              ctx.beginPath(); ctx.arc(0.18, 1.58 + i * 0.20, 0.022, 0, Math.PI * 2); ctx.fill();
            }
          });
        }
        if (scarfColor) {
          P.layer([[-0.25, 2.58], [0.25, 2.58], [0.28, 2.34], [-0.28, 2.34]], scarfColor, {depth: 0.30});
          P.layer([[0.04, 2.38], [0.23, 2.38], [0.25, 1.92], [0.06, 1.95]], shade(scarfColor, -0.07), {depth: 0.32});
        }
      } else {
        P.layer([[-0.47, 1.48], [-0.18, 1.48], [-0.22, 2.56], [-0.43, 2.44]], shade(coatColor, -0.14), {depth: 0.20});
        P.layer([[-0.03, 1.46], [0.06, 1.46], [0.05, 2.56], [-0.03, 2.56]], shade(coatColor, 0.10), {depth: 0.14});
        P.layer([[-0.24, 2.68], [0.24, 2.68], [0.0, 2.26]], innerColor, {depth: 0.22});
        P.layer([[-0.24, 2.68], [-0.04, 2.42], [-0.14, 2.36]], shade(innerColor, -0.10), {depth: 0.25});
        P.layer([[0.24, 2.68], [0.04, 2.42], [0.14, 2.36]], shade(innerColor, -0.10), {depth: 0.25});
        if (fullApronColor) {
          // Leather roaster apron for Anh Thành!
          P.layer([[-0.36, 1.42], [0.36, 1.42], [0.31, 2.40], [-0.31, 2.40]], fullApronColor, {depth: 0.27});
          P.layer([[-0.24, 2.38], [-0.18, 2.38], [-0.16, 2.66], [-0.22, 2.66]], shade(fullApronColor, -0.18), {depth: 0.29});
          P.layer([[0.18, 2.38], [0.24, 2.38], [0.22, 2.66], [0.16, 2.66]], shade(fullApronColor, -0.18), {depth: 0.29});
          P.layer([[-0.20, 1.62], [0.20, 1.62], [0.20, 1.88], [-0.20, 1.88]], shade(fullApronColor, 0.10), {depth: 0.30});
        } else if (vestColor) {
          P.layer([[-0.44, 1.44], [-0.12, 1.44], [-0.12, 2.52], [-0.44, 2.44]], vestColor, {depth: 0.25});
          P.layer([[0.12, 1.44], [0.44, 1.44], [0.44, 2.44], [0.12, 2.52]], vestColor, {depth: 0.25});
        } else {
          P.layer([[0.17, 2.02], [0.39, 2.02], [0.39, 2.28], [0.17, 2.28]], shade(coatColor, 0.11), {depth: 0.20});
        }
      }
    }, null, coatBack);
    card(torso, coat, coatColor, 0, 0, -0.22, coatBack, null, coatBack);
    foldedSides(torso, coat, -0.026, -0.194, shade(coatColor, -0.08));

    if (isFem && skirtColor) {
      const skirtPoly = [[-0.39, 1.48], [0.39, 1.48], [0.54, 0.64], [-0.54, 0.64]];
      const skirtDraw = P => {
        P.fill(skirtColor);
        P.layer([[-0.40, 1.40], [0.40, 1.40], [0.40, 1.48], [-0.40, 1.48]], shade(skirtColor, -0.16), {depth: 0.12});
        if (fullApronColor || halfApronColor) {
          const ac = fullApronColor || halfApronColor;
          P.layer([[-0.35, 0.96], [0.35, 0.96], [0.38, 1.46], [-0.38, 1.46]], ac, {depth: 0.22});
        }
      };
      card(torso, skirtPoly, skirtColor, 0, 0, 0.025, skirtDraw, null, skirtDraw);
      card(torso, skirtPoly, skirtColor, 0, 0, -0.225, skirtDraw, null, skirtDraw);
      foldedSides(torso, skirtPoly, 0.0, -0.20, shade(skirtColor, -0.10));
    }

    const legs = [];
    for (const s of [-1, 1]) {
      const leg = new THREE.Group();
      leg.position.set(s * (isFem ? 0.19 : 0.23), 1.48, -0.035);
      g.add(leg);
      if (isFem && skirtColor) {
        card(leg, [[-0.11, -0.68], [0.11, -0.68], [0.095, -1.26], [-0.095, -1.26]], '#4E433C');
        card(leg, [[-0.13, -1.22], [0.13, -1.22], [0.19, -1.43], [-0.15, -1.43]], '#3F2D24', 0, 0, 0.05);
      } else {
        const wTop = isFem ? 0.15 : 0.18;
        const wBot = isFem ? 0.125 : 0.155;
        card(leg, [[-wTop, 0], [wTop, 0], [wBot, -1.31], [-wBot, -1.31]], pantsColor);
        card(leg, [[-wBot - 0.03, -1.29], [wBot + 0.02, -1.29], [wBot + 0.09, -1.43], [-wBot - 0.04, -1.43]], C.espresso, 0, 0, 0.06);
      }
      legs.push(leg);
    }

    panel(torso, isFem ? 0.22 : 0.28, 0.34, shade(skinColor, -0.06), 0, 2.51, 0.01);
    const head = new THREE.Group();
    head.position.set(0, 2.88, 0.08);
    torso.add(head);

    const rx = isFem ? 0.45 : 0.48;
    const ry = isFem ? 0.54 : 0.56;
    const headOutline = ellipse(rx - 0.01, ry - 0.02, 0.025, 24);
    card(head, headOutline, hairColor, 0, 0.02, -0.21);
    foldedSides(head, headOutline, -0.025, -0.185, shade(skinColor, -0.16));

    if (hairStyle === 'half-up') {
      card(head, [[-0.52, 0.22], [0.52, 0.22], [0.58, -0.58], [0.16, -0.68], [-0.16, -0.68], [-0.58, -0.58]], hairColor, 0, 0, -0.16);
      card(head, ellipse(0.14, 0.09, 0, 10), C.brass, 0, 0.24, -0.24);
    } else if (hairStyle === 'ponytail') {
      card(head, [[-0.50, 0.20], [0.50, 0.20], [0.56, -0.58], [0.12, -0.68], [-0.12, -0.68], [-0.56, -0.58]], hairColor, 0, 0, -0.16);
      card(head, [[0.14, 0.26], [0.52, 0.12], [0.64, -0.54], [0.42, -0.74], [0.22, -0.34]], shade(hairColor, -0.08), 0.16, 0.02, -0.24);
      card(head, ellipse(0.11, 0.08, 0, 10), C.terracotta, 0.36, 0.18, -0.20);
    } else if (hairStyle === 'wavy-bob') {
      card(head, [[-0.54, 0.24], [0.54, 0.24], [0.60, -0.34], [0.44, -0.50], [-0.44, -0.50], [-0.60, -0.34]], hairColor, 0, 0, -0.15);
    } else if (hairStyle === 'low-bun') {
      card(head, ellipse(0.24, 0.23, 0, 16), hairColor, 0.36, -0.08, -0.26);
      card(head, ellipse(0.22, 0.21, 0, 14), hairColor, -0.36, -0.08, -0.26);
    }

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

    for (const s of [-1, 1]) {
      card(head, ellipse(0.098, 0.135, 0, 14), shade(skinColor, -0.05), s * (rx - 0.01), -0.02, -0.01);
      if (isFem) {
        const earring = new THREE.Mesh(new THREE.CircleGeometry(0.024, 10), new THREE.MeshBasicMaterial({color: id === 'linh' ? C.brass : '#F5EFE2'}));
        earring.position.set(s * (rx + 0.01), -0.125, 0.03);
        head.add(earring);
      }
    }

    card(head, [[0.0, 0.065], [0.068, -0.085], [-0.02, -0.105]], shade(skinColor, -0.15), 0.01, -0.01, 0.132);

    if (isFem) {
      const sideDrop = hairStyle === 'wavy-bob' || hairStyle === 'half-up' ? -0.18 : (hairStyle === 'ponytail' ? -0.08 : 0.04);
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
        card(head, [[-0.50, 0.32], [-0.44, 0.64], [0.0, 0.74], [0.44, 0.64], [0.50, 0.32]], capColor, 0, 0.04, 0.11);
        box(head, 0.88, 0.06, 0.34, shade(capColor, -0.14), 0.02, 0.34, 0.22);
      }
    }

    const eyes = [], eyelids = [], brows = [];
    const browBaseY = 0.205;
    for (const s of [-1, 1]) {
      const eye = new THREE.Group();
      eye.position.set(s * 0.175, 0.062, 0.105);
      head.add(eye);
      card(eye, ellipse(0.082, isFem ? 0.062 : 0.056, 0, 16), '#FAF6ED');
      if (isFem) card(eye, [[-0.082, 0.036], [0.082, 0.036], [s * 0.105, 0.064], [s * 0.065, 0.056], [-0.075, 0.052]], '#1D2227', 0, 0.01, 0.046);
      const pupilGroup = new THREE.Group();
      pupilGroup.position.set(0, 0, 0.036);
      eye.add(pupilGroup);
      card(pupilGroup, ellipse(0.034, 0.044, 0, 14), '#1D2227');
      const catchlight = new THREE.Mesh(new THREE.CircleGeometry(0.011, 10), new THREE.MeshBasicMaterial({color: '#FFFFFF'}));
      catchlight.position.set(0.012, 0.015, 0.028);
      pupilGroup.add(catchlight);
      eyes.push(pupilGroup);

      const lid = new THREE.Mesh(new THREE.PlaneGeometry(0.168, 0.118), new THREE.MeshStandardMaterial({color: shade(skinColor, -0.05), roughness: 0.96}));
      lid.position.set(0, 0.125, 0.068);
      lid.visible = false;
      eye.add(lid);
      eyelids.push(lid);

      const browH = isFem ? 0.026 : 0.040;
      const brow = card(head, [[-0.086, 0], [0.086, 0], [0.076, browH], [-0.076, browH + 0.006]], hairColor, s * 0.175, browBaseY, 0.135);
      brows.push(brow);
    }

    if (id === 'chuKhach') {
      card(head, [[-0.14, -0.02], [-0.04, 0.025], [0.04, 0.025], [0.14, -0.02], [0.10, -0.045], [-0.10, -0.045]], '#5D5A56', 0.01, -0.175, 0.126);
    }

    const lipColor = isFem ? '#9C544D' : '#74483A';
    const mouthNeutral = card(head, [[-0.090, 0.008], [0.090, 0.008], [0.080, -0.014], [-0.080, -0.014]], lipColor, 0.01, -0.245, 0.118);
    const mouthSmile = card(head, [[-0.115, 0.015], [0, -0.030], [0.115, 0.020], [0.090, -0.024], [0, -0.062], [-0.090, -0.030]], lipColor, 0.01, -0.238, 0.118);
    const mouthTalk = card(head, ellipse(0.068, 0.024, 0, 14), '#4A2B24', 0.01, -0.248, 0.120);
    const mouthConcern = card(head, [[-0.100, -0.022], [-0.02, 0.012], [0.07, 0.014], [0.105, -0.012], [0.07, -0.015], [-0.02, -0.013]], lipColor, 0.01, -0.250, 0.118);
    const mouthPursed = card(head, [[-0.060, 0.010], [0.060, 0.010], [0.050, -0.018], [-0.050, -0.018]], lipColor, 0.01, -0.250, 0.118);
    const mouths = {neutral: mouthNeutral, smile: mouthSmile, talk: mouthTalk, concern: mouthConcern, pursed: mouthPursed};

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
      for (const p of eyes) { p.position.x = gazeX * 0.034; p.position.y = gazeY * 0.022; }
      const squintClose = squint > 0.34 ? (squint - 0.34) * 0.45 : 0;
      const closeAmount = Math.max(blink, squintClose);
      const lidY = 0.125 - closeAmount * 0.122;
      for (const lid of eyelids) { lid.position.y = lidY; lid.visible = closeAmount > 0.06; }
      brows[0].rotation.z = browTiltL; brows[1].rotation.z = browTiltR;
      brows[0].position.y = browBaseY + browLiftL; brows[1].position.y = browBaseY + browLiftR;
      for (const [k, m] of Object.entries(mouths)) { m.visible = k === mouthShape; m.rotation.z = 0; }
    }

    pose();
    setExpression();
    return {id, gender, g, head, torso, arms, pose, arm, anchor, setExpression};
  }

  // Warm Da Lat café lamps
  H.lamp(-2.0, 5.8, 3.0, 1.45, 18);
  H.lamp(4.0, 5.6, 2.2, 1.35, 16);
  H.lamp(-5.0, 5.2, -1.5, 1.20, 15);
  H.lamp(0.5, 6.2, -7.5, 1.30, 18);

  // =========================================================================
  // ENVIRONMENT 1: PHỐ QUÁN CÀ PHÊ ĐÀ LẠT BUỔI SÁNG (`pho-quan-ca-phe`)
  // =========================================================================
  const envPho = new THREE.Group();
  envPho.name = 'pho-quan-ca-phe';
  root.add(envPho);

  // Misty morning sky + layered Da Lat pine hills wrapping behind street
  panel(envPho, 150, 52, '#C9DCE2', 0, -2, -32);
  panel(envPho, 120, 52, '#C9DCE2', 38, -2, 0).rotation.y = -Math.PI / 2;
  panel(envPho, 120, 52, '#C9DCE2', -38, -2, 0).rotation.y = Math.PI / 2;
  card(envPho, [[-56, 0], [-30, 15], [-8, 12], [14, 18], [36, 13], [56, 16], [56, 0]], '#8CA6A0', 0, 0, -25);
  card(envPho, [[-54, 0], [-24, 11], [2, 13], [26, 10], [54, 14], [54, 0]], '#5D7C72', 0, 0, -20);

  // Sloped Da Lat neighborhood street & sidewalks!
  const roadTex = makeCanvasTex(1024, 512, (ctx, w, h) => {
    ctx.fillStyle = '#737678'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#B8B0A0'; ctx.fillRect(0, 0, w, 92); ctx.fillRect(0, h - 78, w, 78);
    ctx.strokeStyle = 'rgba(244,235,221,0.55)'; ctx.lineWidth = 8;
    ctx.setLineDash([42, 34]);
    ctx.beginPath(); ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2); ctx.stroke();
  });
  const streetMesh = new THREE.Mesh(new THREE.PlaneGeometry(76, 22), new THREE.MeshStandardMaterial({map: roadTex, roughness: 0.94}));
  streetMesh.rotation.x = -Math.PI / 2;
  streetMesh.position.set(0, 0, 7.6);
  envPho.add(streetMesh);
  // Sidewalk terrace for the 3 neighborhood shops (slightly stepped up for gentle Da Lat street slope!)
  box(envPho, 52, 0.28, 12.5, '#C8BFAF', 0, -0.10, -2.5);
  panel(envPho, 160, 160, '#6F8268', 0, -0.35, -10).rotation.x = -Math.PI / 2;

  // --- HERO BUILDING (CENTER): QUÁN CÀ PHÊ 24 CHỖ CỦA LINH ---
  const cafe = new THREE.Group();
  cafe.position.set(0, 0.18, -4.6);
  envPho.add(cafe);
  // 2-story warm cream stucco & cedar townhouse facade
  box(cafe, 11.4, 8.6, 6.2, C.cream, 0, 0, -3.1);
  box(cafe, 11.55, 1.35, 6.3, '#8F5D3B', 0, 0, -3.1); // warm cedar lower base
  // Pitched dark-terracotta Da Lat tile roof
  card(cafe, [[-6.4, 0], [6.4, 0], [0, 3.1]], '#8A4837', 0, 8.55, 0.25);
  box(cafe, 12.6, 0.34, 7.0, '#743B2D', 0, 8.48, -3.1);
  // Big warm glowing glass café storefront (left door + wide café window)
  box(cafe, 2.35, 3.35, 0.16, '#4D3222', -3.6, 0.06, 0.04);
  const doorGlow = new THREE.Mesh(new THREE.PlaneGeometry(2.05, 3.05), new THREE.MeshBasicMaterial({color: '#FFEBB8'}));
  doorGlow.position.set(-3.6, 1.62, 0.15);
  cafe.add(doorGlow);
  box(cafe, 6.2, 2.45, 0.16, '#4D3222', 1.4, 1.15, 0.04);
  const winGlow = new THREE.Mesh(new THREE.PlaneGeometry(5.85, 2.15), new THREE.MeshBasicMaterial({color: '#FFE4A3'}));
  winGlow.position.set(1.4, 2.38, 0.15);
  cafe.add(winGlow);
  for (const mx of [-0.55, 1.4, 3.35]) box(cafe, 0.08, 2.20, 0.06, '#4D3222', mx, 1.28, 0.18);
  // Pine-teal canvas awning overhanging storefront!
  const awning = new THREE.Group();
  awning.position.set(0, 3.92, 0.15);
  awning.rotation.x = 0.34;
  cafe.add(awning);
  box(awning, 10.8, 0.12, 2.15, C.pineTeal, 0, 0, 1.05);
  box(awning, 10.8, 0.34, 0.10, '#27403B', 0, -0.26, 2.08);
  // Crisp readable café signboard above awning!
  buildSignboard(cafe, 6.2, 1.35, 0, 4.95, 0.18, 0, '#2B4640', C.brass, 'QUÁN CÀ PHÊ · 24 CHỖ', 'MỞ CỬA 6:00 · ĐÀ LẠT');
  // 2nd floor shutters & flower boxes
  for (const wx of [-3.0, 0.0, 3.0]) {
    box(cafe, 1.65, 1.85, 0.14, '#5A3A26', wx, 6.05, 0.04);
    const w2 = new THREE.Mesh(new THREE.PlaneGeometry(1.40, 1.60), new THREE.MeshBasicMaterial({color: '#D5E2E6'}));
    w2.position.set(wx, 6.95, 0.15);
    cafe.add(w2);
    box(cafe, 1.70, 0.28, 0.34, '#7C4F32', wx, 5.75, 0.22);
    card(cafe, ellipse(0.24, 0.18, 0, 10), '#7B9BC4', wx - 0.35, 6.14, 0.28);
    card(cafe, ellipse(0.24, 0.18, 0, 10), '#E6B852', wx + 0.35, 6.14, 0.28);
  }
  // Outdoor wooden bench, A-frame chalkboard menu & potted plants on sidewalk!
  box(cafe, 2.5, 0.12, 0.65, '#9A6540', 1.6, 0.72, 1.25);
  for (const bx of [0.65, 2.55]) box(cafe, 0.14, 0.72, 0.56, '#6E462D', bx, 0, 1.25);
  const aframeTex = makeCanvasTex(256, 360, (ctx, w, h) => {
    ctx.fillStyle = '#2B3033'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#9A6540'; ctx.lineWidth = 14; ctx.strokeRect(7, 7, w - 14, h - 14);
    ctx.fillStyle = '#F4EBDD'; ctx.textAlign = 'center';
    ctx.font = '700 28px Georgia, serif'; ctx.fillText('CÀ PHÊ SÁNG', w / 2, 68);
    ctx.fillStyle = '#E8CE96'; ctx.font = '600 21px sans-serif';
    ['Sữa đá · 35k', 'Đen đá · 30k', 'Cà phê phin', 'Cà phê lọc'].forEach((t, i) => ctx.fillText(t, w / 2, 132 + i * 50));
  });
  const af = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 1.28), new THREE.MeshStandardMaterial({map: aframeTex, roughness: 0.9}));
  af.position.set(-1.7, 0.68, 1.55); af.rotation.y = 0.25; af.rotation.x = -0.14;
  cafe.add(af);
  buildPottedPlant(cafe, -5.1, 0, 1.15, 1.0, '#7B9BC4');
  buildPottedPlant(cafe, 4.9, 0, 1.15, 1.0, '#E8B84E');

  // --- LEFT NEIGHBOR: CƠ SỞ GIẶT LÀ CHỊ HÒA (`x = -12.0`) ---
  const laundry = new THREE.Group();
  laundry.position.set(-12.0, 0.42, -4.6); // slightly higher up street slope!
  envPho.add(laundry);
  box(laundry, 9.6, 7.2, 5.8, '#EFE3C8', 0, 0, -2.9);
  box(laundry, 10.2, 0.30, 6.4, '#5B707C', 0, 7.15, -2.9);
  box(laundry, 5.4, 2.85, 0.14, '#594233', 0, 0.15, 0.04);
  const lGlow = new THREE.Mesh(new THREE.PlaneGeometry(5.05, 2.55), new THREE.MeshBasicMaterial({color: '#F7EBD2'}));
  lGlow.position.set(0, 1.58, 0.14);
  laundry.add(lGlow);
  // Hanging pressed shirts inside laundry window!
  for (let s = 0; s < 5; s++) box(laundry, 0.56, 0.92, 0.08, ['#D9E4E8', '#F2D8C8', '#D8E3D4', '#E8DEC9', '#C9D6E4'][s], -1.6 + s * 0.8, 1.35, 0.22);
  buildSignboard(laundry, 5.8, 1.20, 0, 3.85, 0.16, 0, '#5B707C', '#EFE6D5', 'GIẶT LÀ HÒA', 'NHẬN ĐỒ SỚM · TỪ 6:30');
  box(laundry, 0.95, 0.65, 0.72, '#D8CCB4', 3.4, 0, 0.85); // folded linen basket outside!

  // --- RIGHT NEIGHBOR: TIỆM THUỐC TÂY (`x = +11.8`) ---
  const pharm = new THREE.Group();
  pharm.position.set(11.8, -0.04, -4.6); // slightly lower down street slope!
  envPho.add(pharm);
  box(pharm, 9.4, 7.6, 5.8, '#E6ECE8', 0, 0, -2.9);
  box(pharm, 10.0, 0.30, 6.4, '#476A5C', 0, 7.55, -2.9);
  box(pharm, 5.2, 2.95, 0.14, '#3D5E52', 0, 0.15, 0.04);
  const pGlow = new THREE.Mesh(new THREE.PlaneGeometry(4.85, 2.65), new THREE.MeshBasicMaterial({color: '#EBF5EE'}));
  pGlow.position.set(0, 1.62, 0.14);
  pharm.add(pGlow);
  // Visible pharmacy shelf rows & colorful medicine boxes inside window!
  for (const sy of [0.95, 1.65, 2.30]) {
    box(pharm, 4.5, 0.07, 0.08, '#5C7B6E', 0, sy, 0.20);
    for (let m = 0; m < 6; m++) box(pharm, 0.48, 0.36, 0.08, ['#5BA67E', '#E3B462', '#6C98B8', '#D87A6A', '#9AC0AE', '#E8DAC2'][(m + Math.round(sy)) % 6], -1.75 + m * 0.70, sy + 0.07, 0.21);
  }
  buildSignboard(pharm, 5.6, 1.20, 0, 3.95, 0.16, 0, '#2F6B4F', '#FFFFFF', 'NHÀ THUỐC TÂY', 'ĐÀ LẠT · MỞ CỬA SỚM', '#FFFFFF');
  // Glowing green pharmacy cross sign projecting out!
  box(pharm, 0.28, 0.92, 0.16, '#39A36B', -3.9, 3.55, 0.45);
  box(pharm, 0.92, 0.28, 0.16, '#39A36B', -3.9, 3.87, 0.45);

  // Street trees, utility pole moved neatly to right pharmacy edge (never blocks café sign!), parked motorbikes
  buildMotorbike(envPho, 4.6, 0.02, 2.5, -1.42, '#C08E3B');
  buildMotorbike(envPho, -7.2, 0.18, 2.2, 1.38, '#46616E');
  box(envPho, 0.24, 8.0, 0.24, '#5E5B56', 8.2, 0, 1.8);
  box(envPho, 1.4, 0.10, 0.10, '#504D48', 7.6, 7.4, 1.8);
  box(envPho, 0.32, 0.36, 0.32, '#FFEBA8', 7.0, 7.1, 1.8);
  for (const [px, py, pz, sc] of [[-18.5, 0.4, -12, 1.8], [-6.5, 0.8, -14, 1.9], [6.5, 0.6, -13.5, 1.85], [18.5, 0.2, -12, 1.75]]) {
    buildPineTree(envPho, px, py, pz, sc);
  }

  // =========================================================================
  // ENVIRONMENT 2: BÊN TRONG QUÁN CÀ PHÊ 24 CHỖ (`quay-bar-quan`)
  // =========================================================================
  const envQuan = new THREE.Group();
  envQuan.name = 'quay-bar-quan';
  root.add(envQuan);

  // Warm café tiled floor (subtle cream & muted terracotta herringbone feel)
  const floorTex = makeCanvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#C9B8A0'; ctx.fillRect(0, 0, w, h);
    const sz = 64;
    for (let y = 0; y < h; y += sz) {
      for (let x = 0; x < w; x += sz) {
        ctx.fillStyle = ((x / sz + y / sz) % 2 === 0) ? '#D8C9B2' : '#BFA88D';
        ctx.fillRect(x + 2, y + 2, sz - 4, sz - 4);
      }
    }
  });
  const qFloor = new THREE.Mesh(new THREE.PlaneGeometry(24, 18), new THREE.MeshStandardMaterial({map: floorTex, roughness: 0.92}));
  qFloor.rotation.x = -Math.PI / 2;
  envQuan.add(qFloor);

  // 3 enclosed café walls (rear bar wall, left sunlit streetfront window wall, right menu/seating wall)
  panel(envQuan, 24, 8.6, C.cream, 0, 0, -6.2);
  box(envQuan, 24, 2.2, 0.14, '#9B6B47', 0, 0, -6.12); // cedar wainscot
  const qLeft = panel(envQuan, 18, 8.6, C.cream, -10.5, 0, 1.5); qLeft.rotation.y = Math.PI / 2;
  const qRight = panel(envQuan, 18, 8.6, C.cream, 10.5, 0, 1.5); qRight.rotation.y = -Math.PI / 2;

  // Tall sunlit streetfront window on LEFT wall (`x = -10.4`) with misty pines outside
  box(envQuan, 0.16, 4.6, 6.8, '#5C3B26', -10.42, 1.8, -0.5);
  const qWin = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 4.2), new THREE.MeshBasicMaterial({color: '#DCE9EC'}));
  qWin.position.set(-10.32, 4.0, -0.5); qWin.rotation.y = Math.PI / 2;
  envQuan.add(qWin);
  for (const wz of [-2.2, -0.5, 1.2]) box(envQuan, 0.08, 4.25, 0.08, '#5C3B26', -10.26, 1.9, wz);
  // Warm morning sunbeam patches on floor
  const sunPatch = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 4.5), new THREE.MeshBasicMaterial({color: '#FFF2C8', transparent: true, opacity: 0.24}));
  sunPatch.rotation.x = -Math.PI / 2; sunPatch.position.set(-5.2, 0.01, -0.2);
  envQuan.add(sunPatch);

  // --- HERO ESPRESSO BAR (waist-high 1.62m so baristas' torsos & faces stay 100% unobstructed!) ---
  const bar = new THREE.Group();
  bar.position.set(1.6, 0, -1.6);
  envQuan.add(bar);
  box(bar, 7.6, 1.62, 1.65, '#8A5B3A', 0, 0, 0);
  for (let s = -3.4; s <= 3.4; s += 0.45) box(bar, 0.08, 1.56, 0.05, '#6F462A', s, 0.03, 0.84);
  box(bar, 7.8, 0.12, 1.82, '#F2E9D8', 0, 1.62, 0);
  // Espresso machine neatly on LEFT wing, grinders & V60 spaced so baristas are always crystal-clear!
  buildEspressoMachine(bar, -2.15, 1.74, -0.10);
  buildCoffeeGrinder(bar, -0.75, 1.74, -0.15, '#2C3135');
  buildCoffeeGrinder(bar, -0.18, 1.74, -0.15, '#3E554F'); // 2nd grinder (C04!)
  buildV60Station(bar, 1.75, 1.74, 0.08);
  box(bar, 0.86, 0.06, 0.58, '#6E462C', -3.30, 1.74, 0.35);
  box(bar, 0.16, 0.24, 0.16, '#FAF4E8', -3.42, 1.80, 0.35);
  box(bar, 0.16, 0.24, 0.16, '#FAF4E8', -3.14, 1.80, 0.35);

  // Back bar counter: SEPARATED SINK & CLEAN-CUP RACK (right) + BEAN STORAGE SHELVES (40kg bags!)
  box(envQuan, 9.2, 1.90, 1.35, '#7A4F32', 2.0, 0, -5.4);
  box(envQuan, 9.4, 0.12, 1.45, '#EFE6D5', 2.0, 1.90, -5.4);
  // Sink basin on far right wing (separated from prep!)
  box(envQuan, 1.55, 0.08, 0.95, '#B6BEC2', 5.4, 1.98, -5.35);
  box(envQuan, 0.08, 0.56, 0.08, '#9BA4A9', 5.4, 2.02, -5.75);
  // Open wooden bean & cup shelving on back wall
  box(envQuan, 5.2, 0.12, 0.48, '#7A4F32', 0.8, 3.65, -5.85);
  for (let b = 0; b < 7; b++) box(envQuan, 0.38, 0.56, 0.24, b % 2 === 0 ? '#C9A478' : '#32524C', -1.2 + b * 0.66, 3.77, -5.82);

  // Readable Wooden Wall Menu Board behind bar (dynamic per chapter!)
  const MENU_DATA = {
    c01: {title: 'THỰC ĐƠN · CÀ PHÊ ĐÀ LẠT', rows: ['Cà phê sữa đá ········ 35k', 'Cà phê đen ··········· 30k', 'Cà phê phin ·········· 32k', 'Cà phê lọc (V60) ····· 45k']},
    c05: {title: 'THỰC ĐƠN · CẬP NHẬT GIÁ', rows: ['Cà phê sữa đá ········ 37k', 'Cà phê đen ··········· 30k', 'Cà phê phin ·········· 34k', 'Cà phê lọc (V60) ····· 45k']},
    c06: {title: 'THỰC ĐƠN SÁNG · PHỤC VỤ NHANH', rows: ['Sữa đá / Đen ····· 37k / 30k', 'Cà phê phin ·········· 34k', 'Cà phê lọc ··· CHIỀU / HẸN', 'Nhận ly mang đi ····· Góc trái']},
  };
  function buildMenuTex(cid) {
    const d = MENU_DATA[cid] || MENU_DATA.c01;
    return makeCanvasTex(720, 440, (ctx, w, h) => {
      ctx.fillStyle = '#2B3134'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#A46C43'; ctx.lineWidth = 14; ctx.strokeRect(8, 8, w - 16, h - 16);
      ctx.fillStyle = '#CFA052'; ctx.font = '700 32px Georgia, serif';
      ctx.fillText(d.title, 42, 74);
      ctx.fillStyle = '#A46C43'; ctx.fillRect(42, 96, w - 84, 3);
      ctx.fillStyle = '#F4EBDD'; ctx.font = '600 28px -apple-system, sans-serif';
      d.rows.forEach((r, i) => ctx.fillText(r, 42, 162 + i * 66));
    });
  }
  const menuTextures = {};
  const menuMat = new THREE.MeshStandardMaterial({map: (menuTextures.c01 = buildMenuTex('c01')), roughness: 0.9});
  const menuMesh = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.55), menuMat);
  menuMesh.position.set(1.6, 5.65, -6.08);
  envQuan.add(menuMesh);

  // Readable Paper Ledger on right wing of bar (`SỔ THU CHI & TỒN HẠT`, dynamic C01..C08!)
  const LEDGER_DATA = {
    c01: {head: 'KẾ HOẠCH MỞ QUÁN', lead: 'Tích lũy: 360 triệu', lines: ['• Vốn mở quán: 290 triệu', '• Giữ riêng sinh hoạt: 70 triệu', '• Thuê mặt bằng: 15 tr/tháng', '• Không vay thêm mặt tiền lớn'], f1: '→ Bán thử menu chiều vắng', f2: '→ Nhớ người uống, không chỉ tên hạt'},
    c02: {head: 'CHI TRƯỚC KHAI TRƯƠNG', lead: 'Đã chi: 190 triệu', lines: ['• Máy pha, máy xay, tủ, sửa quán', '• Tiền cọc & hợp đồng 3 năm', '• Mua hàng đợt đầu → còn 95 tr', '• Giờ mở cửa mới: 6:00 sáng'], f1: '✓ Tách khu rửa khỏi khu pha', f2: '✓ Tuyển Vy: nhận món + học máy'},
    c03: {head: 'ĐỐI SOÁT THÁNG 3', lead: 'Gần 1.900 ly bán ra', lines: ['• Giá 35k · NL & bao bì ~11k', '• Còn trả: thuê, nhân sự, điện, thuế', '• Chưa đủ tiền sinh hoạt → quỹ đệm', '• Chưa tính lương đứng quầy Linh'], f1: '✓ Giữ ly nếm đầu ca kiểm vị', f2: '→ Đông mấy giờ? Ai quay lại?'},
    c04: {head: 'MÁY XAY THỨ HAI (T4–T5)', lead: 'Tháng 5: ~2.500 ly', lines: ['• Mua thêm máy xay: 12 triệu', '• Dạy Vy cân, pha, nếm buổi chiều', '• Tăng giờ hỗ trợ ca đông', '• Hạt dùng học tính vào hao hụt'], f1: '✓ Vy làm trọn lượt nhận → giao', f2: '→ Anh Thành báo bảng giá mới'},
    c05: {head: 'LÔ 40 KÝ & TỒN KHO (T6–T7)', lead: 'Chuyển ngay > 15 triệu', lines: ['• 40 kg (10 kg cà phê lọc)', '• Tháng 6 giảm còn ~1.900 ly', '• Tiền quán giảm gần 17 triệu', '• Cuối T7 bỏ 4 kg hết đạt (>1,5 tr)'], f1: '✗ Giá/kg thấp ≠ tiền mất ít', f2: '→ Mở thực đơn: ai mua, lúc nào?'},
    c06: {head: 'ĐỔI QUẦY & PHÂN QUYỀN (T8–T9)', lead: 'Quay lại đặt đơn nhỏ', lines: ['• Sáng: phục vụ nhanh · Lọc: chiều', '• Dời khu nhận ly mang đi', '• Phân rõ: ý khách / lỗi / gu riêng', '• Vy đứng trọn món đã thống nhất'], f1: '✓ Khách gọi tên Vy · Giảm ly làm lại', f2: '✓ Chiều rảnh đi cắt tóc'},
    c07: {head: 'CÀ PHÊ LỌC CHIỀU THỨ TƯ', lead: 'Nhóm nhỏ 2–4 khách', lines: ['• Làm đúng nghề vào giờ vắng', '• Không ảnh hưởng lượt khách sáng', '• Gộp cùng buổi thử hạt định kỳ', '• Thứ năm ăn tối cùng bạn bè'], f1: '✓ Không chạy quảng cáo làm đầy ảnh', f2: '✓ Đổi điều mình làm trên phố'},
    c08: {head: 'TỔNG KẾT NĂM ĐẦU (T12)', lead: 'Doanh thu: > 940 triệu', lines: ['• Dòng tiền sau chi & thuế: ~75 tr', '• Rút sinh hoạt cả năm: 72 tr', '• Máy xay thêm: 12 tr', '• Số dư vận hành cuối năm: >85 tr'], f1: '• 290 tr vốn mở quán chưa thu hồi', f2: '✓ Quán còn mở · Lịch tháng tới rõ'},
  };
  function buildLedgerTex(cid) {
    const d = LEDGER_DATA[cid] || LEDGER_DATA.c01;
    return makeCanvasTex(480, 600, (ctx, w, h) => {
      ctx.fillStyle = '#FCF7EB'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#32524C'; ctx.lineWidth = 12; ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.fillStyle = cid === 'c05' ? '#8E4A36' : '#32524C'; ctx.fillRect(16, 16, w - 32, 86);
      ctx.fillStyle = '#FAF4E8'; ctx.font = '700 26px sans-serif'; ctx.fillText(d.head, 34, 70);
      ctx.fillStyle = '#2D221D'; ctx.font = '700 26px Georgia, serif'; ctx.fillText(d.lead, 36, 158);
      ctx.fillStyle = '#4A433E'; ctx.font = '600 20px sans-serif';
      d.lines.forEach((l, i) => ctx.fillText(l, 36, 218 + i * 52));
      ctx.strokeStyle = '#A46C43'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(36, 444); ctx.lineTo(w - 36, 444); ctx.stroke();
      ctx.fillStyle = '#8E4A36'; ctx.font = '700 20px sans-serif';
      ctx.fillText(d.f1, 36, 500);
      ctx.fillText(d.f2, 36, 540);
    });
  }
  const ledgerTextures = {};
  const ledgerMat = new THREE.MeshStandardMaterial({map: (ledgerTextures.c01 = buildLedgerTex('c01')), roughness: 0.9});
  const linhLedger = new THREE.Group();
  linhLedger.position.set(3.05, 1.74, 0.22);
  bar.add(linhLedger);
  box(linhLedger, 0.86, 0.05, 1.08, '#32524C', 0, 0, 0);
  const llTop = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 1.06), ledgerMat);
  llTop.rotation.x = -Math.PI / 2; llTop.position.y = 0.085;
  linhLedger.add(llTop);

  // 24-seat Café Dining Tables, Hanging Brass Pendant Lamps, Framed Art & Plants!
  buildCafeTableSet(envQuan, -6.2, 0, 1.8, true);
  buildCafeTableSet(envQuan, -6.2, 0, -2.6, false);
  buildCafeTableSet(envQuan, -1.6, 0, 3.6, true);
  buildCafeTableSet(envQuan, 4.4, 0, 3.8, false);
  for (const [lx, lz] of [[-1.2, -1.6], [2.4, -1.6], [-5.8, 1.8], [4.2, 3.8]]) buildPendantLamp(envQuan, lx, 8.2, lz);
  buildFramedCoffeeArt(envQuan, -6.2, 4.6, -6.08, 0, 1.35, 1.70, 'branch');
  buildFramedCoffeeArt(envQuan, -4.4, 4.6, -6.08, 0, 1.35, 1.70, 'cup');
  buildPottedPlant(envQuan, -8.8, 0, -4.6, 1.15);
  buildPottedPlant(envQuan, 8.8, 0, 1.8, 1.05);

  // =========================================================================
  // ENVIRONMENT 3: XƯỞNG RANG HẠT ANH THÀNH (`xuong-rang-anh-thanh`)
  // =========================================================================
  const envRang = new THREE.Group();
  envRang.name = 'xuong-rang-anh-thanh';
  root.add(envRang);

  panel(envRang, 24, 18, '#8C8175', 0, 0, 0).rotation.x = -Math.PI / 2; // concrete workshop floor
  panel(envRang, 24, 8.8, '#D9CBB6', 0, 0, -6.4);
  box(envRang, 24, 2.4, 0.16, '#8F5841', 0, 0, -6.30); // warm brick lower wall
  panel(envRang, 18, 8.8, '#D4C5AE', -10.5, 0, 1.5).rotation.y = Math.PI / 2;
  panel(envRang, 18, 8.8, '#D4C5AE', 10.5, 0, 1.5).rotation.y = -Math.PI / 2;

  buildSignboard(envRang, 5.4, 1.15, 0.5, 6.2, -6.22, 0, '#3A2820', C.brass, 'XƯỞNG RANG HẠT · ANH THÀNH', 'THỬ MẪU ĐEN & SỮA · ĐÀ LẠT');

  // Hero Cast-Iron & Brass Drum Coffee Roaster (left-rear!)
  const roaster = new THREE.Group();
  roaster.position.set(-4.8, 0, -3.2);
  envRang.add(roaster);
  box(roaster, 2.8, 1.75, 2.2, '#343638', 0, 0, 0);
  // Horizontal cast-iron roasting drum
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 2.1, 20), new THREE.MeshStandardMaterial({color: '#2B2D30', roughness: 0.7}));
  drum.rotation.z = Math.PI / 2; drum.position.set(-0.2, 2.25, 0);
  roaster.add(drum);
  const brassRing = new THREE.Mesh(new THREE.CylinderGeometry(0.80, 0.80, 0.18, 20), new THREE.MeshStandardMaterial({color: '#CFA052', roughness: 0.45}));
  brassRing.rotation.z = Math.PI / 2; brassRing.position.set(0.82, 2.25, 0);
  roaster.add(brassRing);
  // Top green-bean brass funnel + vertical exhaust flue pipe
  box(roaster, 0.85, 0.82, 0.85, '#B88940', -0.2, 3.05, 0);
  box(roaster, 0.42, 4.8, 0.42, '#4A4E52', -1.2, 2.4, -0.35);
  // Round cooling tray filled with rich dark-brown roasted beans!
  const tray = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.10, 0.55, 22), new THREE.MeshStandardMaterial({color: '#C7CCD0', roughness: 0.55}));
  tray.position.set(1.85, 1.45, 0.25);
  roaster.add(tray);
  const beans = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.06, 0.10, 20), new THREE.MeshStandardMaterial({color: '#4B2D1F', roughness: 0.95}));
  beans.position.set(1.85, 1.74, 0.25);
  roaster.add(beans);

  // Stacked 40KG Burlap Green-Bean Sacks on wooden pallet (right-rear!)
  box(envRang, 3.8, 0.22, 2.4, '#8A5D3B', 5.2, 0, -4.4);
  const sackTex = makeCanvasTex(320, 200, (ctx, w, h) => {
    ctx.fillStyle = '#C7AE85'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#6E4C2E'; ctx.lineWidth = 6; ctx.strokeRect(14, 14, w - 28, h - 28);
    ctx.fillStyle = '#3A2820'; ctx.textAlign = 'center';
    ctx.font = '700 32px Georgia, serif'; ctx.fillText('ARABICA ĐÀ LẠT', w / 2, 92);
    ctx.font = '700 28px sans-serif'; ctx.fillText('LÔ 40 KG', w / 2, 145);
  });
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 2; col++) {
      box(envRang, 1.65, 0.58, 1.02, '#C7AE85', 4.3 + col * 1.75, 0.22 + row * 0.58, -4.4);
      const lbl = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 0.48), new THREE.MeshStandardMaterial({map: sackTex, roughness: 0.95}));
      lbl.position.set(4.3 + col * 1.75, 0.51 + row * 0.58, -3.86);
      envRang.add(lbl);
    }
  }

  // Cupping & Tasting Workbench (center foreground!)
  const cupTable = new THREE.Group();
  cupTable.position.set(0.8, 0, 0.8);
  envRang.add(cupTable);
  for (const sx of [-2.1, 2.1]) for (const sz of [-0.9, 0.9]) box(cupTable, 0.16, 1.85, 0.16, '#5A3A26', sx, 0, sz);
  box(cupTable, 4.6, 0.14, 2.1, '#A46C43', 0, 1.85, 0);
  // Rows of cupping tasting bowls (black vs milk samples) + kraft bags!
  for (let i = 0; i < 4; i++) {
    box(cupTable, 0.26, 0.20, 0.26, '#FAF5EA', -1.2 + i * 0.72, 1.99, -0.25);
    box(cupTable, 0.20, 0.04, 0.20, i < 2 ? '#3B2216' : '#B88962', -1.2 + i * 0.72, 2.19, -0.25); // black vs milk!
    box(cupTable, 0.34, 0.52, 0.22, '#C9A478', -1.2 + i * 0.72, 1.99, -0.70);
  }
  buildPendantLamp(envRang, 0.8, 8.2, 0.8, 1.8, '#3B4246');
  buildPendantLamp(envRang, -4.5, 8.2, -2.5, 1.8, '#3B4246');

  // =========================================================================
  // ENVIRONMENT 4: QUÁN CÀ PHÊ CŨ & HỒI ỨC ĐEN TRẮNG (`quan-cu-nha-linh`)
  // =========================================================================
  const envCu = new THREE.Group();
  envCu.name = 'quan-cu-nha-linh';
  root.add(envCu);

  panel(envCu, 24, 18, '#B8AA96', 0, 0, 0).rotation.x = -Math.PI / 2;
  panel(envCu, 24, 8.6, '#E8DFCF', 0, 0, -6.2);
  box(envCu, 24, 2.3, 0.14, '#5E4433', 0, 0, -6.12);
  panel(envCu, 18, 8.6, '#E4DAC8', -10.5, 0, 1.5).rotation.y = Math.PI / 2;
  panel(envCu, 18, 8.6, '#E4DAC8', 10.5, 0, 1.5).rotation.y = -Math.PI / 2;

  // Busy tourist café long walnut bar (waist-high 1.62m so Linh & Manager stay 100% clear!)
  const oldBar = new THREE.Group();
  oldBar.position.set(1.2, 0, -2.2);
  envCu.add(oldBar);
  box(oldBar, 8.8, 1.62, 1.65, '#4F3728', 0, 0, 0);
  box(oldBar, 9.0, 0.12, 1.82, '#EAE1D2', 0, 1.62, 0);
  buildEspressoMachine(oldBar, -2.6, 1.74, -0.10);
  buildCoffeeGrinder(oldBar, -1.2, 1.74, -0.15, '#26292C');
  // Hanging order-ticket rail above bar with 5 white order slips!
  box(oldBar, 4.4, 0.08, 0.08, '#8E969C', 1.8, 4.3, 0.65);
  for (let o = 0; o < 5; o++) box(oldBar, 0.34, 0.56, 0.03, '#FAF6EC', 0.1 + o * 0.78, 3.74, 0.65);
  buildSignboard(envCu, 5.4, 1.15, 1.2, 5.8, -6.08, 0, '#3D2E25', '#CFA052', 'QUÁN CÀ PHÊ · CA DẪN QUẦY', 'ĐÀ LẠT · MÙA HÈ 2023');

  // Foreground customer table with the iconic HALF-FINISHED COFFEE CUP (`Ly cà phê bị để lại`)!
  const heroTable = new THREE.Group();
  heroTable.position.set(-4.2, 0, 1.8);
  envCu.add(heroTable);
  box(heroTable, 0.22, 1.72, 0.22, '#3E2D23', 0, 0, 0);
  box(heroTable, 2.2, 0.12, 1.6, '#8F5C3B', 0, 1.72, 0);
  // Half-finished glass/cup clearly visible!
  box(heroTable, 0.30, 0.04, 0.30, '#F5EFE2', 0.15, 1.84, 0.08);
  box(heroTable, 0.22, 0.26, 0.22, '#EFE6D5', 0.15, 1.88, 0.08);
  box(heroTable, 0.18, 0.12, 0.18, '#5E3522', 0.15, 1.94, 0.08); // half-full coffee!
  buildCafeChair(heroTable, -1.35, 0, 0, Math.PI / 2);
  buildCafeChair(heroTable, 1.35, 0, 0, -Math.PI / 2);
  buildCafeTableSet(envCu, 4.8, 0, 3.2, true);
  buildPendantLamp(envCu, -4.2, 8.2, 1.8, 1.6, '#CFA052');
  buildPendantLamp(envCu, 1.2, 8.2, -2.0, 1.6, '#CFA052');

  // =========================================================================
  // ENVIRONMENT 5: GÓC BÀN CÀ PHÊ LỌC CHIỀU THỨ TƯ (`ban-thu-ca-phe-chieu`)
  // =========================================================================
  const envChieu = new THREE.Group();
  envChieu.name = 'ban-thu-ca-phe-chieu';
  root.add(envChieu);

  panel(envChieu, 22, 16, '#C4B198', 0, 0, 0).rotation.x = -Math.PI / 2;
  panel(envChieu, 22, 8.4, '#F4EBDD', 0, 0, -5.6);
  box(envChieu, 22, 2.0, 0.14, '#9B6B47', 0, 0, -5.52);
  panel(envChieu, 16, 8.4, '#EFE5D5', -9.2, 0, 1.5).rotation.y = Math.PI / 2;
  panel(envChieu, 16, 8.4, '#EFE5D5', 9.2, 0, 1.5).rotation.y = -Math.PI / 2;

  // Wide golden-hour afternoon window on back wall overlooking misty Da Lat pines
  box(envChieu, 6.8, 4.2, 0.16, '#6A442C', 0, 2.2, -5.48);
  const cWin = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 3.85), new THREE.MeshBasicMaterial({color: '#F5DFB5'}));
  cWin.position.set(0, 4.25, -5.38);
  envChieu.add(cWin);
  for (const px of [-1.8, 0.2, 2.0]) card(envChieu, [[-1.0, 0], [1.0, 0], [0, 2.4]], '#4F6E61', px, 2.4, -5.32);
  for (const mx of [-1.6, 1.6]) box(envChieu, 0.08, 3.9, 0.06, '#6A442C', mx, 2.3, -5.26);

  // Intimate slow-bar tasting table with V60 carafe, 4 ceramic tasting cups, bean cards!
  const slowTable = new THREE.Group();
  slowTable.position.set(0, 0, -0.4);
  envChieu.add(slowTable);
  for (const sx of [-2.2, 2.2]) for (const sz of [-0.95, 0.95]) box(slowTable, 0.16, 1.78, 0.16, '#754B30', sx, 0, sz);
  box(slowTable, 4.9, 0.14, 2.35, '#B27B52', 0, 1.78, 0);
  box(slowTable, 4.4, 0.03, 0.65, '#EFE6D5', 0, 1.92, 0); // woven table runner
  buildV60Station(slowTable, -0.35, 1.94, 0.0);
  for (const [cx, cz] of [[-1.6, 0.45], [-0.9, -0.55], [1.1, 0.45], [1.65, -0.45]]) {
    box(slowTable, 0.22, 0.18, 0.22, '#FAF5EA', cx, 1.94, cz);
    box(slowTable, 0.16, 0.04, 0.16, '#693B24', cx, 2.12, cz);
  }
  buildCafeChair(slowTable, -1.5, 0, 1.5, Math.PI);
  buildCafeChair(slowTable, 1.5, 0, 1.5, Math.PI);
  buildCafeChair(slowTable, -1.5, 0, -1.5, 0);
  buildCafeChair(slowTable, 1.5, 0, -1.5, 0);
  buildPendantLamp(envChieu, 0, 8.0, -0.4, 1.85, '#E6D6B8');
  buildPottedPlant(envChieu, -5.8, 0, -3.6, 1.15);
  buildPottedPlant(envChieu, 5.8, 0, -3.6, 1.10, '#E8B84E');

  const environments = {
    'pho-quan-ca-phe': envPho,
    'quay-bar-quan': envQuan,
    'xuong-rang-anh-thanh': envRang,
    'quan-cu-nha-linh': envCu,
    'ban-thu-ca-phe-chieu': envChieu,
  };

  // =========================================================================
  // 7 CHARACTERS (4 FEMALE, 3 MALE — DISTINCT ROLES, AGES & WARDROBES)
  // =========================================================================
  const characters = {
    // --- FEMALE (4) ---
    linh: buildCharacter({
      id: 'linh', gender: 'female',
      coatColor: '#6E4C3B', innerColor: '#FAF3E6', skirtColor: '#C4AF92',
      fullApronColor: C.pineTeal, hairStyle: 'half-up', hairColor: C.hairDark,
      skinColor: C.skinLight, scale: 0.96,
    }),
    vy: buildCharacter({
      id: 'vy', gender: 'female',
      coatColor: '#D4AF7A', innerColor: '#FAF3E6', skirtColor: '#3B4046',
      halfApronColor: C.terracotta, hairStyle: 'ponytail', hairColor: C.hairBrown,
      skinColor: C.skinLight, scale: 0.94,
    }),
    chiHoa: buildCharacter({
      id: 'chiHoa', gender: 'female',
      coatColor: '#7E4B5C', innerColor: '#F4EBDD', pantsColor: '#34383C',
      scarfColor: '#F0E4CE', hairStyle: 'low-bun', hairColor: '#2B2524',
      greyStreaks: true, skinColor: C.skinWarm, scale: 0.95,
    }),
    chiQuanLy: buildCharacter({
      id: 'chiQuanLy', gender: 'female',
      coatColor: '#485650', innerColor: '#F7F1E5', skirtColor: '#32373B',
      hairStyle: 'wavy-bob', hairColor: '#231F1D', skinColor: C.skinWarm, scale: 0.97,
    }),

    // --- MALE (3) ---
    anhThanh: buildCharacter({
      id: 'anhThanh', gender: 'male',
      coatColor: '#3F5263', innerColor: '#E8DAC2', pantsColor: '#2C3238',
      fullApronColor: '#7D4B2B', hairStyle: 'short', hairColor: '#262220',
      skinColor: C.skinMid, scale: 1.03,
    }),
    anhPhuc: buildCharacter({
      id: 'anhPhuc', gender: 'male',
      coatColor: '#B98A3A', innerColor: '#32363A', pantsColor: '#2A3036',
      capColor: '#262D34', hairStyle: 'short', hairColor: '#24201E',
      skinColor: C.skinWarm, scale: 1.01,
    }),
    chuKhach: buildCharacter({
      id: 'chuKhach', gender: 'male',
      coatColor: '#9C948A', innerColor: '#F4EBDD', vestColor: '#5B524A',
      pantsColor: '#323438', hairStyle: 'short', hairColor: '#302D2C',
      greyStreaks: true, skinColor: C.skinMid, scale: 1.01,
    }),
  };

  let activePropChapter = 'c01';
  function setChapterProps(cid) {
    if (!cid || cid === activePropChapter) return;
    activePropChapter = cid;
    const menuKey = MENU_DATA[cid] ? cid : (cid >= 'c06' ? 'c06' : (cid === 'c05' ? 'c05' : 'c01'));
    if (!menuTextures[menuKey]) menuTextures[menuKey] = buildMenuTex(menuKey);
    if (!ledgerTextures[cid]) ledgerTextures[cid] = buildLedgerTex(cid);
    menuMat.map = menuTextures[menuKey]; menuMat.needsUpdate = true;
    ledgerMat.map = ledgerTextures[cid]; ledgerMat.needsUpdate = true;
  }

  const prov = {source: 'films/quan-cua-nhung-nguoi-quay-lai/source.txt', sha256: '17330bffd8353ee3ff8fb34bbab61f2e1832f2ad7a1427d985555a2e05c2853f'};
  const makeDef = (id, kind, anchors) => ({
    id, version: '1.0.0', kind, provenance: prov, coordinates: 'Y_UP_RIGHT_HANDED',
    scale: 1, dependencies: [], variants: ['default'],
    material_ref: 'matte-paper-dalat-cafe-v7', geometry_ref: 'papercraft-layered-v7',
    compatibility: {runtime: 'phase-02'}, anchors,
  });
  const registry = createRegistry([
    ...Object.keys(characters).map(k => makeDef(k, 'character', {root: [0, 0, 0]})),
    ...Object.keys(environments).map(k => makeDef(k, 'environment', {origin: [0, 0, 0]})),
  ]);

  return {root, environments, characters, panel, registry, setChapterProps};
}
