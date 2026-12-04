    /* =========================================================================
     * 1편 3D 모형과 물리
     * ========================================================================= */
    const EP = (() => {
      const M = {};
      const P = state.phys;
      Object.assign(P, { breath: 0, isInhale: false, nic: 0, brainNic: 0, dopa: 0.1, open: 0, desens: 0, craving: 0, phase: 'READY' });
      const SIM = { preset: 'naive', simMin: 0, nic: 0, dopaSpike: 0, recTarget: 10, sens: 1 };

      /* ---------- (0) 담배와 기도 나무 ---------- */
      function buildAirway() {
        const g = new THREE.Group();
        g.userData.scenes = [0];

        // 담배
        const cig = new THREE.Group();
        cig.position.set(-2.9, 4.1, 1.4);
        cig.rotation.z = -0.95;
        const body = cyl(0.13, 0.13, 1.7, stdMat(0xf1f5f9, { emissiveIntensity: 0.05, roughness: 0.8 }));
        const filt = cyl(0.135, 0.135, 0.55, stdMat(0xd97706, { emissiveIntensity: 0.1, roughness: 0.9 }));
        filt.position.y = 1.1;
        M.ember = sphere(0.15, new THREE.MeshBasicMaterial({ color: 0xff7a1a }));
        M.ember.position.y = -0.88;
        M.emberLight = new THREE.PointLight(0xff7a1a, 1.4, 4);
        M.emberLight.position.y = -0.95;
        cig.add(body, filt, M.ember, M.emberLight);
        g.add(cig);
        cig.updateMatrix();
        const tip = V(0, -0.88, 0).applyMatrix4(cig.matrix);
        const filterEnd = V(0, 1.35, 0).applyMatrix4(cig.matrix);

        // 기관 + 연골 고리
        const airMat = stdMat(0xfda4af, { emissiveIntensity: 0.18, transparent: true, opacity: 0.55 });
        const trachea = curve([[0, 4.1, 0.25], [0, 3.2, 0.05], [0, 2.0, 0], [0, 1.0, 0]]);
        g.add(tube(trachea, 0.24, airMat));
        for (let i = 0; i < 9; i++) {
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.035, 8, 24), stdMat(0xf8fafc, { emissiveIntensity: 0.12 }));
          const p = trachea.getPointAt(0.12 + i * 0.09);
          ring.position.copy(p);
          ring.rotation.x = Math.PI / 2;
          g.add(ring);
        }
        // 섬모 (기관 안쪽 작은 털)
        M.cilia = [];
        const ciliaMat = stdMat(0x7dd3fc, { emissiveIntensity: 0.5 });
        for (let i = 0; i < 40; i++) {
          const c = cyl(0.008, 0.012, 0.14, ciliaMat, 5);
          const p = trachea.getPointAt(0.1 + (i % 20) * 0.04);
          const a = (i < 20 ? 0.6 : -2.4) + (i % 5) * 0.2;
          c.position.set(p.x + Math.cos(a) * 0.2, p.y, p.z + Math.sin(a) * 0.2);
          c.userData.a = a;
          c.userData.i = i;
          g.add(c);
          M.cilia.push(c);
        }

        // 기관지와 허파꽈리 송이 (2단 분지 → 말단 8개)
        const lungMat = glassMat(0xfb7185, 0.12);
        M.lungs = [];
        [-1, 1].forEach(s => {
          const lung = sphere(1, lungMat, 28);
          lung.scale.set(1.25, 2.0, 1.0);
          lung.position.set(s * 1.6, -0.4, 0);
          g.add(lung);
          M.lungs.push(lung);
        });
        const terminals = [];
        const alvMat = glassMat(0x7dd3fc, 0.45, { emissiveIntensity: 0.35 });
        M.alvMat = alvMat;
        [-1, 1].forEach(s => {
          const b1 = V(s * 1.1, 0.25, 0);
          g.add(tube(curve([V(0, 1.0, 0), V(s * 0.5, 0.75, 0), b1]), 0.16, airMat, 32));
          [-1, 1].forEach(u => {
            const b2 = V(s * (1.1 + 0.55), -0.65 + u * 0.15, u * 0.35);
            g.add(tube(curve([b1, V(s * 1.4, -0.15, u * 0.15), b2]), 0.1, airMat, 24));
            [-1, 1].forEach(w => {
              const end = V(b2.x + s * 0.35 * (w > 0 ? 1 : 0.2), b2.y - 0.75 - (w > 0 ? 0.2 : 0), b2.z + w * 0.3);
              g.add(tube(curve([b2, V((b2.x + end.x) / 2, (b2.y + end.y) / 2, (b2.z + end.z) / 2), end]), 0.06, airMat, 16));
              for (let k = 0; k < 7; k++) {
                const a = sphere(0.15, alvMat, 12);
                a.position.set(end.x + (Math.random() - .5) * 0.38, end.y + (Math.random() - .5) * 0.38, end.z + (Math.random() - .5) * 0.38);
                g.add(a);
              }
              terminals.push({ b1, b2, end });
            });
          });
        });

        // 연기 경로: 담배 → 입 → 기관 → 말단
        M.smoke = []; M.nicFlow = []; M.coFlow = [];
        terminals.forEach(tm => {
          const c = curve([tip, filterEnd, V(-0.9, 4.75, 0.8), V(0, 4.3, 0.3), V(0, 3.0, 0.05), V(0, 1.0, 0), tm.b1, tm.b2, tm.end]);
          M.smoke.push(...makeFlow(g, c, 9, 0.06, 0x9ca3af, 0.11, { opacity: 0.55, spread: 0.12 }));
          M.nicFlow.push(...makeFlow(g, c, 3, 0.075, 0xfbbf24, 0.12, { spread: 0.08 }));
          M.coFlow.push(...makeFlow(g, c, 3, 0.045, 0xe5e7eb, 0.14, { spread: 0.1 }));
        });
        // 담배 끝에서 피어오르는 연기
        M.wisp = makeFlow(g, curve([tip, V(tip.x - 0.3, tip.y + 0.8, tip.z), V(tip.x + 0.2, tip.y + 1.8, tip.z - 0.2)]), 14, 0.07, 0x6b7280, 0.18, { opacity: 0.35, spread: 0.25 });
        M.tipPos = tip;
        return g;
      }

      /* ---------- (1) 허파꽈리 → 모세혈관 → 좌심장 → 뇌 ---------- */
      function buildRoute() {
        const g = new THREE.Group();
        g.userData.scenes = [1];
        const C = V(-2.6, -0.6, 0);
        M.alvCenter = C;
        const alv = sphere(1.5, glassMat(0x7dd3fc, 0.2, { emissiveIntensity: 0.25 }), 36);
        alv.position.copy(C);
        g.add(alv);
        // 막 표면 점(지질막 느낌)
        const dotGeo = new THREE.SphereGeometry(0.035, 6, 6), dotMat = basic(0xbae6fd, 0.7);
        for (let i = 0; i < 160; i++) {
          const v = V(Math.random() - .5, Math.random() - .5, Math.random() - .5).normalize().multiplyScalar(1.5);
          const d = new THREE.Mesh(dotGeo, dotMat); d.position.copy(C).add(v); g.add(d);
        }
        // 혈관 경로
        const pts = [];
        for (let i = 0; i <= 8; i++) {
          const a = -2.5 + i * 0.36;
          pts.push(V(C.x + Math.cos(a) * 1.68, C.y + Math.sin(a) * 1.68, 0.45 + Math.sin(i) * 0.1));
        }
        pts.push(V(-0.4, 0.5, 0.3), V(0.6, -0.1, 0.1), V(1.25, -0.6, 0), V(1.6, 0.6, 0), V(1.7, 1.8, 0), V(2.0, 2.7, 0), V(2.5, 3.3, 0));
        const route = curve(pts);
        M.route = route;
        g.add(tube(route, 0.12, stdMat(0xdc2626, { emissiveIntensity: 0.25, transparent: true, opacity: 0.55 }), 160));
        // 심장
        M.heart = new THREE.Group();
        M.heart.position.set(1.15, -0.55, 0);
        M.heartMat = stdMat(0xe11d48, { emissiveIntensity: 0.4 });
        const h1 = sphere(0.5, M.heartMat), h2 = sphere(0.45, M.heartMat);
        h1.position.set(-0.2, 0.15, 0); h2.position.set(0.25, 0.15, 0);
        const apex = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.9, 20), M.heartMat);
        apex.rotation.z = Math.PI; apex.position.y = -0.45;
        M.heart.add(h1, h2, apex);
        g.add(M.heart);
        // 뇌
        M.brainMat = glassMat(0xf9a8d4, 0.35, { emissiveIntensity: 0.2 });
        const brain = sphere(1, M.brainMat, 32);
        brain.scale.set(1.35, 0.95, 1.1);
        brain.position.set(2.9, 3.9, 0);
        g.add(brain);
        const fold = new THREE.Mesh(new THREE.TorusKnotGeometry(0.7, 0.05, 120, 8, 3, 7), basic(0xfbcfe8, 0.35));
        fold.position.copy(brain.position); fold.scale.set(1.2, 0.8, 0.9);
        g.add(fold);
        M.brainPos = brain.position;
        // 적혈구
        M.rbc = makeFlow(g, route, 26, 0.09, 0xef4444, 0.06, { squash: true, spread: 0.05 });
        // 니코틴: 비이온형(통과), 이온형(되튐)
        M.union = [];
        for (let i = 0; i < 14; i++) {
          const m = sphere(0.08, new THREE.MeshBasicMaterial({ color: 0xfbbf24 }), 10);
          g.add(m);
          M.union.push({ mesh: m, u: Math.random() * 1.3, dir: V(Math.random() - .5, Math.random() - .5, Math.random() * .3).normalize(), entry: 0.05 + Math.random() * 0.25 });
        }
        M.ion = [];
        for (let i = 0; i < 8; i++) {
          const m = sphere(0.075, new THREE.MeshBasicMaterial({ color: 0xa78bfa }), 10);
          g.add(m);
          M.ion.push({ mesh: m, ph: Math.random() * 6, dir: V(Math.random() - .5, Math.random() - .5, Math.random() - .5).normalize() });
        }
        return g;
      }

      /* ---------- (2) α4β2 수용체 5량체와 세포막 ---------- */
      function buildMembrane(parent, w, d, y = 0, hr = 0.11) {
        const n = Math.round(w * 2.6) * Math.round(d * 2.6) * 2;
        const geo = new THREE.SphereGeometry(hr, 8, 8);
        const im = new THREE.InstancedMesh(geo, stdMat(0x64748b, { emissiveIntensity: 0.12, roughness: 0.6 }), n);
        const o = new THREE.Object3D();
        let k = 0;
        for (let x = 0; x < Math.round(w * 2.6); x++) for (let z = 0; z < Math.round(d * 2.6); z++) for (let s = 0; s < 2; s++) {
          o.position.set(-w / 2 + x / 2.6, y + (s ? 0.42 : -0.42), -d / 2 + z / 2.6);
          o.updateMatrix(); im.setMatrixAt(k++, o.matrix);
        }
        parent.add(im);
        const core = new THREE.Mesh(new THREE.BoxGeometry(w, 0.62, d), glassMat(0xfde68a, 0.12));
        core.position.y = y;
        parent.add(core);
        return core;
      }

      function makePentamer(scale = 1) {
        const grp = new THREE.Group();
        const subs = [];
        const order = ['a', 'b', 'a', 'b', 'b'];
        order.forEach((t, k) => {
          const pivot = new THREE.Group();
          const a = k * Math.PI * 2 / 5;
          pivot.rotation.y = -a;
          const m = cyl(0.3 * scale, 0.36 * scale, 2.3 * scale, stdMat(t === 'a' ? 0xf59e0b : 0x38bdf8, { emissiveIntensity: 0.3, roughness: 0.35 }), 18);
          m.position.x = 0.5 * scale;
          pivot.add(m);
          grp.add(pivot);
          subs.push({ pivot, mesh: m, type: t });
        });
        return { grp, subs };
      }

      function buildReceptor() {
        const g = new THREE.Group();
        g.userData.scenes = [2];
        M.memCore = buildMembrane(g, 7, 4.4);
        const r = makePentamer(1);
        M.rec = r;
        g.add(r.grp);
        // 결합 자리 (α–β 경계 두 곳)
        M.sites = [0.5, 2.5].map(k => {
          const a = (k * Math.PI * 2) / 5 + Math.PI / 5;
          return V(Math.cos(a) * 0.85, 1.05, -Math.sin(a) * 0.85);
        });
        M.nicMol = M.sites.map((s, i) => {
          const mol = new THREE.Group();
          const ringMat = stdMat(0xfbbf24, { emissiveIntensity: 0.9 });
          const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.045, 8, 6), ringMat);
          const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.045, 8, 5), ringMat);
          r2.position.set(0.3, 0.05, 0); r2.rotation.y = 1.0;
          mol.add(r1, r2);
          g.add(mol);
          return { mol, site: s, start: V(s.x * 3.2 + (i ? 1 : -1), 3.4, s.z * 2.5) };
        });
        // 이온
        M.ions = [];
        for (let i = 0; i < 22; i++) {
          const ca = i % 4 === 0;
          const m = sphere(ca ? 0.1 : 0.08, new THREE.MeshBasicMaterial({ color: ca ? 0x34d399 : 0x7dd3fc }), 10);
          g.add(m);
          M.ions.push({ mesh: m, t: Math.random(), ox: (Math.random() - .5) * 3.5, oz: (Math.random() - .5) * 2.5, sp: 0.35 + Math.random() * 0.3 });
        }
        M.depolLight = new THREE.PointLight(0x38bdf8, 0, 6);
        M.depolLight.position.set(0, -1.2, 0);
        g.add(M.depolLight);
        return g;
      }

      /* ---------- (3) 중간변연 도파민 경로 + 시냅스 ---------- */
      function buildReward() {
        const g = new THREE.Group();
        g.userData.scenes = [3];
        const bc = V(-2.2, 0.4, 0);
        const brain = sphere(1, glassMat(0xf9a8d4, 0.16, { emissiveIntensity: 0.15 }), 36);
        brain.scale.set(2.1, 1.55, 1.6); brain.position.copy(bc);
        g.add(brain);
        const stem = cyl(0.3, 0.22, 1.6, glassMat(0xf9a8d4, 0.25));
        stem.position.set(-1.5, -1.3, 0); stem.rotation.z = 0.25;
        g.add(stem);
        M.vta = sphere(0.24, stdMat(0xf59e0b, { emissiveIntensity: 0.8 }));
        M.vta.position.set(-1.7, -0.45, 0);
        M.nac = sphere(0.28, stdMat(0xf43f5e, { emissiveIntensity: 0.6 }));
        M.nac.position.set(-3.2, 0.25, 0.55);
        g.add(M.vta, M.nac);
        const path = curve([M.vta.position, V(-2.2, -0.25, 0.4), V(-2.8, 0.0, 0.6), M.nac.position]);
        M.pathMat = stdMat(0xfbbf24, { emissiveIntensity: 0.5, transparent: true, opacity: 0.8 });
        g.add(tube(path, 0.06, M.pathMat, 40));
        M.apPulses = makeFlow(g, path, 6, 0.09, 0xfef08a, 0.6);
        // 시냅스 확대
        const sx = 2.4;
        const link = new THREE.Line(new THREE.BufferGeometry().setFromPoints([M.nac.position, V(sx - 1.1, 1.3, 0)]),
          new THREE.LineDashedMaterial({ color: 0xfda4af, dashSize: 0.15, gapSize: 0.1, transparent: true, opacity: 0.7 }));
        link.computeLineDistances();
        g.add(link);
        const pre = sphere(1, stdMat(0xfbbf24, { emissiveIntensity: 0.12, transparent: true, opacity: 0.5 }), 32);
        pre.scale.set(1.05, 0.75, 0.9); pre.position.set(sx, 1.25, 0);
        const axon = cyl(0.22, 0.22, 1.6, stdMat(0xfbbf24, { emissiveIntensity: 0.12, transparent: true, opacity: 0.5 }));
        axon.position.set(sx, 2.6, 0);
        const post = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.5, 1.8), stdMat(0xf43f5e, { emissiveIntensity: 0.12, transparent: true, opacity: 0.55 }));
        post.position.set(sx, -0.75, 0);
        g.add(pre, axon, post);
        M.ves = [];
        for (let i = 0; i < 9; i++) {
          const v = sphere(0.13, glassMat(0xfde68a, 0.6, { emissiveIntensity: 0.6 }), 12);
          v.position.set(sx + (Math.random() - .5) * 1.2, 1.15 + Math.random() * 0.35, (Math.random() - .5) * 0.8);
          g.add(v); M.ves.push(v);
        }
        M.dRec = [];
        for (let i = 0; i < 7; i++) {
          const rr = cyl(0.07, 0.07, 0.25, stdMat(0xfda4af, { emissiveIntensity: 0.3 }), 8);
          rr.position.set(sx - 1.05 + i * 0.35, -0.38, (i % 2 ? 0.3 : -0.25));
          g.add(rr); M.dRec.push(rr);
        }
        M.da = [];
        for (let i = 0; i < 40; i++) {
          const m = sphere(0.045, new THREE.MeshBasicMaterial({ color: 0xfef08a }), 6);
          g.add(m);
          M.da.push({ mesh: m, t: Math.random(), x: sx + (Math.random() - .5) * 1.5, z: (Math.random() - .5) * 1.0, sp: 0.5 + Math.random() * 0.6 });
        }
        M.sx = sx;
        return g;
      }

      /* ---------- (4) 시뮬레이터: 수용체 밭 ---------- */
      function buildSim() {
        const g = new THREE.Group();
        g.userData.scenes = [4];
        buildMembrane(g, 8, 5, -0.4, 0.08);
        M.field = [];
        const spots = [];
        for (let x = 0; x < 6; x++) for (let z = 0; z < 4; z++) spots.push(V(-3.0 + x * 1.2 + (z % 2) * 0.4, -0.4, -1.8 + z * 1.2));
        spots.sort(() => Math.random() - 0.5);
        spots.forEach((p, i) => {
          const r = makePentamer(0.55);
          r.grp.position.copy(p).add(V(0, 0.45, 0));
          r.grp.userData.order = i;
          r.grp.scale.set(0.001, 0.001, 0.001);
          g.add(r.grp);
          M.field.push(r);
        });
        M.simDa = [];
        for (let i = 0; i < 60; i++) {
          const m = sphere(0.06, new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.9 }), 6);
          m.visible = false; g.add(m);
          M.simDa.push({ mesh: m, life: 0, v: V(0, 0, 0) });
        }
        M.simNic = [];
        for (let i = 0; i < 40; i++) {
          const m = sphere(0.07, new THREE.MeshBasicMaterial({ color: 0xfbbf24 }), 8);
          g.add(m);
          M.simNic.push({ mesh: m, x: (Math.random() - .5) * 7, z: (Math.random() - .5) * 4.4, ph: Math.random() * 6 });
        }
        M.simLight = new THREE.PointLight(0xfbbf24, 0, 9);
        M.simLight.position.set(0, 2, 0);
        g.add(M.simLight);
        return g;
      }

      /* ---------- 장면별 물리 ---------- */
      function update(dt, now, sc) {
        const s = dt / 1000;
        // 공통 호흡 (흡입 3초 / 내쉼 3초)
        const cyc = (now % 6000) / 6000;
        P.isInhale = cyc < 0.45;
        P.breath = P.isInhale ? Math.sin(cyc / 0.45 * Math.PI / 2) : Math.cos((cyc - 0.45) / 0.55 * Math.PI / 2);

        if (sc === 0 || sceneGroups[0].visible) {
          P.phase = P.isInhale ? 'INHALE' : 'EXHALE';
          const flowMult = P.isInhale ? 1.3 : 0.15;
          stepFlow(M.smoke, dt, flowMult); stepFlow(M.nicFlow, dt, flowMult); stepFlow(M.coFlow, dt, flowMult);
          stepFlow(M.wisp, dt, 1);
          const fl = 0.75 + Math.sin(now * 0.02) * 0.1 + (P.isInhale ? 0.5 : 0);
          M.ember.scale.setScalar(fl); M.emberLight.intensity = 0.8 + fl;
          M.lungs.forEach(l => l.scale.set(1.25 + P.breath * 0.12, 2.0 + P.breath * 0.1, 1.0 + P.breath * 0.1));
          M.alvMat.emissiveIntensity = 0.3 + P.breath * 0.5;
          // 섬모: 연기가 지날수록 둔해짐
          const sluggish = 0.35;
          M.cilia.forEach(c => { c.rotation.z = Math.sin(now * 0.012 * sluggish + c.userData.i) * 0.5; });
          if (sc === 0) { P.nic = lerpTo(P.nic, 18, dt, 0.0005); P.dopa = lerpTo(P.dopa, 0.12, dt); P.craving = 0.3; }
        }
        if (sc === 1 || sceneGroups[1].visible) {
          P.phase = 'ABSORB';
          stepFlow(M.rbc, dt, 1);
          let arrived = 0;
          M.union.forEach(p => {
            p.u += s * 0.16;
            if (p.u > 1.3) { p.u = 0; p.entry = 0.05 + Math.random() * 0.25; p.dir = V(Math.random() - .5, Math.random() - .5, Math.random() * .3).normalize(); }
            if (p.u < 0.25) {
              const k = p.u / 0.25;
              const inner = M.alvCenter.clone().add(p.dir.clone().multiplyScalar(0.5));
              const entry = M.route.getPointAt(p.entry);
              p.mesh.position.copy(inner.lerp(entry, k));
            } else {
              const t = Math.min(1, p.entry + (p.u - 0.25) / 1.0 * (1 - p.entry));
              p.mesh.position.copy(M.route.getPointAt(t));
              if (t > 0.97) arrived++;
            }
          });
          M.ion.forEach(p => {
            p.ph += s * 2.4;
            p.mesh.position.copy(M.alvCenter).add(p.dir.clone().multiplyScalar(0.55 + Math.abs(Math.sin(p.ph)) * 0.85));
          });
          const hb = Math.pow(Math.max(0, Math.sin(now * 0.0095)), 4);
          M.heart.scale.setScalar(1 + hb * 0.12);
          M.heartMat.emissiveIntensity = 0.35 + hb * 0.6;
          if (sc === 1) {
            P.brainNic = clamp01(state.sceneTime / 12000);
            P.nic = lerpTo(P.nic, 45, dt, 0.0006);
            P.dopa = lerpTo(P.dopa, 0.15 + P.brainNic * 0.2, dt);
          }
          M.brainMat.emissiveIntensity = 0.15 + P.brainNic * 0.9 + arrived * 0.03;
        }
        if (sc === 2 || sceneGroups[2].visible) {
          const c = (state.sceneTime % 8000) / 8000;
          let bound, open, desens;
          if (c < 0.22) { bound = c / 0.22; open = 0; desens = 0; }
          else if (c < 0.62) { bound = 1; open = Math.min(1, (c - 0.22) / 0.06); desens = 0; }
          else if (c < 0.92) { bound = 1; open = Math.max(0, 1 - (c - 0.62) / 0.06); desens = 1; }
          else { bound = 1 - (c - 0.92) / 0.08; open = 0; desens = 1 - (c - 0.92) / 0.08; }
          P.open = open; P.desens = desens;
          P.phase = open > 0.5 ? 'OPEN' : (desens > 0.5 ? 'DESENS' : 'BIND');
          M.nicMol.forEach(n => {
            const e = 1 - Math.pow(1 - clamp01(bound), 3);
            n.mol.position.copy(n.start.clone().lerp(n.site, e));
            n.mol.rotation.y += s * (1 - e) * 3;
          });
          M.rec.subs.forEach((sb, k) => {
            sb.mesh.position.x = 0.5 + open * 0.22;
            sb.mesh.rotation.z = -open * 0.12;
            sb.mesh.material.emissiveIntensity = 0.25 + open * 0.6;
            sb.mesh.material.color.setHex(desens > 0.5 ? (sb.type === 'a' ? 0xb45309 : 0x475569) : (sb.type === 'a' ? 0xf59e0b : 0x38bdf8));
            sb.mesh.material.emissive.copy(sb.mesh.material.color);
          });
          M.ions.forEach(io => {
            if (open > 0.3) {
              io.t += s * io.sp * 1.6;
              if (io.t > 1) io.t -= 1;
              const fun = io.t < 0.35 ? (1 - io.t / 0.35) : (io.t > 0.65 ? (io.t - 0.65) / 0.35 : 0);
              io.mesh.position.set(io.ox * fun * 0.6 + Math.sin(io.t * 20) * 0.04, 2.6 - io.t * 5.2, io.oz * fun * 0.6);
            } else {
              io.mesh.position.set(io.ox, 2.0 + Math.sin(now * 0.002 + io.ox * 3) * 0.25, io.oz);
              io.t = 0;
            }
          });
          M.depolLight.intensity = open * 3;
          M.memCore.material.emissiveIntensity = 0.12 + open * 0.6;
          if (sc === 2) { P.nic = 45; P.dopa = lerpTo(P.dopa, 0.25 + open * 0.3, dt); P.brainNic = 1; }
        }
        if (sc === 3 || sceneGroups[3].visible) {
          P.phase = 'REWARD';
          const burst = 0.5 + 0.5 * Math.sin(state.sceneTime * 0.0012);
          stepFlow(M.apPulses, dt, 0.8 + burst * 1.6);
          M.vta.material.emissiveIntensity = 0.6 + burst * 0.9;
          M.nac.material.emissiveIntensity = 0.4 + burst * 1.0;
          M.pathMat.emissiveIntensity = 0.4 + burst * 0.9;
          M.da.forEach(d => {
            d.t += s * d.sp * (0.4 + burst * 1.4);
            if (d.t > 1) { d.t = 0; d.x = M.sx + (Math.random() - .5) * 1.5; d.z = (Math.random() - .5) * 1.0; }
            d.mesh.position.set(d.x + Math.sin(d.t * 9 + d.z * 5) * 0.08, 0.75 - d.t * 1.05, d.z);
            d.mesh.visible = burst > 0.15;
          });
          M.ves.forEach((v, i) => v.scale.setScalar(0.85 + Math.sin(now * 0.004 + i) * 0.12 + burst * 0.1));
          M.dRec.forEach((r, i) => { r.material.emissiveIntensity = 0.3 + burst * (0.7 + 0.3 * Math.sin(now * 0.01 + i)); });
          if (sc === 3) { P.dopa = lerpTo(P.dopa, 0.35 + burst * 0.6, dt, 0.006); P.nic = 45; P.craving = 0.2; }
        }
        if (sc === 4 || sceneGroups[4].visible) updateSim(dt, now, sc === 4);
      }

      function updateSim(dt, now, active) {
        const s = dt / 1000;
        if (active) {
          const simSec = s * 360;               // 화면 1초 = 실제 6분
          SIM.simMin += simSec / 60;
          SIM.nic *= Math.pow(0.5, simSec / 7200); // 반감기 2시간
          SIM.dopaSpike *= Math.pow(0.5, simSec / 900);
          const chronic = SIM.preset === 'chronic';
          const tonic = chronic ? 0.18 : 0.12;
          P.nic = SIM.nic;
          P.dopa = clamp01(tonic + SIM.dopaSpike * SIM.sens);
          const target = chronic ? clamp01((38 - SIM.nic) / 30) : clamp01((8 - SIM.nic) / 40) * 0.25;
          P.craving = lerpTo(P.craving, target, dt, 0.003);
          P.phase = 'SIM';
          const clock = document.getElementById('simClock');
          if (clock) {
            const h = Math.floor(SIM.simMin / 60), m = Math.floor(SIM.simMin % 60);
            clock.textContent = `${h}시간 ${String(m).padStart(2, '0')}분`;
          }
        }
        const recCount = SIM.recTarget;
        M.field.forEach(r => {
          const on = r.grp.userData.order < recCount;
          const k = lerpTo(r.grp.scale.x, on ? 1 : 0.001, dt, 0.004);
          r.grp.scale.setScalar(k);
          const act = clamp01(SIM.nic / 60) * SIM.sens;
          r.subs.forEach((sb, i) => {
            sb.mesh.material.emissiveIntensity = 0.2 + act * 0.8 + (P.craving > 0.5 ? Math.sin(now * 0.008) * 0.15 : 0);
            sb.mesh.position.x = 0.275 + act * 0.07;
          });
          r.grp.rotation.y += s * 0.15;
        });
        M.simNic.forEach((n, i) => {
          n.ph += s;
          const show = i < Math.round(SIM.nic / 100 * M.simNic.length * 1.4);
          n.mesh.visible = show;
          n.mesh.position.set(n.x + Math.sin(n.ph) * 0.2, 0.9 + Math.sin(n.ph * 1.3) * 0.5, n.z);
        });
        M.simDa.forEach(d => {
          if (d.life > 0) {
            d.life -= s;
            d.mesh.position.addScaledVector(d.v, s);
            d.v.y -= s * 0.6;
            d.mesh.material.opacity = Math.min(0.9, d.life);
            d.mesh.visible = true;
          } else d.mesh.visible = false;
        });
        M.simLight.intensity = P.dopa * 3;
      }

      function puff() {
        const chronic = SIM.preset === 'chronic';
        SIM.nic = Math.min(100, SIM.nic + 22);
        SIM.dopaSpike = Math.min(1, SIM.dopaSpike + (chronic ? 0.45 : 0.85));
        let n = 0;
        M.simDa.forEach(d => {
          if (d.life <= 0 && n < (chronic ? 18 : 40)) {
            n++;
            d.life = 1.6 + Math.random();
            d.mesh.position.set((Math.random() - .5) * 6, 0.2, (Math.random() - .5) * 3.5);
            d.v.set((Math.random() - .5) * 1.2, 1.4 + Math.random() * 1.4, (Math.random() - .5) * 1.2);
          }
        });
      }

      function setPreset(p) {
        SIM.preset = p;
        SIM.simMin = 0;
        SIM.dopaSpike = 0;
        if (p === 'chronic') { SIM.nic = 30; SIM.recTarget = 22; SIM.sens = 0.55; }
        else { SIM.nic = 0; SIM.recTarget = 11; SIM.sens = 1; }
        P.craving = 0;
        document.querySelectorAll('.sim-preset-btn').forEach(b => {
          b.className = b.dataset.preset === p
            ? "sim-preset-btn px-2.5 py-1.5 rounded-lg text-xs font-bold bg-amber-500/25 text-amber-300 border border-amber-400/60 transition cursor-pointer"
            : "sim-preset-btn px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-900/90 hover:bg-slate-800 text-slate-300 border border-slate-700 transition cursor-pointer";
        });
      }

      function hud() {
        const ph = P.phase;
        dom.telemetryPhaseLabel.textContent = ph;
        dom.telemetryPhaseLabel.className = (ph === 'DESENS' ? 'text-slate-400' : ph === 'OPEN' ? 'text-sky-300' : ph === 'REWARD' ? 'text-rose-300' : 'text-amber-400') + ' font-bold';
        dom.hudA.textContent = Math.round(P.nic);
        const d = Math.round(P.dopa * 100);
        dom.hudB.textContent = `${d}%`;
        dom.hudBBar.style.width = `${Math.max(6, d)}%`;
        let cTxt, cPct;
        if (state.currentScene === 2) {
          cTxt = P.open > 0.5 ? '열림 (이온 유입)' : P.desens > 0.5 ? '탈감작 (닫힘)' : '결합 중';
          cPct = P.open > 0.5 ? 100 : P.desens > 0.5 ? 30 : 60;
        } else if (state.currentScene === 1) {
          cTxt = `뇌 도달 ${Math.round(P.brainNic * 100)}%`; cPct = P.brainNic * 100;
        } else {
          cPct = Math.round(P.craving * 100); cTxt = `갈망 ${cPct}%`;
        }
        dom.hudC.textContent = cTxt;
        dom.hudCBar.style.width = `${Math.max(6, cPct)}%`;
      }

      const labels = [
        { id: 'cig', scenes: [0], text: '담배 끝 (연소 · 약 수천 가지 화학물질)', color: '#FB923C', pos: () => M.tipPos.clone().add(V(0.2, -0.45, 0)) },
        { id: 'trachea', scenes: [0], text: () => P.isInhale ? '기관 · 들숨: 연기 유입' : '기관 · 날숨', color: '#FDA4AF', pos: V(0.55, 2.6, 0.2) },
        { id: 'cilia', scenes: [0], text: '섬모 운동 둔화', color: '#7DD3FC', pos: V(-0.6, 3.3, 0.3) },
        { id: 'alv', scenes: [0], text: '폐포 (허파꽈리) 송이', color: '#7DD3FC', pos: V(2.3, -1.9, 0.3) },
        { id: 'legNic', scenes: [0], text: '● 니코틴  ● 일산화탄소  ● 연기 입자', color: '#FBBF24', pos: V(-2.4, -2.6, 0.5) },
        { id: 'union', scenes: [1], text: '비이온형 니코틴 → 막 통과', color: '#FBBF24', pos: () => M.alvCenter.clone().add(V(0.4, 1.9, 0.4)) },
        { id: 'ion', scenes: [1], text: '이온형 니코틴 → 통과 어려움', color: '#C4B5FD', pos: () => M.alvCenter.clone().add(V(-0.6, -1.9, 0.4)) },
        { id: 'heart', scenes: [1], text: '좌심장 → 대동맥', color: '#FDA4AF', pos: V(1.9, -1.2, 0.3) },
        { id: 'brain', scenes: [1], text: () => `뇌 도착 (약 10~20초) · ${Math.round(P.brainNic * 100)}%`, color: '#F9A8D4', pos: V(2.9, 5.1, 0) },
        { id: 'alpha', scenes: [2], text: 'α4 소단위', color: '#FBBF24', pos: V(0.75, 1.6, 0.2) },
        { id: 'beta', scenes: [2], text: 'β2 소단위', color: '#7DD3FC', pos: V(-0.95, 1.5, -0.4) },
        { id: 'site', scenes: [2], text: () => P.desens > 0.5 ? '결합 유지 → 탈감작' : '니코틴 결합 자리 (α–β 경계)', color: () => P.desens > 0.5 ? '#94A3B8' : '#FDE68A', pos: V(1.5, 2.3, 0.4) },
        { id: 'ions', scenes: [2], text: () => P.open > 0.5 ? 'Na⁺ · Ca²⁺ 유입 → 탈분극' : '통로 닫힘', color: () => P.open > 0.5 ? '#34D399' : '#94A3B8', pos: V(0.3, -1.9, 0.5) },
        { id: 'mem', scenes: [2], text: '신경세포막 (지질 이중층)', color: '#CBD5E1', pos: V(-3.0, 0.7, 1.6) },
        { id: 'vta', scenes: [3], text: '복측피개영역 (VTA)', color: '#FBBF24', pos: V(-1.4, -0.95, 0.3) },
        { id: 'nac', scenes: [3], text: '측좌핵 (기댐핵)', color: '#FDA4AF', pos: V(-3.5, 0.85, 0.6) },
        { id: 'syn', scenes: [3], text: '도파민 분비 ↑ (시냅스 확대)', color: '#FEF08A', pos: V(2.4, 2.4, 0.5) },
        { id: 'post', scenes: [3], text: '도파민 수용체', color: '#FDA4AF', pos: V(2.4, -1.35, 0.6) },
        { id: 'field', scenes: [4], text: () => `니코틴 수용체 ${SIM.recTarget}개 ${SIM.preset === 'chronic' ? '(상향조절)' : '(기본)'}`, color: '#FBBF24', pos: V(-2.6, 0.6, 2.2) },
        { id: 'crave', scenes: [4], text: () => P.craving > 0.5 ? '⚠ 금단 · 갈망 상승' : (P.dopa > 0.45 ? '도파민 ↑ 보상' : '안정'), color: () => P.craving > 0.5 ? '#FB7185' : (P.dopa > 0.45 ? '#FEF08A' : '#94A3B8'), pos: V(2.4, 2.2, 0) }
      ];

      function bindSim() {
        document.querySelectorAll('.sim-preset-btn').forEach(b => b.addEventListener('click', () => setPreset(b.dataset.preset)));
        const btn = document.getElementById('manualHoldBtn');
        btn.addEventListener('click', () => { puff(); btn.classList.add('scale-95'); setTimeout(() => btn.classList.remove('scale-95'), 150); });
        setPreset('naive');
      }

      return {
        build(root) { return [buildAirway(), buildRoute(), buildReceptor(), buildReward(), buildSim()]; },
        update, hud, labels, bindSim, legendScene: 1,
        onScene(i) { if (i === 4) { P.craving = 0; } }
      };
    })();
