import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  afterDraw,
  createConfiguredRenderer,
  createStudioEnvironment,
  detectSoftwareGl,
  disposeObjectTree,
  getQualityTier,
} from '../../three/webglUtils';
import { createUiScreenTexture } from '../../three/uiTextures';
import {
  createAnalyticsSculpture,
  createFolderModule,
  createGlassPanel,
  createHospitalBed,
  createMedicinePack,
  createMicroscope,
  createTelemedicineCamera,
} from '../../three/models';

const ECOSYSTEM_NODES = [
  'Patient File',
  'Appointments',
  'Laboratory',
  'Pharmacy',
  'Billing Invoice',
  'Doctor Workspace',
  'Inpatient Bed',
  'Analytics',
  'Telemedicine',
];

export const EcosystemScene: React.FC = () => {
  const wrapperRef = useRef<HTMLElement | null>(null);
  const hostRef = useRef<HTMLDivElement | null>(null);
  const scrollProgRef = useRef(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const el = wrapperRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = Math.max(1, el.offsetHeight - window.innerHeight);
      const passed = Math.max(0, Math.min(total, -rect.top));
      const p = passed / total;
      scrollProgRef.current = p;
      const idx = Math.min(ECOSYSTEM_NODES.length - 1, Math.floor(p * ECOSYSTEM_NODES.length));
      setActiveIndex(idx);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const container = hostRef.current;
    const section = wrapperRef.current;
    if (!container || !section) return;

    const quality = getQualityTier();
    if (quality === 'low') {
      setFallback(true);
      return;
    }

    const isSoftwareGl = detectSoftwareGl();
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = createConfiguredRenderer(container, isSoftwareGl, false);
    } catch {
      setFallback(true);
      return;
    }

    const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), quality === 'high' ? 8 : 4);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#020B2D');
    scene.fog = new THREE.FogExp2('#020B2D', 0.048);

    const envMap = createStudioEnvironment(renderer);
    scene.environment = envMap;

    const camera = new THREE.PerspectiveCamera(
      42,
      (container.clientWidth || window.innerWidth) /
        Math.max(1, container.clientHeight || window.innerHeight),
      0.1,
      60
    );
    camera.position.set(0, 2.2, 9.6);

    scene.add(new THREE.HemisphereLight('#8ce8ff', '#050d26', 0.72));
    const key = new THREE.DirectionalLight('#ffffff', 1.55);
    key.position.set(5, 7, 6);
    scene.add(key);
    const rim = new THREE.DirectionalLight('#12D9FF', 1.35);
    rim.position.set(-6, 3, -4);
    scene.add(rim);

    // Subtle concentric floor orbital rings
    [2.8, 4.4].forEach((r, idx) => {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(r - 0.018, r + 0.018, 64),
        new THREE.MeshBasicMaterial({
          color: '#12D9FF',
          transparent: true,
          opacity: idx === 0 ? 0.3 : 0.16,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = -1.2;
      scene.add(ring);
    });

    // Central floating TAQVION HMS dashboard glass monolith
    const centerTex = createUiScreenTexture('admin', maxAniso, 1024, 640);
    const centerPanel = createGlassPanel(centerTex, 2.9, 1.82, isSoftwareGl);
    centerPanel.position.set(0, 0.25, 0);
    scene.add(centerPanel);

    // 9 composite 3D department objects around the central hub
    const docTex = createUiScreenTexture('doctor', maxAniso, 512, 320);
    const calTex = createUiScreenTexture('reception', maxAniso, 512, 320);
    const billTex = createUiScreenTexture('billing', maxAniso, 512, 320);

    const builders = [
      () => createFolderModule('#12D9FF'),
      () => createGlassPanel(calTex, 1.05, 0.72, isSoftwareGl),
      () => createMicroscope(),
      () => createMedicinePack(),
      () => createGlassPanel(billTex, 1.05, 0.72, isSoftwareGl),
      () => createGlassPanel(docTex, 1.12, 0.74, isSoftwareGl),
      () => createHospitalBed(),
      () => createAnalyticsSculpture(),
      () => createTelemedicineCamera(),
    ];

    const orbitNodes: {
      obj: THREE.Object3D;
      angle: number;
      radius: number;
      y: number;
      lineMat: THREE.MeshBasicMaterial;
    }[] = [];

    builders.forEach((build, i) => {
      const obj = build();
      const angle = (i / builders.length) * Math.PI * 2;
      const radius = 4.2;
      const y = -0.35 + (i % 3 === 0 ? 0.55 : i % 3 === 1 ? -0.2 : 0.22);
      obj.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
      scene.add(obj);

      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.1, 0),
        new THREE.Vector3(Math.cos(angle) * radius * 0.55, y + 0.35, Math.sin(angle) * radius * 0.55),
        new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius),
      ]);
      const lineMat = new THREE.MeshBasicMaterial({
        color: '#12D9FF',
        transparent: true,
        opacity: 0.15,
        depthWrite: false,
      });
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.016, 6, false), lineMat);
      scene.add(tube);

      orbitNodes.push({ obj, angle, radius, y, lineMat });
    });

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = Math.max(1, container.clientHeight || window.innerHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let isVisible = false;
    const obs = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((e) => e.isIntersecting);
      },
      { threshold: 0.05 }
    );
    obs.observe(section);

    let smoothP = 0;
    let rafId = 0;
    let disposed = false;
    const timers: number[] = [];
    const t0 = performance.now();

    const tick = () => {
      if (disposed) return;
      if (isVisible) {
        const elapsed = (performance.now() - t0) / 1000;
        smoothP = prefersReduced
          ? 0.5
          : THREE.MathUtils.lerp(smoothP, scrollProgRef.current, 0.06);

        const orbitAngle = smoothP * Math.PI * 1.15 - 0.55;
        const dist = THREE.MathUtils.lerp(10.5, 8.2, Math.sin(smoothP * Math.PI));
        camera.position.set(
          Math.sin(orbitAngle) * dist,
          THREE.MathUtils.lerp(2.7, 1.4, smoothP),
          Math.cos(orbitAngle) * dist
        );
        camera.lookAt(0, 0.1, 0);

        centerPanel.position.y = 0.25 + Math.sin(elapsed * 0.85) * 0.08;
        centerPanel.lookAt(camera.position.x, centerPanel.position.y, camera.position.z);

        orbitNodes.forEach((n, idx) => {
          const threshold = idx / orbitNodes.length;
          const lit = THREE.MathUtils.clamp((smoothP * 1.25 - threshold) * 4, 0.14, 0.92);
          n.lineMat.opacity = lit;
          n.obj.position.y = n.y + Math.sin(elapsed * 0.9 + idx * 0.7) * 0.09;
          n.obj.rotation.y = elapsed * 0.18 + idx * 0.4;
        });

        renderer.render(scene, camera);
      }

      if (prefersReduced) return;
      if (isSoftwareGl) afterDraw(renderer, tick, (id) => timers.push(id));
      else rafId = requestAnimationFrame(tick);
    };

    renderer.render(scene, camera);
    if (!prefersReduced) {
      if (isSoftwareGl) afterDraw(renderer, tick, (id) => timers.push(id));
      else rafId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      timers.forEach((id) => window.clearTimeout(id));
      obs.disconnect();
      window.removeEventListener('resize', onResize);
      disposeObjectTree(scene);
      envMap.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <section
      ref={wrapperRef}
      id="ecosystem"
      aria-label="Connected Healthcare Ecosystem"
      className="relative bg-[#020B2D] text-white h-[190vh] sm:h-[210vh] border-t border-white/10"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
        <div ref={hostRef} className="absolute inset-0 z-0" aria-hidden="true" />

        {fallback && (
          <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_center,#0b2566_0%,#020B2D_70%)]" />
        )}

        <div
          aria-hidden="true"
          className="absolute inset-0 z-[1] pointer-events-none bg-[linear-gradient(180deg,rgba(2,11,45,0.78)_0%,rgba(2,11,45,0.08)_36%,rgba(2,11,45,0.12)_70%,rgba(2,11,45,0.88)_100%)]"
        />

        <div className="relative z-[2] h-full max-w-7xl mx-auto px-6 py-20 flex flex-col justify-between pointer-events-none">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-sm font-medium tracking-[0.14em] uppercase text-[#12D9FF]">
              Connected Architecture
            </p>
            <h2 className="mt-3 font-[var(--font-display)] text-3xl sm:text-5xl font-semibold uppercase tracking-[-0.025em] leading-[1.06] text-white">
              ONE PLATFORM.
              <br />
              EVERY DEPARTMENT.
              <br />
              <span className="text-[#12D9FF]">CONNECTED.</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/12 pt-5">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm">
              {ECOSYSTEM_NODES.map((name, i) => (
                <span
                  key={name}
                  className={`transition-colors duration-300 ${
                    i <= activeIndex ? 'text-[#12D9FF] font-medium' : 'text-slate-400/70'
                  }`}
                >
                  {name}
                </span>
              ))}
            </div>
            <span className="text-xs font-mono text-slate-400 shrink-0">
              Scroll to orbit ecosystem
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
