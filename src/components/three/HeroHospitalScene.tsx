import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ArrowRight, ArrowUpRight, Play } from 'lucide-react';
import { LIVE_HMS_URL, MEDIA_ASSETS } from '../../data/hmsData';
import { RouteKey } from '../Header';
import {
  afterDraw,
  createConfiguredRenderer,
  createStudioEnvironment,
  detectSoftwareGl,
  disposeObjectTree,
  getQualityTier,
} from '../../three/webglUtils';
import { createUiScreenTexture, ScreenKind } from '../../three/uiTextures';
import {
  createCorridorEnvironment,
  createGlassPanel,
  createPremiumLaptop,
} from '../../three/models';

interface HeroHospitalSceneProps {
  onNavigate: (route: RouteKey) => void;
  onWatchVideo: () => void;
}

const PANEL_LAYOUT: {
  kind: ScreenKind;
  target: [number, number, number];
  rot: [number, number, number];
  scale: number;
}[] = [
  { kind: 'reception', target: [-3.55, 1.35, -1.6], rot: [0, 0.34, 0], scale: 0.96 },
  { kind: 'doctor', target: [3.65, 1.4, -1.5], rot: [0, -0.34, 0], scale: 0.98 },
  { kind: 'laboratory', target: [-4.2, -0.25, -0.6], rot: [0, 0.44, 0], scale: 0.9 },
  { kind: 'pharmacy', target: [4.25, -0.2, -0.55], rot: [0, -0.44, 0], scale: 0.9 },
  { kind: 'billing', target: [-2.75, 2.35, -2.9], rot: [0.06, 0.24, 0], scale: 0.8 },
  { kind: 'analytics', target: [2.8, 2.32, -2.85], rot: [0.06, -0.24, 0], scale: 0.8 },
  { kind: 'patient', target: [-3.2, -1.15, -2.2], rot: [-0.08, 0.3, 0], scale: 0.78 },
  { kind: 'telemedicine', target: [3.2, -1.12, -2.15], rot: [-0.08, -0.3, 0], scale: 0.78 },
];

const _vec3A = new THREE.Vector3();
const _vec3B = new THREE.Vector3();

function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

function easeInOutQuad(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
}

export const HeroHospitalScene: React.FC<HeroHospitalSceneProps> = ({
  onNavigate,
  onWatchVideo,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const textRootRef = useRef<HTMLDivElement | null>(null);
  const [fallbackMode, setFallbackMode] = useState(false);

  // Foreground typography entrance (plays once, never replays on loop)
  useEffect(() => {
    const root = textRootRef.current;
    if (!root) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const lines = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal-line]'));
    const items = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal-item]'));

    lines.forEach((el) => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(110%)';
      el.style.filter = 'blur(8px)';
    });
    items.forEach((el) => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(18px)';
    });

    const anims: Animation[] = [];
    const seenIntro = window.sessionStorage.getItem('taqvion_3d_intro_seen') === '1';
    const base = seenIntro ? 80 : 1450;

    lines.forEach((el, idx) => {
      anims.push(
        el.animate(
          [
            { opacity: 0, transform: 'translateY(110%)', filter: 'blur(8px)' },
            { opacity: 1, transform: 'translateY(0)', filter: 'blur(0px)' },
          ],
          {
            delay: base + idx * 240,
            duration: 820,
            easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
            fill: 'forwards',
          }
        )
      );
    });

    items.forEach((el, idx) => {
      anims.push(
        el.animate(
          [
            { opacity: 0, transform: 'translateY(18px)' },
            { opacity: 1, transform: 'translateY(0)' },
          ],
          {
            delay: base + 680 + idx * 90,
            duration: 760,
            easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
            fill: 'forwards',
          }
        )
      );
    });

    return () => anims.forEach((a) => a.cancel());
  }, []);

  // Three.js WebGL Hero Scene
  useEffect(() => {
    const container = canvasHostRef.current;
    const section = sectionRef.current;
    if (!container || !section) return;

    const quality = getQualityTier();
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (quality === 'low') {
      setFallbackMode(true);
      return;
    }

    const isSoftwareGl = detectSoftwareGl();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = createConfiguredRenderer(container, isSoftwareGl, false);
    } catch {
      setFallbackMode(true);
      return;
    }

    const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), quality === 'high' ? 8 : 4);
    const scene = new THREE.Scene();
    const envMap = createStudioEnvironment(renderer);
    scene.environment = envMap;

    const camera = new THREE.PerspectiveCamera(
      42,
      (container.clientWidth || window.innerWidth) /
        Math.max(1, container.clientHeight || window.innerHeight),
      0.1,
      60
    );
    camera.position.set(0, 0.95, 8.6);

    // 3-Point studio lighting + hemisphere fill
    const hemi = new THREE.HemisphereLight('#8ce8ff', '#071029', 0.65);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#e8f8ff', 1.8);
    keyLight.position.set(4.5, 6.2, 5.5);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -6;
      keyLight.shadow.camera.right = 6;
      keyLight.shadow.camera.top = 6;
      keyLight.shadow.camera.bottom = -6;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const cyanRim = new THREE.DirectionalLight('#12D9FF', 1.2);
    cyanRim.position.set(-5.5, 2.2, -3.5);
    scene.add(cyanRim);

    const laptopGlow = new THREE.PointLight('#00E5FF', 1.1, 10, 1.8);
    laptopGlow.position.set(0, 1.1, 1.4);
    scene.add(laptopGlow);

    // Corridor environment + floating dust particles
    const particleCount = quality === 'high' ? 180 : 80;
    const { particles } = createCorridorEnvironment(scene, maxAniso, isSoftwareGl, particleCount);

    // Main floating premium laptop with TAQVION HMS dashboard
    const laptopTex = createUiScreenTexture('admin', maxAniso, 1024, 640);
    const laptopGroup = createPremiumLaptop(laptopTex, isSoftwareGl);
    laptopGroup.position.set(0, -0.32, 0.55);
    scene.add(laptopGroup);

    // Soft radial contact ring beneath floating laptop
    const ringGeo = new THREE.RingGeometry(1.4, 2.25, 48);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: '#12D9FF',
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    });
    const floorRing = new THREE.Mesh(ringGeo, ringMat);
    floorRing.position.set(0, -1.62, 0.55);
    scene.add(floorRing);

    // Floating semi-transparent department interface panels + cyan connection lines
    const panels: {
      group: THREE.Group;
      target: THREE.Vector3;
      rot: THREE.Euler;
      lineMat: THREE.MeshBasicMaterial;
      phase: number;
    }[] = [];

    const activePanelLayouts = quality === 'high' ? PANEL_LAYOUT : PANEL_LAYOUT.slice(0, 6);

    activePanelLayouts.forEach((spec, idx) => {
      const tex = createUiScreenTexture(spec.kind, maxAniso, 640, 400);
      const panelGroup = createGlassPanel(tex, 1.56 * spec.scale, 0.98 * spec.scale, isSoftwareGl);
      const target = new THREE.Vector3(...spec.target);
      panelGroup.position.set(target.x * 0.25, target.y - 0.3, -2.5);
      panelGroup.rotation.set(...spec.rot);
      scene.add(panelGroup);

      // Curved cyan connection path from central laptop to department panel
      const mid = new THREE.Vector3(
        target.x * 0.52,
        (target.y + 0.55) * 0.55,
        target.z * 0.45 + 0.45
      );
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.55, 0.35),
        mid,
        target.clone(),
      ]);
      const tubeGeo = new THREE.TubeGeometry(curve, 24, 0.012, 6, false);
      const lineMat = new THREE.MeshBasicMaterial({
        color: '#12D9FF',
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
      });
      const tube = new THREE.Mesh(tubeGeo, lineMat);
      scene.add(tube);

      panels.push({
        group: panelGroup,
        target,
        rot: new THREE.Euler(...spec.rot),
        lineMat,
        phase: idx * 0.85,
      });
    });

    if (!isSoftwareGl && typeof renderer.compile === 'function') {
      renderer.compile(scene, camera);
    }

    // Pointer parallax (clamped, subtle)
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointerMove = (e: PointerEvent) => {
      pointer.tx = ((e.clientX / window.innerWidth) * 2 - 1) * 0.45;
      pointer.ty = ((e.clientY / window.innerHeight) * 2 - 1) * 0.22;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = Math.max(1, container.clientHeight || window.innerHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Visibility-based rendering pause
    let isVisible = true;
    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((e) => e.isIntersecting);
      },
      { threshold: 0.05 }
    );
    observer.observe(section);

    let rafId = 0;
    let disposed = false;
    const timerIds: number[] = [];
    const registerTimer = (id: number) => timerIds.push(id);
    const startMs = performance.now();

    const applyTimelineFrame = (elapsedSec: number) => {
      // If reduced motion is preferred, snap to composed final frame (11s)
      const t = prefersReduced ? 11 : elapsedSec % 12;

      // Smooth damped pointer parallax
      pointer.x = THREE.MathUtils.lerp(pointer.x, pointer.tx, 0.05);
      pointer.y = THREE.MathUtils.lerp(pointer.y, pointer.ty, 0.05);

      // 0-2s: Push forward; 2-10s: subtle drift; 10-12s: seamless settle into loop
      let camZ = 9.0;
      if (t < 2) {
        camZ = THREE.MathUtils.lerp(10.6, 8.2, easeOutCubic(t / 2));
      } else if (t < 10) {
        camZ = 8.2 - Math.sin(((t - 2) / 8) * Math.PI) * 0.55;
      } else {
        camZ = THREE.MathUtils.lerp(8.2, 8.85, easeInOutQuad((t - 10) / 2));
      }

      const camX = Math.sin(elapsedSec * 0.35) * 0.25 + pointer.x;
      const camY = 0.85 + Math.cos(elapsedSec * 0.28) * 0.1 - pointer.y;
      camera.position.set(camX, camY, camZ);
      camera.lookAt(0, 0.38, 0);

      // 2-4s: Cyan lights warm up around central laptop
      const lightWarm = t < 2 ? 0.55 : t < 4 ? THREE.MathUtils.lerp(0.55, 1.85, easeOutCubic((t - 2) / 2)) : 1.7 + Math.sin(elapsedSec * 1.4) * 0.15;
      laptopGlow.intensity = lightWarm;
      cyanRim.intensity = t < 4 ? THREE.MathUtils.lerp(0.7, 1.6, easeOutCubic(Math.min(1, t / 4))) : 1.55;

      // 4-6s: Laptop turns naturally 10-15°
      const targetRotY =
        t < 4
          ? -0.06
          : t < 6
          ? THREE.MathUtils.lerp(-0.06, 0.22, easeInOutQuad((t - 4) / 2))
          : Math.sin(elapsedSec * 0.45) * 0.16;
      laptopGroup.rotation.y = THREE.MathUtils.lerp(laptopGroup.rotation.y, targetRotY, 0.08);
      laptopGroup.rotation.x = Math.sin(elapsedSec * 0.32) * 0.03;
      laptopGroup.position.y = -0.32 + Math.sin(elapsedSec * 0.9) * 0.08;

      // 6-8s: Panels emerge gracefully; stay composed after 8s; gently settle on loop
      const emerge = prefersReduced
        ? 1
        : t < 1.2
        ? easeOutCubic(0.35 + (t / 1.2) * 0.65)
        : t < 6
        ? 0.22
        : t < 8
        ? THREE.MathUtils.lerp(0.22, 1, easeOutCubic((t - 6) / 2))
        : 1;

      const lineOpacity = prefersReduced
        ? 0.52
        : t < 8
        ? t < 1.5
          ? 0.25
          : 0.06
        : t < 10
        ? THREE.MathUtils.lerp(0.06, 0.58, easeOutCubic((t - 8) / 2))
        : 0.52 + Math.sin(elapsedSec * 1.5) * 0.1;

      panels.forEach((p) => {
        const floatY = Math.sin(elapsedSec * 0.8 + p.phase) * 0.1;
        _vec3A.set(p.target.x * 0.28, p.target.y * 0.65, -2.6);
        _vec3B.set(p.target.x, p.target.y + floatY, p.target.z);
        p.group.position.lerpVectors(_vec3A, _vec3B, emerge);
        p.group.rotation.y = p.rot.y + Math.sin(elapsedSec * 0.4 + p.phase) * 0.04;
        p.lineMat.opacity = lineOpacity;
      });

      particles.rotation.y = elapsedSec * 0.018;
      ringMat.opacity = 0.12 + Math.sin(elapsedSec * 1.1) * 0.04;
    };

    const tick = () => {
      if (disposed) return;
      if (isVisible) {
        const elapsedSec = (performance.now() - startMs) / 1000;
        applyTimelineFrame(elapsedSec);
        renderer.render(scene, camera);
      }
      if (prefersReduced) {
        return; // single crisp still frame
      }
      if (isSoftwareGl) {
        afterDraw(renderer, tick, registerTimer);
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    applyTimelineFrame(prefersReduced ? 11 : 0);
    renderer.render(scene, camera);
    if (!prefersReduced) {
      if (isSoftwareGl) afterDraw(renderer, tick, registerTimer);
      else rafId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      timerIds.forEach((id) => window.clearTimeout(id));
      observer.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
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
      ref={sectionRef}
      aria-label="TAQVION HMS 3D Hero"
      className="relative w-full min-h-[100svh] overflow-hidden bg-[#020B2D] text-white flex flex-col justify-between"
    >
      {/* Dedicated WebGL Canvas Container (no React sibling rerenders inside) */}
      <div
        ref={canvasHostRef}
        className="absolute inset-0 z-0 pointer-events-none"
        aria-hidden="true"
      />

      {/* Fallback high-res static 3D render if WebGL unavailable */}
      {fallbackMode && (
        <img
          src={MEDIA_ASSETS.heroEcosystem}
          alt="TAQVION HMS 3D visual fallback"
          referrerPolicy="no-referrer"
          className="absolute inset-0 z-0 w-full h-full object-cover opacity-80"
        />
      )}

      {/* Subtle directional scrim ensuring crisp editorial typography legibility across every 3D frame */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-[1] pointer-events-none bg-[linear-gradient(180deg,rgba(2,11,45,0.62)_0%,rgba(2,11,45,0.18)_38%,rgba(2,11,45,0.34)_68%,rgba(2,11,45,0.92)_100%)]"
      />

      {/* Foreground Typography & Action Layer (zero backdrop-filter over active WebGL) */}
      <div
        ref={textRootRef}
        className="relative z-[2] max-w-7xl w-full mx-auto px-6 pt-28 sm:pt-32 pb-10 sm:pb-12 flex-1 flex flex-col justify-between"
      >
        {/* Top headline block */}
        <div className="max-w-4xl">
          <p
            data-reveal-item
            className="text-xs sm:text-sm font-medium tracking-[0.14em] uppercase text-[#12D9FF] mb-5"
          >
            TAQVION AI &amp; Technology Agency
          </p>

          <h1 className="font-[var(--font-display)] font-semibold uppercase tracking-[-0.03em] leading-[1.02] text-[clamp(2.4rem,5.4vw,4.9rem)] text-white drop-shadow-[0_6px_28px_rgba(2,11,45,0.85)]">
            <span className="block overflow-hidden pb-1">
              <span data-reveal-line className="inline-block">
                THE FUTURE OF
              </span>
            </span>
            <span className="block overflow-hidden pb-1">
              <span data-reveal-line className="inline-block text-[#12D9FF]">
                HOSPITAL MANAGEMENT
              </span>
            </span>
            <span className="block overflow-hidden pb-1">
              <span data-reveal-line className="inline-block">
                IS HERE.
              </span>
            </span>
          </h1>
        </div>

        {/* Bottom anchored supporting headline & clean single CTA bar leaving the center 3D laptop clear */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pt-24">
          <div data-reveal-item className="max-w-xl space-y-3">
            <p className="text-sm sm:text-base font-medium tracking-[0.04em] uppercase text-[#E8FCFF]">
              ONE INTELLIGENT PLATFORM. EVERY DEPARTMENT. BETTER HEALTHCARE.
            </p>
            <p className="text-sm text-slate-300 leading-relaxed">
              Interactive 3D showcase of TAQVION HMS modules, workflows, and department interfaces. Displayed screens show illustrative non-clinical sample data.
            </p>
          </div>

          <div
            data-reveal-item
            className="flex flex-wrap items-center gap-3 shrink-0"
          >
            <button
              type="button"
              onClick={() => onNavigate('demo')}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#12D9FF] text-[#020B2D] text-sm font-semibold hover:bg-[#3CE1FF] transition-colors whitespace-nowrap cursor-pointer"
            >
              Book a Demo
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onWatchVideo}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-lg border border-white/25 bg-[#020B2D]/80 text-white text-sm font-semibold hover:border-[#12D9FF]/60 hover:text-[#12D9FF] transition-colors whitespace-nowrap cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Watch Pitch Film
            </button>

            <a
              href={LIVE_HMS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-3.5 text-sm font-medium text-[#E8FCFF] hover:text-[#12D9FF] transition-colors whitespace-nowrap"
            >
              Live Preview
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
