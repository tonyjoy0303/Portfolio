import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface Scroll3DExperienceProps {
  variant?: 'track' | 'compact';
  className?: string;
}

export default function Scroll3DExperience({
  variant = 'track',
  className = '',
}: Scroll3DExperienceProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // References for Three.js state
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);

  // Meshes & Groups
  const coreMeshRef = useRef<THREE.Mesh | null>(null);
  const innerWireRef = useRef<THREE.Mesh | null>(null);
  const orbitalRingsRef = useRef<THREE.Group | null>(null);
  const ring1Ref = useRef<THREE.Mesh | null>(null);
  const ring2Ref = useRef<THREE.Mesh | null>(null);
  const ring3Ref = useRef<THREE.Mesh | null>(null);
  const satellitesGroupRef = useRef<THREE.Group | null>(null);
  const particlesRef = useRef<THREE.Points | null>(null);

  const scrollProgressRef = useRef<number>(0);
  const targetProgressRef = useRef<number>(0);

  // Mouse parallax refs
  const mouseRef = useRef<{ x: number; y: number; targetX: number; targetY: number }>({
    x: 0,
    y: 0,
    targetX: 0,
    targetY: 0,
  });

  // ─── Track Scroll Position ───
  useEffect(() => {
    const handleScroll = () => {
      const container = containerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const windowHeight = window.innerHeight;

      if (variant === 'track') {
        // Track height is taller than viewport (e.g. 190vh)
        // Progress runs from 0.0 to 1.0 while scrolling across the section
        const totalScrollableDistance = rect.height - windowHeight;
        if (totalScrollableDistance <= 0) return;

        const currentScrolled = -rect.top;
        const progress = Math.max(0, Math.min(1, currentScrolled / totalScrollableDistance));
        targetProgressRef.current = progress;
      } else {
        // Compact variant: scrolls smoothly relative to viewport
        const midY = rect.top + rect.height / 2;
        const progress = Math.max(0, Math.min(1, (windowHeight - midY) / (windowHeight + rect.height)));
        targetProgressRef.current = progress;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [variant]);

  // ─── Setup Three.js Scene ───
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    // 1. Scene & Camera
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, 7.8);
    cameraRef.current = camera;

    // 2. WebGL Renderer with Alpha Transparency (No background)
    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.setClearColor(0x000000, 0); // 100% transparent background
    rendererRef.current = renderer;

    // 3. Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.4);
    scene.add(ambientLight);

    const pointLight1 = new THREE.PointLight(0x2563eb, 5, 40);
    pointLight1.position.set(6, 6, 6);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0x9333ea, 4, 40);
    pointLight2.position.set(-6, -5, -4);
    scene.add(pointLight2);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.8);
    dirLight.position.set(0, 10, 5);
    scene.add(dirLight);

    // 4. Check Theme
    const isDark = document.documentElement.classList.contains('dark');

    // ─── Inner Core: High-Tech Icosahedron ───
    const coreGeo = new THREE.IcosahedronGeometry(1.25, 1);
    const coreMat = new THREE.MeshStandardMaterial({
      color: isDark ? 0x0f172a : 0x1e293b,
      roughness: 0.18,
      metalness: 0.88,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    scene.add(coreMesh);
    coreMeshRef.current = coreMesh;

    // Outer Wireframe Lattice
    const wireGeo = new THREE.IcosahedronGeometry(1.3, 1);
    const wireMat = new THREE.MeshBasicMaterial({
      color: isDark ? 0x38bdf8 : 0x2563eb,
      wireframe: true,
      transparent: true,
      opacity: 0.85,
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    coreMesh.add(wireMesh);
    innerWireRef.current = wireMesh;

    // ─── 5. Gimbal Orbital Rings ───
    const orbitalGroup = new THREE.Group();
    scene.add(orbitalGroup);
    orbitalRingsRef.current = orbitalGroup;

    const ringMat1 = new THREE.MeshBasicMaterial({
      color: isDark ? 0x22d3ee : 0x0284c7,
      wireframe: true,
      transparent: true,
      opacity: 0.65,
    });
    const ringMat2 = new THREE.MeshBasicMaterial({
      color: isDark ? 0xa855f7 : 0x7c3aed,
      wireframe: true,
      transparent: true,
      opacity: 0.6,
    });

    const ringGeo1 = new THREE.TorusGeometry(2.2, 0.024, 12, 72);
    const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
    orbitalGroup.add(ring1);
    ring1Ref.current = ring1;

    const ringGeo2 = new THREE.TorusGeometry(2.75, 0.024, 12, 72);
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    ring2.rotation.x = Math.PI / 3;
    orbitalGroup.add(ring2);
    ring2Ref.current = ring2;

    const ringGeo3 = new THREE.TorusGeometry(3.3, 0.024, 12, 72);
    const ring3 = new THREE.Mesh(ringGeo3, ringMat1);
    ring3.rotation.y = Math.PI / 4;
    orbitalGroup.add(ring3);
    ring3Ref.current = ring3;

    // ─── 6. Satellites (Distributed Quantum Nodes) ───
    const satGroup = new THREE.Group();
    scene.add(satGroup);
    satellitesGroupRef.current = satGroup;

    const satelliteCount = 10;
    const satGeo = new THREE.OctahedronGeometry(0.26, 0);

    for (let i = 0; i < satelliteCount; i++) {
      const phi = Math.acos(-1 + (2 * i) / satelliteCount);
      const theta = Math.sqrt(satelliteCount * Math.PI) * phi;

      const satMat = new THREE.MeshStandardMaterial({
        color: i % 2 === 0 ? (isDark ? 0x38bdf8 : 0x0284c7) : (isDark ? 0xc084fc : 0x7c3aed),
        roughness: 0.2,
        metalness: 0.9,
      });

      const satMesh = new THREE.Mesh(satGeo, satMat);
      const ux = Math.sin(phi) * Math.cos(theta);
      const uy = Math.sin(phi) * Math.sin(theta);
      const uz = Math.cos(phi);
      satMesh.userData = { ux, uy, uz, baseDist: 1.75 };

      satMesh.position.set(ux * 1.75, uy * 1.75, uz * 1.75);
      satGroup.add(satMesh);
    }

    // ─── 7. Particle Dust Swirl ───
    const particleCount = 260;
    const partGeo = new THREE.BufferGeometry();
    const posArray = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount * 3; i += 3) {
      posArray[i] = (Math.random() - 0.5) * 14;
      posArray[i + 1] = (Math.random() - 0.5) * 14;
      posArray[i + 2] = (Math.random() - 0.5) * 14;
    }

    partGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    const partMat = new THREE.PointsMaterial({
      size: 0.045,
      color: isDark ? 0x38bdf8 : 0x0284c7,
      transparent: true,
      opacity: 0.55,
    });
    const particles = new THREE.Points(partGeo, partMat);
    scene.add(particles);
    particlesRef.current = particles;

    // Theme Mutation Observer to update materials dynamically
    const updateThemeColors = () => {
      const darkNow = document.documentElement.classList.contains('dark');
      if (coreMat) coreMat.color.setHex(darkNow ? 0x0f172a : 0x1e293b);
      if (wireMat) wireMat.color.setHex(darkNow ? 0x38bdf8 : 0x2563eb);
      if (ringMat1) ringMat1.color.setHex(darkNow ? 0x22d3ee : 0x0284c7);
      if (ringMat2) ringMat2.color.setHex(darkNow ? 0xa855f7 : 0x7c3aed);
      if (partMat) partMat.color.setHex(darkNow ? 0x38bdf8 : 0x0284c7);
    };

    const themeObserver = new MutationObserver(updateThemeColors);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    // ─── Mouse Movement Parallax ───
    const handleMouseMove = (e: MouseEvent) => {
      const { innerWidth, innerHeight } = window;
      mouseRef.current.targetX = (e.clientX / innerWidth - 0.5) * 0.8;
      mouseRef.current.targetY = (e.clientY / innerHeight - 0.5) * 0.8;
    };
    window.addEventListener('mousemove', handleMouseMove);

    // ─── Render Loop (Scroll-Driven Transformations) ───
    let animId: number;

    const renderLoop = () => {
      animId = requestAnimationFrame(renderLoop);

      // Smooth scroll progress interpolation
      const targetP = targetProgressRef.current;
      scrollProgressRef.current += (targetP - scrollProgressRef.current) * 0.08;
      const p = scrollProgressRef.current;

      // Mouse parallax smooth lerping
      const mouse = mouseRef.current;
      mouse.x += (mouse.targetX - mouse.x) * 0.05;
      mouse.y += (mouse.targetY - mouse.y) * 0.05;

      // ─── 1. Core Mesh Rotation & Scale Driven by Scroll ───
      if (coreMeshRef.current) {
        coreMeshRef.current.rotation.x = p * Math.PI * 3.8 + mouse.y * 0.3;
        coreMeshRef.current.rotation.y = p * Math.PI * 4.6 + mouse.x * 0.4;
        coreMeshRef.current.rotation.z = p * Math.PI * 1.5;

        // Dynamic scale transformation along scroll
        // Starts balanced, expands, contracts, and locks in at finale
        const dynamicScale = 1.0 + Math.sin(p * Math.PI * 2) * 0.28;
        coreMeshRef.current.scale.setScalar(dynamicScale);
      }

      // ─── 2. Orbital Rings Rotation & Expansion ───
      if (orbitalRingsRef.current) {
        orbitalRingsRef.current.rotation.x = -p * Math.PI * 3.2 - mouse.y * 0.2;
        orbitalRingsRef.current.rotation.y = p * Math.PI * 2.8 + mouse.x * 0.3;
        orbitalRingsRef.current.rotation.z = p * Math.PI * 2.1;

        // Rings expand outwards during middle of scroll, then converge
        const ringExpansion = 1.0 + Math.sin(p * Math.PI) * 0.55;
        orbitalRingsRef.current.scale.setScalar(ringExpansion);
      }

      // ─── 3. Distributed Satellites Radial Orbit & Disassembly ───
      if (satellitesGroupRef.current) {
        satellitesGroupRef.current.rotation.y = -p * Math.PI * 3.5;
        satellitesGroupRef.current.rotation.x = p * Math.PI * 1.8;

        // Satellite radial distance expands from core as you scroll, then locks into matrix
        const radialMultiplier = 1.0 + Math.sin(p * Math.PI) * 0.95;

        satellitesGroupRef.current.children.forEach((child) => {
          const { ux, uy, uz, baseDist } = child.userData;
          if (ux !== undefined) {
            const currentDist = baseDist * radialMultiplier;
            child.position.set(ux * currentDist, uy * currentDist, uz * currentDist);
            child.rotation.x = p * 5;
            child.rotation.y = p * 7;
          }
        });
      }

      // ─── 4. Camera Orbital Path & Distance ───
      if (cameraRef.current) {
        // Camera swoops smoothly in 3D space as you scroll down
        const camDist = 7.8 - Math.sin(p * Math.PI) * 1.9;
        const camX = Math.sin(p * Math.PI * 1.6) * 1.4 + mouse.x * 1.2;
        const camY = Math.cos(p * Math.PI * 1.8) * 0.9 - mouse.y * 1.2;

        cameraRef.current.position.set(camX, camY, camDist);
        cameraRef.current.lookAt(0, 0, 0);
      }

      // ─── 5. Particle Dust Swirl ───
      if (particlesRef.current) {
        particlesRef.current.rotation.y = p * Math.PI * 2.5;
        particlesRef.current.rotation.x = p * Math.PI * 1.5;
      }

      renderer.render(scene, camera);
    };

    renderLoop();

    // Resize Handler
    const handleResize = () => {
      if (!canvas || !container || !renderer || !camera) return;
      const newWidth = canvas.clientWidth;
      const newHeight = canvas.clientHeight;
      if (newWidth === 0 || newHeight === 0) return;
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight, false);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      themeObserver.disconnect();
      renderer.dispose();
    };
  }, [variant]);

  // ─── RENDER: TRACK VARIANT (Clean Sticky Scroller Across Section) ───
  if (variant === 'track') {
    return (
      <div
        ref={containerRef}
        className={`relative w-full h-[140vh] sm:h-[160vh] pointer-events-none select-none ${className}`}
      >
        {/* Transparent Sticky Viewport Canvas */}
        <div className="sticky top-20 sm:top-24 w-full h-[50vh] sm:h-[60vh] flex items-center justify-center overflow-hidden">
          <canvas
            ref={canvasRef}
            className="w-full h-full block bg-transparent"
          />
        </div>
      </div>
    );
  }

  // ─── RENDER: COMPACT VARIANT (Transparent Ambient Canvas) ───
  return (
    <div
      ref={containerRef}
      className={`relative w-full h-[200px] sm:h-[240px] overflow-hidden select-none ${className}`}
    >
      <canvas
        ref={canvasRef}
        className="w-full h-full block bg-transparent"
      />
    </div>
  );
}
