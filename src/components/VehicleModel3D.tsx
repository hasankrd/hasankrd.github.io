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

function buildCar(spec: SchematicTrainSpec, opts: { cabFront: boolean; cabBack: boolean; pantograph: boolean }) {
  const g = new THREE.Group();
  const L = spec.carLength;
  const W = spec.width;
  const H = spec.height - FLOOR;

  const bodyMat = new THREE.MeshStandardMaterial({ color: spec.bodyColor, roughness: 0.45, metalness: 0.25 });
  const glassMat = new THREE.MeshStandardMaterial({ color: '#0d1b2a', roughness: 0.1, metalness: 0.6 });
  const stripeMat = new THREE.MeshStandardMaterial({ color: spec.stripeColor, roughness: 0.5 });
  const darkMat = new THREE.MeshStandardMaterial({ color: '#2a2a2a', roughness: 0.8, metalness: 0.3 });
  const doorMat = new THREE.MeshStandardMaterial({ color: '#d4d4d4', roughness: 0.4, metalness: 0.3 });

  // Gövde
  const body = new THREE.Mesh(new RoundedBoxGeometry(L, H, W, 4, 0.25), bodyMat);
  body.position.y = FLOOR + H / 2;
  g.add(body);

  // Çatı ekipman kutuları
  const roofBox = new THREE.Mesh(new RoundedBoxGeometry(L * 0.35, 0.35, W * 0.6, 2, 0.08), darkMat);
  roofBox.position.set(opts.pantograph ? L * 0.2 : 0, FLOOR + H + 0.17, 0);
  g.add(roofBox);

  // Yan pencere bandı, şerit ve kapılar (iki yan)
  const doorW = 1.3;
  const doorH = H * 0.8;
  const usable = L - 2 * (opts.cabFront || opts.cabBack ? 2.2 : 1.2);
  for (const side of [1, -1]) {
    const z = side * (W / 2 + 0.005);
    const band = new THREE.Mesh(new THREE.PlaneGeometry(L * 0.92, H * 0.33), glassMat);
    band.position.set(0, FLOOR + H * 0.66, z);
    band.rotation.y = side === 1 ? 0 : Math.PI;
    g.add(band);
    const stripe = new THREE.Mesh(new THREE.PlaneGeometry(L * 0.98, 0.22), stripeMat);
    stripe.position.set(0, FLOOR + H * 0.36, z + side * 0.002);
    stripe.rotation.y = band.rotation.y;
    g.add(stripe);
    for (let i = 0; i < spec.doorsPerSide; i++) {
      const x = -usable / 2 + (usable * (i + 0.5)) / spec.doorsPerSide;
      const door = new THREE.Mesh(new THREE.PlaneGeometry(doorW, doorH), doorMat);
      door.position.set(x, FLOOR + 0.1 + doorH / 2, z + side * 0.004);
      door.rotation.y = band.rotation.y;
      g.add(door);
      const split = new THREE.Mesh(new THREE.PlaneGeometry(0.04, doorH), darkMat);
      split.position.set(x, door.position.y, z + side * 0.006);
      split.rotation.y = band.rotation.y;
      g.add(split);
      const dwin = new THREE.Mesh(new THREE.PlaneGeometry(doorW * 0.8, doorH * 0.35), glassMat);
      dwin.position.set(x, FLOOR + 0.1 + doorH * 0.72, z + side * 0.006);
      dwin.rotation.y = band.rotation.y;
      g.add(dwin);
    }
  }

  // Sürücü kabini uçları: ön cam ve farlar
  const addCab = (dir: 1 | -1) => {
    const x = dir * (L / 2 + 0.005);
    const ws = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.82, H * 0.38), glassMat);
    ws.position.set(x, FLOOR + H * 0.68, 0);
    ws.rotation.y = dir * (Math.PI / 2);
    g.add(ws);
    const st = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.95, 0.22), stripeMat);
    st.position.set(x + dir * 0.002, FLOOR + H * 0.36, 0);
    st.rotation.y = ws.rotation.y;
    g.add(st);
    for (const s of [1, -1]) {
      const lamp = new THREE.Mesh(
        new THREE.CircleGeometry(0.12, 16),
        new THREE.MeshStandardMaterial({ color: '#fff7d6', emissive: '#fff2b0', emissiveIntensity: 0.6 })
      );
      lamp.position.set(x + dir * 0.004, FLOOR + H * 0.22, s * W * 0.33);
      lamp.rotation.y = ws.rotation.y;
      g.add(lamp);
    }
  };
  if (opts.cabFront) addCab(1);
  if (opts.cabBack) addCab(-1);

  // Bojiler (2 adet, her biri 2 aks)
  const wheelGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.12, 20);
  for (const bx of [-L * 0.33, L * 0.33]) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.35, W * 0.78), darkMat);
    frame.position.set(bx, 0.62, 0);
    g.add(frame);
    for (const ax of [-0.95, 0.95]) {
      for (const s of [1, -1]) {
        const w = new THREE.Mesh(wheelGeo, darkMat);
        w.rotation.x = Math.PI / 2;
        w.position.set(bx + ax, 0.36, s * 0.72);
        g.add(w);
      }
    }
  }

  // Pantograf (katener beslemeli)
  if (opts.pantograph && spec.overhead) {
    const pMat = new THREE.MeshStandardMaterial({ color: '#9ca3af', metalness: 0.7, roughness: 0.3 });
    const baseY = FLOOR + H + 0.05;
    const px = -L * 0.2;
    const arm1 = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.6), pMat);
    arm1.position.set(px - 0.45, baseY + 0.55, 0);
    arm1.rotation.z = -0.95;
    g.add(arm1);
    const arm2 = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.4), pMat);
    arm2.position.set(px - 0.4, baseY + 1.45, 0);
    arm2.rotation.z = 0.85;
    g.add(arm2);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 1.7), pMat);
    head.position.set(px - 0.95, baseY + 1.95, 0);
    g.add(head);
    const pbase = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.1, 1.0), darkMat);
    pbase.position.set(px, baseY, 0);
    g.add(pbase);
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
    const dirv = new THREE.Vector3(0.45, 0.3, 0.84).normalize();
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
