import React, { useEffect, useRef, useState, useCallback, forwardRef, useImperativeHandle } from 'react';
import * as THREE from 'three';
import { motion, AnimatePresence } from 'motion/react';
import { speakRobotic } from '../utils/robotAudio';

export interface EvaRobot3DHandle {
  triggerClickReaction: () => void;
}

interface EvaRobot3DProps {
  className?: string;
  onInteract?: () => void;
}

const EvaRobot3D = forwardRef<EvaRobot3DHandle, EvaRobot3DProps>(function EvaRobot3D(
  { className = '', onInteract }: EvaRobot3DProps,
  ref
) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [interactionToast, setInteractionToast] = useState<string | null>(null);

  // References for animation state
  const mousePosRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const dragRotationRef = useRef({ x: 0, y: 0 });
  const emotionStateRef = useRef<'normal' | 'happy' | 'scanning'>('normal');
  const blinkStateRef = useRef({ isBlinking: false, progress: 0 });
  const reactionAnimRef = useRef<{ active: boolean; time: number; type: 'happy' | 'wave' }>({
    active: false,
    time: 0,
    type: 'wave',
  });

  // Eye canvas texture updater ref
  const updateEyesTextureRef = useRef<((blinkProgress: number, emotion: 'normal' | 'happy' | 'scanning') => void) | null>(null);
  const toastTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Trigger dedicated wave greeting
  const vocalCounterRef = useRef(0);
  const triggerWaveGreeting = useCallback((text = 'Hello!', playAudio = true) => {
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);

    emotionStateRef.current = 'happy';
    reactionAnimRef.current = {
      active: true,
      time: 0,
      type: 'wave',
    };
    setInteractionToast(text);

    if (playAudio) {
      // Pick expressive EVE vocalization
      const isInitial = text.toLowerCase().includes('eva');
      // The 3 background sound types:
      // Touch 1: 'curious' (inquiry humming)
      // Touch 2: 'acknowledge' (soothing confirmation)
      // Touch 3: 'happy' (the signature multi-beep chirping sound, previously on touch 1)
      const vocalTypes: ('curious' | 'acknowledge' | 'happy')[] = ['curious', 'acknowledge', 'happy'];
      const chosenEmotion = isInitial ? 'greeting' : vocalTypes[vocalCounterRef.current % vocalTypes.length];
      vocalCounterRef.current += 1;

      // Speak text with authentic high-pitched metallic-pipe tube vocalization
      speakRobotic(text, chosenEmotion);
    }

    if (updateEyesTextureRef.current) {
      updateEyesTextureRef.current(0, 'happy');
    }

    toastTimeoutRef.current = setTimeout(() => {
      emotionStateRef.current = 'normal';
      setInteractionToast(null);
      if (updateEyesTextureRef.current) {
        updateEyesTextureRef.current(0, 'normal');
      }
    }, 4800);
  }, []);

  // Trigger reaction on click / button press
  const triggerClickReaction = useCallback(() => {
    triggerWaveGreeting('Hello!', true);
    onInteract?.();
  }, [triggerWaveGreeting, onInteract]);

  useImperativeHandle(ref, () => ({
    triggerClickReaction,
  }), [triggerClickReaction]);

  // Initial silent wave greeting on first page load (no audio played on load)
  useEffect(() => {
    const welcomeTimer = setTimeout(() => {
      triggerWaveGreeting('Hello! Am Eva', false);
    }, 750);

    return () => {
      clearTimeout(welcomeTimer);
      if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    };
  }, [triggerWaveGreeting]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 400;
    const height = container.clientHeight || 450;

    // ─── Three.js Scene Setup ───
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(43, width / height, 0.1, 100);
    camera.position.set(0, 0.08, 5.45);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    // ─── Lighting Setup (Soft Studio Diffuse - Zero Harsh Specular Reflection Dots) ───
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(ambientLight);

    // Hemisphere light provides beautiful smooth wrap-around illumination with zero specular dots
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x1e293b, 1.3);
    hemiLight.position.set(0, 10, 0);
    scene.add(hemiLight);

    // Soft key light for gentle surface gradient
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.1);
    keyLight.position.set(3, 4, 3.5);
    scene.add(keyLight);

    // Soft cyan rim light from the side
    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.9);
    rimLight.position.set(-3.5, 2.5, -2.5);
    scene.add(rimLight);

    // Soft under-glow anti-gravity propulsion light
    const thrusterPointLight = new THREE.PointLight(0x00f2fe, 1.6, 6);
    thrusterPointLight.position.set(0, -1.8, 0.2);
    scene.add(thrusterPointLight);

    // Gentle fill light
    const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.5);
    fillLight.position.set(0, -1, 3);
    scene.add(fillLight);

    // ─── Materials ───
    // Silky Satin Ceramic White Armor (Roughness 0.44, No Clearcoat = No Harsh Specular Reflection Dots)
    const whiteArmorMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.44,
      metalness: 0.0,
    });

    // ─── Procedural Eye Canvas Texture (Exact EVA reference colors & black visor) ───
    const eyeCanvas = document.createElement('canvas');
    eyeCanvas.width = 1024;
    eyeCanvas.height = 512;
    const ctx = eyeCanvas.getContext('2d')!;

    const eyeTexture = new THREE.CanvasTexture(eyeCanvas);
    eyeTexture.colorSpace = THREE.SRGBColorSpace;

    const drawEyes = (blink: number, emotion: 'normal' | 'happy' | 'scanning') => {
      // 1. Clear canvas transparently outside the black visor
      ctx.clearRect(0, 0, eyeCanvas.width, eyeCanvas.height);

      // 2. Draw the Smooth Rounded Black Visor Faceplate (from reference image)
      ctx.save();
      // Outer anti-aliased dark border blend
      ctx.beginPath();
      ctx.ellipse(512, 256, 428, 222, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(5, 12, 24, 0.5)';
      ctx.fill();

      // Deep Midnight Velvet Black Visor Interior
      ctx.beginPath();
      ctx.ellipse(512, 256, 422, 216, 0, 0, Math.PI * 2);
      const visorGrad = ctx.createRadialGradient(512, 230, 40, 512, 256, 420);
      visorGrad.addColorStop(0, '#09182e'); // subtle midnight-blue center glow
      visorGrad.addColorStop(0.35, '#040d1c');
      visorGrad.addColorStop(0.85, '#020610'); // velvet black
      visorGrad.addColorStop(1, '#010308');
      ctx.fillStyle = visorGrad;
      ctx.fill();

      // Sleek subtle rim accent around the black visor border
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(30, 45, 75, 0.45)';
      ctx.stroke();

      // 3. Clip strictly to the black visor faceplate so eyes live purely inside the black area
      ctx.beginPath();
      ctx.ellipse(512, 256, 418, 212, 0, 0, Math.PI * 2);
      ctx.clip();

      const verticalScale = Math.max(0.04, 1 - blink);

      // Eye positions: comfortably spaced inside the black faceplate (matching image.png)
      const eyeCenters = [
        { cx: 362, cy: 256, angle: 0.09 },
        { cx: 662, cy: 256, angle: -0.09 },
      ];

      eyeCenters.forEach(({ cx, cy, angle }) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(angle);
        ctx.scale(1, verticalScale);

        if (emotion === 'happy') {
          // Cheerful crescent arch with luminous cyan glow
          ctx.beginPath();
          ctx.arc(0, 24, 82, Math.PI * 1.15, Math.PI * 1.85, false);
          ctx.lineWidth = 34;
          ctx.strokeStyle = '#0066ff';
          ctx.shadowColor = '#0066ff';
          ctx.shadowBlur = 45;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(0, 24, 82, Math.PI * 1.15, Math.PI * 1.85, false);
          ctx.lineWidth = 20;
          ctx.strokeStyle = '#00f2fe';
          ctx.shadowColor = '#00f2fe';
          ctx.shadowBlur = 25;
          ctx.stroke();

          // Intense white-cyan core
          ctx.beginPath();
          ctx.arc(0, 24, 82, Math.PI * 1.15, Math.PI * 1.85, false);
          ctx.lineWidth = 8;
          ctx.strokeStyle = '#e6ffff';
          ctx.stroke();
        } else {
          // ─── Glowing Digital Eyes (exact color and scanlines from image.png) ───

          // 1. Soft Sapphire/Electric-Blue Atmospheric Halo
          ctx.save();
          ctx.shadowColor = '#0066ff';
          ctx.shadowBlur = 50;
          ctx.beginPath();
          ctx.ellipse(0, 0, 108, 66, 0, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(0, 102, 255, 0.45)';
          ctx.fill();
          ctx.restore();

          // 2. Vibrant Cyan Bloom Glow
          ctx.save();
          ctx.shadowColor = '#00f5ff';
          ctx.shadowBlur = 30;
          ctx.beginPath();
          ctx.ellipse(0, 0, 98, 60, 0, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(0, 245, 255, 0.55)';
          ctx.fill();
          ctx.restore();

          // 3. Horizontal Raster Scanlines (clipped to eye oval shape)
          ctx.save();
          ctx.beginPath();
          ctx.ellipse(0, 0, 95, 58, 0, 0, Math.PI * 2);
          ctx.clip();

          // Horizontal scan bars matching image.png
          const barHeight = 6.2;
          const barGap = 3.2;
          const totalStep = barHeight + barGap;

          for (let y = -58; y <= 58; y += totalStep) {
            const barGrad = ctx.createLinearGradient(-100, y, 100, y);
            barGrad.addColorStop(0, '#0055ff'); // deep blue at edges
            barGrad.addColorStop(0.18, '#00d8ff'); // vivid electric cyan
            barGrad.addColorStop(0.5, '#e6ffff'); // brilliant white-hot cyan core
            barGrad.addColorStop(0.82, '#00d8ff'); // vivid electric cyan
            barGrad.addColorStop(1, '#0055ff'); // deep blue at edges

            ctx.fillStyle = barGrad;
            ctx.shadowColor = '#00f5ff';
            ctx.shadowBlur = 10;
            ctx.fillRect(-100, y, 200, barHeight);
          }

          // Luminous central iris radial luminescence
          const coreLight = ctx.createRadialGradient(0, 0, 6, 0, 0, 85);
          coreLight.addColorStop(0, 'rgba(240, 255, 255, 0.45)');
          coreLight.addColorStop(0.4, 'rgba(0, 245, 255, 0.28)');
          coreLight.addColorStop(1, 'rgba(0, 102, 255, 0)');
          ctx.fillStyle = coreLight;
          ctx.fillRect(-100, -60, 200, 120);

          ctx.restore();
        }

        ctx.restore();
      });

      ctx.restore();
      eyeTexture.needsUpdate = true;
    };

    updateEyesTextureRef.current = drawEyes;
    drawEyes(0, 'normal');

    // Visor Material using the glowing eye texture (Self-Luminous MeshBasicMaterial = Zero reflection dots)
    const visorScreenMat = new THREE.MeshBasicMaterial({
      map: eyeTexture,
      transparent: true,
      opacity: 1.0,
      side: THREE.FrontSide,
    });

    // ─── Robot Hierarchy Construction ───
    const evaGroup = new THREE.Group();
    evaGroup.scale.set(0.86, 0.86, 0.86);
    scene.add(evaGroup);

    // Torso / Body Group
    const bodyGroup = new THREE.Group();
    evaGroup.add(bodyGroup);

    // 1. Tapering Aerodynamic Capsule Torso (WALL-E EVE profile)
    const curvePoints: THREE.Vector2[] = [];
    const topCurve = new THREE.CubicBezierCurve(
      new THREE.Vector2(0.001, 0.8),
      new THREE.Vector2(0.82, 0.8),
      new THREE.Vector2(0.78, 0.15),
      new THREE.Vector2(0.66, -0.4)
    );
    const bottomCurve = new THREE.CubicBezierCurve(
      new THREE.Vector2(0.66, -0.4),
      new THREE.Vector2(0.5, -0.9),
      new THREE.Vector2(0.22, -1.25),
      new THREE.Vector2(0.001, -1.35)
    );
    const p1 = topCurve.getPoints(24);
    const p2 = bottomCurve.getPoints(24);
    curvePoints.push(...p1, ...p2.slice(1));

    const bodyGeo = new THREE.LatheGeometry(curvePoints, 64);
    bodyGeo.scale(1.0, 1.0, 0.92); // subtly flattened
    const bodyMesh = new THREE.Mesh(bodyGeo, whiteArmorMat);
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    bodyGroup.add(bodyMesh);

    // 2. Head Group (detached, floating seamlessly above body)
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.32, 0);
    evaGroup.add(headGroup);

    // Head Shell (smooth egg/ellipsoid)
    const headGeo = new THREE.SphereGeometry(0.74, 64, 48);
    headGeo.scale(1.04, 0.96, 0.92);
    const headMesh = new THREE.Mesh(headGeo, whiteArmorMat);
    headGroup.add(headMesh);

    // Visor Faceplate (curved screen fitted smoothly onto head front centered at +Z)
    const phiLength = 1.46; // approx 84 degrees
    const thetaLength = 1.04; // approx 60 degrees
    const phiStart = Math.PI / 2 - phiLength / 2;
    const thetaStart = Math.PI / 2 - thetaLength / 2;
    const visorGeo = new THREE.SphereGeometry(0.744, 48, 32, phiStart, phiLength, thetaStart, thetaLength);
    visorGeo.scale(1.04, 0.96, 0.92);
    const visorScreenMesh = new THREE.Mesh(visorGeo, visorScreenMat);
    visorScreenMesh.position.set(0, 0, 0.003);
    headGroup.add(visorScreenMesh);

    // 3. Detached Floating Arms (left and right aerodynamic wings)
    const armShape = new THREE.Shape();
    armShape.moveTo(0, 0.65);
    armShape.bezierCurveTo(0.18, 0.65, 0.22, 0.32, 0.15, -0.15);
    armShape.bezierCurveTo(0.11, -0.5, 0.035, -0.85, 0.0, -0.96); // tapered point
    armShape.bezierCurveTo(-0.035, -0.85, -0.11, -0.5, -0.15, -0.15);
    armShape.bezierCurveTo(-0.22, 0.32, -0.18, 0.65, 0, 0.65);

    const extrudeSettings = {
      steps: 2,
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.07,
      bevelSize: 0.07,
      bevelSegments: 8,
    };
    const armGeo = new THREE.ExtrudeGeometry(armShape, extrudeSettings);
    // Position geometry so the top of the arm (shoulder) sits exactly at origin (0, 0, 0)
    // and the arm hangs downward along -Y toward its tapered tip.
    armGeo.computeBoundingBox();
    const armBBox = armGeo.boundingBox!;
    const armTopY = armBBox.max.y;
    const armMidX = (armBBox.min.x + armBBox.max.x) / 2;
    const armMidZ = (armBBox.min.z + armBBox.max.z) / 2;
    armGeo.translate(-armMidX, -armTopY, -armMidZ);
    armGeo.scale(0.82, 1.02, 0.68);

    // Left Arm (Shoulder socket stationary beside upper torso)
    const leftArmGroup = new THREE.Group();
    leftArmGroup.position.set(-0.98, 0.58, 0.02);
    leftArmGroup.rotation.set(0, 0.18, 0.08);
    const leftArmMesh = new THREE.Mesh(armGeo, whiteArmorMat);
    leftArmGroup.add(leftArmMesh);
    evaGroup.add(leftArmGroup);

    // Right Arm (Shoulder socket stationary beside upper torso)
    const rightArmGroup = new THREE.Group();
    rightArmGroup.position.set(0.98, 0.58, 0.02);
    rightArmGroup.rotation.set(0, -0.18, -0.08);
    const rightArmMesh = new THREE.Mesh(armGeo, whiteArmorMat);
    rightArmGroup.add(rightArmMesh);
    evaGroup.add(rightArmGroup);

    // 4. Anti-Gravity Propulsion Rings & Thruster Glow
    const thrusterGroup = new THREE.Group();
    thrusterGroup.position.set(0, -1.65, 0);
    thrusterGroup.rotation.x = Math.PI / 2;
    evaGroup.add(thrusterGroup);

    // Inner glowing ring
    const ringGeo = new THREE.RingGeometry(0.18, 0.38, 32);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
    });
    const thrusterRing = new THREE.Mesh(ringGeo, ringMat);
    thrusterGroup.add(thrusterRing);

    // Outer soft blue halo disc
    const haloGeo = new THREE.CircleGeometry(0.65, 32);
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.25,
      blending: THREE.AdditiveBlending,
    });
    const thrusterHalo = new THREE.Mesh(haloGeo, haloMat);
    thrusterGroup.add(thrusterHalo);

    // ─── Interaction Handlers ───
    const handlePointerMove = (e: MouseEvent | TouchEvent) => {
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

      if (isDraggingRef.current) {
        const deltaX = clientX - dragStartRef.current.x;
        const deltaY = clientY - dragStartRef.current.y;
        dragRotationRef.current.y += deltaX * 0.01;
        dragRotationRef.current.x = Math.max(-0.5, Math.min(0.5, dragRotationRef.current.x + deltaY * 0.01));
        dragStartRef.current = { x: clientX, y: clientY };
      } else {
        const rect = container.getBoundingClientRect();
        const normX = ((clientX - rect.left) / rect.width) * 2 - 1;
        const normY = -(((clientY - rect.top) / rect.height) * 2 - 1);
        mousePosRef.current.targetX = Math.max(-1.4, Math.min(1.4, normX));
        mousePosRef.current.targetY = Math.max(-1.4, Math.min(1.4, normY));
      }
    };

    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      isDraggingRef.current = true;
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
      dragStartRef.current = { x: clientX, y: clientY };
    };

    const handlePointerUp = () => {
      isDraggingRef.current = false;
    };

    const domElement = renderer.domElement;
    domElement.addEventListener('mousemove', handlePointerMove);
    domElement.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('mouseup', handlePointerUp);
    domElement.addEventListener('touchmove', handlePointerMove, { passive: true });
    domElement.addEventListener('touchstart', handlePointerDown, { passive: true });
    window.addEventListener('touchend', handlePointerUp);

    // Window mousemove to let EVE track cursor even when outside the canvas
    const handleWindowMouseMove = (e: MouseEvent) => {
      if (isDraggingRef.current) return;
      const normX = (e.clientX / window.innerWidth) * 2 - 1;
      const normY = -(e.clientY / window.innerHeight) * 2 + 1;
      mousePosRef.current.targetX = normX * 1.2;
      mousePosRef.current.targetY = normY * 1.2;
    };
    window.addEventListener('mousemove', handleWindowMouseMove);

    // ─── Periodic Natural Blinking ───
    let blinkTimeout: ReturnJS<typeof setTimeout>;
    const scheduleNextBlink = () => {
      const delay = Math.random() * 3200 + 2000;
      blinkTimeout = setTimeout(() => {
        blinkStateRef.current = { isBlinking: true, progress: 0 };
      }, delay);
    };
    scheduleNextBlink();

    // ─── Main Animation Loop ───
    let animationFrameId: number;
    const clock = new THREE.Clock();

    const animateLoop = () => {
      animationFrameId = requestAnimationFrame(animateLoop);
      const delta = clock.getDelta();
      const elapsed = clock.getElapsedTime();

      // Smooth mouse lerp
      const mouse = mousePosRef.current;
      mouse.x += (mouse.targetX - mouse.x) * 0.06;
      mouse.y += (mouse.targetY - mouse.y) * 0.06;

      // Handle Blinking Animation
      if (blinkStateRef.current.isBlinking) {
        blinkStateRef.current.progress += delta * 12;
        const p = blinkStateRef.current.progress;
        let blinkVal = 0;
        if (p < 1) {
          blinkVal = Math.sin(p * Math.PI);
        } else {
          blinkStateRef.current.isBlinking = false;
          scheduleNextBlink();
        }
        if (updateEyesTextureRef.current) {
          updateEyesTextureRef.current(blinkVal, emotionStateRef.current);
        }
      }

      // Handle Reaction / Waving Animation
      let reactionYOffset = 0;
      let reactionSpin = 0;
      let waveBlend = 0;
      let waveFlutterZ = 0;
      let waveFlutterX = 0;

      if (reactionAnimRef.current.active) {
        reactionAnimRef.current.time += delta;
        const rt = reactionAnimRef.current.time;

        if (reactionAnimRef.current.type === 'wave') {
          // ─── Expressive Right Hand Raise & Wave ───
          if (rt < 0.55) {
            // Phase 1: Smoothly raise arm up
            const t = rt / 0.55;
            waveBlend = t * t * (3 - 2 * t);
          } else if (rt <= 2.45) {
            // Phase 2: Full waving motion
            waveBlend = 1.0;
            const waveCycle = Math.sin((rt - 0.55) * 10.0);
            waveFlutterZ = waveCycle * 0.38;
            waveFlutterX = waveCycle * 0.04;
          } else if (rt < 3.0) {
            // Phase 3: Smoothly return arm to rest
            const t = 1.0 - (rt - 2.45) / 0.55;
            waveBlend = Math.max(0, t * t * (3 - 2 * t));
          } else {
            waveBlend = 0;
            reactionAnimRef.current.active = false;
            if (updateEyesTextureRef.current) {
              updateEyesTextureRef.current(0, 'normal');
            }
          }
          reactionYOffset = waveBlend * 0.05;
        } else {
          // Playful hop
          reactionYOffset = Math.sin(rt * Math.PI * 3.5) * 0.22 * Math.exp(-rt * 1.2);
          reactionSpin = Math.sin(rt * Math.PI * 2) * 0.35 * Math.exp(-rt * 1.4);
          if (rt > 2.0) {
            reactionAnimRef.current.active = false;
            if (updateEyesTextureRef.current) {
              updateEyesTextureRef.current(0, 'normal');
            }
          }
        }
      }

      // ─── Realistic Idle Floating & Breathing ───
      // Up-and-down hovering bobbing
      const floatY = Math.sin(elapsed * 1.6) * 0.12 + reactionYOffset;
      evaGroup.position.y = floatY;

      // When saying hello / waving (waveBlend > 0), face must look straight forward
      // smooth factor: cursorFollowFactor smoothly drops to 0 when waving, and smoothly returns to 1 when done
      const cursorFollowFactor = Math.max(0, 1 - waveBlend);

      // Gentle floating banking sway (dampened to 0 while greeting so robot faces straight)
      const swayZ = Math.sin(elapsed * 0.9) * 0.025 * cursorFollowFactor;
      evaGroup.rotation.z = swayZ + (isDraggingRef.current ? 0 : -mouse.x * 0.08 * cursorFollowFactor) + reactionSpin;

      // Base rotation combining drag + smooth auto-centering
      dragRotationRef.current.y *= 0.96;
      dragRotationRef.current.x *= 0.96;

      const targetEvaRotY = (dragRotationRef.current.y + mouse.x * 0.45) * cursorFollowFactor;
      const targetEvaRotX = (dragRotationRef.current.x - mouse.y * 0.3) * cursorFollowFactor;
      evaGroup.rotation.y += (targetEvaRotY - evaGroup.rotation.y) * 0.09;
      evaGroup.rotation.x += (targetEvaRotX - evaGroup.rotation.x) * 0.09;

      // ─── Articulated Head Cursor Tracking ───
      // When saying hello, face looks perfectly STRAIGHT FORWARD (0, 0, 0)
      // Once greeting completes, smoothly follows the cursor position
      const targetHeadRotY = mouse.x * 0.45 * cursorFollowFactor;
      const targetHeadRotX = -mouse.y * 0.35 * cursorFollowFactor;
      const targetHeadRotZ = -mouse.x * 0.1 * cursorFollowFactor;
      headGroup.rotation.y += (targetHeadRotY - headGroup.rotation.y) * 0.12;
      headGroup.rotation.x += (targetHeadRotX - headGroup.rotation.x) * 0.12;
      headGroup.rotation.z += (targetHeadRotZ - headGroup.rotation.z) * 0.12;

      // Head floating bob with slight phase shift
      headGroup.position.y = 1.32 + Math.sin(elapsed * 1.6 - 0.25) * 0.035;

      // ─── Floating Detached Arms Animation (Idle + Right Hand Waving) ───
      // Shoulder sockets hover synchronously with the body/idle floating lag
      const armLag = Math.sin(elapsed * 1.6 - 0.5) * 0.04;
      leftArmGroup.position.set(-0.98, 0.58 + armLag, 0.02);
      leftArmGroup.rotation.z = 0.08 + Math.sin(elapsed * 1.4) * 0.035 + (mouse.x > 0 ? mouse.x * 0.1 : 0);

      // Right arm shoulder position remains strictly in the SAME place whether idle or waving
      rightArmGroup.position.set(0.98, 0.58 + armLag, 0.02);

      // Rotation around the shoulder joint
      const baseRightRotX = 0;
      const baseRightRotY = -0.18;
      const baseRightRotZ = -0.08 - Math.sin(elapsed * 1.4) * 0.035 - (mouse.x < 0 ? -mouse.x * 0.1 : 0);

      // Waving rotation: arm rotates upward and outward around the fixed shoulder pivot
      // With the tip extending outward to the right side, fluctuating back and forth in a friendly wave
      const waveRightRotX = 0.15;
      const waveRightRotY = 0.22;
      const waveRightRotZ = 2.18 + waveFlutterZ;

      rightArmGroup.rotation.x = THREE.MathUtils.lerp(baseRightRotX, waveRightRotX, waveBlend);
      rightArmGroup.rotation.y = THREE.MathUtils.lerp(baseRightRotY, waveRightRotY, waveBlend);
      rightArmGroup.rotation.z = THREE.MathUtils.lerp(baseRightRotZ, waveRightRotZ, waveBlend);

      // ─── Thruster Glow Pulse ───
      const pulse = Math.sin(elapsed * 4.0) * 0.15 + 0.85;
      thrusterRing.scale.set(pulse, pulse, pulse);
      ringMat.opacity = 0.45 * pulse;
      thrusterPointLight.intensity = 2.8 * pulse + (reactionAnimRef.current.active ? 1.5 : 0);

      renderer.render(scene, camera);
    };

    animateLoop();

    // ─── Responsive Resize ───
    const handleResize = () => {
      if (!container) return;
      const newWidth = container.clientWidth;
      const newHeight = container.clientHeight;
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // ─── Cleanup ───
    return () => {
      cancelAnimationFrame(animationFrameId);
      clearTimeout(blinkTimeout);
      resizeObserver.disconnect();

      window.removeEventListener('mousemove', handleWindowMouseMove);
      window.removeEventListener('mouseup', handlePointerUp);
      window.removeEventListener('touchend', handlePointerUp);

      domElement.removeEventListener('mousemove', handlePointerMove);
      domElement.removeEventListener('mousedown', handlePointerDown);
      domElement.removeEventListener('touchmove', handlePointerMove);
      domElement.removeEventListener('touchstart', handlePointerDown);

      if (container.contains(domElement)) {
        container.removeChild(domElement);
      }

      // Dispose Three.js resources
      bodyGeo.dispose();
      headGeo.dispose();
      visorGeo.dispose();
      armGeo.dispose();
      ringGeo.dispose();
      haloGeo.dispose();
      whiteArmorMat.dispose();
      visorScreenMat.dispose();
      ringMat.dispose();
      haloMat.dispose();
      eyeTexture.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      className={`relative w-full aspect-square max-w-[380px] mx-auto select-none ${className}`}
    >
      {/* Dynamic Background Aura Glow */}
      <div className="absolute inset-0 -z-10 flex items-center justify-center pointer-events-none">
        <div className="w-[85%] h-[85%] rounded-full bg-gradient-to-b from-sky-400/20 via-blue-500/15 to-transparent dark:from-sky-400/25 dark:via-blue-600/20 dark:to-transparent blur-3xl animate-pulse" />
      </div>

      {/* 3D WebGL Canvas Container */}
      <div
        ref={mountRef}
        onClick={triggerClickReaction}
        className="w-full h-full cursor-grab active:cursor-grabbing relative z-10"
        title="Click to interact • Drag to rotate"
      />

      {/* Interactive Speech Bubble / Toast */}
      <AnimatePresence>
        {interactionToast && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.85 }}
            transition={{ type: 'spring', damping: 20, stiffness: 350 }}
            className="absolute top-1 sm:top-2 left-1/2 -translate-x-1/2 z-30 pointer-events-none"
          >
            <div className="relative px-5 py-2 rounded-full bg-white/95 dark:bg-gray-900/95 backdrop-blur-md border border-sky-300 dark:border-sky-500/60 text-sky-600 dark:text-sky-300 text-sm font-bold tracking-wide shadow-xl shadow-sky-500/25 flex items-center justify-center">
              <span>{interactionToast}</span>
              {/* Little speech tail pointing down toward EVA's head */}
              <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-white/95 dark:bg-gray-900/95 border-r border-b border-sky-300 dark:border-sky-500/60 rotate-45" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});

export default EvaRobot3D;

// Helper type for timeout return
type ReturnJS<T extends (...args: any[]) => any> = ReturnType<T>;
