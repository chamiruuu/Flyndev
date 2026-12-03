"use client";

import { useEffect, useRef, useState } from "react";
import Wordmark from "./Wordmark";

/**
 * The Flyndev wordmark in 3D. It tilts towards the pointer, the letters near the pointer lift off, and a
 * click or tap sends a wave through the word. Three.js (the same file the control tower uses) loads only
 * when the footer is close, it draws only while something is moving, and the flat logo stays in place
 * without JavaScript, without WebGL and with reduced motion.
 */
export default function Logo3D() {
  const host = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = host.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let disposed = false;
    let cleanup = () => {};

    const boot = async () => {
      const [THREE, { SVGLoader }] = await Promise.all([import("three"), import("three/examples/jsm/loaders/SVGLoader.js")]);
      const flat = el.querySelector("svg");
      if (disposed || !flat) return;
      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
      } catch {
        return; // no WebGL: the flat logo stays
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      const canvas = renderer.domElement;
      canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
      el.appendChild(canvas);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(7, 1, 10, 12000);
      scene.add(new THREE.HemisphereLight(0xffffff, 0xc9cfd2, 2.3));
      const sun = new THREE.DirectionalLight(0xffffff, 2.2);
      sun.position.set(-300, 500, 700);
      scene.add(sun);

      // painted aircraft aluminium, and the orange wing
      const metal = new THREE.MeshStandardMaterial({ color: 0xd3d9dc, roughness: 0.45, metalness: 0 });
      const side = new THREE.MeshStandardMaterial({ color: 0x7f888d, roughness: 0.5, metalness: 0 });
      const orange = new THREE.MeshStandardMaterial({ color: 0xf4511e, roughness: 0.42, metalness: 0.05 });
      const orangeSide = new THREE.MeshStandardMaterial({ color: 0xb93a12, roughness: 0.5 });

      const word = new THREE.Group();
      scene.add(word);
      const data = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg">${flat.innerHTML}</svg>`);
      type Letter = { mesh: InstanceType<typeof THREE.Mesh>; x: number; z: number; v: number };
      const letters: Letter[] = [];
      for (const path of data.paths) {
        const geo = new THREE.ExtrudeGeometry(SVGLoader.createShapes(path), {
          depth: 22,
          curveSegments: 8,
          bevelEnabled: true,
          bevelThickness: 2,
          bevelSize: 0.9,
          bevelSegments: 2,
        });
        // SVG space (y down, wordmark centred on 532,539.5) to 3D space. Turning it about x keeps the faces outward.
        geo.translate(-532, -539.5, -22);
        geo.rotateX(Math.PI);
        geo.computeBoundingBox();
        const b = geo.boundingBox!;
        const isWing = path.color.getHexString() !== "141414";
        const mesh = new THREE.Mesh(geo, isWing ? [orange, orangeSide] : [metal, side]);
        word.add(mesh);
        letters.push({ mesh, x: (b.min.x + b.max.x) / 2, z: 0, v: 0 });
      }

      const FOV = (camera.fov * Math.PI) / 360;
      let halfW = 560; // half the visible width at the word, in logo units
      const size = () => {
        const w = el.clientWidth || 1;
        const h = el.clientHeight || 1;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        // fit the width of the word, and its height plus room to tilt
        const dist = Math.max(582 / (Math.tan(FOV) * camera.aspect), 84 / Math.tan(FOV));
        camera.position.set(0, 0, dist);
        camera.updateProjectionMatrix();
        halfW = Math.tan(FOV) * dist * camera.aspect;
      };
      size();

      let pointer: number | null = null; // x in logo units while the pointer is over the logo
      let tx = 0;
      let ty = 0;
      let rx = -0.5;
      let ry = -0.35;
      let wave = -1; // seconds since the last tap, -1 when idle
      let waveX = 0;
      let raf = 0;
      let visible = false;
      let last = 0;

      const frame = (now: number) => {
        raf = 0;
        if (!visible || document.hidden) return;
        const dt = Math.min(0.033, last ? (now - last) / 1000 : 0.016);
        last = now;
        if (wave >= 0) wave = wave > 1.6 ? -1 : wave + dt;
        rx += (tx - rx) * Math.min(1, dt * 6);
        ry += (ty - ry) * Math.min(1, dt * 6);
        word.rotation.set(rx, ry, 0);
        let busy = wave >= 0 || Math.abs(tx - rx) + Math.abs(ty - ry) > 0.0008;
        for (const l of letters) {
          let goal = pointer === null ? 0 : 74 * Math.exp(-(((l.x - pointer) / 125) ** 2));
          if (wave >= 0) goal += 90 * Math.exp(-(((Math.abs(l.x - waveX) - wave * 900) / 110) ** 2));
          l.v += ((goal - l.z) * 170 - l.v * 17) * dt;
          l.z += l.v * dt;
          l.mesh.position.z = l.z;
          l.mesh.position.y = l.z * 0.22;
          if (Math.abs(l.v) > 0.4 || Math.abs(goal - l.z) > 0.2) busy = true;
        }
        renderer.render(scene, camera);
        if (busy) raf = requestAnimationFrame(frame);
        else last = 0;
      };
      const kick = () => {
        if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame);
      };

      const REST_X = 0.16;
      const REST_Y = -0.1;
      tx = REST_X;
      ty = REST_Y;
      const toLogo = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
        const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
        pointer = nx * halfW;
        ty = nx * 0.28;
        tx = REST_X + ny * 0.3;
        kick();
      };
      const onLeave = () => {
        pointer = null;
        tx = REST_X;
        ty = REST_Y;
        kick();
      };
      const onDown = (e: PointerEvent) => {
        toLogo(e);
        waveX = pointer ?? 0;
        wave = 0;
        if (e.pointerType !== "mouse") pointer = null;
        kick();
      };
      el.addEventListener("pointermove", toLogo, { passive: true });
      el.addEventListener("pointerleave", onLeave);
      el.addEventListener("pointercancel", onLeave);
      el.addEventListener("pointerdown", onDown, { passive: true });

      const io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        kick();
      });
      io.observe(el);
      const ro = new ResizeObserver(() => {
        size();
        renderer.render(scene, camera);
      });
      ro.observe(el);
      document.addEventListener("visibilitychange", kick);
      setReady(true);

      cleanup = () => {
        cancelAnimationFrame(raf);
        io.disconnect();
        ro.disconnect();
        document.removeEventListener("visibilitychange", kick);
        el.removeEventListener("pointermove", toLogo);
        el.removeEventListener("pointerleave", onLeave);
        el.removeEventListener("pointercancel", onLeave);
        el.removeEventListener("pointerdown", onDown);
        letters.forEach((l) => l.mesh.geometry.dispose());
        [metal, side, orange, orangeSide].forEach((m) => m.dispose());
        renderer.dispose();
        canvas.remove();
      };
    };

    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        boot();
      },
      { rootMargin: "300px" },
    );
    near.observe(el);
    return () => {
      disposed = true;
      near.disconnect();
      cleanup();
    };
  }, []);

  return (
    <div ref={host} className="absolute inset-0 touch-pan-y select-none">
      <Wordmark style={{ opacity: ready ? 0 : 0.16, transition: "opacity .4s" }} />
    </div>
  );
}
