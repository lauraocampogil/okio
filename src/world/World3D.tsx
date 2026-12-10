import { useEffect, useRef } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { GLView, type ExpoWebGLRenderingContext } from 'expo-gl';
import * as THREE from 'three';
import { worlds, type Look } from '@/data/worlds';
import { MAP_W, WORLD_H, allSpots, seeded, spots, trail, worldTop, type Point } from './layout';

/**
 * The world map in real 3D: low-poly terrain for each world, stacked down the path, lit by a warm sun.
 * The camera is orthographic and tilted, so a point on the ground at map (x, y) always lands on the screen
 * at (x, y) × scale: the lesson stones laid over the scene in React Native line up exactly.
 */

const TILT = (52 * Math.PI) / 180; // camera elevation
const SIN = Math.sin(TILT);
/** Map y to scene z (ground foreshortening is undone so screen y matches map y). */
const Z = (y: number) => y / SIN;
const X = (x: number) => x - MAP_W / 2;

type Props = {
  width: number;
  height: number;
  /** Map units per screen pixel inverse: screen px = map units × k. */
  k: number;
  /** Called once with a function that moves the camera to a scroll offset (in screen px) and redraws. */
  onReady: (renderAt: (scrollY: number) => void) => void;
  onFail?: () => void;
};

/**
 * Illustrated look, to match Okio's drawing: toon shading (three soft bands of light instead of
 * a smooth gradient) and a warm brown outline around trees, rocks and landmarks, like his line art.
 */
const LINE = '#6E4637';
let bands: THREE.DataTexture | null = null;
function toonBands() {
  if (bands) return bands;
  const d = new Uint8Array([150, 150, 150, 255, 210, 210, 210, 255, 255, 255, 255, 255]);
  bands = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat);
  bands.minFilter = THREE.NearestFilter;
  bands.magFilter = THREE.NearestFilter;
  bands.needsUpdate = true;
  return bands;
}
const cache = new Map<string, THREE.Material>();
const mat = (c: string) => {
  if (!cache.has(c)) cache.set(c, new THREE.MeshToonMaterial({ color: c, gradientMap: toonBands() }));
  return cache.get(c)!;
};
const lineMat = new THREE.MeshBasicMaterial({ color: LINE, side: THREE.BackSide });

/** Outline a mesh with the inverted-hull trick: a slightly bigger copy, inside out, in the line colour. */
function outline(m: THREE.Mesh, width = 1.8) {
  const geo = m.geometry;
  geo.computeBoundingSphere();
  const r = geo.boundingSphere?.radius || 10;
  const hull = new THREE.Mesh(geo, lineMat);
  const f = 1 + width / r;
  hull.scale.set(f, f, f);
  hull.position.copy(geo.boundingSphere!.center).multiplyScalar(1 - f);
  m.add(hull);
  return m;
}

/** A rounded rectangle plateau, extruded upwards. */
function plateau(w: number, d: number, h: number, colour: string, edge: string) {
  const r = Math.min(w, d) * 0.35;
  const s = new THREE.Shape();
  s.moveTo(-w / 2 + r, -d / 2);
  s.lineTo(w / 2 - r, -d / 2);
  s.quadraticCurveTo(w / 2, -d / 2, w / 2, -d / 2 + r);
  s.lineTo(w / 2, d / 2 - r);
  s.quadraticCurveTo(w / 2, d / 2, w / 2 - r, d / 2);
  s.lineTo(-w / 2 + r, d / 2);
  s.quadraticCurveTo(-w / 2, d / 2, -w / 2, d / 2 - r);
  s.lineTo(-w / 2, -d / 2 + r);
  s.quadraticCurveTo(-w / 2, -d / 2, -w / 2 + r, -d / 2);
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: 3, bevelThickness: 3, bevelSegments: 2, curveSegments: 6 });
  g.rotateX(-Math.PI / 2); // extrude upwards
  const m = new THREE.Mesh(g, [mat(colour), mat(edge)]);
  m.castShadow = true;
  m.receiveShadow = true;
  outline(m, 2);
  return m;
}

/** A flat ribbon following the trail, for the path. */
function ribbon(points: Point[], width: number, y: number, colour: string) {
  const pos: number[] = [];
  const idx: number[] = [];
  points.forEach((p, i) => {
    const a = points[Math.max(0, i - 1)];
    const b = points[Math.min(points.length - 1, i + 1)];
    let dx = b.x - a.x;
    let dy = Z(b.y) - Z(a.y);
    const len = Math.hypot(dx, dy) || 1;
    dx /= len;
    dy /= len;
    const nx = -dy * (width / 2);
    const nz = dx * (width / 2);
    pos.push(X(p.x) + nx, y, Z(p.y) + nz, X(p.x) - nx, y, Z(p.y) - nz);
    if (i > 0) {
      const o = (i - 1) * 2;
      idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2);
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: colour, side: THREE.DoubleSide }));
  m.receiveShadow = true;
  return m;
}

/** One prop (tree, rock, building…) as a small group of meshes. */
function prop(kind: Look['prop'], colours: string[], rnd: () => number) {
  const g = new THREE.Group();
  const add = (geo: THREE.BufferGeometry, colour: string, y: number, sx = 1, sy = 1, sz = 1) => {
    const m = new THREE.Mesh(geo, mat(colour));
    m.position.y = y;
    m.scale.set(sx, sy, sz);
    m.castShadow = true;
    outline(m, 1.6 / Math.max(sx, sy, sz));
    g.add(m);
    return m;
  };
  const [a, b] = colours;
  switch (kind) {
    case 'acacia':
      add(new THREE.CylinderGeometry(2, 3, 26, 6), b, 13);
      add(new THREE.SphereGeometry(20, 7, 5), a, 30, 1.3, 0.35, 1.1);
      break;
    case 'palm':
      add(new THREE.CylinderGeometry(2, 3.5, 34, 6), b, 17).rotation.z = 0.15;
      add(new THREE.IcosahedronGeometry(16, 0), a, 36, 1.2, 0.45, 1.2);
      break;
    case 'bamboo':
      for (let i = 0; i < 3; i++) {
        const m = add(new THREE.CylinderGeometry(2, 2, 40 + i * 8, 6), i % 2 ? a : b, 20 + i * 4);
        m.position.x = (i - 1) * 6;
      }
      break;
    case 'rock':
      add(new THREE.DodecahedronGeometry(12, 0), a, 7, 1.2, 0.8, 1);
      if (rnd() > 0.6) add(new THREE.SphereGeometry(4, 6, 4), b, 15);
      break;
    case 'pine':
      add(new THREE.CylinderGeometry(2, 2.5, 10, 6), b, 5);
      add(new THREE.ConeGeometry(14, 22, 7), a, 18);
      add(new THREE.ConeGeometry(10, 18, 7), a, 30);
      add(new THREE.ConeGeometry(5, 7, 7), '#FFFFFF', 38);
      break;
    case 'building': {
      const h = 30 + rnd() * 50;
      add(new THREE.BoxGeometry(26, h, 22), rnd() > 0.5 ? a : b, h / 2);
      add(new THREE.BoxGeometry(28, 4, 24), '#FFFFFF', h + 2);
      break;
    }
  }
  g.rotation.y = rnd() * Math.PI * 2;
  const s = 0.8 + rnd() * 0.5;
  g.scale.set(s, s, s);
  return g;
}

/** Small life on the ground: grass tufts, flowers and pebbles, in the world's colours. */
function decor(kind: 'tuft' | 'flower' | 'pebble', look: Look, rnd: () => number) {
  const g = new THREE.Group();
  if (kind === 'tuft') {
    for (let i = 0; i < 3; i++) {
      const blade = new THREE.Mesh(new THREE.ConeGeometry(1.6, 7 + rnd() * 4, 4), mat(look.terrace[1]));
      blade.position.set((i - 1) * 2.4, 4, rnd() * 2);
      blade.rotation.z = (i - 1) * 0.35;
      g.add(blade);
    }
  } else if (kind === 'flower') {
    const petals = ['#FF8FC4', '#FFD23F', '#FFFFFF', '#B9A6FF'][Math.floor(rnd() * 4)];
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 6, 4), mat(look.terrace[1]));
    stem.position.y = 3;
    const head = outline(new THREE.Mesh(new THREE.SphereGeometry(2.4, 6, 4), mat(petals)), 0.8);
    head.position.y = 6.5;
    g.add(stem, head);
  } else {
    const p = outline(new THREE.Mesh(new THREE.DodecahedronGeometry(3 + rnd() * 2.5, 0), mat(look.groundSide)), 0.9);
    p.scale.y = 0.55;
    p.position.y = 1;
    g.add(p);
  }
  g.rotation.y = rnd() * Math.PI * 2;
  const sc = kind === 'pebble' ? 1.4 : 2 + rnd() * 0.6;
  g.scale.set(sc, sc, sc);
  return g;
}

/** The boss landmark at the end of each world. */
function boss(kind: Look['boss'], look: Look) {
  const g = new THREE.Group();
  const add = (geo: THREE.BufferGeometry, colour: string, y: number) => {
    const m = new THREE.Mesh(geo, mat(colour));
    m.position.y = y;
    m.castShadow = true;
    if (geo.type !== 'CircleGeometry' && !(geo.type === 'CylinderGeometry' && (geo as THREE.CylinderGeometry).parameters.openEnded)) outline(m, 2.4);
    g.add(m);
    return m;
  };
  switch (kind) {
    case 'mound':
      add(new THREE.ConeGeometry(34, 80, 9), '#E58A4E', 40);
      add(new THREE.ConeGeometry(18, 40, 8), '#F2A66B', 82);
      break;
    case 'tree':
      add(new THREE.CylinderGeometry(8, 12, 70, 8), '#7A4A2A', 35);
      add(new THREE.IcosahedronGeometry(42, 1), '#2E9E5B', 92);
      break;
    case 'gate':
      [-26, 26].forEach((x) => (add(new THREE.CylinderGeometry(4, 4, 70, 8), '#E2574C', 35).position.x = x));
      add(new THREE.BoxGeometry(80, 7, 9), '#E2574C', 66);
      add(new THREE.BoxGeometry(92, 6, 10), '#3A2B44', 76);
      break;
    case 'crater':
      add(new THREE.CylinderGeometry(26, 48, 60, 10, 1, true), '#7A4E6E', 30);
      add(new THREE.CircleGeometry(26, 16), '#FF7A3D', 58).rotation.x = -Math.PI / 2;
      break;
    case 'peak':
      add(new THREE.ConeGeometry(50, 110, 6), look.groundSide, 55);
      add(new THREE.ConeGeometry(20, 36, 6), '#FFFFFF', 92);
      break;
    case 'tower':
      add(new THREE.BoxGeometry(36, 120, 36), '#7C5CFF', 60);
      add(new THREE.BoxGeometry(24, 30, 24), '#FF8FC4', 135);
      add(new THREE.CylinderGeometry(1.5, 1.5, 30, 6), '#FFFFFF', 165);
      break;
  }
  return g;
}

function cloud(rnd: () => number) {
  const g = new THREE.Group();
  const m = mat('#FFFFFF');
  for (let i = 0; i < 4; i++) {
    const s = outline(new THREE.Mesh(new THREE.IcosahedronGeometry(10 + rnd() * 8, 1), m), 1.4);
    s.position.set(i * 14 - 20, rnd() * 6, rnd() * 8);
    s.scale.y = 0.6;
    g.add(s);
  }
  return g;
}

/** Is a map point far enough from the trail to put something there? */
function clearOfTrail(x: number, y: number, path: Point[], gap: number) {
  for (const p of path) if (Math.abs(p.y - y) < gap && Math.hypot(p.x - x, p.y - y) < gap) return false;
  return true;
}

function buildScene() {
  const scene = new THREE.Scene();
  const path = trail(allSpots);

  worlds.forEach((world, w) => {
    const look = world.look;
    const top = worldTop(w) - (w === 0 ? 400 : 0);
    const bottom = worldTop(w) + WORLD_H;
    const rnd = seeded(101 + w * 977);

    // the ground slab of this world
    const depth = Z(bottom) - Z(top);
    const slab = new THREE.Mesh(new THREE.BoxGeometry(900, 40, depth), mat(look.ground));
    slab.position.set(0, -20, Z(top) + depth / 2);
    slab.receiveShadow = true;
    scene.add(slab);

    // raised plateaus along the sides, away from the path
    for (let i = 0; i < 9; i++) {
      const y = worldTop(w) + 60 + i * (WORLD_H / 9) + rnd() * 40;
      const nearest = path.reduce((best, p) => (Math.abs(p.y - y) < Math.abs(best.y - y) ? p : best), path[0]);
      const leftSide = nearest.x > MAP_W / 2;
      const x = leftSide ? 20 + rnd() * 60 : MAP_W - 20 - rnd() * 60;
      const wdt = 90 + rnd() * 70;
      const dpt = 80 + rnd() * 60;
      const h = 10 + rnd() * 18;
      const p1 = plateau(wdt, dpt, h, look.terrace[i % 2], look.groundSide);
      p1.position.set(X(x), 0, Z(y));
      scene.add(p1);
      if (rnd() > 0.45) {
        const p2 = plateau(wdt * 0.55, dpt * 0.55, h * 0.8, look.terrace[(i + 1) % 2], look.groundSide);
        p2.position.set(X(x) + (leftSide ? -6 : 6), h + 2, Z(y) - 6);
        scene.add(p2);
      }
    }

    // props (trees, rocks, buildings) scattered where they don't block the path
    let placed = 0;
    for (let tries = 0; placed < 16 && tries < 200; tries++) {
      const x = 10 + rnd() * (MAP_W - 20);
      const y = worldTop(w) + rnd() * WORLD_H;
      if (!clearOfTrail(x, y, path, 52)) continue;
      const pr = prop(look.prop, look.propColours, rnd);
      pr.position.set(X(x), 0, Z(y));
      scene.add(pr);
      placed++;
    }

    // grass tufts and flowers everywhere off the path, pebbles along its edges
    for (let i = 0; i < 70; i++) {
      const x = 8 + rnd() * (MAP_W - 16);
      const y = worldTop(w) + rnd() * WORLD_H;
      if (!clearOfTrail(x, y, path, 30)) continue;
      const d = decor(rnd() > 0.55 ? 'flower' : 'tuft', look, rnd);
      d.position.set(X(x), 0, Z(y));
      scene.add(d);
    }
    const own0 = path.filter((p) => p.y >= worldTop(w) && p.y <= worldTop(w) + WORLD_H);
    for (let i = 0; i < own0.length; i += 9) {
      const p = own0[i];
      const side = rnd() > 0.5 ? 1 : -1;
      const d = decor('pebble', look, rnd);
      d.position.set(X(p.x + side * (24 + rnd() * 8)), 0, Z(p.y));
      scene.add(d);
    }

    // a pond or two
    if (w % 2 === 1) {
      const pond = new THREE.Mesh(new THREE.CircleGeometry(30, 18), new THREE.MeshLambertMaterial({ color: '#7EC8F2' }));
      pond.rotation.x = -Math.PI / 2;
      pond.scale.set(1.4, 1, 1);
      const y = worldTop(w) + WORLD_H * 0.4;
      const x = path.find((p) => Math.abs(p.y - y) < 10)!.x > MAP_W / 2 ? 70 : 320;
      pond.position.set(X(x), 0.4, Z(y));
      scene.add(pond);
    }

    // clouds drifting above
    for (let i = 0; i < 3; i++) {
      const c = cloud(rnd);
      c.position.set(X(rnd() * MAP_W), 90 + rnd() * 40, Z(worldTop(w) + rnd() * WORLD_H));
      scene.add(c);
    }

    // the boss landmark, just behind the last stone
    const last = spots[w][spots[w].length - 1];
    const b = boss(look.boss, look);
    b.position.set(X(last.x), 0, Z(last.y - 95));
    scene.add(b);

    // the path of this world, in its own colour
    const own = path.filter((p) => p.y >= worldTop(w) - 40 && p.y <= worldTop(w) + WORLD_H + 40);
    scene.add(ribbon(own, 40, 0.3, look.groundSide));
    scene.add(ribbon(own, 32, 0.6, look.path));
  });

  scene.add(new THREE.HemisphereLight('#FFFFFF', '#E7D6C0', 1.25));
  const sun = new THREE.DirectionalLight('#FFF1DC', 2.4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  const sc = sun.shadow.camera as THREE.OrthographicCamera;
  sc.left = -360;
  sc.right = 360;
  sc.top = 700;
  sc.bottom = -700;
  sc.near = 10;
  sc.far = 1600;
  scene.add(sun);
  scene.add(sun.target);
  return { scene, sun };
}

export function World3D({ width, height, k, onReady, onFail }: Props) {
  const cleanup = useRef<() => void>(() => {});
  useEffect(() => () => cleanup.current(), []);

  const onContextCreate = (gl: ExpoWebGLRenderingContext) => {
    try {
      const w = gl.drawingBufferWidth;
      const h = gl.drawingBufferHeight;
      const canvas =
        (gl as unknown as { canvas?: HTMLCanvasElement }).canvas ??
        ({ width: w, height: h, style: {}, addEventListener: () => {}, removeEventListener: () => {}, clientHeight: h } as unknown as HTMLCanvasElement);
      const renderer = new THREE.WebGLRenderer({ canvas, context: gl as unknown as WebGLRenderingContext, antialias: true });
      renderer.setPixelRatio(1);
      renderer.setSize(w, h, false);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.setClearColor('#7DB9FF');

      const { scene, sun } = buildScene();
      const halfW = MAP_W / 2;
      const halfH = height / k / 2;
      const camera = new THREE.OrthographicCamera(-halfW, halfW, halfH, -halfH, 1, 6000);

      const renderAt = (scrollY: number) => {
        const centreY = scrollY / k + halfH; // map y at the middle of the screen
        const target = new THREE.Vector3(0, 0, Z(centreY));
        const dist = 1500;
        camera.position.set(0, target.y + dist * SIN, target.z + dist * Math.cos(TILT));
        camera.lookAt(target);
        camera.updateProjectionMatrix();
        sun.position.set(target.x - 260, 420, target.z + 180);
        sun.target.position.copy(target);
        // the sky colour follows the world on screen
        const wi = Math.max(0, Math.min(worlds.length - 1, Math.floor((centreY - 120) / WORLD_H)));
        renderer.setClearColor(worlds[wi].look.sky);
        renderer.render(scene, camera);
        gl.endFrameEXP?.();
      };
      renderAt(0);
      onReady(renderAt);
      cleanup.current = () => {
        renderer.dispose();
        scene.traverse((o) => {
          const m = o as THREE.Mesh;
          m.geometry?.dispose?.();
        });
      };
    } catch {
      onFail?.();
    }
  };

  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { width, height }]}>
      <GLView style={{ width, height }} onContextCreate={onContextCreate} msaaSamples={Platform.OS === 'ios' ? 4 : 0} />
    </View>
  );
}
