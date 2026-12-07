import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { speakRobotic } from '../utils/robotAudio';

interface EvaPeekingProps {
  sectionId?: string;
}

export default function EvaPeeking({ sectionId = 'education' }: EvaPeekingProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [hasTriggeredFirstTime, setHasTriggeredFirstTime] = useState(false);
  const [isWaving, setIsWaving] = useState(false);
  const canvasMountRef = useRef<HTMLDivElement>(null);
  const updateEyesTextureRef = useRef<((blinkProgress: number, emotion: 'normal' | 'happy' | 'scanning') => void) | null>(null);
  const armWaveRef = useRef<number>(0);
  const waveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Monitor scroll position relative to the sectionId
  // Eva appears when the user actually scrolls into view of the Education header (with a slight delay/lag),
  // stays fixed at that starting position, and retreats only when scrolling back up above the section.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;

    const handleScroll = () => {
      const el = document.getElementById(sectionId);
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const windowHeight = window.innerHeight;

      // Requires the user to scroll well into the Education section (e.g., top enters past 40% of viewport),
      // giving the user a clear, noticeable view of her smooth slide-in entry animation.
      const hasReachedEducation = rect.top < windowHeight * 0.40;

      if (hasReachedEducation) {
        if (!isVisible) {
          // 350ms anticipation lag before triggering the peek slide-in animation
          if (!timer) {
            timer = setTimeout(() => {
              setIsVisible(true);
              timer = null;
            }, 350);
          }
        }
      } else {
        if (timer) {
          clearTimeout(timer);
          timer = null;
        }
        setIsVisible(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [sectionId, isVisible]);

  // Trigger greeting vocalization and wave when peeking in for the first time (timed with slower glide)
  useEffect(() => {
    if (isVisible && !hasTriggeredFirstTime) {
      setHasTriggeredFirstTime(true);
      const timer = setTimeout(() => {
        handlePeekInteract('peek');
      }, 1000);
      return () => clearTimeout(timer);
    } else if (!isVisible && hasTriggeredFirstTime) {
      // Reset trigger when user leaves the top of the education section
      setHasTriggeredFirstTime(false);
    }
  }, [isVisible, hasTriggeredFirstTime]);

  const handlePeekInteract = useCallback((type: 'peek' | 'click' = 'click') => {
    if (waveTimeoutRef.current) clearTimeout(waveTimeoutRef.current);

    // Only wave on initial peek appearance, DO NOT wave on tap/click
    if (type === 'peek') {
      setIsWaving(true);
      armWaveRef.current = 1.0;
    }

    // Play EVE's authentic bass-enhanced robotic vocalization
    speakRobotic('Eva', 'curious');

    if (updateEyesTextureRef.current) {
      updateEyesTextureRef.current(0, 'happy');
    }

    waveTimeoutRef.current = setTimeout(() => {
      setIsWaving(false);
      if (updateEyesTextureRef.current) {
        updateEyesTextureRef.current(0, 'normal');
      }
    }, 4500);
  }, []);

  // ─── Three.js 3D EVA Peeking Robot (Identical geometry to EvaRobot3D) ───
  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    // Compact viewport sized for clean edge peeking
    const width = 220;
    const height = 260;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    // Framed directly to keep the entire head, visor, and waving arm fully in view
    camera.position.set(0, 0.65, 4.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    // Lighting (Matching EvaRobot3D soft diffuse studio setup)
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.3);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x1e293b, 1.4);
    hemiLight.position.set(0, 10, 0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.2);
    keyLight.position.set(3, 4, 3.5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.0);
    rimLight.position.set(-3.5, 2.5, -2.5);
    scene.add(rimLight);

    const thrusterPointLight = new THREE.PointLight(0x00f2fe, 1.8, 6);
    thrusterPointLight.position.set(0, -1.8, 0.2);
    scene.add(thrusterPointLight);

    // Material: Exact Silky Satin Ceramic White Armor from EvaRobot3D
    const whiteArmorMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.44,
      metalness: 0.0,
    });

    // ─── Procedural Eye Canvas Texture (Exact replica of EvaRobot3D eyes & visor) ───
    const eyeCanvas = document.createElement('canvas');
    eyeCanvas.width = 1024;
    eyeCanvas.height = 512;
    const ctx = eyeCanvas.getContext('2d')!;

    const eyeTexture = new THREE.CanvasTexture(eyeCanvas);
    eyeTexture.colorSpace = THREE.SRGBColorSpace;

    const drawEyes = (blink: number, emotion: 'normal' | 'happy' | 'scanning') => {
      ctx.clearRect(0, 0, eyeCanvas.width, eyeCanvas.height);

      // Smooth Rounded Black Visor Faceplate
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(512, 256, 428, 222, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(5, 12, 24, 0.5)';
      ctx.fill();

      // Deep Midnight Velvet Black Visor Interior
      ctx.beginPath();
      ctx.ellipse(512, 256, 422, 216, 0, 0, Math.PI * 2);
      const visorGrad = ctx.createRadialGradient(512, 230, 40, 512, 256, 420);
      visorGrad.addColorStop(0, '#09182e');
      visorGrad.addColorStop(0.35, '#040d1c');
      visorGrad.addColorStop(0.85, '#020610');
      visorGrad.addColorStop(1, '#010308');
      ctx.fillStyle = visorGrad;
      ctx.fill();

      // Sleek rim accent
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(30, 45, 75, 0.45)';
      ctx.stroke();

      // Clip to visor faceplate
      ctx.beginPath();
      ctx.ellipse(512, 256, 418, 212, 0, 0, Math.PI * 2);
      ctx.clip();

      const verticalScale = Math.max(0.04, 1 - blink);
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

          ctx.beginPath();
          ctx.arc(0, 24, 82, Math.PI * 1.15, Math.PI * 1.85, false);
          ctx.lineWidth = 8;
          ctx.strokeStyle = '#e6ffff';
          ctx.stroke();
        } else {
          // Sapphire Halo
          ctx.save();
          ctx.shadowColor = '#0066ff';
          ctx.shadowBlur = 50;
          ctx.beginPath();
          ctx.ellipse(0, 0, 108, 66, 0, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(0, 102, 255, 0.45)';
          ctx.fill();
          ctx.restore();

          // Cyan Bloom
          ctx.save();
          ctx.shadowColor = '#00f5ff';
          ctx.shadowBlur = 30;
          ctx.beginPath();
          ctx.ellipse(0, 0, 98, 60, 0, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(0, 245, 255, 0.55)';
          ctx.fill();
          ctx.restore();

          // Horizontal Raster Scanlines
          ctx.save();
          ctx.beginPath();
          ctx.ellipse(0, 0, 95, 58, 0, 0, Math.PI * 2);
          ctx.clip();

          const barHeight = 6.2;
          const barGap = 3.2;
          const totalStep = barHeight + barGap;

          for (let y = -58; y <= 58; y += totalStep) {
            const barGrad = ctx.createLinearGradient(-100, y, 100, y);
            barGrad.addColorStop(0, '#0055ff');
            barGrad.addColorStop(0.18, '#00d8ff');
            barGrad.addColorStop(0.5, '#e6ffff');
            barGrad.addColorStop(0.82, '#00d8ff');
            barGrad.addColorStop(1, '#0055ff');

            ctx.fillStyle = barGrad;
            ctx.shadowColor = '#00f5ff';
            ctx.shadowBlur = 10;
            ctx.fillRect(-100, y, 200, barHeight);
          }

          // Luminous central iris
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

    const visorScreenMat = new THREE.MeshBasicMaterial({
      map: eyeTexture,
      transparent: true,
      opacity: 1.0,
      side: THREE.FrontSide,
    });

    // ─── Robot Hierarchy Construction (Exact replica of EvaRobot3D) ───
    const evaGroup = new THREE.Group();
    // Scaled down to compact peek size and angled naturally out from the right screen boundary
    evaGroup.scale.set(0.68, 0.68, 0.68);
    // Inward peek position: head centered nicely, body trailing towards edge
    evaGroup.position.set(-0.35, -0.2, 0);
    evaGroup.rotation.y = -0.42; // Turned inward towards user page content
    evaGroup.rotation.z = 0.16;  // Curious tilted head angle
    scene.add(evaGroup);

    // 1. Torso / Body Group
    const bodyGroup = new THREE.Group();
    evaGroup.add(bodyGroup);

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
    bodyGeo.scale(1.0, 1.0, 0.92);
    const bodyMesh = new THREE.Mesh(bodyGeo, whiteArmorMat);
    bodyGroup.add(bodyMesh);

    // 2. Head Group (Entire head completely visible and detached above torso)
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.32, 0);
    evaGroup.add(headGroup);

    const headGeo = new THREE.SphereGeometry(0.74, 64, 48);
    headGeo.scale(1.04, 0.96, 0.92);
    const headMesh = new THREE.Mesh(headGeo, whiteArmorMat);
    headGroup.add(headMesh);

    // Visor Faceplate
    const phiLength = 1.46;
    const thetaLength = 1.04;
    const phiStart = Math.PI / 2 - phiLength / 2;
    const thetaStart = Math.PI / 2 - thetaLength / 2;
    const visorGeo = new THREE.SphereGeometry(0.744, 48, 32, phiStart, phiLength, thetaStart, thetaLength);
    visorGeo.scale(1.04, 0.96, 0.92);
    const visorScreenMesh = new THREE.Mesh(visorGeo, visorScreenMat);
    visorScreenMesh.position.set(0, 0, 0.003);
    headGroup.add(visorScreenMesh);

    // 3. Detached Floating Arms
    const armShape = new THREE.Shape();
    armShape.moveTo(0, 0.65);
    armShape.bezierCurveTo(0.18, 0.65, 0.22, 0.32, 0.15, -0.15);
    armShape.bezierCurveTo(0.11, -0.5, 0.035, -0.85, 0.0, -0.96);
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
    armGeo.computeBoundingBox();
    const armBBox = armGeo.boundingBox!;
    const armTopY = armBBox.max.y;
    const armMidX = (armBBox.min.x + armBBox.max.x) / 2;
    const armMidZ = (armBBox.min.z + armBBox.max.z) / 2;
    armGeo.translate(-armMidX, -armTopY, -armMidZ);
    armGeo.scale(0.82, 1.02, 0.68);

    // Left Arm (The peeking arm visible to the user)
    const leftArmGroup = new THREE.Group();
    leftArmGroup.position.set(-0.98, 0.58, 0.02);
    leftArmGroup.rotation.set(0, 0.18, 0.08);
    const leftArmMesh = new THREE.Mesh(armGeo, whiteArmorMat);
    leftArmGroup.add(leftArmMesh);
    evaGroup.add(leftArmGroup);

    // Right Arm (Tucked towards edge)
    const rightArmGroup = new THREE.Group();
    rightArmGroup.position.set(0.98, 0.58, 0.02);
    rightArmGroup.rotation.set(0, -0.18, -0.08);
    const rightArmMesh = new THREE.Mesh(armGeo, whiteArmorMat);
    rightArmGroup.add(rightArmMesh);
    evaGroup.add(rightArmGroup);

    // Animation Loop
    let reqId: number;
    let clock = new THREE.Clock();
    let blinkTimer = 0;
    let isBlinking = false;
    let blinkProgress = 0;

    const animate = () => {
      reqId = requestAnimationFrame(animate);
      const delta = clock.getDelta();
      const elapsed = clock.getElapsedTime();

      // Gentle floating hover
      evaGroup.position.y = -0.2 + Math.sin(elapsed * 2.2) * 0.06;
      evaGroup.rotation.z = 0.16 + Math.sin(elapsed * 1.6) * 0.03;

      // Subtle inquisitive head tilt
      headGroup.rotation.y = Math.sin(elapsed * 1.4) * 0.08;
      headGroup.rotation.z = Math.cos(elapsed * 1.4) * 0.04;

      // Waving arm animation
      if (armWaveRef.current > 0) {
        armWaveRef.current = Math.max(0, armWaveRef.current - delta * 0.24);
        const wave = Math.sin(elapsed * 14) * 0.55;
        leftArmGroup.rotation.z = 0.8 + wave;
        leftArmGroup.rotation.x = -0.4 + Math.cos(elapsed * 14) * 0.2;
      } else {
        // Natural resting peek pose
        leftArmGroup.rotation.z = 0.28 + Math.sin(elapsed * 1.8) * 0.06;
        leftArmGroup.rotation.x = -0.15 + Math.cos(elapsed * 1.8) * 0.04;
      }

      // Blinking
      blinkTimer += delta;
      if (!isBlinking && blinkTimer > 3.2) {
        if (Math.random() < 0.35) {
          isBlinking = true;
          blinkProgress = 0;
          blinkTimer = 0;
        }
      }

      if (isBlinking) {
        blinkProgress += delta * 6.5;
        if (blinkProgress >= 1) {
          blinkProgress = 0;
          isBlinking = false;
          drawEyes(0, isWaving ? 'happy' : 'normal');
        } else {
          const curve = Math.sin(blinkProgress * Math.PI);
          drawEyes(curve, isWaving ? 'happy' : 'normal');
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(reqId);
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      bodyGeo.dispose();
      headGeo.dispose();
      visorGeo.dispose();
      armGeo.dispose();
      whiteArmorMat.dispose();
      visorScreenMat.dispose();
      eyeTexture.dispose();
      renderer.dispose();
    };
  }, [isWaving]);

  return (
    <div
      className={`absolute right-0 top-24 sm:top-28 z-40 pointer-events-none transition-all duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isVisible ? 'translate-x-0 opacity-100' : 'translate-x-[120%] opacity-0'
      }`}
    >
      <div className="relative pointer-events-auto select-none">
        {/* Soft cyan aura backlight */}
        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-36 h-56 bg-gradient-to-l from-sky-400/30 via-blue-500/15 to-transparent blur-2xl -z-10 pointer-events-none" />

        {/* 3D EVA Canvas: Entire head fully in frame, lower/back body neatly clipped at right edge */}
        <div
          ref={canvasMountRef}
          onClick={() => handlePeekInteract('click')}
          className="w-[150px] h-[210px] sm:w-[175px] sm:h-[235px] cursor-pointer overflow-visible -mr-6 sm:-mr-8 transition-transform duration-300 hover:-translate-x-2.5"
          title="Click to interact with Eva!"
        />
      </div>
    </div>
  );
}
