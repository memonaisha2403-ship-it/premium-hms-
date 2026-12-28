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
  createPremiumLaptop,
  createSmartphoneDevice,
  createTabletDevice,
} from '../../three/models';

export const DeviceShowcaseScene: React.FC = () => {
  const wrapperRef = useRef<HTMLElement | null>(null);
  const hostRef = useRef<HTMLDivElement | null>(null);
  const scrollProgRef = useRef(0);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const el = wrapperRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = Math.max(1, el.offsetHeight - window.innerHeight);
      const passed = Math.max(0, Math.min(total, -rect.top));
      scrollProgRef.current = passed / total;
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
    scene.background = new THREE.Color('#030d33');
    scene.fog = new THREE.FogExp2('#030d33', 0.04);

    const envMap = createStudioEnvironment(renderer);
    scene.environment = envMap;

    const camera = new THREE.PerspectiveCamera(
      38,
      (container.clientWidth || window.innerWidth) /
        Math.max(1, container.clientHeight || window.innerHeight),
      0.1,
      50
    );
    camera.position.set(0, 1.15, 8.6);

    scene.add(new THREE.HemisphereLight('#b5efff', '#071029', 0.75));
    const key = new THREE.DirectionalLight('#ffffff', 1.8);
    key.position.set(4, 6, 6);
    scene.add(key);
    const rim = new THREE.DirectionalLight('#12D9FF', 1.4);
    rim.position.set(-5, 2.5, -3);
    scene.add(rim);

    // Subtle reflective stage plane
    const stageFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 16),
      new THREE.MeshPhysicalMaterial({
        color: '#04103a',
        metalness: 0.72,
        roughness: 0.25,
        clearcoat: 0.6,
      })
    );
    stageFloor.rotation.x = -Math.PI / 2;
    stageFloor.position.y = -1.2;
    scene.add(stageFloor);

    // Build authentic-aspect-ratio devices
    const laptopTex = createUiScreenTexture('admin', maxAniso, 1024, 640);
    const tabletTex = createUiScreenTexture('doctor', maxAniso, 768, 1024);
    const phoneTex = createUiScreenTexture('patient', maxAniso, 450, 900);

    const laptop = createPremiumLaptop(laptopTex, isSoftwareGl);
    const tablet = createTabletDevice(tabletTex, isSoftwareGl);
    const phone = createSmartphoneDevice(phoneTex, isSoftwareGl);

    laptop.position.set(0, -0.82, 0);
    tablet.position.set(0, -0.05, -0.65);
    phone.position.set(0, -0.25, -1.15);

    scene.add(laptop, tablet, phone);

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

    const tick = () => {
      if (disposed) return;
      if (isVisible) {
        const targetP = prefersReduced ? 0.85 : scrollProgRef.current;
        smoothP = prefersReduced ? 0.85 : THREE.MathUtils.lerp(smoothP, targetP, 0.07);

        // Laptop moves left & tilts toward camera
        laptop.position.x = THREE.MathUtils.lerp(0, -1.55, smoothP);
        laptop.position.z = THREE.MathUtils.lerp(-0.4, 0.25, smoothP);
        laptop.rotation.y = THREE.MathUtils.lerp(0, 0.28, smoothP);

        // Tablet slides right-center & forward
        tablet.position.x = THREE.MathUtils.lerp(0, 1.55, smoothP);
        tablet.position.z = THREE.MathUtils.lerp(-0.75, 0.55, smoothP);
        tablet.rotation.y = THREE.MathUtils.lerp(0, -0.22, smoothP);
        tablet.position.y = THREE.MathUtils.lerp(-0.15, -0.05, smoothP);

        // Smartphone steps forward-right & rotates slightly
        phone.position.x = THREE.MathUtils.lerp(0, 2.85, smoothP);
        phone.position.z = THREE.MathUtils.lerp(-1.2, 1.25, smoothP);
        phone.rotation.y = THREE.MathUtils.lerp(0, -0.34, smoothP);
        phone.position.y = THREE.MathUtils.lerp(-0.3, -0.32, smoothP);

        // Subtle camera push-in
        camera.position.z = THREE.MathUtils.lerp(9.2, 7.15, smoothP);
        camera.position.y = THREE.MathUtils.lerp(1.25, 0.92, smoothP);
        camera.lookAt(0.25 * smoothP, -0.05, 0);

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
      aria-label="Product Device Showcase"
      className="relative bg-[#030d33] text-white h-[175vh] sm:h-[190vh] border-t border-white/10"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
        <div ref={hostRef} className="absolute inset-0 z-0" aria-hidden="true" />
        {fallback && (
          <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_center,#0e2c73_0%,#030d33_72%)]" />
        )}

        <div
          aria-hidden="true"
          className="absolute inset-0 z-[1] pointer-events-none bg-[linear-gradient(180deg,rgba(3,13,51,0.72)_0%,rgba(3,13,51,0.06)_36%,rgba(3,13,51,0.1)_72%,rgba(3,13,51,0.82)_100%)]"
        />

        <div className="relative z-[2] h-full max-w-7xl mx-auto px-6 py-20 flex flex-col justify-between pointer-events-none">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-sm font-medium tracking-[0.14em] uppercase text-[#12D9FF]">
              Cross-Device Experience
            </p>
            <h2 className="mt-3 font-[var(--font-display)] text-3xl sm:text-5xl font-semibold uppercase tracking-[-0.025em] leading-[1.06] text-white">
              DESIGNED AROUND
              <br />
              <span className="text-[#12D9FF]">REAL HOSPITAL</span> WORKFLOWS.
            </h2>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/12 pt-5 text-xs sm:text-sm text-slate-300">
            <span>Desktop Laptop · Clinical Tablet · Patient Smartphone</span>
            <span className="font-mono text-slate-400">
              Illustrative UI previews
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
