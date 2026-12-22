"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

type ObraSceneProps = {
  progress: { current: number };
  onReady?: () => void;
  onError?: () => void;
};

type Reveal = {
  start: number;
  end: number;
  update: (ratio: number) => void;
};

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const ramp = (value: number, start: number, end: number) => {
  const normalized = clamp01((value - start) / Math.max(0.0001, end - start));
  return normalized * normalized * (3 - 2 * normalized);
};

const FLOOR_ONE = 0.28;
const FLOOR_HEIGHT = 2.6;
const SLAB_THICKNESS = 0.22;
const FLOOR_TWO = FLOOR_ONE + FLOOR_HEIGHT + SLAB_THICKNESS;
const HOUSE_WIDTH = 7.4;
const HOUSE_DEPTH = 5.6;
const EAVE_Y = FLOOR_TWO + 2.5;

export default function ObraScene({
  progress,
  onReady,
  onError,
}: ObraSceneProps) {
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
        alpha: false,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      onError?.();
      return;
    }

    const lowPower = window.innerWidth < 700;
    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, lowPower ? 1.35 : 1.65),
    );
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;

    const resources = new Set<{ dispose: () => void }>();
    const keep = <T extends { dispose: () => void }>(resource: T) => {
      resources.add(resource);
      return resource;
    };

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0e263c, 0.0115);

    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 140);
    camera.position.set(12, 8.5, 19);
    camera.lookAt(-1.5, 4.4, 0);

    const skyCanvas = document.createElement("canvas");
    skyCanvas.width = 1024;
    skyCanvas.height = 512;
    const skyContext = skyCanvas.getContext("2d");
    if (skyContext) {
      const skyGradient = skyContext.createLinearGradient(0, 0, 0, 512);
      skyGradient.addColorStop(0, "#020b16");
      skyGradient.addColorStop(0.28, "#081b30");
      skyGradient.addColorStop(0.46, "#123650");
      skyGradient.addColorStop(0.5, "#9a5738");
      skyGradient.addColorStop(0.53, "#3c3a3e");
      skyGradient.addColorStop(0.58, "#071521");
      skyGradient.addColorStop(1, "#030b13");
      skyContext.fillStyle = skyGradient;
      skyContext.fillRect(0, 0, 1024, 512);
      const horizonGlow = skyContext.createRadialGradient(
        230,
        260,
        0,
        230,
        260,
        220,
      );
      horizonGlow.addColorStop(0, "rgba(255, 177, 104, 0.72)");
      horizonGlow.addColorStop(0.45, "rgba(218, 110, 54, 0.26)");
      horizonGlow.addColorStop(1, "rgba(218, 110, 54, 0)");
      skyContext.fillStyle = horizonGlow;
      skyContext.fillRect(0, 90, 600, 380);
    }
    const skyTexture = keep(new THREE.CanvasTexture(skyCanvas));
    skyTexture.colorSpace = THREE.SRGBColorSpace;
    const sky = new THREE.Mesh(
      keep(new THREE.SphereGeometry(86, 32, 18)),
      keep(
        new THREE.MeshBasicMaterial({
          map: skyTexture,
          side: THREE.BackSide,
          depthWrite: false,
          fog: false,
          toneMapped: false,
        }),
      ),
    );
    sky.renderOrder = -10;
    scene.add(sky);

    const hemisphere = new THREE.HemisphereLight(0x89a9c9, 0x2c2118, 0.95);
    scene.add(hemisphere);

    const sun = new THREE.DirectionalLight(0xffc993, 2.55);
    sun.position.set(11, 17, 9);
    sun.target.position.set(0, 1.6, 0);
    sun.castShadow = true;
    sun.shadow.mapSize.set(lowPower ? 1024 : 2048, lowPower ? 1024 : 2048);
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 55;
    sun.shadow.camera.left = -16;
    sun.shadow.camera.right = 16;
    sun.shadow.camera.top = 17;
    sun.shadow.camera.bottom = -7;
    sun.shadow.bias = -0.0004;
    scene.add(sun, sun.target);

    const rim = new THREE.DirectionalLight(0x7ca5d0, 0.62);
    rim.position.set(-13, 11, -8);
    scene.add(rim);

    const warmView = new THREE.PointLight(0xff9b4d, 0, 15, 2);
    warmView.position.set(-1.1, 2.1, 4.5);
    scene.add(warmView);

    const warmUpper = new THREE.PointLight(0xffa95f, 0, 12, 2);
    warmUpper.position.set(-0.4, 4.3, 4.2);
    scene.add(warmUpper);

    const groundMaterial = keep(
      new THREE.MeshStandardMaterial({
        color: 0x1d2720,
        roughness: 1,
        metalness: 0,
      }),
    );
    const siteMaterial = keep(
      new THREE.MeshStandardMaterial({
        color: 0x3a342b,
        roughness: 1,
        metalness: 0,
      }),
    );
    const concreteMaterial = keep(
      new THREE.MeshStandardMaterial({
        color: 0x99968d,
        roughness: 0.94,
        metalness: 0.02,
      }),
    );
    const wallMaterial = keep(
      new THREE.MeshStandardMaterial({
        color: 0xe8dfcc,
        roughness: 0.9,
        metalness: 0.02,
      }),
    );
    const trimMaterial = keep(
      new THREE.MeshStandardMaterial({
        color: 0x0a1f33,
        roughness: 0.68,
        metalness: 0.18,
      }),
    );
    const roofMaterial = keep(
      new THREE.MeshStandardMaterial({
        color: 0x112b45,
        roughness: 0.68,
        metalness: 0.16,
      }),
    );
    const woodMaterial = keep(
      new THREE.MeshStandardMaterial({
        color: 0x7c593b,
        roughness: 0.8,
        metalness: 0.04,
      }),
    );
    const craneMaterial = keep(
      new THREE.MeshStandardMaterial({
        color: 0xf47b1b,
        roughness: 0.48,
        metalness: 0.32,
      }),
    );
    const steelMaterial = keep(
      new THREE.MeshStandardMaterial({
        color: 0x6d7880,
        roughness: 0.4,
        metalness: 0.7,
      }),
    );
    const darkSteelMaterial = keep(
      new THREE.MeshStandardMaterial({
        color: 0x242a2d,
        roughness: 0.45,
        metalness: 0.65,
      }),
    );
    const foliageMaterial = keep(
      new THREE.MeshStandardMaterial({
        color: 0x30452f,
        roughness: 0.95,
        metalness: 0,
      }),
    );
    const trunkMaterial = keep(
      new THREE.MeshStandardMaterial({
        color: 0x46362a,
        roughness: 1,
        metalness: 0,
      }),
    );
    const barrierMaterial = keep(
      new THREE.MeshStandardMaterial({
        color: 0xf47b1b,
        roughness: 0.62,
        metalness: 0.05,
      }),
    );
    const lightMaterial = keep(
      new THREE.MeshBasicMaterial({
        color: 0xffbf74,
        toneMapped: false,
      }),
    );
    const windowMaterial = keep(
      new THREE.MeshBasicMaterial({
        color: 0x1a2d3a,
        toneMapped: false,
      }),
    );
    const windowColorDark = new THREE.Color(0x1a2d3a);
    const windowColorWarm = new THREE.Color(0xffbf73);

    const reveals: Reveal[] = [];
    const addReveal = (start: number, end: number, update: Reveal["update"]) => {
      reveals.push({ start, end, update });
    };

    const addBox = (
      parent: THREE.Object3D,
      width: number,
      height: number,
      depth: number,
      material: THREE.Material,
      x: number,
      y: number,
      z: number,
      bottomAnchored = false,
    ) => {
      const geometry = keep(new THREE.BoxGeometry(width, height, depth));
      if (bottomAnchored) geometry.translate(0, height / 2, 0);
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      parent.add(mesh);
      return mesh;
    };

    const addCylinder = (
      parent: THREE.Object3D,
      radiusTop: number,
      radiusBottom: number,
      height: number,
      material: THREE.Material,
      x: number,
      y: number,
      z: number,
      radialSegments = 12,
    ) => {
      const mesh = new THREE.Mesh(
        keep(
          new THREE.CylinderGeometry(
            radiusTop,
            radiusBottom,
            height,
            radialSegments,
          ),
        ),
        material,
      );
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      parent.add(mesh);
      return mesh;
    };

    // Ground, site pad and the subtle blueprint grid.
    const ground = new THREE.Mesh(
      keep(new THREE.PlaneGeometry(90, 90)),
      groundMaterial,
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    const site = addBox(scene, 23, 0.14, 17, siteMaterial, 0, 0.02, 0);
    site.castShadow = false;

    const grid = new THREE.GridHelper(34, 34, 0x5b7b95, 0x37546d);
    keep(grid.geometry);
    const gridMaterial = keep(
      grid.material as THREE.LineBasicMaterial,
    );
    gridMaterial.transparent = true;
    gridMaterial.opacity = 0.12;
    gridMaterial.depthWrite = false;
    grid.position.y = 0.115;
    scene.add(grid);

    const house = new THREE.Group();
    house.position.set(0.4, 0, 0);
    scene.add(house);

    // Foundation and construction frame.
    addBox(
      house,
      HOUSE_WIDTH + 1.3,
      0.28,
      HOUSE_DEPTH + 1.3,
      concreteMaterial,
      0,
      0.14,
      0,
    );

    const columnGeometryOne = keep(
      new THREE.BoxGeometry(0.31, FLOOR_HEIGHT, 0.31),
    );
    columnGeometryOne.translate(0, FLOOR_HEIGHT / 2, 0);
    const columnGeometryTwo = keep(
      new THREE.BoxGeometry(0.31, 2.5, 0.31),
    );
    columnGeometryTwo.translate(0, 2.5 / 2, 0);

    const columnPositions: [number, number][] = [
      [-HOUSE_WIDTH / 2 + 0.2, -HOUSE_DEPTH / 2 + 0.2],
      [-HOUSE_WIDTH / 2 + 0.2, 0],
      [-HOUSE_WIDTH / 2 + 0.2, HOUSE_DEPTH / 2 - 0.2],
      [HOUSE_WIDTH / 2 - 0.2, -HOUSE_DEPTH / 2 + 0.2],
      [HOUSE_WIDTH / 2 - 0.2, 0],
      [HOUSE_WIDTH / 2 - 0.2, HOUSE_DEPTH / 2 - 0.2],
      [0, -HOUSE_DEPTH / 2 + 0.2],
      [0, HOUSE_DEPTH / 2 - 0.2],
    ];

    const buildColumns = (
      geometry: THREE.BufferGeometry,
      height: number,
      baseY: number,
      start: number,
      end: number,
    ) => {
      const group = new THREE.Group();
      house.add(group);
      const meshes: THREE.Mesh[] = [];
      columnPositions.forEach(([x, z]) => {
        const mesh = new THREE.Mesh(geometry, concreteMaterial);
        mesh.position.set(x, baseY, z);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.scale.y = 0.001;
        mesh.visible = false;
        group.add(mesh);
        meshes.push(mesh);
      });
      addReveal(start, end, (ratio) => {
        meshes.forEach((mesh) => {
          mesh.visible = ratio > 0.001;
          mesh.scale.y = Math.max(0.001, ratio);
        });
      });
      return group;
    };

    buildColumns(columnGeometryOne, FLOOR_HEIGHT, FLOOR_ONE, 0.02, 0.17);
    buildColumns(columnGeometryTwo, 2.5, FLOOR_TWO, 0.12, 0.28);

    const addSlab = (
      width: number,
      depth: number,
      y: number,
      start: number,
      end: number,
    ) => {
      const mesh = addBox(house, width, SLAB_THICKNESS, depth, concreteMaterial, 0, y, 0);
      mesh.visible = false;
      mesh.scale.set(0.01, 1, 0.01);
      addReveal(start, end, (ratio) => {
        mesh.visible = ratio > 0.001;
        mesh.scale.x = Math.max(0.01, ratio);
        mesh.scale.z = Math.max(0.01, ratio);
      });
      return mesh;
    };

    addSlab(HOUSE_WIDTH + 0.2, HOUSE_DEPTH + 0.2, FLOOR_TWO - SLAB_THICKNESS / 2, 0.12, 0.23);
    addSlab(HOUSE_WIDTH + 0.25, HOUSE_DEPTH + 0.25, EAVE_Y - 0.13, 0.4, 0.51);

    const addWall = (
      width: number,
      depth: number,
      height: number,
      x: number,
      z: number,
      baseY: number,
      start: number,
      end: number,
      material: THREE.Material = wallMaterial,
    ) => {
      const mesh = addBox(
        house,
        width,
        height,
        depth,
        material,
        x,
        baseY,
        z,
        true,
      );
      mesh.visible = false;
      mesh.scale.y = 0.001;
      addReveal(start, end, (ratio) => {
        mesh.visible = ratio > 0.001;
        mesh.scale.y = Math.max(0.001, ratio);
      });
      return mesh;
    };

    const frontSegments = [
      [-2.46, 2.48, 0.24, 0.34],
      [0.16, 2.44, 0.3, 0.4],
      [2.44, 2.52, 0.34, 0.44],
    ] as const;

    frontSegments.forEach(([x, width, start, end]) => {
      addWall(width, 0.16, FLOOR_HEIGHT, x, HOUSE_DEPTH / 2, FLOOR_ONE, start, end);
      addWall(width, 0.16, 2.5, x, HOUSE_DEPTH / 2, FLOOR_TWO, start + 0.1, end + 0.1);
    });

    addWall(HOUSE_WIDTH, 0.16, FLOOR_HEIGHT, 0, -HOUSE_DEPTH / 2, FLOOR_ONE, 0.38, 0.48);
    addWall(HOUSE_WIDTH, 0.16, 2.5, 0, -HOUSE_DEPTH / 2, FLOOR_TWO, 0.5, 0.6);

    [-HOUSE_WIDTH / 2, HOUSE_WIDTH / 2].forEach((x) => {
      addWall(0.16, HOUSE_DEPTH / 2 - 0.05, FLOOR_HEIGHT, x, -HOUSE_DEPTH / 4, FLOOR_ONE, 0.3, 0.4);
      addWall(0.16, HOUSE_DEPTH / 2 - 0.05, FLOOR_HEIGHT, x, HOUSE_DEPTH / 4, FLOOR_ONE, 0.34, 0.44);
      addWall(0.16, HOUSE_DEPTH / 2 - 0.05, 2.5, x, -HOUSE_DEPTH / 4, FLOOR_TWO, 0.42, 0.52);
      addWall(0.16, HOUSE_DEPTH / 2 - 0.05, 2.5, x, HOUSE_DEPTH / 4, FLOOR_TWO, 0.46, 0.56);
    });

    // Dark string course between the two floors.
    const stringCourse = addBox(
      house,
      HOUSE_WIDTH + 0.16,
      0.13,
      HOUSE_DEPTH + 0.16,
      trimMaterial,
      0,
      FLOOR_TWO - 0.15,
      0,
    );
    stringCourse.visible = false;
    addReveal(0.38, 0.5, (ratio) => {
      stringCourse.visible = ratio > 0.001;
      stringCourse.scale.set(
        Math.max(0.01, ratio),
        1,
        Math.max(0.01, ratio),
      );
    });

    // Warm glazing and frames.
    const windowReveals: { group: THREE.Group; start: number; end: number }[] = [];
    const buildWindow = (
      width: number,
      height: number,
      x: number,
      y: number,
      z: number,
      rotationY = 0,
      columns = 2,
      rows = 1,
    ) => {
      const group = new THREE.Group();
      group.position.set(x, y, z);
      group.rotation.y = rotationY;
      group.visible = false;
      group.scale.setScalar(0.01);
      house.add(group);

      const glass = new THREE.Mesh(
        keep(new THREE.PlaneGeometry(width, height)),
        windowMaterial,
      );
      glass.position.z = 0.005;
      group.add(glass);

      const frameDepth = 0.09;
      const bar = 0.085;
      addBox(group, width + bar * 2, bar, frameDepth, trimMaterial, 0, height / 2 + bar / 2, 0.02);
      addBox(group, width + bar * 2, bar, frameDepth, trimMaterial, 0, -height / 2 - bar / 2, 0.02);
      addBox(group, bar, height, frameDepth, trimMaterial, -width / 2 - bar / 2, 0, 0.02);
      addBox(group, bar, height, frameDepth, trimMaterial, width / 2 + bar / 2, 0, 0.02);

      for (let column = 1; column < columns; column += 1) {
        const mullionX = -width / 2 + (width / columns) * column;
        addBox(group, bar * 0.65, height, frameDepth, trimMaterial, mullionX, 0, 0.02);
      }
      for (let row = 1; row < rows; row += 1) {
        const mullionY = -height / 2 + (height / rows) * row;
        addBox(group, width, bar * 0.65, frameDepth, trimMaterial, 0, mullionY, 0.02);
      }

      group.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });
      return group;
    };

    const registerWindow = (group: THREE.Group, start: number, end: number) => {
      windowReveals.push({ group, start, end });
    };

    registerWindow(
      buildWindow(2.3, 1.65, -1.55, 1.58, HOUSE_DEPTH / 2 + 0.09, 0, 3, 1),
      0.49,
      0.58,
    );
    registerWindow(
      buildWindow(2.15, 1.55, -1.45, 4.42, HOUSE_DEPTH / 2 + 0.09, 0, 3, 1),
      0.54,
      0.63,
    );
    registerWindow(
      buildWindow(1.8, 1.55, 1.55, 4.42, HOUSE_DEPTH / 2 + 0.09, 0, 2, 1),
      0.57,
      0.66,
    );
    registerWindow(
      buildWindow(1.4, 1.7, HOUSE_WIDTH / 2 + 0.09, 1.58, 0.2, Math.PI / 2, 2, 1),
      0.52,
      0.61,
    );
    registerWindow(
      buildWindow(1.25, 1.55, HOUSE_WIDTH / 2 + 0.09, 4.4, 0.8, Math.PI / 2, 2, 1),
      0.56,
      0.65,
    );
    registerWindow(
      buildWindow(1.35, 1.55, -HOUSE_WIDTH / 2 - 0.09, 4.4, -0.7, -Math.PI / 2, 2, 1),
      0.58,
      0.67,
    );
    registerWindow(
      buildWindow(1.35, 1.65, -HOUSE_WIDTH / 2 - 0.09, 1.58, -0.7, -Math.PI / 2, 2, 1),
      0.54,
      0.63,
    );

    // Entry door with a warm glazed slit.
    const door = new THREE.Group();
    door.position.set(2.15, 1.35, HOUSE_DEPTH / 2 + 0.09);
    door.visible = false;
    house.add(door);
    addBox(door, 1.06, 2.22, 0.1, trimMaterial, 0, 0, 0.02);
    addBox(door, 0.19, 1.28, 0.03, windowMaterial, 0.18, 0.22, 0.085);
    addBox(door, 0.07, 0.07, 0.1, steelMaterial, -0.3, -0.02, 0.09);
    registerWindow(door, 0.53, 0.62);

    // Wooden cladding at the entrance.
    const cladding = addBox(
      house,
      0.6,
      FLOOR_HEIGHT + 2.5 + SLAB_THICKNESS,
      0.07,
      woodMaterial,
      3.15,
      (FLOOR_HEIGHT + 2.5 + SLAB_THICKNESS) / 2 + FLOOR_ONE,
      HOUSE_DEPTH / 2 + 0.085,
    );
    cladding.visible = false;
    cladding.scale.y = 0.001;
    addReveal(0.4, 0.52, (ratio) => {
      cladding.visible = ratio > 0.001;
      cladding.scale.y = Math.max(0.001, ratio);
    });

    // Balcony and canopy give the facade an extra depth layer.
    const balcony = new THREE.Group();
    house.add(balcony);
    addBox(balcony, 3.05, 0.13, 1.35, trimMaterial, 1.7, 3.18, 3.3);
    addBox(balcony, 3.05, 0.055, 0.055, darkSteelMaterial, 1.7, 4.2, 3.96);
    addBox(balcony, 0.055, 1.02, 0.055, darkSteelMaterial, 0.19, 3.7, 3.96);
    addBox(balcony, 0.055, 1.02, 0.055, darkSteelMaterial, 3.21, 3.7, 3.96);
    addBox(balcony, 0.04, 1.02, 0.04, darkSteelMaterial, 1.02, 3.7, 3.96);
    addBox(balcony, 0.04, 1.02, 0.04, darkSteelMaterial, 2.38, 3.7, 3.96);
    const balconyGlass = new THREE.Mesh(
      keep(new THREE.PlaneGeometry(2.94, 0.96)),
      keep(
        new THREE.MeshStandardMaterial({
          color: 0x9ab6c4,
          transparent: true,
          opacity: 0.22,
          roughness: 0.15,
          metalness: 0.25,
          side: THREE.DoubleSide,
        }),
      ),
    );
    balconyGlass.position.set(1.7, 3.68, 3.96);
    balcony.add(balconyGlass);
    balcony.visible = false;
    addReveal(0.51, 0.62, (ratio) => {
      balcony.visible = ratio > 0.001;
      balcony.scale.setScalar(0.82 + ratio * 0.18);
    });

    const canopy = addBox(
      house,
      2.55,
      0.12,
      0.9,
      trimMaterial,
      2.05,
      3.05,
      3.28,
    );
    canopy.visible = false;
    addReveal(0.5, 0.6, (ratio) => {
      canopy.visible = ratio > 0.001;
      canopy.scale.set(0.82 + ratio * 0.18, 1, 0.82 + ratio * 0.18);
    });

    // Pitched roof, chimney and gable ends.
    const roof = new THREE.Group();
    roof.position.set(0, 5.6, 0);
    house.add(roof);
    const roofHalfDepth = HOUSE_DEPTH / 2 + 0.48;
    const roofRise = 1.15;
    const roofAngle = Math.atan2(roofRise, roofHalfDepth);
    const roofSlope = Math.hypot(roofHalfDepth, roofRise);
    const frontRoof = addBox(
      roof,
      HOUSE_WIDTH + 1,
      0.17,
      roofSlope,
      roofMaterial,
      0,
      EAVE_Y - 5.6 + roofRise / 2,
      roofHalfDepth / 2,
    );
    frontRoof.rotation.x = roofAngle;
    const backRoof = addBox(
      roof,
      HOUSE_WIDTH + 1,
      0.17,
      roofSlope,
      roofMaterial,
      0,
      EAVE_Y - 5.6 + roofRise / 2,
      -roofHalfDepth / 2,
    );
    backRoof.rotation.x = -roofAngle;
    addBox(
      roof,
      HOUSE_WIDTH + 1.03,
      0.08,
      0.2,
      roofMaterial,
      0,
      EAVE_Y - 5.6 + roofRise + 0.02,
      0,
    );

    const gableShape = new THREE.Shape();
    gableShape.moveTo(-HOUSE_DEPTH / 2, 0);
    gableShape.lineTo(HOUSE_DEPTH / 2, 0);
    gableShape.lineTo(0, roofRise + 0.18);
    gableShape.closePath();
    const gableGeometry = keep(
      new THREE.ExtrudeGeometry(gableShape, {
        depth: 0.18,
        bevelEnabled: false,
      }),
    );
    const gableLeft = new THREE.Mesh(gableGeometry, wallMaterial);
    gableLeft.rotation.y = Math.PI / 2;
    gableLeft.position.set(-HOUSE_WIDTH / 2 - 0.09, EAVE_Y - 5.6, 0);
    gableLeft.castShadow = true;
    roof.add(gableLeft);
    const gableRight = new THREE.Mesh(gableGeometry, wallMaterial);
    gableRight.rotation.y = Math.PI / 2;
    gableRight.position.set(HOUSE_WIDTH / 2 - 0.09, EAVE_Y - 5.6, 0);
    gableRight.castShadow = true;
    roof.add(gableRight);

    addBox(
      roof,
      0.64,
      1.4,
      0.64,
      wallMaterial,
      -1.8,
      EAVE_Y - 5.6 + roofRise + 0.36,
      -1,
    );
    addBox(
      roof,
      0.72,
      0.12,
      0.72,
      roofMaterial,
      -1.8,
      EAVE_Y - 5.6 + roofRise + 1.08,
      -1,
    );

    roof.visible = false;
    addReveal(0.43, 0.56, (ratio) => {
      roof.visible = ratio > 0.001;
      roof.position.y = 5.6 + (1 - ratio) * 1.15;
      roof.scale.y = Math.max(0.01, ratio);
    });

    // Stone paving and the small front path.
    const landscape = new THREE.Group();
    scene.add(landscape);
    const lawn = addBox(landscape, 9.4, 0.03, 6.2, foliageMaterial, 0.4, 0.17, 5.4);
    lawn.castShadow = false;

    for (let index = 0; index < 5; index += 1) {
      addBox(
        landscape,
        1.55,
        0.06,
        1.1,
        concreteMaterial,
        2.15,
        0.19,
        3.7 + index * 1.24,
      );
    }

    const addTree = (x: number, z: number, scale: number) => {
      const tree = new THREE.Group();
      tree.position.set(x, 0.18, z);
      addCylinder(tree, 0.09 * scale, 0.13 * scale, 1.3 * scale, trunkMaterial, 0, 0.65 * scale, 0, 7);
      const coneOne = new THREE.Mesh(
        keep(new THREE.ConeGeometry(0.55 * scale, 1.55 * scale, 8)),
        foliageMaterial,
      );
      coneOne.position.y = 1.35 * scale;
      coneOne.castShadow = true;
      tree.add(coneOne);
      const coneTwo = new THREE.Mesh(
        keep(new THREE.ConeGeometry(0.44 * scale, 1.4 * scale, 8)),
        foliageMaterial,
      );
      coneTwo.position.y = 2.15 * scale;
      coneTwo.castShadow = true;
      tree.add(coneTwo);
      landscape.add(tree);
    };

    addTree(-5.25, 2.1, 1.1);
    addTree(5.15, 2.3, 1.2);
    addTree(5.6, -1.8, 0.92);
    addTree(-5.9, -2.1, 0.86);

    const bushPositions: [number, number, number][] = [
      [-4.3, 3.65, 0.45],
      [-3.35, 3.7, 0.34],
      [-2.4, 3.55, 0.4],
      [4.45, 3.55, 0.42],
      [3.65, 3.8, 0.3],
    ];
    bushPositions.forEach(([x, z, radius]) => {
      const bush = new THREE.Mesh(
        keep(new THREE.IcosahedronGeometry(radius, 1)),
        foliageMaterial,
      );
      bush.position.set(x, 0.38, z);
      bush.scale.y = 0.7;
      bush.castShadow = true;
      landscape.add(bush);
    });

    [-3.6, 4.9].forEach((x) => {
      addCylinder(landscape, 0.025, 0.03, 0.6, darkSteelMaterial, x, 0.45, 5.5, 8);
      const lamp = new THREE.Mesh(
        keep(new THREE.SphereGeometry(0.075, 10, 8)),
        lightMaterial,
      );
      lamp.position.set(x, 0.76, 5.5);
      landscape.add(lamp);
    });

    landscape.visible = false;
    addReveal(0.57, 0.76, (ratio) => {
      landscape.visible = ratio > 0.001;
      landscape.scale.y = 0.01 + ratio * 0.99;
      landscape.position.y = (1 - ratio) * -0.2;
    });

    // A few temporary worksite elements that leave as the house is finished.
    const worksite = new THREE.Group();
    scene.add(worksite);
    const barrierPositions: [number, number, number][] = [
      [-4.9, 0.33, 5.5],
      [-3.65, 0.33, 5.55],
      [5.6, 0.33, 4.7],
    ];
    barrierPositions.forEach(([x, y, z], index) => {
      const barrier = addBox(worksite, 1.05, 0.36, 0.16, barrierMaterial, x, y, z);
      barrier.rotation.y = index === 0 ? 0.35 : index === 1 ? -0.08 : -0.4;
      addBox(barrier, 0.25, 0.13, 0.175, wallMaterial, -0.28, 0.07, 0);
      addBox(barrier, 0.25, 0.13, 0.175, wallMaterial, 0.26, 0.07, 0);
    });

    const stackGroup = new THREE.Group();
    stackGroup.position.set(-5.9, 0.2, 3.8);
    worksite.add(stackGroup);
    for (let index = 0; index < 4; index += 1) {
      addBox(stackGroup, 1.1, 0.16, 0.7, concreteMaterial, 0, index * 0.18, 0);
    }

    worksite.visible = true;
    addReveal(0.4, 0.53, (ratio) => {
      const remaining = 1 - ratio;
      worksite.visible = remaining > 0.01;
      worksite.scale.setScalar(Math.max(0.01, remaining));
      worksite.position.y = (1 - remaining) * -0.35;
    });

    // Dust suspended in the warm site light.
    const dustCanvas = document.createElement("canvas");
    dustCanvas.width = 32;
    dustCanvas.height = 32;
    const dustContext = dustCanvas.getContext("2d");
    if (dustContext) {
      const dustGradient = dustContext.createRadialGradient(16, 16, 0, 16, 16, 16);
      dustGradient.addColorStop(0, "rgba(255, 239, 214, 0.9)");
      dustGradient.addColorStop(0.4, "rgba(255, 239, 214, 0.35)");
      dustGradient.addColorStop(1, "rgba(255, 239, 214, 0)");
      dustContext.fillStyle = dustGradient;
      dustContext.fillRect(0, 0, 32, 32);
    }
    const dustTexture = keep(new THREE.CanvasTexture(dustCanvas));
    const dustGeometry = keep(new THREE.BufferGeometry());
    const dustCount = lowPower ? 90 : 170;
    const dustPositions = new Float32Array(dustCount * 3);
    for (let index = 0; index < dustCount; index += 1) {
      dustPositions[index * 3] = (Math.random() - 0.5) * 24;
      dustPositions[index * 3 + 1] = 0.5 + Math.random() * 8;
      dustPositions[index * 3 + 2] = (Math.random() - 0.5) * 16;
    }
    dustGeometry.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3));
    const dustMaterial = keep(
      new THREE.PointsMaterial({
        color: 0xffddaf,
        map: dustTexture,
        size: lowPower ? 0.11 : 0.075,
        transparent: true,
        opacity: 0.38,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true,
      }),
    );
    const dust = new THREE.Points(dustGeometry, dustMaterial);
    scene.add(dust);

    // Tower crane.
    const crane = new THREE.Group();
    crane.position.set(-7.55, 0.12, -2.2);
    scene.add(crane);
    addBox(crane, 2.2, 0.55, 2.2, concreteMaterial, 0, 0.275, 0);
    const mastTop = 9.7;
    const mastBase = 0.55;
    const mastWidth = 0.78;
    const mastHeight = mastTop - mastBase;
    [-mastWidth / 2, mastWidth / 2].forEach((x) => {
      [-mastWidth / 2, mastWidth / 2].forEach((z) => {
        addBox(crane, 0.075, mastHeight, 0.075, craneMaterial, x, mastBase + mastHeight / 2, z);
      });
    });
    const mastBraces: number[] = [];
    for (let level = 0; level <= 8; level += 1) {
      const y = mastBase + (mastHeight / 8) * level;
      mastBraces.push(
        -mastWidth / 2, y, -mastWidth / 2, mastWidth / 2, y, -mastWidth / 2,
        mastWidth / 2, y, -mastWidth / 2, mastWidth / 2, y, mastWidth / 2,
        mastWidth / 2, y, mastWidth / 2, -mastWidth / 2, y, mastWidth / 2,
        -mastWidth / 2, y, mastWidth / 2, -mastWidth / 2, y, -mastWidth / 2,
      );
      if (level < 8) {
        const nextY = mastBase + (mastHeight / 8) * (level + 1);
        mastBraces.push(
          -mastWidth / 2, y, -mastWidth / 2, mastWidth / 2, nextY, -mastWidth / 2,
          mastWidth / 2, y, mastWidth / 2, -mastWidth / 2, nextY, mastWidth / 2,
          -mastWidth / 2, y, mastWidth / 2, mastWidth / 2, nextY, mastWidth / 2,
        );
      }
    }
    const mastBraceGeometry = keep(new THREE.BufferGeometry());
    mastBraceGeometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(mastBraces, 3),
    );
    const mastBraceMaterial = keep(
      new THREE.LineBasicMaterial({
        color: 0xd9c4a0,
        transparent: true,
        opacity: 0.62,
      }),
    );
    crane.add(new THREE.LineSegments(mastBraceGeometry, mastBraceMaterial));

    addCylinder(crane, 0.58, 0.58, 0.18, steelMaterial, 0, mastTop + 0.09, 0, 20);
    addBox(crane, 0.95, 0.82, 0.9, craneMaterial, 0.9, mastTop + 0.45, 0.55);
    addBox(crane, 0.74, 0.46, 0.05, trimMaterial, 0.9, mastTop + 0.46, 1.005);

    const craneUpper = new THREE.Group();
    craneUpper.position.set(0, mastTop + 0.18, 0);
    crane.add(craneUpper);
    const jibStart = 0.55;
    const jibLength = 12.4;
    const jibCenter = jibStart + jibLength / 2;
    [-0.25, 0.25].forEach((z) => {
      addBox(craneUpper, jibLength, 0.075, 0.075, craneMaterial, jibCenter, 0.2, z);
    });
    addBox(craneUpper, jibLength, 0.075, 0.075, craneMaterial, jibCenter, 1.22, 0);
    const jibBraces: number[] = [];
    const bayCount = 10;
    for (let bay = 0; bay < bayCount; bay += 1) {
      const x = jibStart + (jibLength / bayCount) * bay;
      const nextX = jibStart + (jibLength / bayCount) * (bay + 1);
      jibBraces.push(
        x, 0.2, -0.25, nextX, 1.22, 0,
        nextX, 1.22, 0, x, 0.2, 0.25,
        x, 0.2, -0.25, x, 1.22, 0,
        x, 0.2, 0.25, x, 1.22, 0,
      );
    }
    const jibBraceGeometry = keep(new THREE.BufferGeometry());
    jibBraceGeometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(jibBraces, 3),
    );
    craneUpper.add(new THREE.LineSegments(jibBraceGeometry, mastBraceMaterial));

    const counterLength = 3.45;
    addBox(craneUpper, counterLength, 0.075, 0.075, craneMaterial, -0.3 - counterLength / 2, 0.2, -0.25);
    addBox(craneUpper, counterLength, 0.075, 0.075, craneMaterial, -0.3 - counterLength / 2, 0.2, 0.25);
    addBox(craneUpper, counterLength, 0.075, 0.075, craneMaterial, -0.3 - counterLength / 2, 1.05, 0);
    const counterweightMaterial = concreteMaterial;
    for (let index = 0; index < 3; index += 1) {
      addBox(
        craneUpper,
        0.92,
        0.62,
        0.72,
        counterweightMaterial,
        -3.0 - index * 0.95,
        0.55,
        0,
      );
    }

    // A-frame and tie rods.
    const apex = new THREE.Vector3(0, 2.14, 0);
    const addRod = (
      from: THREE.Vector3,
      to: THREE.Vector3,
      radius: number,
      material: THREE.Material,
    ) => {
      const direction = new THREE.Vector3().subVectors(to, from);
      const length = direction.length();
      const mesh = new THREE.Mesh(
        keep(new THREE.CylinderGeometry(radius, radius, length, 8)),
        material,
      );
      mesh.position.copy(from).addScaledVector(direction, 0.5);
      mesh.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        direction.clone().normalize(),
      );
      mesh.castShadow = true;
      craneUpper.add(mesh);
      return mesh;
    };
    addRod(new THREE.Vector3(0, -0.03, 0), apex, 0.075, craneMaterial);
    addRod(new THREE.Vector3(-0.42, 0, 0), apex, 0.055, craneMaterial);
    addRod(new THREE.Vector3(0.42, 0, 0), apex, 0.055, craneMaterial);
    addRod(apex, new THREE.Vector3(7.4, 1.35, 0), 0.018, steelMaterial);
    addRod(apex, new THREE.Vector3(-3.3, 1.15, 0), 0.018, steelMaterial);

    const trolley = addBox(craneUpper, 0.44, 0.3, 0.56, darkSteelMaterial, 7, 0.1, 0);
    const cableGeometry = keep(new THREE.CylinderGeometry(0.022, 0.022, 1, 6));
    const cable = new THREE.Mesh(cableGeometry, darkSteelMaterial);
    craneUpper.add(cable);
    const hookAssembly = new THREE.Group();
    craneUpper.add(hookAssembly);
    addBox(hookAssembly, 0.28, 0.34, 0.22, darkSteelMaterial, 0, 0.16, 0);
    addCylinder(hookAssembly, 0.1, 0.1, 0.12, steelMaterial, 0, -0.04, 0, 12);
    const hookCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.06, 0),
      new THREE.Vector3(0, -0.34, 0),
      new THREE.Vector3(0.07, -0.58, 0),
      new THREE.Vector3(0.3, -0.7, 0),
      new THREE.Vector3(0.52, -0.55, 0),
      new THREE.Vector3(0.45, -0.32, 0),
      new THREE.Vector3(0.28, -0.26, 0),
    ]);
    const hookMaterial = keep(
      new THREE.MeshStandardMaterial({
        color: 0x30363a,
        roughness: 0.3,
        metalness: 0.86,
      }),
    );
    const hook = new THREE.Mesh(
      keep(new THREE.TubeGeometry(hookCurve, 36, 0.075, 10, false)),
      hookMaterial,
    );
    hook.castShadow = true;
    hookAssembly.add(hook);
    addBox(hookAssembly, 0.28, 0.04, 0.05, barrierMaterial, 0.24, -0.31, 0.065);

    const cameraPoints = new THREE.CatmullRomCurve3([
      new THREE.Vector3(13, 8.4, 19.5),
      new THREE.Vector3(11.2, 7.6, 18.5),
      new THREE.Vector3(8.4, 6.2, 17.2),
      new THREE.Vector3(5.4, 4.7, 15.7),
      new THREE.Vector3(2.7, 3.5, 14.4),
      new THREE.Vector3(0.1, 2.8, 13.5),
    ]);
    const targetPoints = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.9, 4.9, 0),
      new THREE.Vector3(-1.7, 4.6, 0),
      new THREE.Vector3(-1.5, 4.1, 0),
      new THREE.Vector3(-1.0, 3.6, 0),
      new THREE.Vector3(-0.4, 3.2, 0),
      new THREE.Vector3(0, 2.95, 0),
    ]);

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

    const cameraPosition = new THREE.Vector3();
    const cameraTarget = new THREE.Vector3();
    let frame = 0;
    let lastTime = performance.now();
    let ready = false;
    let elapsed = 0;

    const updateScene = (p: number, time: number) => {
      const cameraPathProgress = clamp01(p);
      cameraPosition.copy(cameraPoints.getPoint(cameraPathProgress));
      cameraTarget.copy(targetPoints.getPoint(cameraPathProgress));

      const fit = Math.max(1, 1.35 / Math.max(0.55, camera.aspect));
      cameraPosition.sub(cameraTarget).multiplyScalar(fit).add(cameraTarget);
      cameraPosition.x += pointer.x * 0.28;
      cameraPosition.y += -pointer.y * 0.16;
      camera.position.copy(cameraPosition);
      camera.lookAt(cameraTarget);

      pointer.x += (pointer.targetX - pointer.x) * 0.04;
      pointer.y += (pointer.targetY - pointer.y) * 0.04;

      const craneSwing = -0.18 + p * 0.24;
      craneUpper.rotation.y = craneSwing + Math.sin(time * 0.16) * 0.018;
      const trolleyX = 7.4 + Math.sin(p * Math.PI * 1.25 + 0.35) * 2;
      const cableLength = 1.38 + Math.sin(p * Math.PI * 1.4 + 0.2) * 0.16;
      trolley.position.x = trolleyX;
      cable.position.set(trolleyX, -cableLength / 2, 0);
      cable.scale.y = cableLength;
      hookAssembly.position.set(
        trolleyX + Math.sin(time * 0.85) * 0.025,
        -cableLength - 0.2,
        Math.sin(time * 0.65) * 0.02,
      );
      hookAssembly.rotation.z = Math.sin(time * 0.95) * 0.035;
      hookAssembly.rotation.x = Math.sin(time * 0.72) * 0.025;
      const windowGlow = ramp(p, 0.52, 0.8);
      windowMaterial.color.copy(windowColorDark).lerp(windowColorWarm, windowGlow);
      warmView.intensity = ramp(p, 0.62, 0.86) * 12;
      warmUpper.intensity = ramp(p, 0.66, 0.88) * 8;
      windowReveals.forEach(({ group, start, end }) => {
        const ratio = ramp(p, start, end);
        group.visible = ratio > 0.001;
        group.scale.setScalar(0.65 + ratio * 0.35);
      });

      reveals.forEach(({ start, end, update }) => {
        update(ramp(p, start, end));
      });

      dust.rotation.y = time * 0.005;
      dust.position.y = Math.sin(time * 0.1) * 0.06;
    };

    updateScene(0, 0);
    resize();

    const render = (now: number) => {
      if (disposed) return;
      frame = requestAnimationFrame(render);
      const delta = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      if (!visible) return;
      elapsed += delta;
      updateScene(progress.current, elapsed);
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
  }, [onError, onReady, progress]);

  return (
    <div ref={containerRef} className="obra-webgl" aria-hidden="true">
      <canvas ref={canvasRef} className="sequence-canvas obra-canvas" />
    </div>
  );
}
