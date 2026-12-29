/**
 * HARSHIT MISHRA — 5-IN-1 INTERACTIVE 3D COMPANION ENGINE
 * Switchable Characters: Cyber Drone, Mini Astronaut, Robo-Cat, Neural Spark, Mecha Bot
 * Enhanced Size (~65px) • Autonomous Patrol & Roaming • Kinetic Stardust Trail
 * Interactive Click Acrobatic Flips • Floating Holographic Speech & Telemetry
 */

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', initCompanion);

  function initCompanion() {
    const canvas = document.getElementById('companionCanvas');
    if (!canvas || typeof THREE === 'undefined') return;

    let width = window.innerWidth;
    let height = window.innerHeight;

    // 1:1 Pixel Mapping with Orthographic Camera (top-left is 0,0)
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(0, width, 0, height, -600, 600);
    camera.position.z = 200;

    let renderer;
    const fx = window.PortfolioStudioFX;
    const isLightInit = document.documentElement.getAttribute('data-theme') === 'light' || document.body.classList.contains('light-theme');

    try {
      renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance'
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      if (fx) fx.applyColorGrading(renderer, isLightInit);
    } catch (e) {
      console.warn('WebGL not available for companion:', e);
      return;
    }

    // Procedural HDRI Studio Environment & Subtle Depth Fog
    let compEnv = fx ? fx.createStudioEnvironment(renderer, isLightInit) : null;
    if (compEnv) scene.environment = compEnv;
    scene.fog = new THREE.FogExp2(isLightInit ? 0xf8fafc : 0x05080f, 0.00045);

    // Calibrated Obsidian Studio Lighting with Soft Shadows & Natural Rim Contrast
    const ambientLight = new THREE.AmbientLight(0xffffff, isLightInit ? 0.72 : 0.56);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xfffaf0, isLightInit ? 0.92 : 1.18);
    dirLight1.position.set(120, -140, 260);
    dirLight1.castShadow = true;
    dirLight1.shadow.mapSize.width = 512;
    dirLight1.shadow.mapSize.height = 512;
    dirLight1.shadow.radius = 4.0;
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x38bdf8, isLightInit ? 0.48 : 0.85);
    dirLight2.position.set(-140, 110, 180);
    scene.add(dirLight2);

    const pointLight = new THREE.PointLight(0x38bdf8, isLightInit ? 0.65 : 1.1, 240);
    pointLight.position.set(0, 0, 50);
    scene.add(pointLight);

    // Master Hierarchy
    const masterGroup = new THREE.Group();
    masterGroup.visible = true;
    scene.add(masterGroup);

    // Overhead Volumetric Spotlight Cone attached subtly to companion
    const compBeam = fx
      ? fx.createVolumetricCone({ radiusTop: 10, radiusBot: 36, height: 68, color: 0x38bdf8, opacity: 0.12 })
      : null;
    if (compBeam) {
      compBeam.mesh.rotation.x = Math.PI;
      compBeam.mesh.position.set(0, -12, -14);
      masterGroup.add(compBeam.mesh);
    }

    // Soft Reflective Hover Pad + Contact Shadow Catcher beneath Companion
    const padGeo = new THREE.CircleGeometry(28, 36);
    const padMat = new THREE.MeshPhysicalMaterial({
      color: isLightInit ? 0xdbe4ef : 0x0d1b2a,
      metalness: 0.85,
      roughness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.4,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide
    });
    const hoverPad = new THREE.Mesh(padGeo, padMat);
    hoverPad.rotation.x = -Math.PI * 0.42;
    hoverPad.position.set(0, 32, -8);
    hoverPad.receiveShadow = true;
    masterGroup.add(hoverPad);

    // Soft Bokeh Sprite Particle Trail (Zero Hard Pixels)
    const TRAIL_COUNT = 16;
    const spriteTex = fx ? fx.createSoftSpriteTexture() : null;
    const trailGeo = new THREE.PlaneGeometry(7.5, 7.5);
    const trailMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      map: spriteTex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.72
    });
    const trailParticles = [];
    const trailPositions = [];

    for (let i = 0; i < TRAIL_COUNT; i++) {
      const p = new THREE.Mesh(trailGeo, trailMat.clone());
      p.visible = false;
      scene.add(p);
      trailParticles.push(p);
      trailPositions.push({ x: width - 130, y: 160, alpha: 0 });
    }

    // Holographic Scanner Wave Ring
    const scanRingGeo = new THREE.RingGeometry(24, 27, 32);
    const scanRingMat = new THREE.MeshBasicMaterial({
      color: 0x00d4ff,
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide
    });
    const scanRing = new THREE.Mesh(scanRingGeo, scanRingMat);
    scanRing.position.z = -5;
    masterGroup.add(scanRing);

    const characterHolder = new THREE.Group();
    masterGroup.add(characterHolder);

    // Position & Physics State
    let currentX = width > 768 ? width - 140 : width - 90;
    let currentY = 170;
    let targetX = currentX;
    let targetY = currentY;
    let anchorX = currentX;
    let anchorY = currentY;
    let velX = 0;
    let velY = 0;

    let isUserActive = false;
    let lastMoveTime = performance.now();
    let trickProgress = 0; // 0 to 1 for acrobatic backflip
    let activeCharKey = localStorage.getItem('harshit_companion_char') || 'drone';

    // Create or locate floating speech bubble
    let bubbleEl = document.getElementById('companionSpeechBubble');
    if (!bubbleEl) {
      bubbleEl = document.createElement('div');
      bubbleEl.id = 'companionSpeechBubble';
      bubbleEl.className = 'companion-speech-bubble';
      document.body.appendChild(bubbleEl);
    }

    let bubbleHideTimeout = null;
    const speechPhrases = [
      'Systems nominal.',
      'Drag the 3D ID pass above to test spring physics.',
      'Click any skill pill to view its 5-step roadmap.',
      'Dedicated n8n & NIVA entries live in the AI Hub.',
      'Verified ML benchmarks live in Case Studies.'
    ];
    let phraseIndex = 0;

    function showSpeech(text, duration = 2800) {
      if (!bubbleEl) return;
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      bubbleEl.textContent = text;
      bubbleEl.classList.add('visible');
      if (bubbleHideTimeout) clearTimeout(bubbleHideTimeout);
      bubbleHideTimeout = setTimeout(() => {
        bubbleEl.classList.remove('visible');
      }, duration);
    }

    // Character Builders
    const characters = {
      drone: createCyberDrone,
      astronaut: createAstronaut,
      robocat: createRoboCat,
      spark: createNeuralSpark,
      mecha: createMechaBot
    };

    let activeAnimator = null;

    function buildCharacter(key, announce = false) {
      // Clear previous character mesh
      while (characterHolder.children.length > 0) {
        const obj = characterHolder.children[0];
        characterHolder.remove(obj);
        if (obj.geometry) obj.geometry.dispose();
      }

      const builder = characters[key] || characters.drone;
      const res = builder();
      characterHolder.add(res.mesh);
      activeAnimator = res.animate;
      activeCharKey = key;
      localStorage.setItem('harshit_companion_char', key);

      // Optimized 1.8x scale (~48-52px across) as specifically requested
      characterHolder.scale.set(1.8, 1.8, 1.8);

      updateDockUI(key);

      if (announce) {
        const greetings = {
          drone: 'Cyber Drone active',
          astronaut: 'Astro-Explorer active',
          robocat: 'Robo-Cat active',
          spark: 'Neural Spark active',
          mecha: 'Mecha Bot active'
        };
        showSpeech(greetings[key] || 'Companion active');
        triggerTrick();
      }
    }

    // -------------------------------------------------------------
    // 1. CYBER DRONE (Sentient Multi-Axis Surveillance Drone)
    // -------------------------------------------------------------
    function pbrMat(opts) {
      return new THREE.MeshPhysicalMaterial(Object.assign({
        clearcoat: 0.85,
        clearcoatRoughness: 0.14,
        envMapIntensity: 1.35
      }, opts));
    }

    function createCyberDrone() {
      const drone = new THREE.Group();

      // Main core sphere (PBR dark titanium)
      const coreGeo = new THREE.SphereGeometry(9, 24, 24);
      const coreMat = pbrMat({
        color: 0x0f172a,
        metalness: 0.94,
        roughness: 0.18
      });
      const core = new THREE.Mesh(coreGeo, coreMat);
      core.castShadow = true;
      drone.add(core);

      // Glowing Cobalt Cyclops Eye Lens
      const eyeGeo = new THREE.SphereGeometry(4.5, 20, 20);
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
      const eye = new THREE.Mesh(eyeGeo, eyeMat);
      eye.position.set(0, 0, 7.2);
      drone.add(eye);

      // Inner Eye Pupil Core
      const pupilGeo = new THREE.SphereGeometry(2, 16, 16);
      const pupilMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      const pupil = new THREE.Mesh(pupilGeo, pupilMat);
      pupil.position.set(0, 0, 9.5);
      drone.add(pupil);

      // Outer Spinning Gimbal Ring (Cobalt PBR)
      const ring1Geo = new THREE.TorusGeometry(14, 1.4, 12, 36);
      const ring1Mat = pbrMat({
        color: 0x38bdf8,
        metalness: 0.88,
        roughness: 0.12
      });
      const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
      ring1.castShadow = true;
      drone.add(ring1);

      // Secondary Cross Gimbal Ring (Chrome Slate)
      const ring2Geo = new THREE.TorusGeometry(12, 1.1, 10, 32);
      const ring2Mat = pbrMat({
        color: 0x94a3b8,
        metalness: 0.9,
        roughness: 0.16
      });
      const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
      ring2.rotation.y = Math.PI / 2;
      drone.add(ring2);

      // 4 Angular Thruster Nacelles
      const podMat = pbrMat({ color: 0x1e293b, metalness: 0.82, roughness: 0.24 });
      const flameMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc });
      const flames = [];

      for (let i = 0; i < 4; i++) {
        const angle = (i * Math.PI) / 2 + Math.PI / 4;
        const armGeo = new THREE.CylinderGeometry(0.8, 0.8, 6, 8);
        const arm = new THREE.Mesh(armGeo, podMat);
        arm.position.set(Math.cos(angle) * 12, Math.sin(angle) * 12, 0);
        arm.rotation.z = angle + Math.PI / 2;
        drone.add(arm);

        const podGeo = new THREE.CylinderGeometry(2, 1.2, 5, 8);
        const pod = new THREE.Mesh(podGeo, podMat);
        pod.position.set(Math.cos(angle) * 15, Math.sin(angle) * 15, 0);
        pod.rotation.z = angle + Math.PI / 2;
        drone.add(pod);

        const flameGeo = new THREE.ConeGeometry(1.6, 5, 8);
        const flame = new THREE.Mesh(flameGeo, flameMat);
        flame.position.set(Math.cos(angle) * 18, Math.sin(angle) * 18, -2);
        flame.rotation.z = angle - Math.PI / 2;
        flame.rotation.x = Math.PI / 2;
        drone.add(flame);
        flames.push(flame);
      }

      return {
        mesh: drone,
        animate: (t, vx, vy, isTrick) => {
          ring1.rotation.z += 0.05;
          ring1.rotation.x = Math.sin(t * 2) * 0.4;
          ring2.rotation.y += 0.04;
          ring2.rotation.x += 0.03;

          eye.scale.setScalar(1 + Math.sin(t * 6) * 0.08);

          // Kinetic flame scaling
          flames.forEach((f, idx) => {
            f.scale.y = 0.8 + Math.sin(t * 18 + idx) * 0.45;
          });

          // Flight tilt and banking
          drone.rotation.y = THREE.MathUtils.lerp(drone.rotation.y, vx * 0.025, 0.1);
          drone.rotation.x = THREE.MathUtils.lerp(drone.rotation.x, -vy * 0.025, 0.1);
          drone.position.y = Math.sin(t * 3.5) * 5;
        }
      };
    }

    // -------------------------------------------------------------
    // 2. MINI ASTRONAUT (Deep Space Spacewalk Explorer)
    // -------------------------------------------------------------
    function createAstronaut() {
      const astro = new THREE.Group();

      // Helmet (Glossy ceramic space suit PBR)
      const helmetGeo = new THREE.SphereGeometry(9, 24, 24);
      const helmetMat = pbrMat({
        color: 0xf8fafc,
        roughness: 0.18,
        metalness: 0.18
      });
      const helmet = new THREE.Mesh(helmetGeo, helmetMat);
      helmet.castShadow = true;
      astro.add(helmet);

      // Gold Metallic Reflective Visor
      const visorGeo = new THREE.SphereGeometry(6.2, 20, 20, 0, Math.PI * 2, 0, Math.PI * 0.6);
      const visorMat = pbrMat({
        color: 0xf59e0b,
        metalness: 0.96,
        roughness: 0.06,
        clearcoat: 1.0
      });
      const visor = new THREE.Mesh(visorGeo, visorMat);
      visor.rotation.x = Math.PI / 2;
      visor.position.set(0, 0, 4.6);
      astro.add(visor);

      // Oxygen Backpack Tank
      const packGeo = new THREE.BoxGeometry(11, 13, 5);
      const packMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.7 });
      const pack = new THREE.Mesh(packGeo, packMat);
      pack.position.set(0, 0, -8);
      astro.add(pack);

      // Twin Jetpack Flame Thrusters
      const flameMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
      const flameL = new THREE.Mesh(new THREE.ConeGeometry(2, 6, 8), flameMat);
      flameL.position.set(-3.5, -8.5, -8);
      flameL.rotation.x = Math.PI;
      astro.add(flameL);

      const flameR = flameL.clone();
      flameR.position.x = 3.5;
      astro.add(flameR);

      // Waving Robot Arm
      const armMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3 });
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 6, 8), armMat);
      arm.position.set(8.5, 2, 0);
      arm.rotation.z = -0.5;
      astro.add(arm);

      return {
        mesh: astro,
        animate: (t, vx, vy) => {
          astro.rotation.z = Math.sin(t * 1.8) * 0.15 + (vx * 0.02);
          astro.rotation.y = (vx * 0.03);
          astro.rotation.x = -(vy * 0.02);
          astro.position.y = Math.sin(t * 2.8) * 4.5;

          // Waving arm
          arm.rotation.z = -0.4 + Math.sin(t * 5) * 0.45;

          // Rocket flames flicker
          flameL.scale.y = 0.8 + Math.sin(t * 18) * 0.5;
          flameR.scale.y = 0.8 + Math.cos(t * 18) * 0.5;
        }
      };
    }

    // -------------------------------------------------------------
    // 3. ROBO-CAT (Autonomous Cybernetic Feline)
    // -------------------------------------------------------------
    function createRoboCat() {
      const cat = new THREE.Group();

      // Rounded Cyber Head (PBR)
      const headGeo = new THREE.SphereGeometry(9, 24, 24);
      const headMat = pbrMat({
        color: 0x1e293b,
        metalness: 0.86,
        roughness: 0.18
      });
      const head = new THREE.Mesh(headGeo, headMat);
      head.castShadow = true;
      cat.add(head);

      // Left & Right Pointed Cyber Ears
      const earMat = pbrMat({ color: 0x0f172a, metalness: 0.9, roughness: 0.22 });
      const earL = new THREE.Mesh(new THREE.ConeGeometry(4, 7, 4), earMat);
      earL.position.set(-5.5, 8.5, 0);
      earL.rotation.z = 0.35;
      cat.add(earL);

      const earR = new THREE.Mesh(new THREE.ConeGeometry(4, 7, 4), earMat);
      earR.position.set(5.5, 8.5, 0);
      earR.rotation.z = -0.35;
      cat.add(earR);

      // Glowing Emerald LED Eyes (Blinking capability)
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0x10b981 });
      const eyeL = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.8, 1), eyeMat);
      eyeL.position.set(-3.5, 1.2, 8);
      cat.add(eyeL);

      const eyeR = eyeL.clone();
      eyeR.position.x = 3.5;
      cat.add(eyeR);

      // Whisker Sensors
      const whiskerMat = new THREE.MeshBasicMaterial({ color: 0x94a3b8 });
      const whiskerGeo = new THREE.BoxGeometry(6, 0.4, 0.4);
      const wL = new THREE.Mesh(whiskerGeo, whiskerMat);
      wL.position.set(-7, -1.8, 6.5);
      wL.rotation.z = 0.15;
      cat.add(wL);

      const wR = wL.clone();
      wR.position.x = 7;
      wR.rotation.z = -0.15;
      cat.add(wR);

      // Mechanical Wagging Tail
      const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.5, 9, 8), earMat);
      tail.position.set(0, -6, -7);
      tail.rotation.x = -Math.PI / 3;
      cat.add(tail);

      return {
        mesh: cat,
        animate: (t, vx, vy) => {
          cat.rotation.z = Math.sin(t * 2.2) * 0.12 + (vx * 0.02);
          cat.rotation.y = (vx * 0.035);
          cat.rotation.x = -(vy * 0.025);
          cat.position.y = Math.sin(t * 3.2) * 4;

          // Ear twitches
          earL.rotation.z = 0.35 + Math.sin(t * 4) * 0.1;
          earR.rotation.z = -0.35 - Math.sin(t * 4) * 0.1;

          // Wagging tail
          tail.rotation.z = Math.sin(t * 6) * 0.4;

          // Natural eye blinking
          const blink = Math.sin(t * 1.5);
          if (blink > 0.96) {
            eyeL.scale.y = 0.15;
            eyeR.scale.y = 0.15;
          } else {
            eyeL.scale.y = 1;
            eyeR.scale.y = 1;
          }
        }
      };
    }

    // -------------------------------------------------------------
    // 4. NEURAL SPARK (Quantum Energy Core with Orbiting Electrons)
    // -------------------------------------------------------------
    function createNeuralSpark() {
      const spark = new THREE.Group();

      // Pulsing Quantum Core (PBR Cool Cobalt & Gold)
      const coreGeo = new THREE.IcosahedronGeometry(7, 2);
      const coreMat = pbrMat({
        color: 0x0284c7,
        emissive: 0x0369a1,
        emissiveIntensity: 0.55,
        metalness: 0.72,
        roughness: 0.12
      });
      const core = new THREE.Mesh(coreGeo, coreMat);
      core.castShadow = true;
      spark.add(core);

      // 3 Concentric Gyroscopic Wireframe Rings
      const ring1 = new THREE.Mesh(
        new THREE.TorusGeometry(14, 0.8, 8, 32),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true })
      );
      spark.add(ring1);

      const ring2 = new THREE.Mesh(
        new THREE.TorusGeometry(12, 0.8, 8, 32),
        new THREE.MeshBasicMaterial({ color: 0x94a3b8, wireframe: true })
      );
      spark.add(ring2);

      const ring3 = new THREE.Mesh(
        new THREE.TorusGeometry(16, 0.6, 8, 32),
        new THREE.MeshBasicMaterial({ color: 0xf59e0b, wireframe: true })
      );
      spark.add(ring3);

      // Orbiting Quantum Particle Electrons
      const pMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      const p1 = new THREE.Mesh(new THREE.SphereGeometry(2, 8, 8), pMat);
      spark.add(p1);

      const p2 = new THREE.Mesh(new THREE.SphereGeometry(1.6, 8, 8), pMat);
      spark.add(p2);

      return {
        mesh: spark,
        animate: (t) => {
          ring1.rotation.x += 0.04;
          ring1.rotation.y += 0.03;
          ring2.rotation.y += 0.05;
          ring2.rotation.z += 0.03;
          ring3.rotation.x -= 0.03;
          ring3.rotation.z += 0.04;

          // Quantum core pulsing
          const pulse = 1 + Math.sin(t * 5) * 0.15;
          core.scale.set(pulse, pulse, pulse);

          // Orbital electrons
          p1.position.x = Math.cos(t * 3.5) * 16;
          p1.position.y = Math.sin(t * 3.5) * 16;
          p1.position.z = Math.sin(t * 2) * 8;

          p2.position.x = Math.cos(-t * 4.2) * 14;
          p2.position.z = Math.sin(-t * 4.2) * 14;
          p2.position.y = Math.cos(t * 2.5) * 6;

          spark.position.y = Math.sin(t * 3) * 4;
        }
      };
    }

    // -------------------------------------------------------------
    // 5. MECHA BOT (Armored Tactical Robotics Unit)
    // -------------------------------------------------------------
    function createMechaBot() {
      const mecha = new THREE.Group();

      // Angular Chassis Head (PBR)
      const headGeo = new THREE.BoxGeometry(12, 11, 11);
      const headMat = pbrMat({
        color: 0x0f172a,
        metalness: 0.9,
        roughness: 0.22
      });
      const head = new THREE.Mesh(headGeo, headMat);
      head.castShadow = true;
      mecha.add(head);

      // Glowing Cobalt Visor Bar
      const visorGeo = new THREE.BoxGeometry(10.5, 2.8, 1.5);
      const visorMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
      const visor = new THREE.Mesh(visorGeo, visorMat);
      visor.position.set(0, 1.2, 5.8);
      mecha.add(visor);

      // Top Communication Antenna with Blinking Red Cap
      const antMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.9 });
      const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 6, 8), antMat);
      ant.position.set(-4.5, 8, 0);
      mecha.add(ant);

      const antCapMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
      const antCap = new THREE.Mesh(new THREE.SphereGeometry(1.6, 8, 8), antCapMat);
      antCap.position.set(-4.5, 11.5, 0);
      mecha.add(antCap);

      // Dual Shoulder Rocket Boosters
      const boostMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.8 });
      const flameMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

      const boostL = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 1.8, 7, 8), boostMat);
      boostL.position.set(-8, -1.5, 0);
      mecha.add(boostL);

      const flameL = new THREE.Mesh(new THREE.ConeGeometry(1.8, 5, 8), flameMat);
      flameL.position.set(-8, -6, 0);
      flameL.rotation.x = Math.PI;
      mecha.add(flameL);

      const boostR = boostL.clone();
      boostR.position.x = 8;
      mecha.add(boostR);

      const flameR = flameL.clone();
      flameR.position.x = 8;
      mecha.add(flameR);

      return {
        mesh: mecha,
        animate: (t, vx, vy) => {
          mecha.rotation.z = (vx * 0.02);
          mecha.rotation.y = (vx * 0.035);
          mecha.rotation.x = -(vy * 0.025);
          mecha.position.y = Math.sin(t * 3.2) * 4;

          // Visor scan oscillation
          visor.position.x = Math.sin(t * 4) * 1.5;

          // Antenna beacon pulse
          antCapMat.color.setHex(Math.sin(t * 8) > 0.2 ? 0xef4444 : 0x581c1c);

          // Booster flame flickering
          flameL.scale.y = 0.8 + Math.sin(t * 16) * 0.45;
          flameR.scale.y = 0.8 + Math.cos(t * 16) * 0.45;
        }
      };
    }

    // Trigger Acrobatic Trick / Flip
    function triggerTrick() {
      trickProgress = 1.0;
      phraseIndex = (phraseIndex + 1) % speechPhrases.length;
      showSpeech(speechPhrases[phraseIndex]);

      // Expand scanner ring wave
      scanRing.scale.set(1, 1, 1);
      scanRingMat.opacity = 0.85;
    }

    // Initialize Active Character
    buildCharacter(activeCharKey, false);

    // Theme adaptation for studio companion lighting
    function syncCompanionTheme(isLight) {
      if (fx) {
        fx.applyColorGrading(renderer, isLight);
        const newEnv = fx.createStudioEnvironment(renderer, isLight);
        if (newEnv) {
          if (compEnv && compEnv.dispose) compEnv.dispose();
          compEnv = newEnv;
          scene.environment = compEnv;
        }
      }
      if (scene.fog) scene.fog.color.setHex(isLight ? 0xf8fafc : 0x05080f);
      ambientLight.intensity = isLight ? 0.72 : 0.56;
      dirLight1.intensity = isLight ? 0.92 : 1.18;
      dirLight2.color.setHex(isLight ? 0x0284c7 : 0x38bdf8);
      dirLight2.intensity = isLight ? 0.48 : 0.85;
      pointLight.intensity = isLight ? 0.65 : 1.1;
      padMat.color.setHex(isLight ? 0xe2e8f0 : 0x0a0f1a);
      if (compBeam) {
        compBeam.material.uniforms.uColor.value.setHex(isLight ? 0x0284c7 : 0x38bdf8);
        compBeam.material.uniforms.uOpacity.value = isLight ? 0.045 : 0.08;
      }
    }
    syncCompanionTheme(isLightInit);
    window.addEventListener('portfolio-theme-change', (e) => {
      syncCompanionTheme(Boolean(e.detail && e.detail.isLight));
    });

    // Cursor coordinates tracked so neither companion nor bubble disturbs pointer
    let lastPtrX = -9999;
    let lastPtrY = -9999;

    // Exclusion Zone Helper (Never obstruct nav, modals, forms, buttons, or hero copy)
    function avoidContentZones(tx, ty) {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      let safeX = Math.min(Math.max(54, tx), vw - 54);
      let safeY = Math.min(Math.max(88, ty), vh - 90);

      // Companion stays calmly parked on quiet right side margin, never blocking content or modals
      if (isParked) {
        masterGroup.visible = false;
        return { x: Math.max(vw - 88, 64), y: 128 };
      }
      const modalOpen = document.querySelector('.landing-portal.is-open, .card-breakout-modal.active, .skill-modal-overlay.active, .case-modal-overlay.active, .cert-modal-overlay.active, .resume-modal-overlay.active, .hub-modal-overlay.active, .chatbot-drawer.open');
      masterGroup.visible = !modalOpen;

      // On compact screens, keep companion parked calmly in open lower-right corner above dock
      if (vw < 768) {
        return { x: vw - 54, y: Math.max(150, vh - 118) };
      }

      const blockers = document.querySelectorAll('.hero-col-left, .id-card-stage, form, .nav-container, .btn, .ai-hub-spotlight');
      for (let i = 0; i < blockers.length; i++) {
        const rect = blockers[i].getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) continue;
        if (safeX >= rect.left - 36 && safeX <= rect.right + 36 && safeY >= rect.top - 36 && safeY <= rect.bottom + 36) {
          // Shift horizontally toward clearest viewport margin
          const spaceRight = vw - rect.right;
          const spaceLeft = rect.left;
          if (spaceRight > 95) {
            safeX = rect.right + 52;
          } else if (spaceLeft > 95) {
            safeX = rect.left - 52;
          } else {
            safeX = vw - 58;
            safeY = Math.max(92, rect.top - 48);
          }
        }
      }

      safeX = Math.min(Math.max(48, safeX), vw - 48);
      safeY = Math.min(Math.max(88, safeY), vh - 86);
      return { x: safeX, y: safeY };
    }

    // Mouse Tracking (Peripheral Orbit — Keeps Safe Buffer Away From Cursor & Bubble)
    window.addEventListener('mousemove', (e) => {
      isUserActive = true;
      lastMoveTime = performance.now();

      const mx = e.clientX;
      const my = e.clientY;
      lastPtrX = mx;
      lastPtrY = my;

      // Right-margin companion position reacts gently to cursor & scroll section without stealing clicks
      const safeRightX = Math.max(vw - 88, 64);
      const scrollRatio = Math.min(1, window.scrollY / Math.max(document.documentElement.scrollHeight - vh, 1));
      const desiredY = Math.min(vh - 185, Math.max(110, 128 + scrollRatio * (vh - 340)));
      const offsetCursorY = lastPtrY > 0 ? Math.max(-32, Math.min(32, (lastPtrY - desiredY) * 0.08)) : 0;
      const safe = avoidContentZones(safeRightX, desiredY + offsetCursorY);
      targetX = safe.x;
      targetY = safe.y;
      anchorX = safe.x;
      anchorY = safe.y;
    }, { passive: true });

    // Touch Support
    window.addEventListener('touchmove', (e) => {
      if (e.touches && e.touches[0]) {
        isUserActive = true;
        lastMoveTime = performance.now();
        const touch = e.touches[0];
        const safe = avoidContentZones(touch.clientX + 54, touch.clientY - 56);
        targetX = safe.x;
        targetY = safe.y;
        anchorX = safe.x;
        anchorY = safe.y;
      }
    }, { passive: true });

    // Click Detection on Companion (Ignore interactive page controls so clicks never collide)
    window.addEventListener('pointerdown', (e) => {
      if (e.target && e.target.closest('a, button, input, textarea, select, label, .studio-card, .modal-overlay, .hub-modal-overlay, .resume-modal-overlay, .chatbot-drawer, .nav-container, .id-card-stage')) {
        return;
      }
      const dist = Math.hypot(e.clientX - currentX, e.clientY - currentY);
      if (dist < 62 && masterGroup.visible) {
        triggerTrick();
      }
    });

    // Reduced motion and background tab throttling
    const reducedMotionQuery = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
    let isTabHidden = document.hidden;
    let rafId = null;

    document.addEventListener('visibilitychange', () => {
      isTabHidden = document.hidden;
      if (!isTabHidden && !rafId) {
        renderLoop();
      }
    });

    // Animation & Physics Loop
    const clock = new THREE.Clock();

    function renderLoop() {
      if (isTabHidden) {
        rafId = null;
        return;
      }
      rafId = requestAnimationFrame(renderLoop);

      const isReducedMotion = reducedMotionQuery && reducedMotionQuery.matches;
      const elapsed = clock.getElapsedTime();
      const now = performance.now();
      const timeSinceMove = (now - lastMoveTime) / 1000;

      if (isReducedMotion) {
        const safeStatic = avoidContentZones(window.innerWidth - 72, 120);
        currentX = safeStatic.x;
        currentY = safeStatic.y;
        masterGroup.position.set(currentX, currentY, 0);
        renderer.render(scene, camera);
        return;
      }

      // Calm autonomous hover when user is idle
      if (timeSinceMove > 2.2) {
        isUserActive = false;
        const idleX = anchorX + Math.sin(elapsed * 0.65) * 42;
        const idleY = anchorY + Math.cos(elapsed * 0.75) * 28;
        const safeIdle = avoidContentZones(idleX, idleY);
        targetX = safeIdle.x;
        targetY = safeIdle.y;
      }

      // Smooth damped lerp motion
      const prevX = currentX;
      const prevY = currentY;

      currentX += (targetX - currentX) * 0.065;
      currentY += (targetY - currentY) * 0.065;

      velX = currentX - prevX;
      velY = currentY - prevY;

      masterGroup.position.set(currentX, currentY, 0);

      // Acrobatic Trick / Backflip handling
      if (trickProgress > 0) {
        trickProgress -= 0.035;
        characterHolder.rotation.x = (1 - trickProgress) * Math.PI * 2;
        characterHolder.rotation.z = Math.sin(trickProgress * Math.PI) * 0.8;
        if (trickProgress <= 0) {
          trickProgress = 0;
          characterHolder.rotation.x = 0;
          characterHolder.rotation.z = 0;
        }
      }

      // Scanner Wave expansion
      const waveCycle = (elapsed % 3.5) / 3.5;
      scanRing.scale.setScalar(1 + waveCycle * 2.2);
      scanRingMat.opacity = Math.max(0, 0.4 - waveCycle * 0.4);

      // Character-specific animation
      if (activeAnimator) {
        activeAnimator(elapsed, velX, velY, trickProgress > 0);
      }

      // Stardust Particle Trail
      if (Math.abs(velX) > 0.4 || Math.abs(velY) > 0.4 || !isUserActive) {
        trailPositions.unshift({
          x: currentX - (velX * 1.5) + (Math.random() - 0.5) * 6,
          y: currentY - (velY * 1.5) + (Math.random() - 0.5) * 6,
          alpha: 0.65
        });
        if (trailPositions.length > TRAIL_COUNT) trailPositions.pop();
      }

      trailParticles.forEach((p, idx) => {
        const data = trailPositions[idx];
        if (data && data.alpha > 0.05) {
          data.alpha *= 0.91;
          p.position.set(data.x, data.y, -10);
          p.scale.setScalar(data.alpha * 1.4);
          p.material.opacity = data.alpha;
          p.visible = true;
        } else {
          p.visible = false;
        }
      });

      // Update Speech Bubble Position (Left of Right-Edge Companion, Never Clips or Disturbs Pointer)
      if (bubbleEl && bubbleEl.classList.contains('visible')) {
        const bubbleW = bubbleEl.offsetWidth || 180;
        let bx = currentX - bubbleW - 56;
        if (bx < 16) bx = Math.min(window.innerWidth - bubbleW - 16, currentX - bubbleW / 2);
        let by = Math.min(window.innerHeight - 130, Math.max(76, currentY - 14));
        const pointerNearBubble = Math.hypot(lastPtrX - (bx + bubbleW / 2), lastPtrY - (by + 16)) < 95;
        if (pointerNearBubble) {
          bubbleEl.classList.remove('visible');
        }
        bubbleEl.style.transform = `translate(${bx}px, ${by}px)`;
      }

      // Smooth cursor eye/head look tracking
      if (!isReducedMotion && lastPtrX > 0 && trickProgress <= 0) {
        const dx = Math.max(-220, Math.min(220, lastPtrX - currentX));
        const dy = Math.max(-220, Math.min(220, lastPtrY - currentY));
        characterHolder.rotation.y = THREE.MathUtils.lerp(characterHolder.rotation.y, (dx / 220) * 0.48, 0.08);
        characterHolder.rotation.x = THREE.MathUtils.lerp(characterHolder.rotation.x, (dy / 220) * 0.34, 0.08);
      }

      renderer.render(scene, camera);
    }
    renderLoop();

    // Window Resize Handling
    window.addEventListener('resize', () => {
      width = window.innerWidth;
      height = window.innerHeight;
      camera.right = width;
      camera.bottom = height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    });

    // Scroll-aware reactive section cues
    let lastSectionId = '';
    window.addEventListener('scroll', () => {
      if (isParked || !masterGroup.visible) return;
      const secs = document.querySelectorAll('section[id]');
      let cur = '';
      secs.forEach(s => {
        const top = s.offsetTop - 160;
        if (window.scrollY >= top && window.scrollY < top + s.offsetHeight) cur = s.id;
      });
      if (cur && cur !== lastSectionId) {
        lastSectionId = cur;
        const notes = {
          skills: 'Try ticking steps to track progress.',
          projects: 'Portfolio #1 is live on Vercel.',
          'case-studies': 'Full ML reports shown inline.',
          certificates: 'Click any card to preview file.'
        };
        if (notes[cur]) showSpeech(notes[cur], 2600);
      }
    }, { passive: true });

    // Trigger burst of soft bokeh particles around companion
    function triggerBurst() {
      for (let i = 0; i < TRAIL_COUNT; i++) {
        const ang = (i / TRAIL_COUNT) * Math.PI * 2;
        trailPositions[i] = {
          x: currentX + Math.cos(ang) * 28,
          y: currentY + Math.sin(ang) * 28,
          alpha: 0.95
        };
      }
      scanRing.scale.set(1, 1, 1);
      scanRingMat.opacity = 0.95;
      showSpeech('Spark burst!', 1500);
    }

    // Companion Selector Dock Controller
    initCompanionDock(buildCharacter, {
      onFlip: () => triggerTrick(),
      onBurst: () => triggerBurst(),
      onTogglePark: (parkBtn) => {
        isParked = !isParked;
        masterGroup.visible = !isParked;
        if (parkBtn) {
          parkBtn.textContent = isParked ? 'Wake' : 'Park';
          parkBtn.classList.toggle('active', isParked);
        }
        if (bubbleEl && isParked) bubbleEl.classList.remove('visible');
      }
    });
  }

  let isParked = false;

  // Floating Companion Dock UI Controller
  function initCompanionDock(onSelectCharacter, actions = {}) {
    const dock = document.getElementById('companionDock');
    const toggleBtn = document.getElementById('dockToggleBtn');
    const menu = document.getElementById('dockMenu');
    const charButtons = document.querySelectorAll('.dock-char-btn');
    const flipAction = document.getElementById('compFlipActionBtn');
    const burstAction = document.getElementById('compBurstActionBtn');
    const parkAction = document.getElementById('compParkActionBtn');

    if (flipAction && actions.onFlip) {
      flipAction.addEventListener('click', (e) => { e.stopPropagation(); actions.onFlip(); });
    }
    if (burstAction && actions.onBurst) {
      burstAction.addEventListener('click', (e) => { e.stopPropagation(); actions.onBurst(); });
    }
    if (parkAction && actions.onTogglePark) {
      parkAction.addEventListener('click', (e) => { e.stopPropagation(); actions.onTogglePark(parkAction); });
    }

    if (!dock || !toggleBtn || !menu) return;

    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = menu.classList.contains('open');
      if (isOpen) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    function openMenu() {
      menu.classList.add('open');
      toggleBtn.setAttribute('aria-expanded', 'true');
    }

    function closeMenu() {
      menu.classList.remove('open');
      toggleBtn.setAttribute('aria-expanded', 'false');
    }

    document.addEventListener('click', (e) => {
      if (!dock.contains(e.target)) {
        closeMenu();
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu.classList.contains('open')) {
        closeMenu();
        toggleBtn.focus();
      }
    });

    charButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const charKey = btn.getAttribute('data-char');
        if (charKey) {
          onSelectCharacter(charKey, true);
          closeMenu();
        }
      });
    });
  }

  function updateDockUI(charKey) {
    const iconMap = {
      drone: 'D1',
      astronaut: 'A2',
      robocat: 'R3',
      spark: 'S4',
      mecha: 'M5'
    };

    const activeIcon = document.getElementById('activeCompanionIcon');
    if (activeIcon) {
      activeIcon.textContent = iconMap[charKey] || 'D1';
    }

    const charButtons = document.querySelectorAll('.dock-char-btn');
    charButtons.forEach(btn => {
      if (btn.getAttribute('data-char') === charKey) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
  }
})();
