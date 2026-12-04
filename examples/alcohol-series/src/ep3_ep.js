    /* =========================================================================
     * 3편 3D 모형과 물리
     * ========================================================================= */
    const EP = (() => {
      const M = {};
      const P = state.phys;
      Object.assign(P, { bac: 0.03, balance: 20, water: 90, phase: 'READY', drunk: false });
      const ETOH = 0x67e8f9;
      const SIM = { bac: 0.014, glasses: 1 };

      /* ---------- 공통: 심장 4방 ---------- */
      function buildHeart(parent, pos, sc) {
        const h = new THREE.Group(); h.position.copy(pos); h.scale.setScalar(sc);
        const R = stdMat(0x2563eb, { emissiveIntensity: 0.3, transparent: true, opacity: 0.8 });
        const L = stdMat(0xdc2626, { emissiveIntensity: 0.3, transparent: true, opacity: 0.8 });
        const ra = sphere(0.45, R), rv = sphere(0.55, R), la = sphere(0.42, L), lv = sphere(0.6, L);
        ra.position.set(-0.45, 0.45, 0.1); rv.position.set(-0.35, -0.35, 0.25); la.position.set(0.45, 0.5, -0.1); lv.position.set(0.35, -0.35, -0.05);
        h.add(ra, rv, la, lv);
        parent.add(h);
        h.updateMatrix();
        const w = v => v.clone().applyMatrix4(h.matrix);
        return { grp: h, ra: w(ra.position), rv: w(rv.position), la: w(la.position), lv: w(lv.position), phase: 0, R, L };
      }
      function beat(H, dt, bpm) {
        H.phase += (dt / 1000) * (bpm / 60) * Math.PI * 2;
        const p = Math.pow(Math.max(0, Math.sin(H.phase)), 4);
        H.grp.scale.setScalar(H.grp.userData.base * (1 + p * 0.08));
        H.R.emissiveIntensity = H.L.emissiveIntensity = 0.25 + p * 0.5;
      }

      /* ---------- (0) 간 → 우심장 → 폐 → 날숨 ---------- */
      function buildLungRoute() {
        const g = new THREE.Group();
        g.userData.scenes = [0];
        const livMat = stdMat(0x9a3412, { emissiveIntensity: 0.2 });
        const liv = sphere(1, livMat, 28); liv.scale.set(1.5, 0.85, 0.9); liv.position.set(-3.6, -2.4, 0); g.add(liv);
        M.h0 = buildHeart(g, V(-1.4, 0.3, 0), 1.2); M.h0.grp.userData.base = 1.2;
        const veinMat = stdMat(0x2563eb, { emissiveIntensity: 0.3, transparent: true, opacity: 0.7 });
        const artMat = stdMat(0xdc2626, { emissiveIntensity: 0.3, transparent: true, opacity: 0.7 });
        const hv = curve([[-3.2, -1.8, 0], [-2.6, -1.4, 0.1], [-2.3, -0.6, 0.15], [M.h0.ra.x, M.h0.ra.y - 0.1, M.h0.ra.z]]);
        const pa = curve([[M.h0.rv.x, M.h0.rv.y, M.h0.rv.z + 0.3], [-1.0, 1.2, 0.5], [0.4, 1.7, 0.4], [1.6, 1.4, 0.2]]);
        const pv = curve([[1.6, 0.9, -0.3], [0.5, 0.9, -0.4], [M.h0.la.x + 0.2, M.h0.la.y, M.h0.la.z]]);
        g.add(tube(hv, 0.22, veinMat, 40), tube(pa, 0.18, veinMat, 40), tube(pv, 0.16, artMat, 30));
        M.hvF = makeFlow(g, hv, 12, 0.07, ETOH, 0.3);
        M.paF = makeFlow(g, pa, 12, 0.07, ETOH, 0.3);
        M.pvF = makeFlow(g, pv, 8, 0.07, ETOH, 0.3);
        const lung = sphere(1, glassMat(0xfda4af, 0.14), 28); lung.scale.set(1.6, 2.1, 1.1); lung.position.set(2.4, 1.0, 0); g.add(lung);
        M.alv = sphere(0.9, glassMat(0x7dd3fc, 0.3, { emissiveIntensity: 0.3 }), 28); M.alv.position.set(2.5, 1.0, 0.4); g.add(M.alv);
        const airway = curve([[2.5, 1.9, 0.4], [2.6, 3.0, 0.3], [2.9, 4.0, 0.2]]);
        g.add(tube(airway, 0.16, glassMat(0xfda4af, 0.4), 20));
        M.exh = makeFlow(g, curve([[2.5, 1.0, 0.4], [2.55, 2.2, 0.4], [2.7, 3.2, 0.3], [3.4, 4.3, 0.2], [4.3, 4.6, 0.2]]), 14, 0.07, ETOH, 0.28, { spread: 0.15 });
        // 음주 측정기
        const meter = new THREE.Group(); meter.position.set(4.7, 3.9, 0.2);
        const body = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.3, 0.35), stdMat(0x1e293b, { emissiveIntensity: 0.1 }));
        M.meterScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.3), new THREE.MeshBasicMaterial({ color: 0x22c55e }));
        M.meterScreen.position.set(0, 0.25, 0.18);
        meter.add(body, M.meterScreen); g.add(meter);
        return g;
      }

      /* ---------- 공통: 5량체 수용체 ---------- */
      function pentamer(colors, scale) {
        const grp = new THREE.Group(), subs = [];
        colors.forEach((c, k) => {
          const pv = new THREE.Group(); pv.rotation.y = -k * Math.PI * 2 / 5;
          const m = cyl(0.28 * scale, 0.32 * scale, 2.1 * scale, stdMat(c, { emissiveIntensity: 0.3 }), 16);
          m.position.x = 0.45 * scale; pv.add(m); grp.add(pv); subs.push(m);
        });
        return { grp, subs };
      }
      function membrane(parent, w, d, y) {
        const n = Math.round(w * 2.4) * Math.round(d * 2.4) * 2;
        const im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.1, 6, 6), stdMat(0x64748b, { emissiveIntensity: 0.12 }), n);
        const o = new THREE.Object3D(); let k = 0;
        for (let x = 0; x < Math.round(w * 2.4); x++) for (let z = 0; z < Math.round(d * 2.4); z++) for (let s = 0; s < 2; s++) { o.position.set(-w / 2 + x / 2.4, y + (s ? 0.38 : -0.38), -d / 2 + z / 2.4); o.updateMatrix(); im.setMatrixAt(k++, o.matrix); }
        parent.add(im);
        const core = new THREE.Mesh(new THREE.BoxGeometry(w, 0.56, d), glassMat(0xfde68a, 0.1)); core.position.y = y; parent.add(core);
      }

      /* ---------- (1) 좌심장 → 대동맥 → 뇌 · GABA-A/NMDA ---------- */
      function buildBrain() {
        const g = new THREE.Group();
        g.userData.scenes = [1];
        M.h1 = buildHeart(g, V(-3.9, -1.6, 0), 0.9); M.h1.grp.userData.base = 0.9;
        const ao = curve([[M.h1.lv.x, M.h1.lv.y + 0.3, M.h1.lv.z], [-3.6, -0.4, 0], [-3.4, 0.8, 0], [-3.3, 1.6, 0]]);
        g.add(tube(ao, 0.15, stdMat(0xdc2626, { emissiveIntensity: 0.3, transparent: true, opacity: 0.7 }), 30));
        M.aoF = makeFlow(g, ao, 10, 0.07, ETOH, 0.3);
        M.brainMat = glassMat(0xf9a8d4, 0.3, { emissiveIntensity: 0.25 });
        const br = sphere(1, M.brainMat, 32); br.scale.set(1.4, 1.0, 1.1); br.position.set(-3.3, 2.6, 0); g.add(br);
        M.pfc = sphere(0.35, stdMat(0xf472b6, { emissiveIntensity: 0.6 }), 16); M.pfc.position.set(-2.2, 2.9, 0.4); g.add(M.pfc);
        // 신경세포막 확대
        const mx = 1.6;
        const mg = new THREE.Group(); mg.position.set(mx, 0, 0); g.add(mg);
        membrane(mg, 5.6, 3.2, 0);
        M.gaba = pentamer([0x22c55e, 0x16a34a, 0x22c55e, 0x16a34a, 0x4ade80], 0.9); M.gaba.grp.position.set(-1.3, 0, 0); mg.add(M.gaba.grp);
        M.nmda = pentamer([0x3b82f6, 0x2563eb, 0x3b82f6, 0x2563eb, 0x60a5fa], 0.9); M.nmda.grp.position.set(1.5, 0, 0); mg.add(M.nmda.grp);
        M.cl = [];
        for (let i = 0; i < 22; i++) { const m = sphere(0.08, new THREE.MeshBasicMaterial({ color: 0x86efac }), 8); mg.add(m); M.cl.push({ m, t: Math.random(), ox: (Math.random() - .5) * 1.6, oz: (Math.random() - .5) * 1.6 }); }
        M.na = [];
        for (let i = 0; i < 12; i++) { const m = sphere(0.08, new THREE.MeshBasicMaterial({ color: 0x93c5fd }), 8); mg.add(m); M.na.push({ m, ph: Math.random() * 6, ox: (Math.random() - .5) * 1.4, oz: (Math.random() - .5) * 1.4 }); }
        M.etohB = [];
        for (let i = 0; i < 10; i++) { const m = sphere(0.07, new THREE.MeshBasicMaterial({ color: ETOH }), 8); mg.add(m); M.etohB.push({ m, a: Math.random() * 6.28, r: 0.9 + Math.random() * 0.5, y: Math.random() * 1.2 - 0.6, k: i % 2 }); }
        const xMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
        M.xMark = new THREE.Group();
        [0.78, -0.78].forEach(r => { const b = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.12, 0.12), xMat); b.rotation.z = r; M.xMark.add(b); });
        M.xMark.position.set(1.5, 1.7, 0.4); mg.add(M.xMark);
        return g;
      }

      /* ---------- (2) 소뇌 · 반고리관 · 눈 ---------- */
      function buildBalance() {
        const g = new THREE.Group();
        g.userData.scenes = [2];
        // 소뇌 (엽 주름)
        M.cbl = new THREE.Group(); M.cbl.position.set(-2.8, 0.6, 0);
        const cMat = stdMat(0xf9a8d4, { emissiveIntensity: 0.25, transparent: true, opacity: 0.85 });
        for (let i = 0; i < 9; i++) {
          const f = new THREE.Mesh(new THREE.TorusGeometry(1.2 - Math.abs(i - 4) * 0.08, 0.12, 8, 30, Math.PI), cMat);
          f.position.z = -0.9 + i * 0.22; f.scale.set(1.1, 0.8, 1); M.cbl.add(f);
        }
        const stem = cyl(0.25, 0.2, 1.4, cMat, 12); stem.position.set(0.1, -0.6, 0); M.cbl.add(stem);
        M.cblMat = cMat;
        g.add(M.cbl);
        M.purk = [];
        for (let i = 0; i < 8; i++) { const m = sphere(0.07, new THREE.MeshBasicMaterial({ color: 0xfde047 }), 8); g.add(m); M.purk.push({ m, ph: Math.random() * 6, a: i / 8 * Math.PI }); }
        // 반고리관 3개 + 팽대마루
        M.canals = new THREE.Group(); M.canals.position.set(1.2, 0.9, 0);
        const canMat = glassMat(0xa5f3fc, 0.4, { emissiveIntensity: 0.3 });
        const rots = [[0, 0, 0], [Math.PI / 2, 0, 0], [0, Math.PI / 2, 0]];
        rots.forEach(r => { const t = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.09, 10, 40), canMat); t.rotation.set(r[0], r[1], r[2]); M.canals.add(t); });
        const vest = sphere(0.45, canMat, 20); vest.position.set(-0.9, -0.6, 0); M.canals.add(vest);
        M.cupula = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.45, 12), stdMat(0xfbbf24, { emissiveIntensity: 0.6 }));
        M.cupula.position.set(0.85, 0, 0); M.canals.add(M.cupula);
        g.add(M.canals);
        M.endo = [];
        for (let i = 0; i < 16; i++) { const m = sphere(0.05, new THREE.MeshBasicMaterial({ color: ETOH }), 6); M.canals.add(m); M.endo.push({ m, a: Math.random() * 6.28 }); }
        // 눈 (안진)
        M.eyes = [];
        [-0.55, 0.55].forEach(x => {
          const e = new THREE.Group(); e.position.set(3.6 + x, -1.6, 0.6);
          const ball = sphere(0.42, stdMat(0xf8fafc, { emissiveIntensity: 0.15 }), 20);
          const iris = sphere(0.18, stdMat(0x0ea5e9, { emissiveIntensity: 0.4 }), 14); iris.position.z = 0.32;
          const pup = sphere(0.09, new THREE.MeshBasicMaterial({ color: 0x020617 }), 10); pup.position.z = 0.42;
          const ir = new THREE.Group(); ir.add(iris, pup);
          e.add(ball, ir); g.add(e); M.eyes.push(ir);
        });
        // 비틀거리는 사람
        M.person = new THREE.Group(); M.person.position.set(-0.6, -2.6, 0.5);
        const pm = stdMat(0x94a3b8, { emissiveIntensity: 0.2 });
        const head = sphere(0.22, pm, 14); head.position.y = 1.55;
        const torso = cyl(0.18, 0.2, 0.8, pm, 12); torso.position.y = 1.0;
        const l1 = cyl(0.07, 0.07, 0.75, pm, 8); l1.position.set(-0.1, 0.38, 0);
        const l2 = cyl(0.07, 0.07, 0.75, pm, 8); l2.position.set(0.1, 0.38, 0);
        M.person.add(head, torso, l1, l2); g.add(M.person);
        return g;
      }

      /* ---------- (3) 장 상피 · Na⁺/K⁺-ATPase · 물 ---------- */
      function buildGut() {
        const g = new THREE.Group();
        g.userData.scenes = [3];
        const cells = [];
        const cMat = stdMat(0xfda4af, { emissiveIntensity: 0.15, transparent: true, opacity: 0.7 });
        for (let i = 0; i < 8; i++) {
          const c = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.6, 2.4), cMat);
          c.position.set(-3.2 + i * 0.9, 0, 0); g.add(c); cells.push(c);
          for (let k = 0; k < 5; k++) { const mv = cyl(0.04, 0.04, 0.3, cMat, 6); mv.position.set(-3.2 + i * 0.9 - 0.3 + k * 0.15, 0.95, 0); g.add(mv); }
        }
        M.pumps = [];
        for (let i = 0; i < 8; i++) {
          const p = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.06, 8, 16), stdMat(0xf59e0b, { emissiveIntensity: 0.6 }));
          p.position.set(-3.2 + i * 0.9, -0.82, 0.7); g.add(p); M.pumps.push(p);
        }
        const cap = tube(curve([[-4, -1.8, 0], [0, -1.9, 0.3], [4, -1.8, 0]]), 0.22, glassMat(0xdc2626, 0.45, { emissiveIntensity: 0.3 }), 40);
        g.add(cap);
        M.water = [];
        for (let i = 0; i < 50; i++) { const m = sphere(0.075, new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 }), 8); g.add(m); M.water.push({ m, t: Math.random(), x: -3.6 + Math.random() * 7.2, z: (Math.random() - .5) * 2, ok: true }); }
        M.naI = [];
        for (let i = 0; i < 20; i++) { const m = sphere(0.06, new THREE.MeshBasicMaterial({ color: 0xfde047 }), 8); g.add(m); M.naI.push({ m, t: Math.random(), x: -3.6 + Math.random() * 7.2, z: (Math.random() - .5) * 2 }); }
        M.lumen = [];
        for (let i = 0; i < 40; i++) { const m = sphere(0.075, new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 }), 8); g.add(m); M.lumen.push({ m, x: -4 + Math.random() * 8, y: 1.4 + Math.random() * 1.4, z: (Math.random() - .5) * 2 }); }
        M.etG = [];
        for (let i = 0; i < 12; i++) { const m = sphere(0.065, new THREE.MeshBasicMaterial({ color: ETOH }), 8); g.add(m); M.etG.push({ m, t: Math.random(), x: -3.6 + Math.random() * 7.2 }); }
        // 콩팥 (작게)
        const kid = sphere(1, stdMat(0x9f1239, { emissiveIntensity: 0.2 }), 24); kid.scale.set(0.45, 0.75, 0.35); kid.position.set(4.8, 1.8, -0.5); g.add(kid);
        M.urine = makeFlow(g, curve([[4.8, 1.0, -0.4], [4.9, 0.0, -0.3], [5.0, -1.2, -0.2]]), 8, 0.06, 0xfde68a, 0.4);
        return g;
      }

      /* ---------- (4) 전신 시뮬레이터 ---------- */
      function buildSim() {
        const g = new THREE.Group();
        g.userData.scenes = [4];
        M.body = new THREE.Group(); M.body.position.set(-1.2, -2.6, 0);
        const skin = glassMat(0xcbd5e1, 0.12);
        const head = sphere(0.75, skin, 24); head.position.y = 5.3;
        const torso = cyl(1.1, 0.9, 3.0, skin, 24); torso.position.y = 3.2;
        const lg1 = cyl(0.32, 0.28, 2.2, skin, 12); lg1.position.set(-0.45, 0.8, 0);
        const lg2 = cyl(0.32, 0.28, 2.2, skin, 12); lg2.position.set(0.45, 0.8, 0);
        M.body.add(head, torso, lg1, lg2);
        const org = (c, r, x, y, sx = 1, sy = 1) => { const m = sphere(r, stdMat(c, { emissiveIntensity: 0.3, transparent: true, opacity: 0.9 }), 18); m.position.set(x, y, 0.2); m.scale.set(sx, sy, 1); M.body.add(m); return m; };
        M.o = {
          brain: org(0xf9a8d4, 0.5, 0, 5.45, 1.1, 0.8),
          cbl: org(0xf472b6, 0.25, 0, 4.95, 1.2, 0.7),
          lung: org(0x7dd3fc, 0.55, -0.1, 4.0, 1.4, 1),
          liver: org(0x9a3412, 0.45, 0.3, 3.2, 1.4, 0.8),
          gut: org(0xfda4af, 0.55, 0, 2.3, 1.3, 0.8),
          kid: org(0x9f1239, 0.18, 0.55, 2.8, 0.7, 1)
        };
        g.add(M.body);
        M.breath = makeFlow(g, curve([[-1.2, 2.9, 0.6], [-0.6, 3.4, 0.8], [0.4, 3.6, 1.0]]), 10, 0.06, ETOH, 0.3, { spread: 0.1 });
        return g;
      }

      /* ---------- 업데이트 ---------- */
      function update(dt, now, sc) {
        const s = dt / 1000;
        if (sc === 0 || sceneGroups[0].visible) {
          beat(M.h0, dt, 76);
          stepFlow(M.hvF, dt, 1); stepFlow(M.paF, dt, 1); stepFlow(M.pvF, dt, 1); stepFlow(M.exh, dt, 1);
          M.alv.scale.setScalar(1 + Math.sin(now * 0.0015) * 0.08);
          const blink = Math.sin(now * 0.005) > 0;
          M.meterScreen.material.color.setHex(blink ? 0xfbbf24 : 0x22c55e);
          if (sc === 0) { P.phase = 'BREATH'; P.bac = 0.03; P.balance = lerpTo(P.balance, 15, dt); P.water = lerpTo(P.water, 95, dt); P.drunk = false; }
        }
        if (sc === 1 || sceneGroups[1].visible) {
          beat(M.h1, dt, 78);
          stepFlow(M.aoF, dt, 1);
          M.cl.forEach(c => { c.t += s * 0.7; if (c.t > 1) c.t = 0; const f = c.t < 0.4 ? 1 - c.t / 0.4 : (c.t > 0.6 ? (c.t - 0.6) / 0.4 : 0); c.m.position.set(-1.3 + c.ox * f, 2.2 - c.t * 4.4, c.oz * f); });
          M.na.forEach(n => { n.ph += s * 2; n.m.position.set(1.5 + n.ox, 1.7 + Math.abs(Math.sin(n.ph)) * 0.4, n.oz); });
          M.etohB.forEach(e => { e.a += s * 0.8; const cx = e.k ? 1.5 : -1.3; e.m.position.set(cx + Math.cos(e.a) * e.r, e.y, Math.sin(e.a) * e.r); });
          M.gaba.subs.forEach(m => { m.position.x = 0.45 * 0.9 + 0.12 + Math.sin(now * 0.004) * 0.02; m.material.emissiveIntensity = 0.6; });
          M.nmda.subs.forEach(m => { m.position.x = 0.45 * 0.9 - 0.03; m.material.emissiveIntensity = 0.15; });
          M.xMark.rotation.y += s;
          M.pfc.material.emissiveIntensity = 0.3 + 0.2 * Math.sin(now * 0.002);
          if (sc === 1) { P.phase = 'BRAIN'; P.bac = 0.05; P.balance = lerpTo(P.balance, 30, dt); P.drunk = true; }
        }
        if (sc === 2 || sceneGroups[2].visible) {
          const t = state.sceneTime / 1000;
          M.cbl.rotation.z = Math.sin(t * 1.3) * 0.05;
          M.cblMat.emissiveIntensity = 0.2 + 0.1 * Math.sin(t * 3);
          M.purk.forEach(p => { p.ph += s * (1 + Math.random()); p.m.position.set(-2.8 + Math.cos(p.a) * 1.25, 0.6 + Math.sin(p.a) * 0.95, -0.2 + Math.sin(p.ph) * 0.6); p.m.visible = Math.sin(p.ph * 2) > 0.2; });
          const defl = Math.sin(t * 0.9) * 0.6;
          M.cupula.rotation.z = defl;
          M.canals.rotation.z = Math.sin(t * 0.5) * 0.15;
          M.endo.forEach(e => { e.a += s * 0.6 * Math.sign(defl || 1); e.m.position.set(Math.cos(e.a) * 0.85, Math.sin(e.a) * 0.85, 0); });
          const nys = (t * 2.2) % 1;
          const ex = nys < 0.8 ? -0.25 + nys / 0.8 * 0.5 : 0.25 - (nys - 0.8) / 0.2 * 0.5;  // 느린 움직임 + 빠른 되돌림
          M.eyes.forEach(ir => { ir.rotation.y = ex; });
          M.person.rotation.z = Math.sin(t * 1.1) * 0.22; M.person.position.x = -0.6 + Math.sin(t * 0.7) * 0.3;
          if (sc === 2) { P.phase = 'BALANCE'; P.bac = 0.08; P.balance = lerpTo(P.balance, 70, dt, 0.002); P.drunk = true; }
        }
        if (sc === 3 || sceneGroups[3].visible) {
          const drunk = Math.floor(state.sceneTime / 7000) % 2 === 1;
          P.drunk = drunk;
          const absorb = drunk ? 0.35 : 1;
          M.pumps.forEach((p, i) => { p.rotation.z += s * (drunk ? 0.6 : 4); p.material.emissiveIntensity = drunk ? 0.15 : 0.6; });
          M.water.forEach((w, i) => {
            const on = i < Math.round(M.water.length * absorb);
            w.m.visible = on;
            w.t += s * 0.35; if (w.t > 1) { w.t = 0; w.x = -3.6 + Math.random() * 7.2; }
            w.m.position.set(w.x, 1.3 - w.t * 3.0, w.z);
          });
          M.naI.forEach((n, i) => { n.m.visible = i < Math.round(M.naI.length * absorb); n.t += s * 0.45; if (n.t > 1) n.t = 0; n.m.position.set(n.x, 1.2 - n.t * 2.9, n.z); });
          const flow = drunk ? 1.8 : 0.4;
          M.lumen.forEach((l, i) => { l.x += s * flow; if (l.x > 4) l.x = -4; l.m.visible = drunk || i < 14; l.m.position.set(l.x, l.y + Math.sin(l.x * 2 + now * 0.003) * 0.15, l.z); });
          M.etG.forEach(e => { e.t += s * 0.3; if (e.t > 1) e.t = 0; e.m.visible = drunk; e.m.position.set(e.x, -1.8 + e.t * 2.2, 0.5); });
          stepFlow(M.urine, dt, drunk ? 1.6 : 0.4);
          if (sc === 3) { P.phase = drunk ? 'ALCOHOL' : 'NORMAL'; P.water = lerpTo(P.water, drunk ? 40 : 95, dt, 0.003); P.bac = drunk ? 0.08 : 0; P.balance = lerpTo(P.balance, drunk ? 60 : 0, dt, 0.003); }
        }
        if (sc === 4 || sceneGroups[4].visible) updateSim(dt, now, sc === 4);
      }

      function updateSim(dt, now, active) {
        const b = SIM.bac, t = now / 1000;
        if (active) {
          P.bac = lerpTo(P.bac, b, dt, 0.004);
          P.balance = lerpTo(P.balance, Math.min(100, b / 0.15 * 100), dt, 0.004);
          P.water = lerpTo(P.water, Math.max(30, 100 - b / 0.1 * 50), dt, 0.004);
          P.drunk = b >= 0.05;
          P.phase = b < 0.03 ? 'MILD' : b < 0.08 ? 'IMPAIRED' : b < 0.15 ? 'ATAXIA' : 'SEVERE';
          const st = document.getElementById('simStage');
          if (st) st.textContent = stageText(b);
        }
        const k = Math.min(1, b / 0.15);
        M.body.rotation.z = Math.sin(t * 1.2) * 0.18 * k;
        M.body.position.x = -1.2 + Math.sin(t * 0.8) * 0.4 * k;
        M.o.brain.material.emissiveIntensity = 0.3 + 0.8 * k;
        M.o.cbl.material.emissiveIntensity = 0.3 + 0.9 * Math.min(1, b / 0.1);
        M.o.lung.material.emissiveIntensity = 0.3 + 0.6 * k;
        M.o.gut.material.emissiveIntensity = 0.3 + 0.6 * Math.min(1, b / 0.08);
        M.o.kid.material.emissiveIntensity = 0.3 + 0.7 * Math.min(1, b / 0.05);
        M.o.liver.material.emissiveIntensity = 0.3 + 0.5 * (0.5 + 0.5 * Math.sin(t * 2));
        stepFlow(M.breath, dt, 0.4 + k * 1.2);
        M.breath.forEach((p, i) => p.mesh.visible = i < Math.max(1, Math.round(10 * k)));
      }
      function stageText(b) {
        if (b < 0.005) return '거의 다 분해됨 → CO₂ · H₂O';
        if (b < 0.03) return '기분 이완, 판단력 미세하게 저하';
        if (b < 0.08) return '판단·억제 저하, 반응 느려짐';
        if (b < 0.15) return '균형·협응 저하, 말 어눌, 안진';
        return '심한 비틀거림·구토·의식 저하 위험';
      }

      function setPreset(p) {
        SIM.glasses = +p;
        SIM.bac = Math.round(0.014 * SIM.glasses * 1000) / 1000;
        document.querySelectorAll('.sim-preset-btn').forEach(bt => {
          bt.className = bt.dataset.preset === p
            ? "sim-preset-btn px-2.5 py-1.5 rounded-lg text-xs font-bold bg-amber-500/25 text-amber-300 border border-amber-400/60 transition cursor-pointer"
            : "sim-preset-btn px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-900/90 hover:bg-slate-800 text-slate-300 border border-slate-700 transition cursor-pointer";
        });
      }
      function passHour() { SIM.bac = Math.max(0, Math.round((SIM.bac - 0.015) * 1000) / 1000); }

      function hud() {
        dom.telemetryPhaseLabel.textContent = P.phase;
        dom.telemetryPhaseLabel.className = (P.drunk ? 'text-rose-300' : 'text-emerald-300') + ' font-bold';
        dom.hudA.textContent = P.bac.toFixed(3);
        const b = Math.round(P.balance);
        dom.hudB.textContent = `${b}%`;
        dom.hudBBar.style.width = `${Math.max(5, b)}%`;
        const w = Math.round(P.water);
        dom.hudC.textContent = `${w}%`;
        dom.hudCBar.style.width = `${Math.max(5, w)}%`;
      }

      const labels = [
        { id: 'liv', scenes: [0], text: '간 → 간정맥', color: '#FDBA74', pos: V(-3.6, -3.5, 0.3) },
        { id: 'ivc', scenes: [0], text: '아래대정맥 → 우심방', color: '#93C5FD', pos: V(-2.9, -0.7, 0.4) },
        { id: 'rv', scenes: [0], text: '우심실 → 폐동맥', color: '#93C5FD', pos: V(-1.5, 1.7, 0.6) },
        { id: 'alv', scenes: [0], text: '폐포: 일부가 공기로 확산', color: '#7DD3FC', pos: V(2.5, -0.2, 0.6) },
        { id: 'meter', scenes: [0], text: '음주 측정 (날숨 : 혈액 ≈ 1 : 2100)', color: '#FBBF24', pos: V(4.7, 5.0, 0.2) },
        { id: 'pvl', scenes: [0], text: '폐정맥 → 좌심방', color: '#FCA5A5', pos: V(0.4, 0.4, -0.3) },
        { id: 'lv', scenes: [1], text: '좌심실 → 대동맥', color: '#FCA5A5', pos: V(-3.9, -2.8, 0.3) },
        { id: 'brain', scenes: [1], text: '뇌 (혈액-뇌 장벽 통과)', color: '#F9A8D4', pos: V(-3.3, 3.9, 0) },
        { id: 'pfc', scenes: [1], text: '이마엽: 판단·억제 저하', color: '#F472B6', pos: V(-1.6, 3.3, 0.5) },
        { id: 'gaba', scenes: [1], text: 'GABA-A: Cl⁻ 유입 ↑ (억제 강화)', color: '#86EFAC', pos: V(0.3, 1.9, 0.4) },
        { id: 'nmda', scenes: [1], text: 'NMDA: 흥분 신호 차단', color: '#93C5FD', pos: V(3.1, 2.4, 0.4) },
        { id: 'cbl', scenes: [2], text: '소뇌: 협응·균형 저하', color: '#F9A8D4', pos: V(-2.8, 2.0, 0.4) },
        { id: 'can', scenes: [2], text: '반고리관 · 팽대마루가 가벼워짐', color: '#A5F3FC', pos: V(1.2, 2.2, 0.3) },
        { id: 'eye', scenes: [2], text: '위치성 알코올 안진', color: '#7DD3FC', pos: V(3.6, -0.8, 0.6) },
        { id: 'sway', scenes: [2], text: '비틀거림', color: '#CBD5E1', pos: V(-0.6, -0.7, 0.5) },
        { id: 'gutS', scenes: [3], text: () => P.drunk ? '음주: Na⁺·물 흡수 ↓ · 장 속 물 ↑' : '정상: Na⁺와 함께 물 흡수', color: () => P.drunk ? '#FB7185' : '#34D399', pos: V(0, 3.2, 0.3) },
        { id: 'pump', scenes: [3], text: 'Na⁺/K⁺-ATPase', color: '#FBBF24', pos: V(-3.4, -1.1, 1.0) },
        { id: 'capG', scenes: [3], text: '모세혈관 (에탄올이 다시 도착)', color: '#FCA5A5', pos: V(1.6, -2.4, 0.5) },
        { id: 'kid', scenes: [3], text: '콩팥: 항이뇨호르몬 ↓ → 소변 ↑', color: '#FDE68A', pos: V(4.8, 2.8, -0.4) },
        { id: 'sb', scenes: [4], text: () => `혈중알코올농도 ${P.bac.toFixed(3)}%`, color: '#FBBF24', pos: V(-1.2, 3.8, 0.5) },
        { id: 'sCbl', scenes: [4], text: () => `소뇌 균형 저하 ${Math.round(P.balance)}%`, color: '#F472B6', pos: V(1.4, 2.5, 0.3) },
        { id: 'sLung', scenes: [4], text: '폐: 날숨으로 일부 배출', color: '#7DD3FC', pos: V(1.4, 1.4, 0.3) },
        { id: 'sGut', scenes: [4], text: () => `장 물 흡수 ${Math.round(P.water)}%`, color: '#FDA4AF', pos: V(1.4, -0.2, 0.3) }
      ];

      function bindSim() {
        document.querySelectorAll('.sim-preset-btn').forEach(bt => bt.addEventListener('click', () => setPreset(bt.dataset.preset)));
        document.getElementById('manualHoldBtn').addEventListener('click', passHour);
        setPreset('1');
      }

      return {
        build() { return [buildLungRoute(), buildBrain(), buildBalance(), buildGut(), buildSim()]; },
        update, hud, labels, bindSim, legendScene: 0,
        onScene(i) {}
      };
    })();
