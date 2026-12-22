"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

type HeroSceneProps = {
  onReady?: () => void;
  onError?: () => void;
};

type Piece = {
  mesh: THREE.Mesh;
  base: THREE.Vector3;
  drift: THREE.Vector3;
  spin: THREE.Vector3;
  phase: number;
};

const COLORS = [0xf47b1b, 0xd92d20, 0x0e78b8, 0x4c9b16];

function makeCropTexture(
  source: HTMLImageElement,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  anisotropy: number,
) {
  const canvas = document.createElement("canvas");
  canvas.width = sw;
  canvas.height = sh;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("2D canvas unavailable");
  context.drawImage(source, sx, sy, sw, sh, 0, 0, sw, sh);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = anisotropy;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

export default function HeroScene({ onReady, onError }: HeroSceneProps) {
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
    renderer.toneMappingExposure = 1.08;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 30);
    camera.position.set(0, 0.08, 5.45);
    camera.lookAt(0, 0, 0);

    const ambient = new THREE.AmbientLight(0xfff8ee, 2.2);
    const key = new THREE.DirectionalLight(0xfff1dd, 3.4);
    key.position.set(2.4, 3.6, 5);
    scene.add(ambient, key);

    const floor = new THREE.Group();
    const grid = new THREE.GridHelper(9, 22, 0x0a1e32, 0x0a1e32);
    const gridMaterial = grid.material as THREE.LineBasicMaterial;
    gridMaterial.transparent = true;
    gridMaterial.opacity = 0.13;
    grid.position.y = -1.55;
    floor.add(grid);

    const makeRing = (radius: number, opacity: number) => {
      const points: THREE.Vector3[] = [];
      for (let index = 0; index <= 128; index += 1) {
        const angle = (index / 128) * Math.PI * 2;
        points.push(new THREE.Vector3(Math.cos(angle) * radius, Math.sin(angle) * radius, 0));
      }
      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      const material = new THREE.LineBasicMaterial({
        color: 0x0a1e32,
        transparent: true,
        opacity,
      });
      return new THREE.Line(geometry, material);
    };
    const rings = new THREE.Group();
    const outerRing = makeRing(2.28, 0.18);
    const innerRing = makeRing(1.98, 0.1);
    rings.position.z = -1.4;
    rings.add(outerRing, innerRing);
    scene.add(floor, rings);

    const shadowCanvas = document.createElement("canvas");
    shadowCanvas.width = 512;
    shadowCanvas.height = 128;
    const shadowContext = shadowCanvas.getContext("2d");
    if (shadowContext) {
      const gradient = shadowContext.createRadialGradient(256, 64, 4, 256, 64, 240);
      gradient.addColorStop(0, "rgba(4, 18, 32, 0.28)");
      gradient.addColorStop(0.55, "rgba(4, 18, 32, 0.11)");
      gradient.addColorStop(1, "rgba(4, 18, 32, 0)");
      shadowContext.fillStyle = gradient;
      shadowContext.fillRect(0, 0, 512, 128);
    }
    const shadowTexture = new THREE.CanvasTexture(shadowCanvas);
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(4.8, 1.2),
      new THREE.MeshBasicMaterial({
        map: shadowTexture,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
      }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(0, -1.52, 0);
    scene.add(shadow);

    const logoGroup = new THREE.Group();
    logoGroup.position.y = 0.12;
    scene.add(logoGroup);

    const pieces: Piece[] = [];
    const textures: THREE.Texture[] = [];
    const cubes: { mesh: THREE.Mesh; phase: number; origin: THREE.Vector3 }[] = [];

    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const scroll = { progress: 0 };
    let tween: gsap.core.Tween | null = null;
    let frame = 0;
    let visible = true;
    let ready = false;
    let lastTime = performance.now();
    const clock = { elapsed: 0 };

    const handlePointerMove = (event: PointerEvent) => {
      pointer.targetX = (event.clientX / window.innerWidth - 0.5) * 2;
      pointer.targetY = (event.clientY / window.innerHeight - 0.5) * 2;
    };

    const handleVisibility = () => {
      visible = !document.hidden;
    };

    const resize = () => {
      const width = container.clientWidth;
      const height = container.clientHeight;
      if (!width || !height) return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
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

    const build = (image: HTMLImageElement) => {
      if (disposed) return;
      const imageWidth = image.naturalWidth;
      const imageHeight = image.naturalHeight;
      const units = 3.15;
      const scale = units / imageWidth;
      const leftEnd = Math.round(imageWidth * (362 / 760));
      const rightStart = Math.round(imageWidth * (352 / 760));
      const topEnd = Math.round(imageHeight * (447 / 732));
      const bottomStart = Math.round(imageHeight * (438 / 732));
      const anisotropy = renderer.capabilities.getMaxAnisotropy();

      const crops = [
        { sx: 0, sy: 0, sw: leftEnd, sh: topEnd, drift: [-1.0, 0.9, 0.35], spin: [-0.2, 0.35, -0.16] },
        { sx: rightStart, sy: 0, sw: imageWidth - rightStart, sh: topEnd, drift: [1.05, 0.78, 0.2], spin: [0.16, -0.28, 0.18] },
        { sx: 0, sy: bottomStart, sw: leftEnd, sh: imageHeight - bottomStart, drift: [-0.78, -0.95, 0.42], spin: [0.24, 0.24, 0.14] },
        { sx: rightStart, sy: bottomStart, sw: imageWidth - rightStart, sh: imageHeight - bottomStart, drift: [0.84, -0.86, 0.26], spin: [-0.18, -0.3, -0.12] },
      ];

      crops.forEach((crop, index) => {
        const texture = makeCropTexture(
          image,
          crop.sx,
          crop.sy,
          crop.sw,
          crop.sh,
          anisotropy,
        );
        textures.push(texture);
        const geometry = new THREE.PlaneGeometry(crop.sw * scale, crop.sh * scale);
        const material = new THREE.MeshBasicMaterial({
          map: texture,
          transparent: true,
          alphaTest: 0.005,
          depthWrite: false,
          toneMapped: false,
          side: THREE.DoubleSide,
        });
        const mesh = new THREE.Mesh(geometry, material);
        const base = new THREE.Vector3(
          (crop.sx + crop.sw / 2 - imageWidth / 2) * scale,
          (imageHeight / 2 - (crop.sy + crop.sh / 2)) * scale,
          0,
        );
        mesh.position.copy(base);
        mesh.renderOrder = index;
        logoGroup.add(mesh);
        pieces.push({
          mesh,
          base,
          drift: new THREE.Vector3(...crop.drift),
          spin: new THREE.Vector3(...crop.spin),
          phase: index * 1.7,
        });
      });

      const cubeGeometry = new THREE.BoxGeometry(0.16, 0.16, 0.16);
      const cubeLocations: [number, number, number][] = [
        [-1.9, 1.58, -0.9],
        [1.78, 1.72, -1.1],
        [-2.12, -1.1, -0.7],
        [2.0, -1.32, -0.8],
        [0.9, 1.98, -1.25],
        [-1.05, -1.66, -1],
        [2.38, 0.3, -1.35],
        [-2.42, 0.25, -1.4],
      ];
      cubeLocations.forEach((location, index) => {
        const material = new THREE.MeshStandardMaterial({
          color: COLORS[index % COLORS.length],
          roughness: 0.42,
          metalness: 0.18,
        });
        const mesh = new THREE.Mesh(cubeGeometry, material);
        const origin = new THREE.Vector3(...location);
        mesh.position.copy(origin);
        mesh.rotation.set(index * 0.6, index * 0.35, index * 0.2);
        scene.add(mesh);
        cubes.push({ mesh, phase: index * 0.9, origin });
      });

      tween = gsap.to(scroll, {
        progress: 1,
        ease: "none",
        scrollTrigger: {
          trigger: "#hero",
          start: "top top",
          end: "bottom bottom",
          scrub: 0.55,
          invalidateOnRefresh: true,
        },
      });

      const render = (now: number) => {
        if (disposed) return;
        frame = requestAnimationFrame(render);
        const delta = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;
        if (!visible) return;
        clock.elapsed += delta;
        pointer.x += (pointer.targetX - pointer.x) * 0.045;
        pointer.y += (pointer.targetY - pointer.y) * 0.045;

        const progress = scroll.progress;
        const time = clock.elapsed;

        pieces.forEach((piece) => {
          const spread = 0.12 + progress * 0.98;
          piece.mesh.position.set(
            piece.base.x + piece.drift.x * spread * 0.62,
            piece.base.y + piece.drift.y * spread * 0.46 + Math.sin(time * 0.55 + piece.phase) * 0.022,
            piece.base.z + piece.drift.z * spread * 0.58,
          );
          piece.mesh.rotation.set(
            piece.spin.x * progress,
            piece.spin.y * progress,
            piece.spin.z * progress,
          );
        });

        logoGroup.rotation.y = pointer.x * 0.12 + Math.sin(time * 0.25) * 0.035 + progress * 0.24;
        logoGroup.rotation.x = -pointer.y * 0.08 + progress * 0.07;
        logoGroup.position.y = 0.12 + Math.sin(time * 0.5) * 0.025 - progress * 0.08;
        camera.position.x = pointer.x * 0.1;
        camera.position.y = 0.08 - pointer.y * 0.06;
        camera.position.z = 5.45 - progress * 0.35;
        camera.lookAt(0, 0, 0);

        floor.rotation.y = progress * 0.16;
        rings.rotation.z = time * 0.025 + progress * 0.12;
        cubes.forEach((cube) => {
          cube.mesh.position.y =
            cube.origin.y + Math.sin(time * 0.45 + cube.phase) * 0.12;
          cube.mesh.position.x =
            cube.origin.x + Math.cos(time * 0.2 + cube.phase) * 0.06;
          cube.mesh.rotation.x += delta * 0.35;
          cube.mesh.rotation.y += delta * 0.22;
        });

        renderer.render(scene, camera);
        if (!ready) {
          ready = true;
          onReady?.();
        }
      };
      frame = requestAnimationFrame(render);
    };

    const loader = new THREE.TextureLoader();
    loader.load(
      "/brand/emblem.png",
      (texture) => {
        const image = texture.image as HTMLImageElement;
        if (image?.naturalWidth) build(image);
        else onError?.();
      },
      undefined,
      () => onError?.(),
    );

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      tween?.scrollTrigger?.kill();
      tween?.kill();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("visibilitychange", handleVisibility);
      pieces.forEach((piece) => {
        piece.mesh.geometry.dispose();
        const material = piece.mesh.material as THREE.MeshBasicMaterial;
        material.dispose();
      });
      cubes.forEach(({ mesh }) => {
        mesh.geometry.dispose();
        (mesh.material as THREE.Material).dispose();
      });
      textures.forEach((texture) => texture.dispose());
      grid.geometry.dispose();
      gridMaterial.dispose();
      outerRing.geometry.dispose();
      (outerRing.material as THREE.Material).dispose();
      innerRing.geometry.dispose();
      (innerRing.material as THREE.Material).dispose();
      shadow.geometry.dispose();
      (shadow.material as THREE.Material).dispose();
      shadowTexture.dispose();
      renderer.dispose();
    };
  }, [onError, onReady]);

  return (
    <div ref={containerRef} className="hero-webgl" aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}
