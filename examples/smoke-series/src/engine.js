    /**
     * =========================================================================
     * 공통 3D 엔진 (흡연의 생화학 시리즈)
     * - 장면마다 3D 모형 그룹을 바꿔 보여 주는 구조 (EP.build가 그룹 5개를 돌려줌)
     * - 360° 구면 궤도 카메라 + 줌/패닝, 3D 좌표 → 화면 이름표 투영
     * =========================================================================
     */
    const state = {
      currentScene: 0,
      isPlaying: false,
      hasStarted: false,
      isMuted: false,
      sceneElapsedMs: 0,
      lastFrameTime: performance.now(),
      cam: {
        theta: 0, phi: 1.4, radius: 12, targetX: 0, targetY: 0, targetZ: 0,
        userThetaOffset: 0, userPhiOffset: 0,
        userZoomMult: 1.0, targetUserZoomMult: 1.0,
        userPanX: 0, userPanY: 0, targetUserPanX: 0, targetUserPanY: 0,
        dragMode: null, dragStartX: 0, dragStartY: 0,
        pinchStartDist: 0, pinchStartZoom: 1.0, pinchCenterX: 0, pinchCenterY: 0
      },
      phys: {},
      sceneTime: 0
    };

    const dom = {
      viewport: document.getElementById('viewportContainer'),
      threeContainer: document.getElementById('threeContainer'),
      spatialLabelsLayer: document.getElementById('spatialLabelsLayer'),
      startOverlay: document.getElementById('startOverlay'),
      startWithVoiceBtn: document.getElementById('startWithVoiceBtn'),
      startSilentBtn: document.getElementById('startSilentBtn'),
      resetCameraBtn: document.getElementById('resetCameraBtn'),
      zoomInBtn: document.getElementById('zoomInBtn'),
      zoomOutBtn: document.getElementById('zoomOutBtn'),
      zoomLevelLabel: document.getElementById('zoomLevelLabel'),
      hudResetViewBtn: document.getElementById('hudResetViewBtn'),
      muteToggleBtn: document.getElementById('muteToggleBtn'),
      iconSoundOn: document.getElementById('iconSoundOn'),
      iconSoundOff: document.getElementById('iconSoundOff'),
      muteBtnLabel: document.getElementById('muteBtnLabel'),
      ttsStatusText: document.getElementById('ttsStatusText'),
      ttsIndicatorDot: document.getElementById('ttsIndicatorDot'),
      sceneTabs: document.querySelectorAll('.scene-tab'),
      hudSceneNum: document.getElementById('hudSceneNum'),
      hudSceneTitle: document.getElementById('hudSceneTitle'),
      hudSubBadge: document.getElementById('hudSubBadge'),
      hudCameraInfo: document.getElementById('hudCameraInfo'),
      telemetryPhaseLabel: document.getElementById('telemetryPhaseLabel'),
      hudA: document.getElementById('hudA'),
      hudB: document.getElementById('hudB'),
      hudBBar: document.getElementById('hudBBar'),
      hudC: document.getElementById('hudC'),
      hudCBar: document.getElementById('hudCBar'),
      floatingCardTitle: document.getElementById('floatingCardTitle'),
      floatingCardBody: document.getElementById('floatingCardBody'),
      sceneLegend: document.getElementById('sceneLegend'),
      simulatorControls: document.getElementById('simulatorControls'),
      subtitleText: document.getElementById('subtitleText'),
      sceneProgressBar: document.getElementById('sceneProgressBar'),
      prevSceneBtn: document.getElementById('prevSceneBtn'),
      playPauseBtn: document.getElementById('playPauseBtn'),
      iconPlay: document.getElementById('iconPlay'),
      iconPause: document.getElementById('iconPause'),
      playPauseLabel: document.getElementById('playPauseLabel'),
      nextSceneBtn: document.getElementById('nextSceneBtn'),
      replayNarrationBtn: document.getElementById('replayNarrationBtn'),
      currentSceneCounter: document.getElementById('currentSceneCounter')
    };

    let scene3D, camera3D, renderer3D;
    let sceneGroups = [];
    let ambientStars = null;

    /* ---------- 3D 도우미 ---------- */
    function V(x, y, z) { return new THREE.Vector3(x, y, z); }
    function stdMat(color, o = {}) {
      return new THREE.MeshStandardMaterial(Object.assign({
        color, emissive: color, emissiveIntensity: 0.25, roughness: 0.4, metalness: 0.1
      }, o));
    }
    function glassMat(color, opacity = 0.2, o = {}) {
      return new THREE.MeshPhysicalMaterial(Object.assign({
        color, emissive: color, emissiveIntensity: 0.12, roughness: 0.25, clearcoat: 0.6,
        transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide
      }, o));
    }
    function basic(color, opacity = 1) {
      return new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity });
    }
    function sphere(r, material, seg = 20) { return new THREE.Mesh(new THREE.SphereGeometry(r, seg, seg), material); }
    function curve(pts) { return new THREE.CatmullRomCurve3(pts.map(p => Array.isArray(p) ? V(p[0], p[1], p[2]) : p)); }
    function tube(c, r, material, seg = 64) { return new THREE.Mesh(new THREE.TubeGeometry(c, seg, r, 12, false), material); }
    function cyl(rt, rb, h, material, seg = 20, open = false) { return new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg, 1, open), material); }
    function lerpTo(cur, target, dt, rate = 0.004) { return cur + (target - cur) * (1 - Math.exp(-dt * rate)); }
    function clamp01(x) { return Math.max(0, Math.min(1, x)); }

    /* 곡선을 따라 흐르는 입자 묶음 */
    function makeFlow(parent, crv, count, r, color, speed, o = {}) {
      const geo = new THREE.SphereGeometry(r, 10, 10);
      const material = o.material || basic(color, o.opacity || 1);
      const arr = [];
      for (let i = 0; i < count; i++) {
        const m = new THREE.Mesh(geo, material);
        if (o.squash) m.scale.set(1, 0.45, 1);
        parent.add(m);
        arr.push({ mesh: m, t: (i / count + Math.random() * 0.02) % 1, speed: speed * (0.8 + Math.random() * 0.4), curve: crv, jitter: V((Math.random() - .5) * (o.spread || 0), (Math.random() - .5) * (o.spread || 0), (Math.random() - .5) * (o.spread || 0)) });
      }
      return arr;
    }
    function stepFlow(arr, dt, mult = 1, from = 0, to = 1) {
      arr.forEach(p => {
        p.t += (dt / 1000) * p.speed * mult;
        if (p.t > 1) p.t -= 1;
        if (p.t < 0) p.t += 1;
        const u = from + (to - from) * p.t;
        p.mesh.position.copy(p.curve.getPointAt(Math.min(1, Math.max(0, u)))).add(p.jitter);
      });
    }

    function initThree3D() {
      const rect = dom.viewport.getBoundingClientRect();
      const width = rect.width || 960;
      const height = rect.height || 540;

      scene3D = new THREE.Scene();
      scene3D.fog = new THREE.FogExp2(0x050508, 0.03);
      camera3D = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);

      renderer3D = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
      renderer3D.setSize(width, height);
      renderer3D.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer3D.toneMapping = THREE.ACESFilmicToneMapping;
      renderer3D.toneMappingExposure = 1.15;
      renderer3D.setClearColor(0x050508);
      dom.threeContainer.appendChild(renderer3D.domElement);

      scene3D.add(new THREE.AmbientLight(0x2a2438, 1.5));
      const key = new THREE.DirectionalLight(0xfff1dc, 1.6); key.position.set(6, 9, 8); scene3D.add(key);
      const rim = new THREE.DirectionalLight(0xf59e0b, 0.9); rim.position.set(-7, 4, -8); scene3D.add(rim);
      const fill = new THREE.DirectionalLight(0x38bdf8, 0.5); fill.position.set(0, -8, 4); scene3D.add(fill);

      const grid = new THREE.Group();
      grid.position.y = -3.9;
      [2.4, 3.8, 5.2].forEach((r, i) => {
        const ring = new THREE.Mesh(new THREE.RingGeometry(r - 0.02, r + 0.02, 64),
          new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.18 - i * 0.04, side: THREE.DoubleSide }));
        ring.rotation.x = -Math.PI / 2;
        grid.add(ring);
      });
      scene3D.add(grid);

      const n = 260, g = new THREE.BufferGeometry(), pos = new Float32Array(n * 3);
      for (let i = 0; i < n * 3; i++) pos[i] = (Math.random() - 0.5) * 22;
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      ambientStars = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xfcd34d, size: 0.06, transparent: true, opacity: 0.35 }));
      scene3D.add(ambientStars);

      sceneGroups = EP.build(scene3D);
      sceneGroups.forEach((g, i) => { g.userData.k = i === 0 ? 1 : 0; g.visible = i === 0; scene3D.add(g); });
      initSpatialLabels();
      window.addEventListener('resize', onViewportResize);
    }

    function onViewportResize() {
      if (!renderer3D || !camera3D) return;
      const rect = dom.viewport.getBoundingClientRect();
      const width = rect.width || 960;
      const height = rect.height || 540;
      camera3D.aspect = width / height;
      camera3D.updateProjectionMatrix();
      renderer3D.setSize(width, height);
    }
