"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

type HookSceneProps = {
  onReady?: () => void;
  onError?: () => void;
};

export default function HookScene({ onReady, onError }: HookSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let disposed = false;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      onError?.();
      return;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;

    const lowPower = window.innerWidth < 700;
    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, lowPower ? 1.35 : 1.65),
    );

    const resources = new Set<{ dispose: () => void }>();
    const keep = <T extends { dispose: () => void }>(resource: T) => {
      resources.add(resource);
      return resource;
    };

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 25);
    camera.position.set(0, 0.42, 7.5);
    camera.lookAt(0, 0.75, 0);

    scene.add(new THREE.AmbientLight(0xfff1df, 1.1));
    scene.add(new THREE.HemisphereLight(0xffe5cc, 0x201408, 1.1));

    const key = new THREE.DirectionalLight(0xfff2dc, 5.2);
    key.position.set(3.6, 5, 6);
    scene.add(key);

    const fill = new THREE.DirectionalLight(0xff9d55, 2.6);
    fill.position.set(-4, 1.2, 3);
    scene.add(fill);

    const rim = new THREE.DirectionalLight(0x8eb5dc, 2.6);
    rim.position.set(3.5, 2, -4);
    scene.add(rim);

    const steelMaterial = keep(
      new THREE.MeshStandardMaterial({
        color: 0x222b30,
        roughness: 0.32,
        metalness: 0.82,
      }),
    );
    const steelEdgeMaterial = keep(
      new THREE.MeshStandardMaterial({
        color: 0x53616a,
        roughness: 0.24,
        metalness: 0.92,
      }),
    );
    const beamMaterial = keep(
      new THREE.MeshStandardMaterial({
        color: 0x131c21,
        roughness: 0.46,
        metalness: 0.62,
      }),
    );
    const orangeMaterial = keep(
      new THREE.MeshStandardMaterial({
        color: 0xf47b1b,
        roughness: 0.42,
        metalness: 0.34,
      }),
    );
    const addBox = (
      parent: THREE.Object3D,
      width: number,
      height: number,
      depth: number,
      material: THREE.Material,
      x: number,
      y: number,
      z: number,
    ) => {
      const mesh = new THREE.Mesh(
        keep(new THREE.BoxGeometry(width, height, depth)),
        material,
      );
      mesh.position.set(x, y, z);
      parent.add(mesh);
      return mesh;
    };

    // The beam runs past the frame on both sides, like a gantry.
    const beam = new THREE.Group();
    beam.position.set(0, 2.2, -0.1);
    scene.add(beam);
    addBox(beam, 6.6, 0.075, 0.42, beamMaterial, 0, 0.18, 0);
    addBox(beam, 6.6, 0.075, 0.42, beamMaterial, 0, -0.18, 0);
    addBox(beam, 6.6, 0.3, 0.075, beamMaterial, 0, 0, 0);
    addBox(beam, 5.2, 0.028, 0.43, steelEdgeMaterial, 0, 0.23, 0);
    for (let index = 0; index < 7; index += 1) {
      const bolt = new THREE.Mesh(
        keep(new THREE.CylinderGeometry(0.028, 0.028, 0.025, 10)),
        steelEdgeMaterial,
      );
      bolt.rotation.x = Math.PI / 2;
      bolt.position.set(-2.7 + index * 0.9, -0.24, 0.185);
      beam.add(bolt);
    }

    const trolley = new THREE.Group();
    trolley.position.set(0.28, 0, 0);
    beam.add(trolley);
    addBox(trolley, 0.5, 0.16, 0.48, steelMaterial, 0, 0.28, 0);
    addBox(trolley, 0.36, 0.22, 0.34, orangeMaterial, 0, 0.03, 0);

    const hanging = new THREE.Group();
    hanging.position.set(0.28, 2.02, 0.06);
    scene.add(hanging);

    // A chain made of alternating interlocking links.
    const chainMaterial = steelEdgeMaterial;
    const linkGeometry = keep(new THREE.TorusGeometry(0.095, 0.031, 8, 18));
    for (let index = 0; index < 11; index += 1) {
      const link = new THREE.Mesh(linkGeometry, chainMaterial);
      link.position.set(0, -0.06 - index * 0.148, 0);
      link.rotation.y = index % 2 === 0 ? 0 : Math.PI / 2;
      link.scale.set(1, 1.5, 1);
      hanging.add(link);
    }

    const shackle = new THREE.Mesh(
      keep(new THREE.TorusGeometry(0.15, 0.045, 8, 22)),
      steelMaterial,
    );
    shackle.position.set(0, -0.04, 0);
    shackle.scale.y = 1.25;
    hanging.add(shackle);

    const hoistBlock = new THREE.Group();
    hoistBlock.position.set(0, -1.7, 0);
    hanging.add(hoistBlock);
    addBox(hoistBlock, 0.42, 0.6, 0.36, steelMaterial, 0, 0, 0);
    addBox(hoistBlock, 0.48, 0.14, 0.41, orangeMaterial, 0, 0.22, 0);
    [-0.18, 0.18].forEach((z) => {
      const sheave = new THREE.Mesh(
        keep(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 26)),
        steelEdgeMaterial,
      );
      sheave.rotation.x = Math.PI / 2;
      sheave.position.set(0, 0.02, z);
      hoistBlock.add(sheave);
    });
    for (let index = 0; index < 4; index += 1) {
      const bolt = new THREE.Mesh(
        keep(new THREE.CylinderGeometry(0.022, 0.022, 0.055, 10)),
        orangeMaterial,
      );
      bolt.rotation.x = Math.PI / 2;
      bolt.position.set(-0.15 + index * 0.1, 0.22, 0.225);
      hoistBlock.add(bolt);
    }

    const hook = new THREE.Group();
    hook.position.set(0, -2.0, 0);
    hanging.add(hook);

    const hookCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.05, 0),
      new THREE.Vector3(0, -0.28, 0),
      new THREE.Vector3(0.02, -0.56, 0),
      new THREE.Vector3(0.22, -0.82, 0),
      new THREE.Vector3(0.54, -0.95, 0),
      new THREE.Vector3(0.87, -0.82, 0),
      new THREE.Vector3(1.02, -0.53, 0),
      new THREE.Vector3(0.93, -0.28, 0),
      new THREE.Vector3(0.72, -0.18, 0),
    ]);
    const hookBody = new THREE.Mesh(
      keep(new THREE.TubeGeometry(hookCurve, 40, 0.105, 12, false)),
      steelMaterial,
    );
    hook.add(hookBody);
    const hookHighlight = new THREE.Mesh(
      keep(new THREE.TubeGeometry(hookCurve, 40, 0.028, 8, false)),
      steelEdgeMaterial,
    );
    hookHighlight.position.z = 0.12;
    hook.add(hookHighlight);

    const latchCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.72, -0.18, 0),
      new THREE.Vector3(0.86, -0.29, 0),
      new THREE.Vector3(0.78, -0.42, 0),
    ]);
    const latch = new THREE.Mesh(
      keep(new THREE.TubeGeometry(latchCurve, 14, 0.04, 8, false)),
      orangeMaterial,
    );
    hook.add(latch);

    const hookEye = new THREE.Mesh(
      keep(new THREE.TorusGeometry(0.135, 0.045, 8, 20)),
      steelMaterial,
    );
    hookEye.position.set(0, 0.02, 0);
    hookEye.scale.y = 1.25;
    hook.add(hookEye);

    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const handlePointerMove = (event: PointerEvent) => {
      pointer.targetX = (event.clientX / window.innerWidth - 0.5) * 2;
      pointer.targetY = (event.clientY / window.innerHeight - 0.5) * 2;
    };

    let visible = true;
    const handleVisibility = () => {
      visible = !document.hidden;
    };

    const resize = () => {
      const width = container.clientWidth;
      const height = container.clientHeight;
      if (!width || !height) return;
      renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, lowPower ? 1.35 : 1.65),
      );
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    resize();

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? false;
      },
      { threshold: 0.01 },
    );
    intersectionObserver.observe(container);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("visibilitychange", handleVisibility);

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      onError?.();
    };
    canvas.addEventListener("webglcontextlost", handleContextLost);

    let frame = 0;
    let elapsed = 0;
    let lastTime = performance.now();
    let ready = false;

    const render = (now: number) => {
      if (disposed) return;
      frame = requestAnimationFrame(render);
      const delta = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      if (!visible) return;
      elapsed += delta;
      pointer.x += (pointer.targetX - pointer.x) * 0.035;
      pointer.y += (pointer.targetY - pointer.y) * 0.035;

      hanging.rotation.z = Math.sin(elapsed * 0.62) * 0.017 + pointer.x * 0.026;
      hanging.rotation.x = pointer.y * 0.018 + Math.sin(elapsed * 0.5) * 0.006;
      hanging.rotation.y = pointer.x * 0.04;
      hook.rotation.z = Math.sin(elapsed * 0.8) * 0.014;
      hook.rotation.x = Math.sin(elapsed * 0.55) * 0.018;
      trolley.rotation.z = Math.sin(elapsed * 0.44) * 0.004;

      camera.position.x = pointer.x * 0.16;
      camera.position.y = 0.42 - pointer.y * 0.08;
      camera.lookAt(0, 0.68, 0);

      renderer.render(scene, camera);
      if (!ready) {
        ready = true;
        onReady?.();
      }
    };
    frame = requestAnimationFrame(render);

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("visibilitychange", handleVisibility);
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      resources.forEach((resource) => resource.dispose());
      renderer.dispose();
    };
  }, [onError, onReady]);

  return (
    <div ref={containerRef} className="hook-webgl" aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}
