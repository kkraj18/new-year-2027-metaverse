import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gentilisBold from 'three/examples/fonts/gentilis_bold.typeface.json';
import {
  DEFAULT_AVATAR_PREFS,
  getOutfitOption,
  getSkinOption,
} from '../avatarPrefs.js';

function createArtDecoMarbleTextures() {
  const size = 1024;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rctx = roughCanvas.getContext('2d');

  const cx = size / 2;
  const cy = size / 2;

  // Deep obsidian marble base
  const grad = ctx.createRadialGradient(cx, cy, 40, cx, cy, size / 2);
  grad.addColorStop(0, '#201b24');
  grad.addColorStop(0.38, '#14121b');
  grad.addColorStop(0.75, '#0c0b13');
  grad.addColorStop(1, '#07060c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Polished dark marble base roughness (darker = shinier)
  rctx.fillStyle = '#363636';
  rctx.fillRect(0, 0, size, size);

  // Marble veining
  let seed = 2027;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 88; i++) {
    ctx.beginPath();
    let x = rand() * size;
    let y = rand() * size;
    ctx.moveTo(x, y);
    const steps = 10 + Math.floor(rand() * 14);
    for (let s = 0; s < steps; s++) {
      x += (rand() - 0.35) * 62;
      y += (rand() - 0.45) * 52;
      ctx.lineTo(x, y);
    }
    const isGold = i % 4 === 0;
    ctx.strokeStyle = isGold
      ? `rgba(228, 186, 98, ${0.07 + rand() * 0.11})`
      : `rgba(176, 182, 206, ${0.045 + rand() * 0.08})`;
    ctx.lineWidth = isGold ? 1.5 : 0.9 + rand() * 1.8;
    ctx.stroke();
  }

  // Art Deco golden geometric sunburst & radial tile inlays
  const drawGoldStroke = (fn, width = 2.5, alpha = 0.72) => {
    ctx.save();
    ctx.strokeStyle = `rgba(240, 198, 108, ${alpha})`;
    ctx.lineWidth = width;
    fn(ctx);
    ctx.stroke();
    ctx.restore();

    rctx.save();
    rctx.strokeStyle = '#141414';
    rctx.lineWidth = width + 2;
    fn(rctx);
    rctx.stroke();
    rctx.restore();
  };

  // Concentric geometric rings
  [120, 165, 228, 286, 360, 425, 488].forEach((r, idx) => {
    drawGoldStroke((c) => {
      c.beginPath();
      c.arc(cx, cy, r, 0, Math.PI * 2);
    }, idx % 2 === 0 ? 3.2 : 1.8, idx % 2 === 0 ? 0.72 : 0.42);
  });

  // 24 radial sunburst rays
  const rayCount = 24;
  for (let i = 0; i < rayCount; i++) {
    const a = (i / rayCount) * Math.PI * 2;
    const isMajor = i % 2 === 0;
    drawGoldStroke((c) => {
      c.beginPath();
      c.moveTo(cx + Math.cos(a) * 120, cy + Math.sin(a) * 120);
      c.lineTo(cx + Math.cos(a) * (isMajor ? 488 : 360), cy + Math.sin(a) * (isMajor ? 488 : 360));
    }, isMajor ? 2.4 : 1.3, isMajor ? 0.56 : 0.3);
  }

  // Art Deco diamond band between r=228 and r=286
  const diamondCount = 24;
  for (let i = 0; i < diamondCount; i++) {
    const a0 = (i / diamondCount) * Math.PI * 2;
    const aMid = ((i + 0.5) / diamondCount) * Math.PI * 2;
    const a1 = ((i + 1) / diamondCount) * Math.PI * 2;
    drawGoldStroke((c) => {
      c.beginPath();
      c.moveTo(cx + Math.cos(a0) * 257, cy + Math.sin(a0) * 257);
      c.lineTo(cx + Math.cos(aMid) * 286, cy + Math.sin(aMid) * 286);
      c.lineTo(cx + Math.cos(a1) * 257, cy + Math.sin(a1) * 257);
      c.lineTo(cx + Math.cos(aMid) * 228, cy + Math.sin(aMid) * 228);
      c.closePath();
    }, 1.8, 0.52);
  }

  // Outer chevron gala border between r=425 and r=488
  const chevCount = 36;
  for (let i = 0; i < chevCount; i++) {
    const a0 = (i / chevCount) * Math.PI * 2;
    const aMid = ((i + 0.5) / chevCount) * Math.PI * 2;
    const a1 = ((i + 1) / chevCount) * Math.PI * 2;
    drawGoldStroke((c) => {
      c.beginPath();
      c.moveTo(cx + Math.cos(a0) * 425, cy + Math.sin(a0) * 425);
      c.lineTo(cx + Math.cos(aMid) * 484, cy + Math.sin(aMid) * 484);
      c.lineTo(cx + Math.cos(a1) * 425, cy + Math.sin(a1) * 425);
    }, 1.6, 0.44);
  }

  // Center 12-point golden star compass
  drawGoldStroke((c) => {
    c.beginPath();
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const r = i % 2 === 0 ? 115 : 54;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) c.moveTo(px, py);
      else c.lineTo(px, py);
    }
    c.closePath();
  }, 2.4, 0.72);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.anisotropy = 4;

  return { map, roughnessMap };
}

function createSkylineWindowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#090c18';
  ctx.fillRect(0, 0, 128, 256);

  let s = 991;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };

  for (let y = 12; y < 248; y += 12) {
    for (let x = 8; x < 120; x += 14) {
      if (rand() > 0.62) {
        ctx.fillStyle = rand() > 0.45 ? 'rgba(255, 212, 122, 0.85)' : 'rgba(255, 240, 200, 0.6)';
        ctx.fillRect(x, y, 7, 5);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSoftGlowTexture(inner = 'rgba(255, 240, 188, 1)', mid = 'rgba(232, 182, 82, 0.45)') {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, inner);
  g.addColorStop(0.28, mid);
  g.addColorStop(0.7, 'rgba(200, 140, 40, 0.08)');
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLanternGeometry() {
  const points = [
    new THREE.Vector2(0.0, -0.34),
    new THREE.Vector2(0.14, -0.32),
    new THREE.Vector2(0.23, -0.14),
    new THREE.Vector2(0.27, 0.06),
    new THREE.Vector2(0.22, 0.25),
    new THREE.Vector2(0.1, 0.34),
    new THREE.Vector2(0.0, 0.35),
  ];
  return new THREE.LatheGeometry(points, 14);
}

function createNightSkyDome() {
  const geo = new THREE.SphereGeometry(140, 32, 24);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTopColor: { value: new THREE.Color('#040611') },
      uMidColor: { value: new THREE.Color('#101933') },
      uHorizonColor: { value: new THREE.Color('#3b271e') },
      uGlowColor: { value: new THREE.Color('#8c5a24') },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uTopColor;
      uniform vec3 uMidColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uGlowColor;
      varying vec3 vWorldPos;
      void main() {
        float h = clamp(normalize(vWorldPos).y, -0.25, 1.0);
        vec3 col = mix(uHorizonColor, uMidColor, smoothstep(-0.08, 0.32, h));
        col = mix(col, uTopColor, smoothstep(0.25, 0.88, h));
        float band = exp(-pow((h - 0.02) * 9.0, 2.0));
        col += uGlowColor * band * 0.26;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  return new THREE.Mesh(geo, mat);
}

function createVolumetricBeamMaterial(color = '#ffd580', opacity = 0.14) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uOpacity: { value: opacity },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        float verticalFade = smoothstep(0.0, 0.18, vUv.y) * smoothstep(1.0, 0.15, vUv.y);
        float edgeFade = pow(abs(dot(vNormal, vViewDir)), 1.3);
        float alpha = verticalFade * edgeFade * uOpacity;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
  });
}

function createNameplateTexture(name) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 512, 128);

  const label = (name || 'Guest').slice(0, 22);
  ctx.font = '600 40px "Plus Jakarta Sans", system-ui, sans-serif';
  const textWidth = Math.min(430, ctx.measureText(label).width);
  const pillW = Math.max(170, textWidth + 72);
  const pillH = 74;
  const x = (512 - pillW) * 0.5;
  const y = (128 - pillH) * 0.5;

  ctx.beginPath();
  ctx.roundRect(x, y, pillW, pillH, 37);
  ctx.fillStyle = 'rgba(13, 11, 22, 0.84)';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(245, 208, 122, 0.85)';
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff3ca';
  ctx.fillText(label, 256, 65, pillW - 44);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function wrapCanvasLines(ctx, text, maxWidth, maxLines) {
  const words = (text || '').split(/\s+/).filter(Boolean);
  const lines = [];
  let current = '';

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  if (lines.length === maxLines && words.length > 0) {
    const last = lines[maxLines - 1];
    if (last.length > 4 && ctx.measureText(last).width > maxWidth * 0.88) {
      lines[maxLines - 1] = last.slice(0, -1) + '…';
    } else if (!text.endsWith(last) && !last.endsWith('…')) {
      lines[maxLines - 1] = last + '…';
    }
  }
  return lines;
}

function createWishPlaqueTexture(wish) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 360;
  const ctx = canvas.getContext('2d');

  const accent = wish.isFeatured
    ? '#ffe28f'
    : wish.isUserWish
      ? '#8cf0b2'
      : '#e8be63';

  const bg = ctx.createLinearGradient(0, 0, 512, 360);
  if (wish.isFeatured) {
    bg.addColorStop(0, 'rgba(46, 32, 14, 0.95)');
    bg.addColorStop(1, 'rgba(18, 13, 24, 0.95)');
  } else if (wish.isUserWish) {
    bg.addColorStop(0, 'rgba(14, 36, 30, 0.94)');
    bg.addColorStop(1, 'rgba(12, 11, 20, 0.94)');
  } else {
    bg.addColorStop(0, 'rgba(24, 19, 36, 0.92)');
    bg.addColorStop(1, 'rgba(10, 9, 18, 0.94)');
  }

  ctx.beginPath();
  ctx.roundRect(10, 10, 492, 340, 28);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.lineWidth = wish.isFeatured ? 5 : 3;
  ctx.strokeStyle = accent;
  ctx.stroke();

  ctx.beginPath();
  ctx.roundRect(24, 24, 464, 312, 18);
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = 'rgba(255, 240, 184, 0.24)';
  ctx.stroke();

  ctx.font = '600 20px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = accent;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const badge = wish.isFeatured
    ? '✦ FEATURED 2027 WISH ✦'
    : wish.isUserWish
      ? '✦ PINNED BY YOU ✦'
      : '✦ 2027 WISH ✦';
  ctx.fillText(badge, 256, 62);

  ctx.font = 'italic 500 29px "Cormorant Garamond", Georgia, serif';
  ctx.fillStyle = '#faf5e8';
  const lines = wrapCanvasLines(ctx, `"${wish.text}"`, 418, 4);
  const startY = 172 - ((lines.length - 1) * 38) * 0.5;
  lines.forEach((line, idx) => {
    ctx.fillText(line, 256, startY + idx * 38);
  });

  ctx.font = '600 23px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = accent;
  const authorLine = wish.isFeatured && wish.to
    ? `For ${wish.to} · — ${wish.author}`
    : `— ${wish.author}`;
  ctx.fillText(authorLine.slice(0, 34), 256, 294);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function getFloorHeight(x, z) {
  const r = Math.hypot(x, z);
  if (r < 6.85) return 0.21;
  if (r < 10.9) return -0.04;
  return -0.3;
}

function createAvatar(name, glowTex, initialPrefs = DEFAULT_AVATAR_PREFS) {
  const group = new THREE.Group();
  const bodyGroup = new THREE.Group();
  group.add(bodyGroup);

  const aura = new THREE.Mesh(
    new THREE.PlaneGeometry(1.55, 1.55),
    new THREE.MeshBasicMaterial({
      map: glowTex,
      color: '#ffcf6c',
      transparent: true,
      opacity: 0.58,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  aura.rotation.x = -Math.PI / 2;
  aura.position.y = 0.03;
  group.add(aura);

  const plateTex = createNameplateTexture(name);
  const plateMat = new THREE.SpriteMaterial({
    map: plateTex,
    transparent: true,
    depthTest: false,
  });
  const nameplate = new THREE.Sprite(plateMat);
  nameplate.position.set(0, 2.34, 0);
  nameplate.scale.set(2.2, 0.55, 1);
  nameplate.renderOrder = 20;
  group.add(nameplate);

  let haloMesh = null;
  let photoTex = null;
  let buildVersion = 0;
  const disposableMats = [];
  const disposableGeos = [];
  const trackGeo = (g) => {
    disposableGeos.push(g);
    return g;
  };
  const trackMat = (m) => {
    disposableMats.push(m);
    return m;
  };

  function clearBody() {
    buildVersion += 1;
    while (bodyGroup.children.length > 0) {
      bodyGroup.remove(bodyGroup.children[0]);
    }
    disposableGeos.forEach((g) => g.dispose());
    disposableMats.forEach((m) => m.dispose());
    disposableGeos.length = 0;
    disposableMats.length = 0;
    if (photoTex) {
      photoTex.dispose();
      photoTex = null;
    }
    haloMesh = null;
  }

  function applyPrefs(prefs = DEFAULT_AVATAR_PREFS) {
    clearBody();

    const outfit = getOutfitOption(prefs.outfit);
    const skin = getSkinOption(prefs.skin);
    const style = prefs.style || 'classic';

    const outfitMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: outfit.hex,
        metalness: style === 'classic' ? 0.42 : 0.28,
        roughness: style === 'classic' ? 0.26 : 0.36,
        emissive: outfit.emissive,
        emissiveIntensity: 0.28,
      })
    );

    const goldMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: outfit.accent,
        metalness: 0.92,
        roughness: 0.18,
        emissive: '#8f5f16',
        emissiveIntensity: 0.42,
      })
    );

    const skinMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: skin.hex,
        metalness: 0.08,
        roughness: 0.48,
      })
    );

    const hairMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#201815',
        metalness: 0.18,
        roughness: 0.55,
      })
    );

    const shirtMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#faf5e8',
        metalness: 0.08,
        roughness: 0.45,
      })
    );

    const shoeMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: '#141118',
        metalness: 0.45,
        roughness: 0.32,
      })
    );

    let headY = 1.48;

    if (style === 'female') {
      // Sweeping flared evening gala gown
      const gownProfile = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.49, 0.0),
        new THREE.Vector2(0.42, 0.24),
        new THREE.Vector2(0.29, 0.56),
        new THREE.Vector2(0.18, 0.84),
        new THREE.Vector2(0.23, 1.06),
        new THREE.Vector2(0.15, 1.2),
        new THREE.Vector2(0.0, 1.22),
      ];
      const gown = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(gownProfile, 28)), outfitMat);
      gown.position.y = 0.04;
      bodyGroup.add(gown);

      // Golden cinched waist sash
      const sash = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.195, 0.032, 10, 28)), goldMat);
      sash.rotation.x = Math.PI / 2;
      sash.position.y = 0.88;
      bodyGroup.add(sash);

      // Golden neckline necklace collar
      const collar = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.15, 0.022, 8, 24)), goldMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.y = 1.22;
      bodyGroup.add(collar);

      // Delicate arms
      const armGeo = trackGeo(new THREE.CylinderGeometry(0.052, 0.042, 0.48, 10));
      [-0.25, 0.25].forEach((ax) => {
        const arm = new THREE.Mesh(armGeo, skinMat);
        arm.position.set(ax, 0.96, 0.02);
        arm.rotation.z = ax < 0 ? 0.28 : -0.28;
        bodyGroup.add(arm);
      });

      // Slender neck
      const neck = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.068, 0.08, 0.16, 12)), skinMat);
      neck.position.y = 1.28;
      bodyGroup.add(neck);

      // Styled back hair + chic gala bun
      const hairCap = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.225, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.62)),
        hairMat
      );
      hairCap.position.set(0, 1.54, -0.02);
      bodyGroup.add(hairCap);

      const bun = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.105, 16, 14)), hairMat);
      bun.position.set(0, 1.62, -0.22);
      bodyGroup.add(bun);

      // Tiny golden drop earrings
      const earGeo = trackGeo(new THREE.SphereGeometry(0.03, 10, 10));
      [-0.22, 0.22].forEach((ex) => {
        const ear = new THREE.Mesh(earGeo, goldMat);
        ear.position.set(ex, 1.44, 0.02);
        bodyGroup.add(ear);
      });

      headY = 1.5;
    } else if (style === 'male') {
      // Sleek dress shoes & trousers
      const legGeo = trackGeo(new THREE.CylinderGeometry(0.095, 0.082, 0.62, 12));
      const shoeGeo = trackGeo(new THREE.BoxGeometry(0.14, 0.075, 0.24));
      [-0.125, 0.125].forEach((lx) => {
        const leg = new THREE.Mesh(legGeo, outfitMat);
        leg.position.set(lx, 0.34, 0);
        bodyGroup.add(leg);

        const shoe = new THREE.Mesh(shoeGeo, shoeMat);
        shoe.position.set(lx, 0.04, 0.04);
        bodyGroup.add(shoe);
      });

      // Tailored tuxedo jacket torso with sculpted rounded shoulders
      const torso = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.285, 0.22, 0.62, 22)),
        outfitMat
      );
      torso.scale.set(1.06, 1, 0.78);
      torso.position.y = 0.92;
      bodyGroup.add(torso);

      // Soft rounded shoulder caps & upper chest dome for a tailored silhouette
      const chestCap = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.285, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.5)),
        outfitMat
      );
      chestCap.scale.set(1.06, 0.34, 0.78);
      chestCap.position.y = 1.22;
      bodyGroup.add(chestCap);

      const shoulderGeo = trackGeo(new THREE.SphereGeometry(0.105, 14, 12));
      [-0.275, 0.275].forEach((sx) => {
        const sh = new THREE.Mesh(shoulderGeo, outfitMat);
        sh.scale.set(1.0, 0.88, 0.9);
        sh.position.set(sx, 1.2, 0.0);
        bodyGroup.add(sh);
      });

      // Crisp dress shirt V-front & golden bowtie
      const shirt = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.15, 0.34, 0.06)), shirtMat);
      shirt.position.set(0, 1.07, 0.2);
      bodyGroup.add(shirt);

      const bowL = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.048, 0.08, 6)), goldMat);
      bowL.rotation.z = -Math.PI / 2;
      bowL.position.set(-0.04, 1.21, 0.235);
      bodyGroup.add(bowL);
      const bowR = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.048, 0.08, 6)), goldMat);
      bowR.rotation.z = Math.PI / 2;
      bowR.position.set(0.04, 1.21, 0.235);
      bodyGroup.add(bowR);

      // Golden belt trim & pocket square
      const belt = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.228, 0.228, 0.055, 20)), goldMat);
      belt.scale.set(1.06, 1, 0.78);
      belt.position.y = 0.64;
      bodyGroup.add(belt);

      const pocket = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.075, 0.04, 0.02)), goldMat);
      pocket.position.set(0.15, 1.09, 0.21);
      bodyGroup.add(pocket);

      // Tailored sleeves + hands
      const sleeveGeo = trackGeo(new THREE.CylinderGeometry(0.072, 0.058, 0.54, 10));
      const handGeo = trackGeo(new THREE.SphereGeometry(0.052, 10, 10));
      [-0.31, 0.31].forEach((ax) => {
        const arm = new THREE.Mesh(sleeveGeo, outfitMat);
        arm.position.set(ax, 0.94, 0.01);
        arm.rotation.z = ax < 0 ? 0.14 : -0.14;
        bodyGroup.add(arm);

        const hand = new THREE.Mesh(handGeo, skinMat);
        hand.position.set(ax * 1.12, 0.66, 0.02);
        bodyGroup.add(hand);
      });

      // Neck & sculpted short hair
      const neck = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.082, 0.092, 0.14, 12)), skinMat);
      neck.position.y = 1.3;
      bodyGroup.add(neck);

      const hairCap = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.228, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.52)),
        hairMat
      );
      hairCap.position.set(0, 1.56, -0.015);
      bodyGroup.add(hairCap);

      headY = 1.52;
    } else {
      // Classic celestial gala guest silhouette
      const profile = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.36, 0.0),
        new THREE.Vector2(0.31, 0.32),
        new THREE.Vector2(0.24, 0.72),
        new THREE.Vector2(0.28, 1.02),
        new THREE.Vector2(0.16, 1.18),
        new THREE.Vector2(0.0, 1.2),
      ];
      const robe = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(profile, 24)), outfitMat);
      robe.position.y = 0.08;
      bodyGroup.add(robe);

      const sash = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.26, 0.032, 10, 28)), goldMat);
      sash.rotation.x = Math.PI / 2;
      sash.position.y = 0.76;
      bodyGroup.add(sash);

      const collar = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.21, 0.036, 10, 28)), goldMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.y = 1.22;
      bodyGroup.add(collar);

      headY = 1.48;
    }

    // Shared Head sphere
    const head = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.215, 24, 20)), style === 'classic' && !prefs.photoDataUrl ? outfitMat : skinMat);
    head.position.y = headY;
    bodyGroup.add(head);

    if (prefs.photoDataUrl) {
      // Luxury circular framed portrait medallion mounted cleanly on front of face
      const bezel = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.245, 0.026, 12, 36)),
        goldMat
      );
      bezel.position.set(0, headY, 0.21);
      bodyGroup.add(bezel);

      const backDisc = new THREE.Mesh(
        trackGeo(new THREE.CircleGeometry(0.242, 32)),
        goldMat
      );
      backDisc.position.set(0, headY, 0.198);
      backDisc.rotation.y = Math.PI;
      bodyGroup.add(backDisc);

      const myVersion = buildVersion;
      const img = new Image();
      img.onload = () => {
        if (myVersion !== buildVersion) return;
        if (photoTex) photoTex.dispose();
        photoTex = new THREE.Texture(img);
        photoTex.colorSpace = THREE.SRGBColorSpace;
        photoTex.needsUpdate = true;
        const pMat = trackMat(
          new THREE.MeshBasicMaterial({
            map: photoTex,
          })
        );
        const photoDisc = new THREE.Mesh(
          trackGeo(new THREE.CircleGeometry(0.236, 36)),
          pMat
        );
        photoDisc.position.set(0, headY, 0.214);
        bodyGroup.add(photoDisc);
      };
      img.src = prefs.photoDataUrl;
    } else if (style === 'classic') {
      const visor = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(0.18, 20, 12, Math.PI * 0.18, Math.PI * 0.64, Math.PI * 0.36, Math.PI * 0.28)),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: '#1b1429',
            metalness: 0.9,
            roughness: 0.08,
            emissive: '#f5cb6e',
            emissiveIntensity: 0.3,
          })
        )
      );
      visor.rotation.y = Math.PI / 2;
      visor.position.set(0, headY, 0.065);
      bodyGroup.add(visor);
    } else {
      // Friendly minimalist stylized eyes & soft smile
      const eyeMat = trackMat(new THREE.MeshBasicMaterial({ color: '#1b141a' }));
      const eyeGeo = trackGeo(new THREE.SphereGeometry(0.024, 10, 10));
      [-0.072, 0.072].forEach((ex) => {
        const eye = new THREE.Mesh(eyeGeo, eyeMat);
        eye.position.set(ex, headY + 0.025, 0.195);
        bodyGroup.add(eye);
      });
      const smile = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.048, 0.008, 6, 16, Math.PI)),
        eyeMat
      );
      smile.rotation.z = Math.PI;
      smile.position.set(0, headY - 0.045, 0.198);
      bodyGroup.add(smile);
    }

    // Head accessory
    if (prefs.accessory === 'halo') {
      haloMesh = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.24, 0.022, 10, 32)),
        trackMat(new THREE.MeshBasicMaterial({ color: '#ffe8a2' }))
      );
      haloMesh.rotation.x = Math.PI / 2;
      haloMesh.position.y = headY + 0.35;
      bodyGroup.add(haloMesh);
    } else if (prefs.accessory === 'crown') {
      const crownGroup = new THREE.Group();
      crownGroup.position.y = headY + 0.22;
      const band = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.155, 0.022, 8, 24)), goldMat);
      band.rotation.x = Math.PI / 2;
      crownGroup.add(band);
      for (let p = 0; p < 5; p++) {
        const pa = (p / 5) * Math.PI * 2;
        const spire = new THREE.Mesh(
          trackGeo(new THREE.ConeGeometry(0.036, p === 0 ? 0.16 : 0.12, 5)),
          goldMat
        );
        spire.position.set(Math.sin(pa) * 0.15, p === 0 ? 0.08 : 0.06, Math.cos(pa) * 0.15);
        crownGroup.add(spire);
      }
      bodyGroup.add(crownGroup);
    }
  }

  applyPrefs(initialPrefs);

  function setName(nextName) {
    const oldTex = plateMat.map;
    plateMat.map = createNameplateTexture(nextName);
    plateMat.needsUpdate = true;
    oldTex?.dispose();
  }

  return {
    group,
    bodyGroup,
    getHalo: () => haloMesh,
    aura,
    setName,
    applyPrefs,
    dispose: clearBody,
  };
}

function buildSkyGazebo(goldMat, darkMat, lightStripMat, glowTex) {
  const g = new THREE.Group();

  // Sculpted flared pedestal base
  const stemProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(3.6, 0.0),
    new THREE.Vector2(1.4, 0.5),
    new THREE.Vector2(0.95, 2.8),
    new THREE.Vector2(1.6, 4.6),
    new THREE.Vector2(5.2, 5.4),
    new THREE.Vector2(0.0, 5.4),
  ];
  const stem = new THREE.Mesh(new THREE.LatheGeometry(stemProfile, 28), darkMat);
  g.add(stem);

  // Lower deck ring
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.8, 0.35, 36), darkMat);
  deck.position.y = 0.12;
  g.add(deck);

  const deckRim = new THREE.Mesh(new THREE.TorusGeometry(5.65, 0.06, 8, 48), lightStripMat);
  deckRim.rotation.x = Math.PI / 2;
  deckRim.position.y = 0.25;
  g.add(deckRim);

  // Glowing canopy rim & saucer dome
  const canopyRim = new THREE.Mesh(new THREE.TorusGeometry(5.25, 0.085, 10, 48), lightStripMat);
  canopyRim.rotation.x = Math.PI / 2;
  canopyRim.position.y = 5.45;
  g.add(canopyRim);

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(5.15, 28, 12, 0, Math.PI * 2, 0, Math.PI * 0.28),
    goldMat
  );
  dome.position.y = 1.9;
  g.add(dome);

  // Perimeter slender columns
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 5.1, 8), goldMat);
    col.position.set(Math.cos(a) * 4.55, 2.75, Math.sin(a) * 4.55);
    g.add(col);
  }

  // Soft warm ambient glow inside gazebo
  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      color: '#ffca70',
      transparent: true,
      opacity: 0.48,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  glow.scale.set(9.5, 5.2, 1);
  glow.position.y = 3.0;
  g.add(glow);

  return g;
}

export function createGalaScene(container, options = {}) {
  const {
    avatarName = 'Guest',
    avatarPrefs = DEFAULT_AVATAR_PREFS,
    wishes = [],
    onNearbyWish = null,
    onSelectWish = null,
    onFirework = null,
    onCelebrate = null,
    onGuestGreet = null,
  } = options;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#090812');
  scene.fog = new THREE.FogExp2('#14111d', 0.0105);

  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || window.innerHeight;

  const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 300);
  camera.position.set(0, 6.2, 22.8);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance',
    alpha: false,
  });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.24;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.72;

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.enablePan = false;
  controls.minDistance = 4.6;
  controls.maxDistance = 31;
  controls.minPolarAngle = 0.24;
  controls.maxPolarAngle = Math.PI * 0.49;
  controls.target.set(0, 2.2, 0);
  controls.autoRotate = !prefersReducedMotion;
  controls.autoRotateSpeed = 0.34;

  const glowTex = createSoftGlowTexture();
  const marbleTextures = createArtDecoMarbleTextures();
  const windowTex = createSkylineWindowTexture();

  const goldMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ecc367'),
    metalness: 0.94,
    roughness: 0.2,
    emissive: new THREE.Color('#472c08'),
    emissiveIntensity: 0.38,
  });

  const goldTrimMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#fae098'),
    metalness: 0.9,
    roughness: 0.25,
    emissive: new THREE.Color('#d49633'),
    emissiveIntensity: 0.65,
  });

  const warmLightStripMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#ffecba'),
  });

  const marbleMaterial = new THREE.MeshStandardMaterial({
    map: marbleTextures.map,
    roughnessMap: marbleTextures.roughnessMap,
    color: new THREE.Color('#d9d4df'),
    metalness: 0.48,
    roughness: 0.28,
  });

  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#191522'),
    metalness: 0.65,
    roughness: 0.35,
  });

  // Sky & Stars
  scene.add(createNightSkyDome());

  const starCount = 1350;
  const starPos = new Float32Array(starCount * 3);
  const starColors = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const r = 68 + Math.random() * 56;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(0.08 + Math.random() * 0.92);
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi);
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

    const tint = Math.random();
    const c = new THREE.Color(
      tint > 0.68 ? '#ffe7b3' : tint > 0.32 ? '#f7f3ff' : '#c9d6ff'
    );
    starColors[i * 3] = c.r;
    starColors[i * 3 + 1] = c.g;
    starColors[i * 3 + 2] = c.b;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
  const starMat = new THREE.PointsMaterial({
    size: 0.48,
    map: glowTex,
    vertexColors: true,
    transparent: true,
    opacity: 0.92,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // Distant 360° Midnight City Skyline Ring
  const towerCount = 96;
  const towerGeo = new THREE.BoxGeometry(1, 1, 1);
  const towerMat = new THREE.MeshStandardMaterial({
    color: '#181422',
    map: windowTex,
    emissive: '#ffbe66',
    emissiveMap: windowTex,
    emissiveIntensity: 0.38,
    roughness: 0.6,
    metalness: 0.3,
  });
  const skyline = new THREE.InstancedMesh(towerGeo, towerMat, towerCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < towerCount; i++) {
    const a = (i / towerCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.03;
    const dist = 54 + Math.random() * 24;
    const w = 2.6 + Math.random() * 4.5;
    const d = 2.6 + Math.random() * 4.5;
    const h = 7 + Math.random() * 22;
    dummy.position.set(Math.cos(a) * dist, -12 + h * 0.5, Math.sin(a) * dist);
    dummy.rotation.set(0, -a + Math.PI / 2, 0);
    dummy.scale.set(w, h, d);
    dummy.updateMatrix();
    skyline.setMatrixAt(i, dummy.matrix);
  }
  skyline.instanceMatrix.needsUpdate = true;
  scene.add(skyline);

  // Subtle luminous sea-of-gold mist plane below the floating terrace
  const belowGlow = new THREE.Mesh(
    new THREE.RingGeometry(18, 86, 64),
    new THREE.MeshBasicMaterial({
      color: '#4a2e16',
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  belowGlow.rotation.x = -Math.PI / 2;
  belowGlow.position.y = -4.2;
  scene.add(belowGlow);

  // Flanking Floating Golden Sky Gazebos (framed inside the panoramic vista!)
  const leftGazebo = buildSkyGazebo(goldMaterial, darkMetalMat, warmLightStripMat, glowTex);
  leftGazebo.position.set(-22.5, -1.4, -18.5);
  scene.add(leftGazebo);

  const rightGazebo = buildSkyGazebo(goldMaterial, darkMetalMat, warmLightStripMat, glowTex);
  rightGazebo.position.set(22.5, -1.4, -18.5);
  scene.add(rightGazebo);

  // Lighting
  scene.add(new THREE.HemisphereLight('#cfd8f8', '#382210', 0.68));

  const keyLight = new THREE.DirectionalLight('#fff2cf', 2.45);
  keyLight.position.set(11, 16, 15);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight('#ffbe60', 1.65);
  rimLight.position.set(-14, 10, -14);
  scene.add(rimLight);

  const centerWarmLight = new THREE.PointLight('#ffd685', 34, 34, 1.45);
  centerWarmLight.position.set(0, 4.4, 4.6);
  scene.add(centerWarmLight);

  const backGlowLight = new THREE.PointLight('#f5ab49', 26, 36, 1.35);
  backGlowLight.position.set(0, 4.0, -5.5);
  scene.add(backGlowLight);

  // Circular Art Deco Black Marble Gala Pavilion
  const pavilion = new THREE.Group();
  scene.add(pavilion);

  const walkableFloors = [];

  const outerFloor = new THREE.Mesh(
    new THREE.CylinderGeometry(20, 20.6, 0.52, 80),
    marbleMaterial
  );
  outerFloor.position.y = -0.56;
  pavilion.add(outerFloor);
  walkableFloors.push(outerFloor);

  // Ornate gilded underside apron so the floating terrace looks sculpted
  const apron = new THREE.Mesh(
    new THREE.CylinderGeometry(20.6, 16.5, 1.25, 64),
    darkMetalMat
  );
  apron.position.y = -1.42;
  pavilion.add(apron);

  const tier1 = new THREE.Mesh(
    new THREE.CylinderGeometry(10.8, 11.2, 0.28, 72),
    marbleMaterial
  );
  tier1.position.y = -0.18;
  pavilion.add(tier1);
  walkableFloors.push(tier1);

  const tier2 = new THREE.Mesh(
    new THREE.CylinderGeometry(6.8, 7.0, 0.24, 72),
    marbleMaterial
  );
  tier2.position.y = 0.08;
  pavilion.add(tier2);
  walkableFloors.push(tier2);

  // Glowing golden step rims & inlaid rings
  const ringSpecs = [
    { r: 6.95, y: 0.19, tube: 0.048, mat: warmLightStripMat },
    { r: 7.05, y: 0.02, tube: 0.032, mat: goldTrimMaterial },
    { r: 10.95, y: -0.04, tube: 0.048, mat: warmLightStripMat },
    { r: 11.15, y: -0.22, tube: 0.032, mat: goldTrimMaterial },
    { r: 13.8, y: -0.29, tube: 0.03, mat: goldTrimMaterial },
    { r: 16.8, y: -0.29, tube: 0.026, mat: goldTrimMaterial },
    { r: 19.85, y: -0.29, tube: 0.055, mat: warmLightStripMat },
  ];
  ringSpecs.forEach((spec) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(spec.r, spec.tube, 10, 96),
      spec.mat
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = spec.y;
    pavilion.add(ring);
  });

  // Perimeter Golden Balustrade & Glowing Globe Lamps
  const railRadius = 19.4;
  const railTop = new THREE.Mesh(
    new THREE.TorusGeometry(railRadius, 0.055, 10, 96),
    goldMaterial
  );
  railTop.rotation.x = Math.PI / 2;
  railTop.position.y = 0.72;
  pavilion.add(railTop);

  const railMid = new THREE.Mesh(
    new THREE.TorusGeometry(railRadius, 0.028, 8, 96),
    goldTrimMaterial
  );
  railMid.rotation.x = Math.PI / 2;
  railMid.position.y = 0.25;
  pavilion.add(railMid);

  const postGeo = new THREE.CylinderGeometry(0.055, 0.085, 1.05, 8);
  const lampGlobeGeo = new THREE.SphereGeometry(0.16, 14, 12);
  const lampPostCount = 32;
  for (let i = 0; i < lampPostCount; i++) {
    const a = (i / lampPostCount) * Math.PI * 2;
    const px = Math.cos(a) * railRadius;
    const pz = Math.sin(a) * railRadius;
    const post = new THREE.Mesh(postGeo, goldMaterial);
    post.position.set(px, 0.22, pz);
    pavilion.add(post);

    if (i % 2 === 0) {
      const globe = new THREE.Mesh(lampGlobeGeo, warmLightStripMat);
      globe.position.set(px, 0.9, pz);
      pavilion.add(globe);

      const gSprite = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: glowTex,
          color: '#ffd485',
          transparent: true,
          opacity: 0.45,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      gSprite.scale.set(1.1, 1.1, 1);
      globe.add(gSprite);
    }
  }

  // Entrance Promenade Sculpted Golden Floor Candelabras / Braziers
  const brazierCoords = [
    [-3.6, 13.8],
    [3.6, 13.8],
    [-4.1, 10.6],
    [4.1, 10.6],
  ];
  const flameMat = new THREE.MeshBasicMaterial({ color: '#ffcf68' });
  const brazierFlames = [];
  brazierCoords.forEach(([bx, bz], idx) => {
    const fy = getFloorHeight(bx, bz);
    const bGroup = new THREE.Group();
    bGroup.position.set(bx, fy, bz);

    const bBase = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.44, 0.28, 12), goldMaterial);
    bBase.position.y = 0.14;
    bGroup.add(bBase);

    const bStem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.13, 1.25, 10), goldMaterial);
    bStem.position.y = 0.85;
    bGroup.add(bStem);

    const bBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.16, 0.24, 14), darkMetalMat);
    bBowl.position.y = 1.54;
    bGroup.add(bBowl);

    const bRim = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.036, 8, 24), goldTrimMaterial);
    bRim.rotation.x = Math.PI / 2;
    bRim.position.y = 1.66;
    bGroup.add(bRim);

    const flameCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 1), flameMat);
    flameCore.scale.set(0.85, 1.65, 0.85);
    flameCore.position.y = 1.84;
    bGroup.add(flameCore);
    brazierFlames.push({ mesh: flameCore, phase: idx * 1.3 });

    const flame = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: '#ffbe55',
        transparent: true,
        opacity: 0.82,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    flame.scale.set(1.45, 1.75, 1);
    flame.position.y = 1.94;
    bGroup.add(flame);

    pavilion.add(bGroup);
  });

  // Floor halo under monument
  const floorHalo = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 18),
    new THREE.MeshBasicMaterial({
      map: glowTex,
      color: '#ffca6e',
      transparent: true,
      opacity: 0.26,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  floorHalo.rotation.x = -Math.PI / 2;
  floorHalo.position.y = 0.22;
  pavilion.add(floorHalo);

  // Walk destination floor beacon
  const targetBeacon = new THREE.Mesh(
    new THREE.TorusGeometry(0.45, 0.032, 8, 32),
    new THREE.MeshBasicMaterial({
      color: '#ffe49e',
      transparent: true,
      opacity: 0,
    })
  );
  targetBeacon.rotation.x = Math.PI / 2;
  scene.add(targetBeacon);
  let targetBeaconLife = 0;

  // Grand Ornate Art Deco Colonnade Wings with Chandeliers & Fanlight Lattice
  const archGroup = new THREE.Group();
  pavilion.add(archGroup);

  const colonnadeRadius = 13.6;
  const colGeo = new THREE.CylinderGeometry(0.18, 0.23, 6.2, 16);
  const archTorusGeo = new THREE.TorusGeometry(1.76, 0.16, 12, 32, Math.PI);
  const archInnerGeo = new THREE.TorusGeometry(1.36, 0.045, 8, 28, Math.PI);
  const archLightGeo = new THREE.TorusGeometry(1.61, 0.052, 8, 28, Math.PI);
  const festoonMat = new THREE.MeshBasicMaterial({ color: '#ffeaad' });
  const beamVolMat = createVolumetricBeamMaterial('#ffd88a', 0.12);

  const buildWing = (startAngle, count, step) => {
    const wing = new THREE.Group();
    for (let i = 0; i <= count; i++) {
      const a = startAngle + i * step;
      const cx = Math.cos(a) * colonnadeRadius;
      const cz = Math.sin(a) * colonnadeRadius;

      // Twin sculpted pillar cluster
      const col = new THREE.Mesh(colGeo, goldMaterial);
      col.position.set(cx, 2.8, cz);
      wing.add(col);

      // Decorative gilded collar bands
      [1.2, 4.9, 5.78].forEach((cy) => {
        const band = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.042, 8, 16), goldTrimMaterial);
        band.rotation.x = Math.PI / 2;
        band.position.set(cx, cy, cz);
        wing.add(band);
      });

      // Stepped Art Deco plinth
      const plinth1 = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.36, 0.86), darkMetalMat);
      plinth1.position.set(cx, -0.14, cz);
      plinth1.rotation.y = -a;
      wing.add(plinth1);

      const plinth2 = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.24, 0.68), goldTrimMaterial);
      plinth2.position.set(cx, 0.14, cz);
      plinth2.rotation.y = -a;
      wing.add(plinth2);

      // Roofline finial urn globe
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), warmLightStripMat);
      finial.position.set(cx, 8.2, cz);
      wing.add(finial);

      if (i < count) {
        const midA = a + step * 0.5;
        const archAnchor = new THREE.Group();
        archAnchor.position.set(
          Math.cos(midA) * colonnadeRadius,
          5.75,
          Math.sin(midA) * colonnadeRadius
        );
        archAnchor.lookAt(0, 5.75, 0);

        archAnchor.add(new THREE.Mesh(archTorusGeo, goldMaterial));
        archAnchor.add(new THREE.Mesh(archLightGeo, warmLightStripMat));
        archAnchor.add(new THREE.Mesh(archInnerGeo, goldTrimMaterial));

        // Fanlight Art Deco sunburst spokes inside each arch
        for (let s = 1; s <= 5; s++) {
          const sa = (s / 6) * Math.PI;
          const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.42, 6), goldTrimMaterial);
          spoke.position.set(Math.cos(sa) * 1.56, Math.sin(sa) * 1.56, 0);
          spoke.rotation.z = sa - Math.PI / 2;
          archAnchor.add(spoke);
        }

        // Hanging warm pendant chandelier inside the arch
        const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.3, 6), goldMaterial);
        cord.position.y = 1.02;
        archAnchor.add(cord);

        const chand = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 1), warmLightStripMat);
        chand.scale.set(1, 1.45, 1);
        chand.position.y = 0.28;
        archAnchor.add(chand);

        const chandGlow = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: glowTex,
            color: '#ffd985',
            transparent: true,
            opacity: 0.62,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        chandGlow.scale.set(1.8, 1.8, 1);
        chand.add(chandGlow);

        // Sweeping ornate cornice roofline
        const beam = new THREE.Mesh(new THREE.BoxGeometry(3.78, 0.28, 0.56), goldMaterial);
        beam.position.y = 1.94;
        archAnchor.add(beam);

        const beamUpper = new THREE.Mesh(new THREE.BoxGeometry(3.78, 0.14, 0.42), darkMetalMat);
        beamUpper.position.y = 2.15;
        archAnchor.add(beamUpper);

        const beamLight = new THREE.Mesh(new THREE.BoxGeometry(3.68, 0.06, 0.6), warmLightStripMat);
        beamLight.position.y = 1.79;
        archAnchor.add(beamLight);

        // Subtle fairy-light garland curve between columns
        const curve = new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(-1.7, -0.55, 0.22),
          new THREE.Vector3(0, -1.25, 0.26),
          new THREE.Vector3(1.7, -0.55, 0.22)
        );
        curve.getPoints(9).forEach((pt) => {
          const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), festoonMat);
          bulb.position.copy(pt);
          archAnchor.add(bulb);
        });

        // Soft volumetric downlight cone beneath each arch
        const archBeam = new THREE.Mesh(new THREE.ConeGeometry(2.0, 5.8, 18, 1, true), beamVolMat);
        archBeam.position.set(0, -2.9, 0);
        archAnchor.add(archBeam);

        wing.add(archAnchor);
      }
    }
    return wing;
  };

  archGroup.add(buildWing(Math.PI * 0.92, 4, 0.26));
  archGroup.add(buildWing(Math.PI * 0.08 - 4 * 0.26, 4, 0.26));

  // Sculpted 3D "2027" Monument & Stepped Art Deco Plinth
  const monumentGroup = new THREE.Group();
  monumentGroup.position.set(0, 0.21, 0);
  scene.add(monumentGroup);

  const plinthLower = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.22, 2.35), darkMetalMat);
  plinthLower.position.y = 0.11;
  monumentGroup.add(plinthLower);

  const plinthTrim = new THREE.Mesh(new THREE.BoxGeometry(9.35, 0.055, 2.48), warmLightStripMat);
  plinthTrim.position.y = 0.22;
  monumentGroup.add(plinthTrim);

  const plinthUpper = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.16, 1.95), goldMaterial);
  plinthUpper.position.y = 0.3;
  monumentGroup.add(plinthUpper);

  const fontLoader = new FontLoader();
  const font = fontLoader.parse(gentilisBold);
  const textGeo = new TextGeometry('2027', {
    font,
    size: 3.15,
    depth: 0.78,
    curveSegments: 16,
    bevelEnabled: true,
    bevelThickness: 0.15,
    bevelSize: 0.095,
    bevelSegments: 5,
  });
  textGeo.computeBoundingBox();
  const bb = textGeo.boundingBox;
  const centerX = (bb.max.x + bb.min.x) * 0.5;
  textGeo.translate(-centerX, -bb.min.y, -(bb.max.z + bb.min.z) * 0.5);

  const textMesh = new THREE.Mesh(textGeo, goldMaterial);
  textMesh.position.y = 0.42;
  monumentGroup.add(textMesh);

  // Sweeping Upward Golden Volumetric Sky Spotlights behind 2027
  const skyBeams = [];
  const skyBeamMat = createVolumetricBeamMaterial('#ffe09c', 0.13);
  [-7.2, -3.6, 0, 3.6, 7.2].forEach((bx, idx) => {
    const beam = new THREE.Mesh(new THREE.ConeGeometry(2.6, 22, 18, 1, true), skyBeamMat);
    beam.position.set(bx, 10.6, -4.8);
    beam.rotation.x = -0.14;
    beam.rotation.z = Math.PI + (idx - 2) * 0.16;
    scene.add(beam);
    skyBeams.push({ mesh: beam, baseRotZ: beam.rotation.z, phase: idx * 1.15 });
  });

  // Orbiting ornate dual celestial rings around 2027
  const orbitRing1 = new THREE.Mesh(
    new THREE.TorusGeometry(6.25, 0.032, 8, 128),
    new THREE.MeshBasicMaterial({
      color: '#ffe399',
      transparent: true,
      opacity: 0.62,
    })
  );
  orbitRing1.position.y = 2.3;
  orbitRing1.rotation.set(Math.PI * 0.42, 0.2, 0.15);
  monumentGroup.add(orbitRing1);

  const orbitRing2 = new THREE.Mesh(
    new THREE.TorusGeometry(5.6, 0.022, 8, 128),
    new THREE.MeshBasicMaterial({
      color: '#ffd070',
      transparent: true,
      opacity: 0.44,
    })
  );
  orbitRing2.position.y = 2.3;
  orbitRing2.rotation.set(Math.PI * 0.58, -0.35, -0.2);
  monumentGroup.add(orbitRing2);

  // 4 Champagne Sparkler Fountains flanking the 2027 plinth!
  const fountainOrigins = [
    new THREE.Vector3(-4.8, 0.35, 0.8),
    new THREE.Vector3(4.8, 0.35, 0.8),
    new THREE.Vector3(-4.8, 0.35, -0.8),
    new THREE.Vector3(4.8, 0.35, -0.8),
  ];
  const fCount = 120;
  const fPos = new Float32Array(fCount * 3);
  const fVel = [];
  const fAge = new Float32Array(fCount);
  const fMaxAge = new Float32Array(fCount);

  const resetFountainSpark = (i, randomAge = false) => {
    const o = fountainOrigins[i % fountainOrigins.length];
    fPos[i * 3] = o.x + (Math.random() - 0.5) * 0.12;
    fPos[i * 3 + 1] = o.y;
    fPos[i * 3 + 2] = o.z + (Math.random() - 0.5) * 0.12;
    fVel[i] = new THREE.Vector3(
      (Math.random() - 0.5) * 1.15,
      2.6 + Math.random() * 2.1,
      (Math.random() - 0.5) * 1.15
    );
    fMaxAge[i] = 0.75 + Math.random() * 0.55;
    fAge[i] = randomAge ? Math.random() * fMaxAge[i] : 0;
  };
  for (let i = 0; i < fCount; i++) resetFountainSpark(i, true);

  const fGeo = new THREE.BufferGeometry();
  fGeo.setAttribute('position', new THREE.BufferAttribute(fPos, 3));
  const fMat = new THREE.PointsMaterial({
    size: 0.24,
    map: glowTex,
    color: '#ffe5a3',
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  scene.add(new THREE.Points(fGeo, fMat));

  // Controllable Gala Avatar
  const avatar = createAvatar(avatarName, glowTex, avatarPrefs);
  const spawnX = 0;
  const spawnZ = 11.4;
  avatar.group.position.set(spawnX, getFloorHeight(spawnX, spawnZ), spawnZ);
  avatar.group.rotation.y = Math.PI;
  scene.add(avatar.group);

  // Ambient Simulated Gala Guests strolling around the pavilion
  const guestConfigs = [
    {
      name: 'Maya',
      prefs: { style: 'female', outfit: 'ruby', skin: 'warm', accessory: 'crown', photoDataUrl: '' },
      start: [-6.8, 6.2],
      greeting: 'Happy New Year 2027! Loving the golden skyline!',
    },
    {
      name: 'Rohan',
      prefs: { style: 'male', outfit: 'obsidian', skin: 'honey', accessory: 'none', photoDataUrl: '' },
      start: [7.2, 5.4],
      greeting: 'Cheers to big dreams and bold adventures in 2027!',
    },
    {
      name: 'Elena',
      prefs: { style: 'female', outfit: 'emerald', skin: 'porcelain', accessory: 'halo', photoDataUrl: '' },
      start: [-8.4, -2.5],
      greeting: 'May 2027 bring calm mornings and warm memories!',
    },
    {
      name: 'Liam',
      prefs: { style: 'male', outfit: 'sapphire', skin: 'warm', accessory: 'none', photoDataUrl: '' },
      start: [8.6, -3.2],
      greeting: 'Tap the sky to launch golden fireworks together!',
    },
    {
      name: 'Aisha',
      prefs: { style: 'female', outfit: 'gold', skin: 'bronze', accessory: 'crown', photoDataUrl: '' },
      start: [-2.8, 8.6],
      greeting: 'Have you pinned a wish on the glowing 3D wall yet?',
    },
  ];

  const guestHitMeshes = [];
  const guests = guestConfigs.map((cfg, idx) => {
    const gAvatar = createAvatar(cfg.name, glowTex, cfg.prefs);
    const sx = cfg.start[0];
    const sz = cfg.start[1];
    gAvatar.group.position.set(sx, getFloorHeight(sx, sz), sz);
    gAvatar.group.rotation.y = Math.atan2(-sx, -sz);
    scene.add(gAvatar.group);

    // Invisible click hitbox for easy tapping/greeting
    const hitbox = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.55, 2.0, 8),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitbox.position.y = 1.0;
    hitbox.userData.guestIndex = idx;
    gAvatar.group.add(hitbox);
    guestHitMeshes.push(hitbox);

    return {
      cfg,
      avatar: gAvatar,
      target: null,
      waitTimer: 0.6 + idx * 0.55,
      walkCycle: idx * 1.4,
      stepTimer: 0.25,
      hopVelY: 0,
      hopOffset: 0,
      faceTarget: null,
      stuckTimer: 0,
      lastCheckPos: new THREE.Vector2(sx, sz),
    };
  });

  function isClearWaypoint(x, z) {
    // Stay strictly outside the 2027 plinth buffer and inside the balustrade
    const r = Math.hypot(x, z);
    if (r > 16.5) return false;
    if (Math.abs(x) < 5.9 && Math.abs(z) < 2.45) return false;
    return true;
  }

  function pickGuestWaypoint(guest) {
    // Try up to 10 times to pick an open courtyard waypoint clear of the monument
    for (let attempt = 0; attempt < 10; attempt++) {
      if (wishNodes.length > 0 && Math.random() < 0.5) {
        const pick = wishNodes[Math.floor(Math.random() * wishNodes.length)];
        const wx = pick.group.position.x;
        const wz = pick.group.position.z;
        const len = Math.hypot(wx, wz) || 1;
        const tx = wx - (wx / len) * 1.95;
        const tz = wz - (wz / len) * 1.95;
        if (isClearWaypoint(tx, tz)) {
          guest.target = new THREE.Vector2(tx, tz);
          guest.faceTarget = new THREE.Vector2(wx, wz);
          guest.stuckTimer = 0;
          guest.lastCheckPos.set(guest.avatar.group.position.x, guest.avatar.group.position.z);
          return;
        }
      } else {
        const a = Math.random() * Math.PI * 2;
        const r = 6.2 + Math.random() * 8.4;
        const tx = Math.cos(a) * r;
        const tz = Math.sin(a) * r;
        if (isClearWaypoint(tx, tz)) {
          guest.target = new THREE.Vector2(tx, tz);
          guest.faceTarget = new THREE.Vector2(0, 0);
          guest.stuckTimer = 0;
          guest.lastCheckPos.set(guest.avatar.group.position.x, guest.avatar.group.position.z);
          return;
        }
      }
    }
    // Safe fallback along outer front promenade
    guest.target = new THREE.Vector2((Math.random() - 0.5) * 10, 7.2 + Math.random() * 4.5);
    guest.faceTarget = new THREE.Vector2(0, 0);
    guest.stuckTimer = 0;
  }

  // Live 3D Wish Wall Gallery
  const wishWallGroup = new THREE.Group();
  scene.add(wishWallGroup);
  const wishNodes = [];
  const wishHitMeshes = [];
  let activeWishId = null;
  let lastNearbyWishId = null;
  let dismissedWishId = null;

  const wishAngles = [
    1.12, 1.98, 2.55, 0.52, -0.12, 3.22, -0.68, -2.46, -1.15, -1.98, 1.48, -1.57,
  ];

  const plaqueGeo = new THREE.PlaneGeometry(2.35, 1.65);
  const backFrameGeo = new THREE.BoxGeometry(2.42, 1.72, 0.05);
  const stemGeo = new THREE.CylinderGeometry(0.036, 0.056, 1.45, 10);
  const baseDiscGeo = new THREE.CylinderGeometry(0.36, 0.44, 0.1, 16);
  const orbGeo = new THREE.SphereGeometry(0.115, 14, 12);

  function clearWishWall() {
    wishNodes.forEach((node) => {
      wishWallGroup.remove(node.group);
      node.frontMat.map?.dispose();
      node.frontMat.dispose();
      node.frameMat.dispose();
      node.halo.material.dispose();
    });
    wishNodes.length = 0;
    wishHitMeshes.length = 0;
  }

  function setWishes(items = [], { focusId = null } = {}) {
    clearWishWall();

    items.forEach((wish, idx) => {
      const angle = wishAngles[idx % wishAngles.length];
      const radius = idx === 0 ? 8.9 : idx >= 10 ? 12.2 : 9.45 + (idx % 2) * 0.55;
      const wx = Math.cos(angle) * radius;
      const wz = Math.sin(angle) * radius;
      const floorY = getFloorHeight(wx, wz);

      const nodeGroup = new THREE.Group();
      nodeGroup.position.set(wx, floorY, wz);
      nodeGroup.lookAt(0, floorY, 4.5);

      const stem = new THREE.Mesh(stemGeo, goldTrimMaterial);
      stem.position.y = 0.72;
      nodeGroup.add(stem);

      const base = new THREE.Mesh(baseDiscGeo, goldMaterial);
      base.position.y = 0.05;
      nodeGroup.add(base);

      const plaqueHolder = new THREE.Group();
      plaqueHolder.position.y = 1.94;
      nodeGroup.add(plaqueHolder);

      const frameMat = new THREE.MeshStandardMaterial({
        color: wish.isFeatured ? '#ffdf8c' : wish.isUserWish ? '#6ee69d' : '#c9973b',
        metalness: 0.88,
        roughness: 0.22,
        emissive: wish.isFeatured ? '#8f6215' : wish.isUserWish ? '#176138' : '#3d2808',
        emissiveIntensity: 0.5,
      });
      const backFrame = new THREE.Mesh(backFrameGeo, frameMat);
      backFrame.position.z = -0.032;
      plaqueHolder.add(backFrame);

      const frontTex = createWishPlaqueTexture(wish);
      const frontMat = new THREE.MeshBasicMaterial({
        map: frontTex,
        transparent: true,
        side: THREE.FrontSide,
      });
      // Front card face
      const plaqueMesh = new THREE.Mesh(plaqueGeo, frontMat);
      plaqueMesh.userData.wishId = wish.id;
      plaqueHolder.add(plaqueMesh);
      wishHitMeshes.push(plaqueMesh);

      // Matching reverse card face so plaques look crisp from 360 degrees
      const backFaceMesh = new THREE.Mesh(plaqueGeo, frontMat);
      backFaceMesh.position.z = -0.064;
      backFaceMesh.rotation.y = Math.PI;
      backFaceMesh.userData.wishId = wish.id;
      plaqueHolder.add(backFaceMesh);
      wishHitMeshes.push(backFaceMesh);

      const orb = new THREE.Mesh(
        orbGeo,
        new THREE.MeshBasicMaterial({
          color: wish.isFeatured ? '#fff0b8' : wish.isUserWish ? '#9affc1' : '#ffd57a',
        })
      );
      orb.position.set(0, 1.07, 0);
      plaqueHolder.add(orb);

      const halo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: glowTex,
          color: wish.isFeatured ? '#ffe89c' : wish.isUserWish ? '#7ff0a9' : '#ffbd55',
          transparent: true,
          opacity: 0.56,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      halo.scale.set(wish.isFeatured ? 1.6 : 1.1, wish.isFeatured ? 1.6 : 1.1, 1);
      orb.add(halo);

      wishWallGroup.add(nodeGroup);
      wishNodes.push({
        wish,
        group: nodeGroup,
        plaqueHolder,
        frontMat,
        frameMat,
        halo,
        phase: idx * 0.9,
      });
    });

    if (focusId) {
      const target = wishNodes.find((n) => n.wish.id === focusId);
      if (target) {
        activeWishId = focusId;
        spawnLantern({ isWish: true, origin: target.group.position });
        launchFirework(new THREE.Vector3(target.group.position.x, 8.8, target.group.position.z - 2));
      }
    }
  }

  // Floating Sky Lanterns
  const lanternGeo = createLanternGeometry();
  const lanternMat = new THREE.MeshStandardMaterial({
    color: '#ffcf7a',
    emissive: '#ff9d33',
    emissiveIntensity: 1.6,
    roughness: 0.52,
    metalness: 0.05,
    transparent: true,
    opacity: 0.94,
  });

  const wishLanternMat = new THREE.MeshStandardMaterial({
    color: '#fff4c8',
    emissive: '#ffc454',
    emissiveIntensity: 2.25,
    roughness: 0.35,
    metalness: 0.08,
  });

  const lanterns = [];
  const lanternCount = 66;
  const lanternsGroup = new THREE.Group();
  scene.add(lanternsGroup);

  function spawnLantern({ isWish = false, origin = null } = {}) {
    const mesh = new THREE.Mesh(lanternGeo, isWish ? wishLanternMat : lanternMat);
    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: isWish ? '#ffe89c' : '#ffb854',
        transparent: true,
        opacity: isWish ? 0.85 : 0.52,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    halo.scale.set(isWish ? 2.4 : 1.5, isWish ? 2.4 : 1.5, 1);
    mesh.add(halo);

    if (isWish) {
      if (origin) {
        mesh.position.set(origin.x, origin.y + 2.6, origin.z);
      } else {
        mesh.position.set(avatar.group.position.x, avatar.group.position.y + 2.2, avatar.group.position.z);
      }
      mesh.scale.setScalar(1.28);
    } else {
      const r = 8.5 + Math.random() * 28;
      const a = Math.random() * Math.PI * 2;
      mesh.position.set(Math.cos(a) * r, 2.0 + Math.random() * 26, Math.sin(a) * r);
      mesh.scale.setScalar(0.55 + Math.random() * 0.65);
    }

    lanternsGroup.add(mesh);
    lanterns.push({
      mesh,
      halo,
      speedY: isWish ? 1.55 + Math.random() * 0.3 : 0.28 + Math.random() * 0.42,
      swayAmp: 0.18 + Math.random() * 0.32,
      swaySpeed: 0.45 + Math.random() * 0.5,
      phase: Math.random() * Math.PI * 2,
      baseX: mesh.position.x,
      baseZ: mesh.position.z,
      isWish,
    });
  }

  for (let i = 0; i < lanternCount; i++) {
    spawnLantern();
  }

  setWishes(wishes);

  // Ambient Champagne Stardust
  const dustCount = 290;
  const dustPos = new Float32Array(dustCount * 3);
  const dustPhase = new Float32Array(dustCount);
  for (let i = 0; i < dustCount; i++) {
    const r = Math.random() * 21;
    const a = Math.random() * Math.PI * 2;
    dustPos[i * 3] = Math.cos(a) * r;
    dustPos[i * 3 + 1] = 0.4 + Math.random() * 13;
    dustPos[i * 3 + 2] = Math.sin(a) * r;
    dustPhase[i] = Math.random() * Math.PI * 2;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustMat = new THREE.PointsMaterial({
    size: 0.25,
    map: glowTex,
    color: '#ffe5a8',
    transparent: true,
    opacity: 0.66,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  scene.add(new THREE.Points(dustGeo, dustMat));

  // Avatar footstep sparkle trail
  const trailParticles = [];
  const trailGeo = new THREE.SphereGeometry(0.055, 6, 6);
  const trailMatBase = new THREE.MeshBasicMaterial({
    color: '#ffe69f',
    transparent: true,
    opacity: 0.85,
  });

  function spawnStepSparkle(x, y, z) {
    const m = new THREE.Mesh(trailGeo, trailMatBase.clone());
    m.position.set(
      x + (Math.random() - 0.5) * 0.28,
      y + 0.08 + Math.random() * 0.12,
      z + (Math.random() - 0.5) * 0.28
    );
    scene.add(m);
    trailParticles.push({ mesh: m, life: 0, maxLife: 0.72 });
  }

  const pulseRings = [];
  function spawnCelebrationPulseAt(pos) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.45, 0.045, 10, 48),
      new THREE.MeshBasicMaterial({
        color: '#ffe89c',
        transparent: true,
        opacity: 0.95,
      })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(pos.x, pos.y + 0.14, pos.z);
    scene.add(ring);
    pulseRings.push({ mesh: ring, life: 0, maxLife: 0.85 });
  }

  function spawnCelebrationPulse() {
    spawnCelebrationPulseAt(avatar.group.position);
  }

  // Fireworks Particle System
  const fireworkBursts = [];
  const palette = [
    new THREE.Color('#fff2c2'),
    new THREE.Color('#f5c969'),
    new THREE.Color('#ffad5a'),
    new THREE.Color('#ffd6b3'),
    new THREE.Color('#ffffff'),
  ];

  function launchFirework(origin) {
    const pos = origin
      ? origin.clone()
      : new THREE.Vector3(
          (Math.random() - 0.5) * 28,
          9.0 + Math.random() * 8.0,
          -11 - Math.random() * 14
        );

    const count = 95;
    const positions = new Float32Array(count * 3);
    const velocities = [];
    const colors = new Float32Array(count * 3);
    const baseColor = palette[Math.floor(Math.random() * palette.length)];
    const secondaryColor = palette[Math.floor(Math.random() * palette.length)];

    for (let i = 0; i < count; i++) {
      positions[i * 3] = pos.x;
      positions[i * 3 + 1] = pos.y;
      positions[i * 3 + 2] = pos.z;

      const u = Math.random();
      const v = Math.random();
      const theta = 2 * Math.PI * u;
      const phi = Math.acos(2 * v - 1);
      const speed = (i % 4 === 0 ? 0.58 : 1.0) * (3.8 + Math.random() * 4.0);

      velocities.push(
        new THREE.Vector3(
          Math.sin(phi) * Math.cos(theta) * speed,
          Math.cos(phi) * speed,
          Math.sin(phi) * Math.sin(theta) * speed
        )
      );

      const mixCol = baseColor.clone().lerp(secondaryColor, Math.random() * 0.45);
      colors[i * 3] = mixCol.r;
      colors[i * 3 + 1] = mixCol.g;
      colors[i * 3 + 2] = mixCol.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.48,
      map: glowTex,
      vertexColors: true,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const points = new THREE.Points(geo, mat);
    scene.add(points);

    fireworkBursts.push({
      points,
      geo,
      mat,
      velocities,
      life: 0,
      maxLife: 2.15 + Math.random() * 0.7,
    });
  }

  function launchFireworkShow(count = 4) {
    for (let i = 0; i < count; i++) {
      window.setTimeout(() => {
        if (!disposed) launchFirework();
      }, i * 240);
    }
  }

  // Movement & Camera Mode State
  let cameraMode = 'orbit';
  let walkingEnabled = false;
  const keys = new Set();
  const joystick = { x: 0, y: 0 };
  let walkTarget = null;
  let hopVelY = 0;
  let hopOffset = 0;
  let walkCycle = 0;
  let stepTimer = 0;

  function isTypingInField(target) {
    if (!target) return false;
    const tag = target.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || target.isContentEditable;
  }

  function celebrate() {
    if (hopOffset <= 0.02) {
      hopVelY = 4.6;
    }
    spawnCelebrationPulse();
    spawnLantern({ isWish: true });
    onCelebrate?.();
    launchFirework(
      new THREE.Vector3(
        avatar.group.position.x + (Math.random() - 0.5) * 4,
        9.0,
        avatar.group.position.z - 8
      )
    );
  }

  const onKeyDown = (e) => {
    if (!walkingEnabled || isTypingInField(e.target)) return;
    if (
      e.code === 'ArrowUp' ||
      e.code === 'ArrowDown' ||
      e.code === 'ArrowLeft' ||
      e.code === 'ArrowRight' ||
      e.code === 'Space'
    ) {
      e.preventDefault();
    }
    keys.add(e.code);
    if (e.code === 'Space' && !e.repeat) {
      celebrate();
    }
  };

  const onKeyUp = (e) => {
    keys.delete(e.code);
  };

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  const raycaster = new THREE.Raycaster();
  const pointerDown = { x: 0, y: 0, time: 0 };

  const onPointerDown = (e) => {
    pointerDown.x = e.clientX;
    pointerDown.y = e.clientY;
    pointerDown.time = performance.now();
  };

  const onPointerUp = (e) => {
    const dist = Math.hypot(e.clientX - pointerDown.x, e.clientY - pointerDown.y);
    const dt = performance.now() - pointerDown.time;
    if (dist > 8 || dt > 360) return;

    const rect = renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    );
    raycaster.setFromCamera(ndc, camera);

    if (wishHitMeshes.length > 0) {
      const wishHits = raycaster.intersectObjects(wishHitMeshes, false);
      if (wishHits.length > 0) {
        const hitId = wishHits[0].object.userData.wishId;
        const found = wishNodes.find((n) => n.wish.id === hitId);
        if (found) {
          activeWishId = hitId;
          onSelectWish?.(found.wish);
          return;
        }
      }
    }

    // Did user tap an AI Gala Guest to say hello?
    if (guestHitMeshes.length > 0) {
      const guestHits = raycaster.intersectObjects(guestHitMeshes, false);
      if (guestHits.length > 0) {
        const gIdx = guestHits[0].object.userData.guestIndex;
        const guest = guests[gIdx];
        if (guest) {
          guest.target = null;
          guest.waitTimer = 3.8;
          guest.faceTarget = new THREE.Vector2(avatar.group.position.x, avatar.group.position.z);
          if (guest.hopOffset <= 0.02) guest.hopVelY = 3.8;
          spawnCelebrationPulseAt(guest.avatar.group.position);
          onGuestGreet?.(guest.cfg.name, guest.cfg.greeting);
          return;
        }
      }
    }

    if (walkingEnabled && cameraMode === 'walk') {
      const floorHits = raycaster.intersectObjects(walkableFloors, false);
      if (floorHits.length > 0) {
        const p = floorHits[0].point;
        const clamped = clampAvatarPos(p.x, p.z);
        walkTarget = new THREE.Vector2(clamped.x, clamped.z);
        targetBeacon.position.set(clamped.x, getFloorHeight(clamped.x, clamped.z) + 0.06, clamped.z);
        targetBeaconLife = 1.0;
        return;
      }
    }

    const target = raycaster.ray.origin
      .clone()
      .add(raycaster.ray.direction.clone().multiplyScalar(22));
    target.y = Math.max(4.8, Math.min(18, target.y));
    launchFirework(target);
    onFirework?.();
  };

  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  renderer.domElement.addEventListener('pointerup', onPointerUp);

  function clampAvatarPos(x, z) {
    let nx = x;
    let nz = z;

    const maxR = 18.2;
    const r = Math.hypot(nx, nz);
    if (r > maxR) {
      nx = (nx / r) * maxR;
      nz = (nz / r) * maxR;
    }

    const boxHalfX = 5.1;
    const boxHalfZ = 1.55;
    if (Math.abs(nx) < boxHalfX && Math.abs(nz) < boxHalfZ) {
      const penX = boxHalfX - Math.abs(nx);
      const penZ = boxHalfZ - Math.abs(nz);
      if (penZ < penX) {
        nz = nz >= 0 ? boxHalfZ : -boxHalfZ;
      } else {
        nx = nx >= 0 ? boxHalfX : -boxHalfX;
      }
    }

    return { x: nx, z: nz };
  }

  let camTransition = null;

  function setCameraMode(mode) {
    cameraMode = mode === 'orbit' ? 'orbit' : 'walk';
    if (cameraMode === 'walk') {
      controls.autoRotate = false;
      controls.minDistance = 4.6;
      controls.maxDistance = 17;
      const desiredTarget = new THREE.Vector3(
        avatar.group.position.x,
        avatar.group.position.y + 1.65,
        avatar.group.position.z - 1.2
      );
      const back = new THREE.Vector3(0, 0, 1).applyAxisAngle(
        new THREE.Vector3(0, 1, 0),
        avatar.group.rotation.y + Math.PI
      );
      const desiredPos = desiredTarget
        .clone()
        .addScaledVector(back, 8.2)
        .add(new THREE.Vector3(0, 2.55, 0));
      camTransition = {
        start: performance.now(),
        duration: prefersReducedMotion ? 10 : 1200,
        fromPos: camera.position.clone(),
        toPos: desiredPos,
        fromTarget: controls.target.clone(),
        toTarget: desiredTarget,
      };
    } else {
      controls.autoRotate = !prefersReducedMotion;
      controls.minDistance = 8.5;
      controls.maxDistance = 31;
      camTransition = {
        start: performance.now(),
        duration: prefersReducedMotion ? 10 : 1200,
        fromPos: camera.position.clone(),
        toPos: new THREE.Vector3(0, 5.4, 23.2),
        fromTarget: controls.target.clone(),
        toTarget: new THREE.Vector3(0, 2.0, 0),
      };
    }
  }

  function playEntrance() {
    walkingEnabled = true;
    cameraMode = 'walk';
    controls.autoRotate = false;
    controls.minDistance = 4.6;
    controls.maxDistance = 17;

    const desiredTarget = new THREE.Vector3(
      avatar.group.position.x,
      avatar.group.position.y + 1.85,
      avatar.group.position.z - 3.6
    );
    const desiredPos = new THREE.Vector3(
      avatar.group.position.x,
      avatar.group.position.y + 3.8,
      avatar.group.position.z + 8.6
    );

    camTransition = {
      start: performance.now(),
      duration: prefersReducedMotion ? 10 : 1700,
      fromPos: camera.position.clone(),
      toPos: desiredPos,
      fromTarget: controls.target.clone(),
      toTarget: desiredTarget,
    };
    launchFireworkShow(5);
  }

  function setJoystickVector(x, y) {
    joystick.x = Math.max(-1, Math.min(1, x));
    joystick.y = Math.max(-1, Math.min(1, y));
  }

  function setAvatarName(name) {
    avatar.setName(name);
  }

  function setAvatarPrefs(prefs) {
    avatar.applyPrefs(prefs);
  }

  function focusAvatarFront({ sideLayout = true } = {}) {
    // Swing camera directly in front of the avatar facing them head-to-toe,
    // shifted so the avatar stands cleanly on the LEFT side beside the center message box!
    const fwd = new THREE.Vector3(0, 0, 1).applyAxisAngle(
      new THREE.Vector3(0, 1, 0),
      avatar.group.rotation.y
    );
    // Camera looks opposite `fwd`, so screen-right = cross(-fwd, UP)
    const camRight = new THREE.Vector3()
      .crossVectors(fwd.clone().negate(), THREE.Object3D.DEFAULT_UP)
      .normalize();

    const dist = sideLayout ? 5.65 : 5.2;
    const target = new THREE.Vector3(
      avatar.group.position.x,
      avatar.group.position.y + (sideLayout ? 1.12 : 0.65),
      avatar.group.position.z
    );

    if (sideLayout) {
      // Shift target to the camera's RIGHT so the avatar lands in the open LEFT lane!
      const halfWidthAtTarget =
        dist * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * camera.aspect;
      // Place avatar near normalized screen X ≈ -0.66 (centered in left third)
      target.addScaledVector(camRight, halfWidthAtTarget * 0.66);
    }

    const pos = target
      .clone()
      .addScaledVector(fwd, dist)
      .add(new THREE.Vector3(0, 0.36, 0));

    controls.autoRotate = false;
    camTransition = {
      start: performance.now(),
      duration: prefersReducedMotion ? 10 : 950,
      fromPos: camera.position.clone(),
      toPos: pos,
      fromTarget: controls.target.clone(),
      toTarget: target,
    };
  }

  function releaseWishLantern() {
    spawnLantern({ isWish: true });
    spawnCelebrationPulse();
    launchFirework(new THREE.Vector3(avatar.group.position.x, 9.2, avatar.group.position.z - 6));
  }

  function clearActiveWish() {
    dismissedWishId = lastNearbyWishId;
    activeWishId = null;
  }

  const onResize = () => {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };
  window.addEventListener('resize', onResize);

  let disposed = false;
  let rafId = 0;
  let lastTime = performance.now();
  let autoFireworkTimer = 1.6;

  const forwardVec = new THREE.Vector3();
  const rightVec = new THREE.Vector3();
  const moveVec = new THREE.Vector3();
  const prevAvatarPos = new THREE.Vector3();

  launchFirework(new THREE.Vector3(-8, 10.8, -13));
  launchFirework(new THREE.Vector3(8.5, 11.4, -14));

  function animate(now) {
    if (disposed) return;
    rafId = requestAnimationFrame(animate);

    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    const t = now * 0.001;

    if (camTransition) {
      const p = Math.min(1, (now - camTransition.start) / camTransition.duration);
      const ease = 1 - Math.pow(1 - p, 3);
      camera.position.lerpVectors(camTransition.fromPos, camTransition.toPos, ease);
      controls.target.lerpVectors(camTransition.fromTarget, camTransition.toTarget, ease);
      if (p >= 1) camTransition = null;
    }

    let moveSpeedNorm = 0;
    if (walkingEnabled) {
      let inputX = joystick.x;
      let inputY = joystick.y;
      if (keys.has('KeyA') || keys.has('ArrowLeft')) inputX -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) inputX += 1;
      if (keys.has('KeyW') || keys.has('ArrowUp')) inputY += 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) inputY -= 1;

      prevAvatarPos.copy(avatar.group.position);
      moveVec.set(0, 0, 0);

      if (Math.hypot(inputX, inputY) > 0.08) {
        walkTarget = null;
        camera.getWorldDirection(forwardVec);
        forwardVec.y = 0;
        if (forwardVec.lengthSq() < 0.0001) forwardVec.set(0, 0, -1);
        forwardVec.normalize();
        rightVec.crossVectors(forwardVec, THREE.Object3D.DEFAULT_UP).normalize();

        moveVec.addScaledVector(rightVec, inputX).addScaledVector(forwardVec, inputY);
        const mag = Math.min(1, moveVec.length());
        moveVec.normalize();

        const isSprint = keys.has('ShiftLeft') || keys.has('ShiftRight');
        const speed = (isSprint ? 6.8 : 4.4) * mag;
        moveVec.multiplyScalar(speed * dt);
        moveSpeedNorm = mag;
      } else if (walkTarget) {
        const dx = walkTarget.x - avatar.group.position.x;
        const dz = walkTarget.y - avatar.group.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 0.22) {
          walkTarget = null;
        } else {
          const speed = Math.min(4.4, dist * 4.5);
          moveVec.set((dx / dist) * speed * dt, 0, (dz / dist) * speed * dt);
          moveSpeedNorm = Math.min(1, speed / 4.4);
        }
      }

      if (moveVec.lengthSq() > 0) {
        const next = clampAvatarPos(
          avatar.group.position.x + moveVec.x,
          avatar.group.position.z + moveVec.z
        );
        avatar.group.position.x = next.x;
        avatar.group.position.z = next.z;

        const targetAngle = Math.atan2(moveVec.x, moveVec.z);
        let diff = targetAngle - avatar.group.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        avatar.group.rotation.y += diff * Math.min(1, dt * 11);

        stepTimer -= dt;
        if (stepTimer <= 0) {
          spawnStepSparkle(avatar.group.position.x, avatar.group.position.y, avatar.group.position.z);
          stepTimer = 0.14;
        }

        if (cameraMode === 'walk' && !camTransition) {
          const deltaX = avatar.group.position.x - prevAvatarPos.x;
          const deltaZ = avatar.group.position.z - prevAvatarPos.z;
          camera.position.x += deltaX;
          camera.position.z += deltaZ;
          controls.target.x += deltaX;
          controls.target.z += deltaZ;
        }
      }

      const floorY = getFloorHeight(avatar.group.position.x, avatar.group.position.z);
      if (hopVelY !== 0 || hopOffset > 0) {
        hopOffset += hopVelY * dt;
        hopVelY -= 13.5 * dt;
        if (hopOffset <= 0) {
          hopOffset = 0;
          hopVelY = 0;
        }
      }
      const targetY = floorY + hopOffset;
      avatar.group.position.y += (targetY - avatar.group.position.y) * Math.min(1, dt * 12);

      walkCycle += dt * (moveSpeedNorm > 0.05 ? 9.5 : 2.1);
      avatar.bodyGroup.position.y =
        moveSpeedNorm > 0.05 ? Math.abs(Math.sin(walkCycle)) * 0.08 : Math.sin(walkCycle) * 0.035;
      avatar.bodyGroup.rotation.x = moveSpeedNorm * 0.09;
      const halo = avatar.getHalo();
      if (halo) halo.rotation.z = t * 1.4;
      avatar.aura.material.opacity = 0.45 + Math.sin(t * 2.8) * 0.08;

      let closestNode = null;
      let closestDist = 2.85;
      for (let i = 0; i < wishNodes.length; i++) {
        const n = wishNodes[i];
        const d = Math.hypot(
          avatar.group.position.x - n.group.position.x,
          avatar.group.position.z - n.group.position.z
        );
        if (d < closestDist) {
          closestDist = d;
          closestNode = n;
        }
      }

      if (closestNode) {
        if (closestNode.wish.id !== lastNearbyWishId && closestNode.wish.id !== dismissedWishId) {
          lastNearbyWishId = closestNode.wish.id;
          activeWishId = closestNode.wish.id;
          onNearbyWish?.(closestNode.wish);
        }
      } else if (lastNearbyWishId !== null) {
        lastNearbyWishId = null;
        dismissedWishId = null;
        if (activeWishId !== null) {
          activeWishId = null;
          onNearbyWish?.(null);
        }
      }
    }

    // Animate strolling Gala Guests with monument avoidance, guest separation & stuck recovery
    for (let i = 0; i < guests.length; i++) {
      const g = guests[i];
      const gp = g.avatar.group.position;
      let gSpeedNorm = 0;

      if (g.target) {
        let dirX = g.target.x - gp.x;
        let dirZ = g.target.y - gp.z;
        const dist = Math.hypot(dirX, dirZ);

        // Give the player comfortable personal space
        const distToPlayer = Math.hypot(
          gp.x - avatar.group.position.x,
          gp.z - avatar.group.position.z
        );

        if (dist < 0.42 || distToPlayer < 1.35) {
          g.target = null;
          g.waitTimer = 2.0 + Math.random() * 2.8;
          if (distToPlayer < 1.35) {
            g.faceTarget = new THREE.Vector2(avatar.group.position.x, avatar.group.position.z);
          }
        } else {
          dirX /= dist;
          dirZ /= dist;

          // Obstacle avoidance: smoothly curve around the 2027 plinth instead of pushing into it!
          const crossingMonument =
            (gp.z > 1.2 && g.target.y < -1.2) || (gp.z < -1.2 && g.target.y > 1.2);
          const nearPlinth = Math.abs(gp.x) < 6.1 && Math.abs(gp.z) < 2.8;
          if (nearPlinth && (crossingMonument || Math.abs(gp.z) < 1.9)) {
            const detourSign = gp.x >= 0 ? 1 : -1;
            const detourX = detourSign * 6.5 - gp.x;
            const detourZ = 0 - gp.z;
            const dLen = Math.hypot(detourX, detourZ) || 1;
            dirX = dirX * 0.25 + (detourX / dLen) * 0.95;
            dirZ = dirZ * 0.25 + (detourZ / dLen) * 0.95;
          }

          // Soft separation from other guests so they never pile up or block each other
          for (let j = 0; j < guests.length; j++) {
            if (j === i) continue;
            const op = guests[j].avatar.group.position;
            const sx = gp.x - op.x;
            const sz = gp.z - op.z;
            const sd = Math.hypot(sx, sz);
            if (sd > 0.001 && sd < 1.55) {
              const push = (1.55 - sd) * 0.9;
              dirX += (sx / sd) * push;
              dirZ += (sz / sd) * push;
            }
          }

          const finalLen = Math.hypot(dirX, dirZ) || 1;
          dirX /= finalLen;
          dirZ /= finalLen;

          const speed = 1.7 + (i % 2) * 0.25;
          const next = clampAvatarPos(
            gp.x + dirX * speed * dt,
            gp.z + dirZ * speed * dt
          );
          gp.x = next.x;
          gp.z = next.z;
          gSpeedNorm = 1;

          const angle = Math.atan2(dirX, dirZ);
          let diff = angle - g.avatar.group.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          g.avatar.group.rotation.y += diff * Math.min(1, dt * 6);

          g.stepTimer -= dt;
          if (g.stepTimer <= 0) {
            spawnStepSparkle(gp.x, gp.y, gp.z);
            g.stepTimer = 0.32;
          }

          // Stuck failsafe: if barely moved over ~1.0s, pick a brand-new clear waypoint!
          g.stuckTimer += dt;
          if (g.stuckTimer >= 1.0) {
            const moved = Math.hypot(gp.x - g.lastCheckPos.x, gp.z - g.lastCheckPos.y);
            if (moved < 0.22) {
              pickGuestWaypoint(g);
            } else {
              g.stuckTimer = 0;
              g.lastCheckPos.set(gp.x, gp.z);
            }
          }
        }
      } else {
        g.waitTimer -= dt;
        if (g.faceTarget) {
          const fx = g.faceTarget.x - gp.x;
          const fz = g.faceTarget.y - gp.z;
          const fAngle = Math.atan2(fx, fz);
          let diff = fAngle - g.avatar.group.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          g.avatar.group.rotation.y += diff * Math.min(1, dt * 4);
        }
        if (g.waitTimer <= 0) {
          pickGuestWaypoint(g);
        }
      }

      if (g.hopVelY !== 0 || g.hopOffset > 0) {
        g.hopOffset += g.hopVelY * dt;
        g.hopVelY -= 12.0 * dt;
        if (g.hopOffset <= 0) {
          g.hopOffset = 0;
          g.hopVelY = 0;
        }
      }

      const gFloorY = getFloorHeight(gp.x, gp.z);
      gp.y += (gFloorY + g.hopOffset - gp.y) * Math.min(1, dt * 10);

      g.walkCycle += dt * (gSpeedNorm > 0.1 ? 6.8 : 2.0);
      g.avatar.bodyGroup.position.y =
        gSpeedNorm > 0.1 ? Math.abs(Math.sin(g.walkCycle)) * 0.065 : Math.sin(g.walkCycle) * 0.03;
      g.avatar.bodyGroup.rotation.x = gSpeedNorm * 0.055;
      const gHalo = g.avatar.getHalo();
      if (gHalo) gHalo.rotation.z = t * 1.15 + i;
      g.avatar.aura.material.opacity = 0.36 + Math.sin(t * 2.4 + i) * 0.06;
    }

    // Sweeping sky spotlight beams & flickering brazier flames
    if (!prefersReducedMotion) {
      for (let i = 0; i < skyBeams.length; i++) {
        const sb = skyBeams[i];
        sb.mesh.rotation.z = sb.baseRotZ + Math.sin(t * 0.42 + sb.phase) * 0.14;
      }
      for (let i = 0; i < brazierFlames.length; i++) {
        const bf = brazierFlames[i];
        const flicker = 0.92 + Math.sin(t * 6.5 + bf.phase) * 0.1 + Math.sin(t * 11.2 + bf.phase) * 0.05;
        bf.mesh.scale.set(0.85 * flicker, 1.65 * flicker, 0.85 * flicker);
        bf.mesh.rotation.y = t * 1.4 + bf.phase;
      }
    }

    // Champagne sparkler fountains
    const fArr = fGeo.attributes.position.array;
    for (let i = 0; i < fCount; i++) {
      fAge[i] += dt;
      if (fAge[i] >= fMaxAge[i]) {
        resetFountainSpark(i, false);
      } else {
        const v = fVel[i];
        v.y -= 4.2 * dt;
        fArr[i * 3] += v.x * dt;
        fArr[i * 3 + 1] += v.y * dt;
        fArr[i * 3 + 2] += v.z * dt;
      }
    }
    fGeo.attributes.position.needsUpdate = true;

    // Wish Wall plaques animation
    for (let i = 0; i < wishNodes.length; i++) {
      const n = wishNodes[i];
      const isActive = n.wish.id === activeWishId;
      n.plaqueHolder.position.y = 1.94 + Math.sin(t * 1.35 + n.phase) * 0.07;
      n.halo.material.opacity = (isActive ? 0.94 : 0.5) + Math.sin(t * 3 + n.phase) * 0.09;
      n.frameMat.emissiveIntensity = isActive ? 1.05 : 0.46;
      const targetScale = isActive ? 1.08 : 1.0;
      n.plaqueHolder.scale.lerp(
        new THREE.Vector3(targetScale, targetScale, targetScale),
        Math.min(1, dt * 8)
      );
    }

    if (targetBeaconLife > 0) {
      targetBeaconLife = Math.max(0, targetBeaconLife - dt * 1.35);
      const s = 0.7 + (1 - targetBeaconLife) * 1.1;
      targetBeacon.scale.set(s, s, 1);
      targetBeacon.material.opacity = targetBeaconLife * 0.85;
    }

    for (let i = trailParticles.length - 1; i >= 0; i--) {
      const tp = trailParticles[i];
      tp.life += dt;
      tp.mesh.position.y += dt * 0.5;
      tp.mesh.material.opacity = Math.max(0, 1 - tp.life / tp.maxLife) * 0.8;
      if (tp.life >= tp.maxLife) {
        scene.remove(tp.mesh);
        tp.mesh.material.dispose();
        trailParticles.splice(i, 1);
      }
    }

    for (let i = pulseRings.length - 1; i >= 0; i--) {
      const pr = pulseRings[i];
      pr.life += dt;
      const p = pr.life / pr.maxLife;
      pr.mesh.scale.setScalar(1 + p * 6.5);
      pr.mesh.material.opacity = Math.max(0, 1 - p) * 0.9;
      if (pr.life >= pr.maxLife) {
        scene.remove(pr.mesh);
        pr.mesh.geometry.dispose();
        pr.mesh.material.dispose();
        pulseRings.splice(i, 1);
      }
    }

    if (!prefersReducedMotion) {
      textMesh.position.y = 0.42 + Math.sin(t * 0.75) * 0.08;
      orbitRing1.rotation.z = t * 0.11;
      orbitRing2.rotation.z = -t * 0.14;
      stars.rotation.y = t * 0.008;
    }

    for (let i = lanterns.length - 1; i >= 0; i--) {
      const l = lanterns[i];
      l.mesh.position.y += l.speedY * dt;
      l.mesh.position.x = l.baseX + Math.sin(t * l.swaySpeed + l.phase) * l.swayAmp;
      l.mesh.position.z = l.baseZ + Math.cos(t * l.swaySpeed * 0.8 + l.phase) * l.swayAmp;
      l.halo.material.opacity =
        (l.isWish ? 0.75 : 0.45) + Math.sin(t * 3.1 + l.phase) * 0.09;

      if (l.isWish && l.mesh.position.y > 38) {
        lanternsGroup.remove(l.mesh);
        l.halo.material.dispose();
        lanterns.splice(i, 1);
      } else if (!l.isWish && l.mesh.position.y > 30) {
        l.mesh.position.y = 1.6 + Math.random() * 2.5;
      }
    }

    const dArr = dustGeo.attributes.position.array;
    for (let i = 0; i < dustCount; i++) {
      dArr[i * 3 + 1] += dt * 0.16;
      dArr[i * 3] += Math.sin(t * 0.6 + dustPhase[i]) * dt * 0.08;
      if (dArr[i * 3 + 1] > 13.5) dArr[i * 3 + 1] = 0.4;
    }
    dustGeo.attributes.position.needsUpdate = true;

    if (!prefersReducedMotion) {
      autoFireworkTimer -= dt;
      if (autoFireworkTimer <= 0) {
        launchFirework();
        autoFireworkTimer = 2.4 + Math.random() * 2.6;
      }
    }

    for (let i = fireworkBursts.length - 1; i >= 0; i--) {
      const fw = fireworkBursts[i];
      fw.life += dt;
      const progress = fw.life / fw.maxLife;
      const posArr = fw.geo.attributes.position.array;

      for (let j = 0; j < fw.velocities.length; j++) {
        const v = fw.velocities[j];
        v.multiplyScalar(Math.pow(0.28, dt));
        v.y -= 1.85 * dt;
        posArr[j * 3] += v.x * dt;
        posArr[j * 3 + 1] += v.y * dt;
        posArr[j * 3 + 2] += v.z * dt;
      }
      fw.geo.attributes.position.needsUpdate = true;
      fw.mat.opacity = Math.max(0, 1 - Math.pow(progress, 1.5));

      if (fw.life >= fw.maxLife) {
        scene.remove(fw.points);
        fw.geo.dispose();
        fw.mat.dispose();
        fireworkBursts.splice(i, 1);
      }
    }

    controls.update();
    renderer.render(scene, camera);
  }

  rafId = requestAnimationFrame(animate);

  return {
    playEntrance,
    setCameraMode,
    setJoystickVector,
    setAvatarName,
    setAvatarPrefs,
    focusAvatarFront,
    setWishes,
    clearActiveWish,
    celebrate,
    launchFireworkShow,
    releaseWishLantern,
    dispose() {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      clearWishWall();
      guests.forEach((g) => g.avatar.dispose());
      avatar.dispose();
      controls.dispose();
      envTex.dispose();
      pmrem.dispose();
      marbleTextures.map.dispose();
      marbleTextures.roughnessMap.dispose();
      windowTex.dispose();
      glowTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
