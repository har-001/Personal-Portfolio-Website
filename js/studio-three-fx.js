/**
 * Shared Three.js Studio Rendering & PBR Effects Pipeline
 * Provides Procedural HDRI Environment Lighting, Real-Time Planar Floor Reflections,
 * Volumetric Light Cones, Radial Bokeh Sprite Particles, and ACES Filmic Color Grading.
 */
(function (global) {
  'use strict';

  function applyColorGrading(renderer, isLight) {
    if (!renderer || typeof THREE === 'undefined') return;
    if ('ACESFilmicToneMapping' in THREE) {
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = isLight ? 0.96 : 0.88;
    }
    if ('sRGBEncoding' in THREE) {
      renderer.outputEncoding = THREE.sRGBEncoding;
    }
    if (renderer.shadowMap) {
      renderer.shadowMap.enabled = true;
      if ('PCFSoftShadowMap' in THREE) {
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      }
    }
  }

  function createStudioEnvironment(renderer, isLight) {
    if (!renderer || typeof THREE === 'undefined' || typeof THREE.PMREMGenerator !== 'function') {
      return null;
    }
    try {
      const pmrem = new THREE.PMREMGenerator(renderer);
      pmrem.compileEquirectangularShader();

      const envScene = new THREE.Scene();
      envScene.background = new THREE.Color(isLight ? 0xe6edf5 : 0x04070e);

      // Sculpted anisotropic-style studio softboxes so metallic hardware gleams sharply without washing out printed plates
      const topPanel = new THREE.Mesh(
        new THREE.PlaneGeometry(10, 3.2),
        new THREE.MeshBasicMaterial({
          color: isLight ? 0xffffff : 0xfffaf0,
          side: THREE.DoubleSide
        })
      );
      topPanel.position.set(0, 9.5, 1.5);
      topPanel.rotation.x = Math.PI / 2;
      envScene.add(topPanel);

      const warmKeyPanel = new THREE.Mesh(
        new THREE.PlaneGeometry(4.2, 8.5),
        new THREE.MeshBasicMaterial({
          color: isLight ? 0xf8fafc : 0xfbbf24,
          side: THREE.DoubleSide
        })
      );
      warmKeyPanel.position.set(10, 3.5, 4.5);
      warmKeyPanel.lookAt(0, 0, 0);
      envScene.add(warmKeyPanel);

      const rimPanel = new THREE.Mesh(
        new THREE.PlaneGeometry(3.2, 8.0),
        new THREE.MeshBasicMaterial({
          color: isLight ? 0x0284c7 : 0x1d4ed8,
          side: THREE.DoubleSide
        })
      );
      rimPanel.position.set(-10.5, 3, -4.5);
      rimPanel.lookAt(0, 0, 0);
      envScene.add(rimPanel);

      const floorPanel = new THREE.Mesh(
        new THREE.PlaneGeometry(24, 24),
        new THREE.MeshBasicMaterial({
          color: isLight ? 0xdbe4ef : 0x060a12,
          side: THREE.DoubleSide
        })
      );
      floorPanel.position.set(0, -8, 0);
      floorPanel.rotation.x = -Math.PI / 2;
      envScene.add(floorPanel);

      const target = pmrem.fromScene(envScene, 0.032);
      pmrem.dispose();
      topPanel.geometry.dispose();
      warmKeyPanel.geometry.dispose();
      rimPanel.geometry.dispose();
      floorPanel.geometry.dispose();
      return target.texture;
    } catch (e) {
      return null;
    }
  }

  function createSoftSpriteTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(32, 32, 1, 32, 32, 31);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.28, 'rgba(224, 242, 254, 0.78)');
    grad.addColorStop(0.65, 'rgba(56, 189, 248, 0.22)');
    grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }

  function createVolumetricCone(options = {}) {
    const radiusTop = options.radiusTop || 0.22;
    const radiusBot = options.radiusBot || 1.75;
    const height = options.height || 3.4;
    const colorHex = options.color || 0x38bdf8;
    const opacity = options.opacity !== undefined ? options.opacity : 0.14;

    const geo = new THREE.CylinderGeometry(radiusTop, radiusBot, height, 36, 1, true);
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        uColor: { value: new THREE.Color(colorHex) },
        uOpacity: { value: opacity }
      },
      vertexShader: [
        'varying vec2 vUv;',
        'varying vec3 vNormalView;',
        'varying vec3 vViewPos;',
        'void main() {',
        '  vUv = uv;',
        '  vec4 mv = modelViewMatrix * vec4(position, 1.0);',
        '  vViewPos = -mv.xyz;',
        '  vNormalView = normalize(normalMatrix * normal);',
        '  gl_Position = projectionMatrix * mv;',
        '}'
      ].join('\n'),
      fragmentShader: [
        'uniform vec3 uColor;',
        'uniform float uOpacity;',
        'varying vec2 vUv;',
        'varying vec3 vNormalView;',
        'varying vec3 vViewPos;',
        'void main() {',
        '  float verticalFade = smoothstep(0.0, 0.55, vUv.y) * smoothstep(1.0, 0.72, vUv.y);',
        '  float rim = pow(abs(dot(normalize(vNormalView), normalize(vViewPos))), 1.35);',
        '  float alpha = verticalFade * rim * uOpacity;',
        '  gl_FragColor = vec4(uColor, alpha);',
        '}'
      ].join('\n')
    });

    const mesh = new THREE.Mesh(geo, mat);
    mesh.renderOrder = 2;
    return { mesh, material: mat };
  }

  /**
   * Real-time Planar Mirror Floor using a virtual reflected camera + WebGLRenderTarget.
   * Overlays a ShadowMaterial plane directly on top to combine soft shadows with crisp reflections.
   */
  function createPlanarMirrorFloor(renderer, camera, options = {}) {
    const floorY = options.floorY !== undefined ? options.floorY : -1.36;
    const radius = options.radius || 2.1;
    const resSize = options.resolution || 256;
    const isLight = Boolean(options.isLight);
    let frameSkip = 0;

    const mirrorRT = new THREE.WebGLRenderTarget(resSize, resSize, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat
    });

    const mirrorCam = camera.clone();
    const biasMatrix = new THREE.Matrix4().set(
      0.5, 0.0, 0.0, 0.5,
      0.0, 0.5, 0.0, 0.5,
      0.0, 0.0, 0.5, 0.5,
      0.0, 0.0, 0.0, 1.0
    );
    const textureMatrix = new THREE.Matrix4();
    const lookTarget = options.lookTarget || new THREE.Vector3(0, -0.05, 0);

    const mirrorGeo = new THREE.CircleGeometry(radius, 64);
    const mirrorMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        tDiffuse: { value: mirrorRT.texture },
        uTexMatrix: { value: textureMatrix },
        uBaseColor: { value: new THREE.Color(isLight ? 0xe2e8f0 : 0x070b14) },
        uReflectStrength: { value: isLight ? 0.26 : 0.34 },
        uBaseAlpha: { value: isLight ? 0.16 : 0.28 }
      },
      vertexShader: [
        'uniform mat4 uTexMatrix;',
        'varying vec4 vProjUv;',
        'varying vec2 vUv;',
        'void main() {',
        '  vUv = uv;',
        '  vProjUv = uTexMatrix * modelMatrix * vec4(position, 1.0);',
        '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
        '}'
      ].join('\n'),
      fragmentShader: [
        'uniform sampler2D tDiffuse;',
        'uniform vec3 uBaseColor;',
        'uniform float uReflectStrength;',
        'uniform float uBaseAlpha;',
        'varying vec4 vProjUv;',
        'varying vec2 vUv;',
        'void main() {',
        '  float dist = length(vUv - vec2(0.5)) * 2.0;',
        '  float radialFade = smoothstep(1.0, 0.18, dist);',
        '  vec2 proj = vProjUv.xy / max(vProjUv.w, 0.0001);',
        '  vec4 refl = texture2D(tDiffuse, proj);',
        '  vec3 col = mix(uBaseColor, refl.rgb, clamp(refl.a * 0.85, 0.0, 0.85));',
        '  float alpha = radialFade * (uBaseAlpha * 0.65 + refl.a * uReflectStrength);',
        '  gl_FragColor = vec4(col, alpha);',
        '}'
      ].join('\n')
    });

    const floorMesh = new THREE.Mesh(mirrorGeo, mirrorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = floorY;

    const shadowGeo = new THREE.CircleGeometry(radius, 48);
    const shadowMat = new THREE.ShadowMaterial({
      opacity: isLight ? 0.18 : 0.42
    });
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.y = floorY + 0.004;
    shadowMesh.receiveShadow = true;

    function updateReflection(activeScene, mainCam, hideObjects = [], force = false) {
      if (!force && (frameSkip++ % 2 !== 0)) return;
      floorMesh.visible = false;
      shadowMesh.visible = false;
      hideObjects.forEach((o) => { if (o) o.visible = false; });

      mirrorCam.fov = mainCam.fov;
      mirrorCam.aspect = mainCam.aspect;
      mirrorCam.near = mainCam.near;
      mirrorCam.far = mainCam.far;
      mirrorCam.position.set(
        mainCam.position.x,
        2 * floorY - mainCam.position.y,
        mainCam.position.z
      );
      mirrorCam.up.set(0, 1, 0);
      mirrorCam.lookAt(lookTarget.x, 2 * floorY - lookTarget.y, lookTarget.z);
      mirrorCam.updateMatrixWorld();
      mirrorCam.updateProjectionMatrix();

      textureMatrix.copy(biasMatrix);
      textureMatrix.multiply(mirrorCam.projectionMatrix);
      textureMatrix.multiply(mirrorCam.matrixWorldInverse);

      const prevTarget = renderer.getRenderTarget();
      renderer.setRenderTarget(mirrorRT);
      renderer.clear();
      renderer.render(activeScene, mirrorCam);
      renderer.setRenderTarget(prevTarget);

      hideObjects.forEach((o) => { if (o) o.visible = true; });
      floorMesh.visible = true;
      shadowMesh.visible = true;
    }

    function syncTheme(lightMode) {
      mirrorMat.uniforms.uBaseColor.value.setHex(lightMode ? 0xe2e8f0 : 0x070b14);
      mirrorMat.uniforms.uReflectStrength.value = lightMode ? 0.26 : 0.34;
      mirrorMat.uniforms.uBaseAlpha.value = lightMode ? 0.16 : 0.28;
      shadowMat.opacity = lightMode ? 0.20 : 0.46;
    }

    return { floorMesh, shadowMesh, updateReflection, syncTheme, mirrorMat };
  }

  global.PortfolioStudioFX = {
    applyColorGrading,
    createStudioEnvironment,
    createSoftSpriteTexture,
    createVolumetricCone,
    createPlanarMirrorFloor
  };
})(window);
