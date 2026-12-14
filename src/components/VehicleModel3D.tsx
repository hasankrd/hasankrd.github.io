import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

// Şematik, parametrik araç modeli. Ölçüler kaynaklı değil, yaklaşık oranlardır
// (panelde ölçü rakamı gösterilmez). Kaynaklı olan: dizi formasyonu ve katener/pantograf besleme.

export interface SchematicTrainSpec {
  /** Bir dizideki vagon sayısı. */
  cars: number;
  /** Yaklaşık oranlar (metre). */
  carLength: number;
  width: number;
  height: number;
  doorsPerSide: number;
  /** Pantograf hangi vagonlarda (0 tabanlı). */
  pantographCars: number[];
  /** Katenerden besleme: havai hat ve pantograf çizilir. */
  overhead: boolean;
  /** Gövde rengi ve şerit (hat rengi). */
  bodyColor: string;
  stripeColor: string;
}

const GAP = 0.9; // vagonlar arası körük/kaplin boşluğu
const FLOOR = 1.05; // ray üstünden gövde altı

/** Yan yüzde sırayla dizilen öğeler: w = pencere, D = çift kanatlı kapı. */
const SIDE_LAYOUT = ['w', 'D', 'w', 'w', 'w', 'w', 'D', 'w', 'w', 'w', 'w', 'D', 'w'];

function buildCar(spec: SchematicTrainSpec, opts: { cabFront: boolean; cabBack: boolean; pantograph: boolean }) {
  const g = new THREE.Group();
  const L = spec.carLength;
  const W = spec.width;
  const H = spec.height - FLOOR;
  const yAt = (f: number) => FLOOR + H * f; // gövde yüksekliğine göre konum

  const bodyMat = new THREE.MeshStandardMaterial({ color: spec.bodyColor, roughness: 0.35, metalness: 0.3 });
  const glassMat = new THREE.MeshStandardMaterial({ color: '#101820', roughness: 0.08, metalness: 0.7 });
  const blueMat = new THREE.MeshStandardMaterial({ color: '#1f7fd1', roughness: 0.45, metalness: 0.2 });
  const orangeMat = new THREE.MeshStandardMaterial({ color: '#f28c1b', roughness: 0.45, metalness: 0.15 });
  const darkMat = new THREE.MeshStandardMaterial({ color: '#2b2b2b', roughness: 0.85, metalness: 0.3 });
  const frameMat = new THREE.MeshStandardMaterial({ color: '#9aa0a6', roughness: 0.35, metalness: 0.6 });
  const lightBandMat = new THREE.MeshStandardMaterial({ color: '#dfe7e4', roughness: 0.4, metalness: 0.2 });

  // Gövde
  const body = new THREE.Mesh(new RoundedBoxGeometry(L, H, W, 4, 0.18), bodyMat);
  body.position.y = FLOOR + H / 2;
  g.add(body);

  // Çatı: klima kutuları
  for (const rx of [-L * 0.28, L * 0.28]) {
    const ac = new THREE.Mesh(new RoundedBoxGeometry(L * 0.2, 0.42, W * 0.72, 2, 0.06), bodyMat);
    ac.position.set(rx, FLOOR + H + 0.2, 0);
    g.add(ac);
  }

  // Taban altı ekipman kutuları
  const under = new THREE.Mesh(new THREE.BoxGeometry(L * 0.38, 0.45, W * 0.75), darkMat);
  under.position.set(0, FLOOR - 0.2, 0);
  g.add(under);

  // Yan yüzler
  const plane = (w: number, h: number, mat: THREE.Material, x: number, y: number, side: number, off: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    m.position.set(x, y, side * (W / 2 + off));
    m.rotation.y = side === 1 ? 0 : Math.PI;
    g.add(m);
  };
  const winW = 0.95;
  const winGap = 0.32;
  const doorW = 1.35;
  const items = SIDE_LAYOUT.map((t) => (t === 'D' ? doorW : winW));
  const span = items.reduce((a, b) => a + b, 0) + winGap * (items.length - 1);
  const k = Math.min(1, (L - 2.4) / span);
  for (const side of [1, -1]) {
    // Renk şeması: altta mavi, üstünde turuncu şerit, çatı hizasında ince mavi çizgi
    plane(L - 0.2, H * 0.3, blueMat, 0, yAt(0.15), side, 0.004);
    plane(L - 0.2, H * 0.07, orangeMat, 0, yAt(0.335), side, 0.005);
    plane(L - 0.2, 0.07, blueMat, 0, yAt(0.95), side, 0.004);

    let x = -(span * k) / 2;
    SIDE_LAYOUT.forEach((t, i) => {
      const w = items[i] * k;
      const cx = x + w / 2;
      if (t === 'w') {
        const win = new THREE.Mesh(new RoundedBoxGeometry(w, H * 0.3, 0.02, 2, 0.08), glassMat);
        win.position.set(cx, yAt(0.66), side * (W / 2 + 0.005));
        g.add(win);
      } else {
        // Çift kanatlı kapı: çerçeve + iki uzun cam
        plane(w, H * 0.86, frameMat, cx, yAt(0.45), side, 0.008);
        for (const s2 of [-1, 1]) {
          const dw = new THREE.Mesh(new RoundedBoxGeometry(w * 0.34, H * 0.5, 0.02, 2, 0.05), glassMat);
          dw.position.set(cx + s2 * w * 0.24, yAt(0.58), side * (W / 2 + 0.012));
          g.add(dw);
        }
        plane(0.03, H * 0.86, darkMat, cx, yAt(0.45), side, 0.011);
      }
      x += w + winGap * k;
    });
  }

  // Sürücü kabini ön yüzü
  const addCab = (dir: 1 | -1) => {
    const x = dir * (L / 2 + 0.004);
    const face = (w: number, h: number, mat: THREE.Material, y: number, z = 0, d = 0) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
      m.position.set(x + dir * d, y, z);
      m.rotation.y = dir * (Math.PI / 2);
      g.add(m);
    };
    face(W * 0.62, H * 0.32, glassMat, yAt(0.62)); // büyük ön cam
    for (const s2 of [-1, 1]) face(W * 0.1, H * 0.3, glassMat, yAt(0.62), s2 * W * 0.42); // köşe camları
    face(W * 0.5, H * 0.09, glassMat, yAt(0.86)); // hat tabelası
    face(W * 0.18, H * 0.05, new THREE.MeshStandardMaterial({ color: '#ff9b3d', emissive: '#ff7a00', emissiveIntensity: 0.7 }), yAt(0.86), 0, 0.002);
    face(W * 0.94, H * 0.09, lightBandMat, yAt(0.4)); // far bandı
    face(W * 0.96, H * 0.17, orangeMat, yAt(0.13)); // turuncu etek
    for (const s2 of [-1, 1]) {
      const lamp = new THREE.Mesh(
        new THREE.CircleGeometry(0.1, 16),
        new THREE.MeshStandardMaterial({ color: '#fff7d6', emissive: '#fff2b0', emissiveIntensity: 0.8 })
      );
      lamp.position.set(x + dir * 0.004, yAt(0.4), s2 * W * 0.3);
      lamp.rotation.y = dir * (Math.PI / 2);
      g.add(lamp);
      const tail = new THREE.Mesh(
        new THREE.CircleGeometry(0.06, 12),
        new THREE.MeshStandardMaterial({ color: '#7a1010', emissive: '#a01010', emissiveIntensity: 0.4 })
      );
      tail.position.set(x + dir * 0.004, yAt(0.4), s2 * W * 0.4);
      tail.rotation.y = lamp.rotation.y;
      g.add(tail);
    }
    // Kaplin
    const coupler = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.3, 0.45), darkMat);
    coupler.position.set(dir * (L / 2 + 0.3), FLOOR - 0.1, 0);
    g.add(coupler);
  };
  if (opts.cabFront) addCab(1);
  if (opts.cabBack) addCab(-1);

  // Bojiler (2 adet, her biri 2 aks)
  const wheelGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.12, 20);
  for (const bx of [-L * 0.36, L * 0.36]) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.32, W * 0.8), darkMat);
    frame.position.set(bx, 0.6, 0);
    g.add(frame);
    for (const ax of [-0.85, 0.85]) {
      for (const s2 of [1, -1]) {
        const w = new THREE.Mesh(wheelGeo, darkMat);
        w.rotation.x = Math.PI / 2;
        w.position.set(bx + ax, 0.34, s2 * 0.72);
        g.add(w);
      }
    }
  }

  // Pantograf (tek kollu, katener beslemeli)
  if (opts.pantograph && spec.overhead) {
    const pMat = new THREE.MeshStandardMaterial({ color: '#7d848c', metalness: 0.7, roughness: 0.35 });
    const baseY = FLOOR + H + 0.06;
    const px = 0;
    const pbase = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.12, 1.1), darkMat);
    pbase.position.set(px, baseY, 0);
    g.add(pbase);
    const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.5), pMat);
    lower.position.set(px - 0.55, baseY + 0.5, 0);
    lower.rotation.z = -1.0;
    g.add(lower);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.45), pMat);
    upper.position.set(px - 0.5, baseY + 1.42, 0);
    upper.rotation.z = 0.9;
    g.add(upper);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 1.6), pMat);
    head.position.set(px - 1.08, baseY + 1.92, 0);
    g.add(head);
  }
  return g;
}

function buildScene(spec: SchematicTrainSpec, cars: number) {
  const root = new THREE.Group();
  const total = cars * spec.carLength + (cars - 1) * GAP;
  let x = -total / 2 + spec.carLength / 2;
  for (let i = 0; i < cars; i++) {
    const car = buildCar(spec, {
      cabFront: i === cars - 1,
      cabBack: i === 0,
      pantograph: spec.pantographCars.includes(i),
    });
    car.position.x = x;
    root.add(car);
    if (i < cars - 1) {
      const gw = new THREE.Mesh(
        new THREE.BoxGeometry(GAP, (spec.height - FLOOR) * 0.85, spec.width * 0.8),
        new THREE.MeshStandardMaterial({ color: '#1f1f1f', roughness: 0.9 })
      );
      gw.position.set(x + spec.carLength / 2 + GAP / 2, FLOOR + (spec.height - FLOOR) * 0.47, 0);
      root.add(gw);
    }
    x += spec.carLength + GAP;
  }

  // Ray ve traversler
  const railMat = new THREE.MeshStandardMaterial({ color: '#8a8a8a', metalness: 0.8, roughness: 0.35 });
  const len = total + 12;
  for (const s of [1, -1]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(len, 0.15, 0.07), railMat);
    rail.position.set(0, 0.075 - 0.05, s * 0.72);
    root.add(rail);
  }
  const sleeperMat = new THREE.MeshStandardMaterial({ color: '#4b4038', roughness: 1 });
  for (let sx = -len / 2; sx <= len / 2; sx += 0.6) {
    const sl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 2.5), sleeperMat);
    sl.position.set(sx, -0.11, 0);
    root.add(sl);
  }
  const ballast = new THREE.Mesh(
    new THREE.BoxGeometry(len, 0.2, 3.6),
    new THREE.MeshStandardMaterial({ color: '#3a3a3a', roughness: 1 })
  );
  ballast.position.y = -0.27;
  root.add(ballast);

  // Katener teli
  if (spec.overhead) {
    const wire = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.02, len),
      new THREE.MeshStandardMaterial({ color: '#b87333', metalness: 0.8, roughness: 0.3 })
    );
    wire.rotation.z = Math.PI / 2;
    wire.position.set(0, spec.height + 1.95, 0);
    root.add(wire);
  }
  return { root, total };
}

export const VehicleModel3D: React.FC<{ spec: SchematicTrainSpec }> = ({ spec }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [full, setFull] = useState(true);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;
    const w = el.clientWidth;
    const h = el.clientHeight;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight('#ffffff', '#303030', 1.6));
    const sun = new THREE.DirectionalLight('#ffffff', 1.8);
    sun.position.set(20, 30, 25);
    scene.add(sun);

    const { root, total } = buildScene(spec, full ? spec.cars : 1);
    scene.add(root);

    const camera = new THREE.PerspectiveCamera(35, w / h, 0.1, 1000);
    // Modeli çerçeveye sığdır: gövdenin sınır küresine göre mesafe (dar ekranda yatay görüş açısı belirleyici)
    const box = new THREE.Box3().setFromObject(root);
    const sphere = box.getBoundingSphere(new THREE.Sphere());
    const r = Math.min(sphere.radius, (total + 4) / 2);
    const vFov = THREE.MathUtils.degToRad(camera.fov);
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect);
    const dist = (r / Math.sin(Math.min(vFov, hFov) / 2)) * 0.62;
    const dirv = new THREE.Vector3(0.78, 0.26, 0.6).normalize();
    camera.position.copy(dirv.multiplyScalar(dist)).add(new THREE.Vector3(0, spec.height / 2, 0));
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, spec.height / 2, 0);
    controls.enableDamping = true;
    controls.minDistance = 4;
    controls.maxDistance = dist * 3;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.update();

    let raf = 0;
    const loop = () => {
      controls.update();
      renderer.render(scene, camera);
      raf = requestAnimationFrame(loop);
    };
    loop();

    const ro = new ResizeObserver(() => {
      const nw = el.clientWidth;
      const nh = el.clientHeight;
      renderer.setSize(nw, nh);
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
    });
    ro.observe(el);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      controls.dispose();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
        else mat?.dispose();
      });
      renderer.dispose();
      el.removeChild(renderer.domElement);
    };
  }, [spec, full]);

  return (
    <div className="space-y-2">
      <div className="flex gap-1.5">
        {[
          { v: true, l: `${spec.cars}'lü dizi` },
          { v: false, l: 'Tek vagon' },
        ].map((b) => (
          <button
            key={b.l}
            type="button"
            onClick={() => setFull(b.v)}
            className={`px-2.5 py-1 rounded-lg text-[10.5px] font-semibold border cursor-pointer ${
              full === b.v
                ? 'bg-neutral-800 border-neutral-600 text-white'
                : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-neutral-200'
            }`}
          >
            {b.l}
          </button>
        ))}
      </div>
      <div
        ref={mountRef}
        className="w-full h-56 rounded-xl bg-gradient-to-b from-neutral-800/60 to-neutral-950 border border-neutral-800 overflow-hidden touch-none"
      />
      <p className="text-[10px] text-neutral-500">Sürükleyerek döndür · tekerlek / iki parmakla yakınlaştır · sağ tık ile kaydır</p>
    </div>
  );
};

export default VehicleModel3D;
