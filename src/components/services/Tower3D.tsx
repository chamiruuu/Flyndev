"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The control tower at the centre of the radar, in 3D. Three.js is loaded only when the radar comes
 * near the screen, renders only while it is visible, and gives way to the flat SVG tower (shown until
 * then, and kept when WebGL is unavailable). With reduced motion it draws one still frame.
 */
export default function Tower3D({ className = "" }: { className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let disposed = false;
    let cleanup = () => {};

    const boot = async () => {
      const THREE = await import("three");
      if (disposed) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
      } catch {
        return; // no WebGL: the SVG tower stays
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      const canvas = renderer.domElement;
      canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
      canvas.setAttribute("aria-hidden", "true");
      el.appendChild(canvas);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 100);

      scene.add(new THREE.HemisphereLight(0xffffff, 0xd9d2c8, 1.6));
      const sun = new THREE.DirectionalLight(0xffffff, 2.2);
      sun.position.set(4, 7, 5);
      scene.add(sun);
      const rim = new THREE.DirectionalLight(0xffd2bf, 1.1);
      rim.position.set(-5, 3, -4);
      scene.add(rim);

      const paper = new THREE.MeshStandardMaterial({ color: 0xf6f2ec, roughness: 0.62, metalness: 0.02 });
      const ink = new THREE.MeshStandardMaterial({ color: 0x18171a, roughness: 0.45, metalness: 0.25 });
      const glass = new THREE.MeshStandardMaterial({ color: 0x1d2430, roughness: 0.08, metalness: 0.6, emissive: 0x0b0f16 });
      const orange = new THREE.MeshStandardMaterial({ color: 0xf4511e, roughness: 0.4, metalness: 0.1 });
      const beaconMat = new THREE.MeshStandardMaterial({ color: 0xf4511e, emissive: 0xf4511e, emissiveIntensity: 1.4 });

      const tower = new THREE.Group();
      scene.add(tower);
      type MeshArgs = ConstructorParameters<typeof THREE.Mesh>;
      const add = (geo: MeshArgs[0], mat: MeshArgs[1], y: number) => {
        const m = new THREE.Mesh(geo, mat);
        m.position.y = y;
        tower.add(m);
        return m;
      };

      // base plinth and the shaft, tapering as it rises, with two ink bands
      add(new THREE.CylinderGeometry(1.15, 1.25, 0.22, 48), ink, 0.11);
      add(new THREE.CylinderGeometry(0.95, 1.05, 0.3, 48), paper, 0.37);
      add(new THREE.CylinderGeometry(0.36, 0.52, 2.9, 40), paper, 1.97);
      add(new THREE.CylinderGeometry(0.47, 0.47, 0.07, 40), ink, 1.05);
      add(new THREE.CylinderGeometry(0.4, 0.4, 0.07, 40), ink, 2.6);
      // orange service door
      const door = add(new THREE.BoxGeometry(0.2, 0.34, 0.02), orange, 0.7);
      door.position.z = 0.53;
      // balcony under the cab
      add(new THREE.CylinderGeometry(0.92, 0.6, 0.18, 8), paper, 3.5);
      add(new THREE.CylinderGeometry(0.95, 0.95, 0.04, 8), ink, 3.61);
      // octagonal cab: dark glass leaning outwards, ink mullions at each corner
      const cab = add(new THREE.CylinderGeometry(0.98, 0.78, 0.62, 8, 1, true), glass, 3.94);
      (cab.material as InstanceType<typeof THREE.MeshStandardMaterial>).side = THREE.DoubleSide;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.66, 0.045), ink);
        post.position.set(Math.sin(a) * 0.88, 3.94, Math.cos(a) * 0.88);
        // face outwards, then lean the top out to follow the glass
        post.rotation.set(0, a, 0);
        post.rotateX(Math.atan2(0.2, 0.62));
        tower.add(post);
      }
      // roof and the radar mast
      add(new THREE.CylinderGeometry(1.06, 1.02, 0.1, 8), paper, 4.3);
      add(new THREE.CylinderGeometry(0.7, 1.0, 0.16, 8), ink, 4.43);
      add(new THREE.CylinderGeometry(0.05, 0.07, 0.5, 12), ink, 4.75);
      const radar = new THREE.Group();
      radar.position.y = 5.02;
      tower.add(radar);
      const dish = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.16, 0.06), orange);
      dish.rotation.x = -0.25;
      radar.add(dish);
      const dishBack = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.22), ink);
      dishBack.position.z = -0.1;
      radar.add(dishBack);
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), beaconMat);
      beacon.position.y = 5.22;
      tower.add(beacon);
      tower.position.y = -2.6;

      // soft contact shadow on the scope
      const shadowTex = (() => {
        const c = document.createElement("canvas");
        c.width = c.height = 128;
        const g = c.getContext("2d")!;
        const grd = g.createRadialGradient(64, 64, 4, 64, 64, 64);
        grd.addColorStop(0, "rgba(20,20,20,0.35)");
        grd.addColorStop(1, "rgba(20,20,20,0)");
        g.fillStyle = grd;
        g.fillRect(0, 0, 128, 128);
        return new THREE.CanvasTexture(c);
      })();
      const shadow = new THREE.Mesh(
        new THREE.PlaneGeometry(3.6, 3.6),
        new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }),
      );
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.y = -2.59;
      scene.add(shadow);

      const size = () => {
        const w = el.clientWidth || 1;
        const h = el.clientHeight || 1;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      size();

      // camera on a slow orbit; the pointer nudges it
      let target = 0;
      let yaw = 0.5;
      const onPointer = (e: PointerEvent) => {
        target = (e.clientX / window.innerWidth - 0.5) * 0.9;
      };
      const place = (t: number) => {
        const a = yaw + Math.sin(t * 0.15) * 0.25;
        const r = 13;
        camera.position.set(Math.sin(a) * r, 4.6, Math.cos(a) * r);
        camera.lookAt(0, 0.05, 0);
      };

      let raf = 0;
      let visible = false;
      const t0 = performance.now();
      const frame = (now: number) => {
        raf = 0;
        if (!visible || document.hidden) return;
        const t = (now - t0) / 1000;
        yaw += (0.5 + target - yaw) * 0.04;
        radar.rotation.y = t * 1.6;
        beaconMat.emissiveIntensity = 0.6 + Math.max(0, Math.sin(t * 4.2)) * 2.2;
        place(t);
        renderer.render(scene, camera);
        raf = requestAnimationFrame(frame);
      };
      const startLoop = () => {
        if (reduce) {
          place(0);
          radar.rotation.y = 0.6;
          renderer.render(scene, camera);
          return;
        }
        if (!raf) raf = requestAnimationFrame(frame);
      };
      const io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        if (visible) startLoop();
      });
      io.observe(el);
      const ro = new ResizeObserver(() => {
        size();
        if (reduce) startLoop();
      });
      ro.observe(el);
      const onVis = () => !document.hidden && visible && startLoop();
      document.addEventListener("visibilitychange", onVis);
      window.addEventListener("pointermove", onPointer, { passive: true });
      startLoop();
      setReady(true);

      cleanup = () => {
        cancelAnimationFrame(raf);
        io.disconnect();
        ro.disconnect();
        document.removeEventListener("visibilitychange", onVis);
        window.removeEventListener("pointermove", onPointer);
        scene.traverse((o) => {
          const m = o as InstanceType<typeof THREE.Mesh>;
          if (m.geometry) m.geometry.dispose();
        });
        [paper, ink, glass, orange, beaconMat].forEach((m) => m.dispose());
        shadowTex.dispose();
        renderer.dispose();
        canvas.remove();
      };
    };

    // Load Three.js only when the radar is about to be seen.
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        boot();
      },
      { rootMargin: "400px" },
    );
    near.observe(el);

    return () => {
      disposed = true;
      near.disconnect();
      cleanup();
    };
  }, []);

  return (
    // The caller positions this box (it must be positioned: absolute or relative).
    <div ref={host} className={className} aria-hidden>
      <div className={`absolute inset-0 flex items-end justify-center pb-[8%] transition-opacity duration-500 ${ready ? "opacity-0" : "opacity-100"}`}>
        <FlatTower />
      </div>
    </div>
  );
}

/** Flat fallback tower: shown before Three.js loads and when WebGL is unavailable. */
function FlatTower() {
  return (
    <svg viewBox="0 0 60 84" className="h-[62%] w-auto">
      <line x1="30" y1="2" x2="30" y2="10" stroke="#141414" strokeWidth="1.4" />
      <circle cx="30" cy="3" r="2.4" fill="#f4511e" />
      <path d="M14 14h32l-3-4H17Z" fill="#141414" />
      <path d="M10 14h40l-5 14H15Z" fill="#141414" />
      <path d="M14.5 17h31l-3.4 8.5h-24.2Z" fill="#f7f5f1" opacity="0.92" />
      <rect x="15" y="28" width="30" height="3" fill="#141414" />
      <path d="M22 31h16l2 44H20Z" fill="#141414" />
      <rect x="27" y="38" width="6" height="2" fill="#f4511e" />
      <path d="M12 75h36v5H12Z" fill="#141414" />
    </svg>
  );
}
