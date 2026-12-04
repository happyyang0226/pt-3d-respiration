    /* =========================================================================
     * 1편 3D 모형과 물리
     * ========================================================================= */
    const EP = (() => {
      const M = {};
      const P = state.phys;
      Object.assign(P, { bac: 0, stomachPct: 0, gastricAbs: 0, intAbs: 0, fed: false, phase: 'READY' });
      const ETOH = 0x67e8f9;   // 에탄올 입자 색
      const SIM = { fed: false, S: 0, B: 0, absG: 0, absI: 0, t: 0, hist: [], fp: 0 };
      const DOSE = 6.5;          // g, 소주 한 잔
      const VD = 0.68 * 70000;   // g (Widmark r × 체중)

      /* ---------- 공통: 위 모형 ---------- */
      function buildStomach(parent, off, sc) {
        const grp = new THREE.Group();
        grp.position.copy(off); grp.scale.setScalar(sc);
        const path = curve([[-1.3, 1.5, 0], [-0.9, 0.3, 0], [-0.1, -0.8, 0], [1.1, -0.85, 0], [1.9, -0.25, 0]]);
        const radii = [1.35, 1.3, 1.1, 0.8, 0.45];
        const mat = glassMat(0xfb7185, 0.22, { emissiveIntensity: 0.15 });
        const rAt = t => { const x = t * 4, i = Math.min(3, Math.floor(x)); return radii[i] + (radii[i + 1] - radii[i]) * (x - i); };
        for (let i = 0; i <= 16; i++) {
          const t = i / 16, s = sphere(rAt(t), mat, 24);
          s.position.copy(path.getPointAt(t));
          grp.add(s);
        }
        const eso = tube(curve([[-1.6, 3.4, 0], [-1.5, 2.6, 0], [-1.15, 2.0, 0]]), 0.28, glassMat(0xfda4af, 0.4), 20);
        grp.add(eso);
        const pyl = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.12, 10, 24), stdMat(0xf43f5e, { emissiveIntensity: 0.5 }));
        pyl.position.copy(path.getPointAt(1)).add(V(0.2, 0.08, 0)); pyl.rotation.y = Math.PI / 2; pyl.rotation.x = 0.4;
        grp.add(pyl);
        const duo = curve([[2.15, -0.15, 0], [2.7, 0.0, 0.1], [3.1, -0.6, 0.2], [2.9, -1.5, 0.2]]);
        grp.add(tube(duo, 0.32, glassMat(0xfda4af, 0.3), 30));
        // 위 안의 에탄올·음식·위산
        const etoh = [];
        for (let i = 0; i < 70; i++) {
          const m = sphere(0.07, new THREE.MeshBasicMaterial({ color: ETOH }), 8);
          grp.add(m);
          etoh.push({ mesh: m, t: Math.random() * 0.85, r: Math.random() * 0.6, a: Math.random() * 6.28, ph: Math.random() * 6, out: -1 });
        }
        const food = [];
        for (let i = 0; i < 16; i++) {
          const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18 + Math.random() * 0.1), stdMat(0xa16207, { emissiveIntensity: 0.1, roughness: 0.8 }));
          const t = 0.1 + Math.random() * 0.6, p = path.getPointAt(t);
          m.position.copy(p).add(V((Math.random() - .5) * rAt(t), (Math.random() - .5) * rAt(t) * 0.8, (Math.random() - .5) * rAt(t) * 0.8));
          grp.add(m); food.push(m);
        }
        const acid = [];
        for (let i = 0; i < 24; i++) {
          const m = sphere(0.05, new THREE.MeshBasicMaterial({ color: 0xff4d4d }), 6);
          grp.add(m);
          acid.push({ mesh: m, t: 0.15 + Math.random() * 0.6, a: Math.random() * 6.28, k: Math.random() });
        }
        parent.add(grp);
        return { grp, path, rAt, etoh, food, acid, pyl, duo };
      }

      function stepStomach(S, dt, now, emptyRate, amount, fedK) {
        const s = dt / 1000;
        S.food.forEach((f, i) => { const k = lerpTo(f.scale.x, fedK > 0.5 ? 1 : 0.001, dt, 0.004); f.scale.setScalar(k); f.rotation.y += s * 0.3; });
        S.pyl.scale.setScalar(1 + emptyRate * 0.5 + Math.sin(now * 0.004) * 0.05 * emptyRate);
        const visible = Math.round(S.etoh.length * amount);
        S.etoh.forEach((e, i) => {
          e.ph += s;
          if (e.out >= 0) {
            e.out += s * 0.35;
            if (e.out > 1) e.out = -1;
            else { e.mesh.position.copy(S.duo.getPointAt(Math.min(1, e.out))); e.mesh.visible = true; return; }
          }
          e.mesh.visible = i < visible;
          if (!e.mesh.visible) return;
          e.t += s * (0.02 + emptyRate * 0.06) * (fedK > 0.5 ? 0.5 : 1);
          if (e.t > 0.98) { e.t = 0.05 + Math.random() * 0.2; if (Math.random() < 0.5 + emptyRate * 0.5) e.out = 0; }
          const p = S.path.getPointAt(Math.min(1, e.t)), R = S.rAt(e.t) * 0.75;
          e.mesh.position.set(p.x + Math.cos(e.a + e.ph * 0.6) * R * e.r, p.y + Math.sin(e.ph * 0.9 + e.a) * R * e.r * 0.6, p.z + Math.sin(e.a + e.ph * 0.6) * R * e.r);
        });
        S.acid.forEach(a => {
          a.k += s * 0.4;
          if (a.k > 1) { a.k = 0; a.t = 0.15 + Math.random() * 0.6; a.a = Math.random() * 6.28; }
          const p = S.path.getPointAt(a.t), R = S.rAt(a.t) * (1.0 - a.k * 0.5);
          a.mesh.position.set(p.x + Math.cos(a.a) * R, p.y + Math.sin(a.a) * R * 0.3, p.z + Math.sin(a.a) * R);
        });
      }

      /* ---------- (0) 입안 · 식도 ---------- */
      function buildMouth() {
        const g = new THREE.Group();
        g.userData.scenes = [0];
        const mouthC = V(-1.2, 2.4, 0);
        const cav = new THREE.Mesh(new THREE.SphereGeometry(1.4, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.62), glassMat(0xfda4af, 0.22));
        cav.position.copy(mouthC); cav.rotation.z = Math.PI * 0.5; cav.scale.set(1, 1.2, 0.9);
        g.add(cav);
        const tongue = sphere(1, stdMat(0xf472b6, { emissiveIntensity: 0.15, roughness: 0.6 }), 28);
        tongue.scale.set(1.1, 0.35, 0.7); tongue.position.copy(mouthC).add(V(0.1, -0.6, 0));
        g.add(tongue);
        // 혀 밑 정맥 · 점막 모세혈관
        M.veins = [];
        [[-0.5, -0.95, 0.45], [-0.5, -0.95, -0.45]].forEach(o => {
          const c = curve([mouthC.clone().add(V(o[0] - 0.4, o[1], o[2])), mouthC.clone().add(V(o[0] + 0.5, o[1] - 0.05, o[2] * 0.8)), mouthC.clone().add(V(1.2, -1.3, o[2] * 0.4))]);
          g.add(tube(c, 0.05, stdMat(0x6366f1, { emissiveIntensity: 0.4 }), 16));
          M.veins.push(c);
        });
        const esoC = curve([mouthC.clone().add(V(1.0, -1.0, 0)), V(0.2, 0.2, 0), V(0.4, -1.6, 0), V(0.7, -3.2, 0)]);
        g.add(tube(esoC, 0.3, glassMat(0xfda4af, 0.35, { emissiveIntensity: 0.2 }), 50));
        for (let i = 0; i < 14; i++) {
          const r = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.03, 6, 20), stdMat(0xf9a8d4, { emissiveIntensity: 0.2 }));
          const p = esoC.getPointAt(0.12 + i * 0.06), tg = esoC.getTangentAt(0.12 + i * 0.06);
          r.position.copy(p); r.lookAt(p.clone().add(tg)); g.add(r);
        }
        M.esoC = esoC;
        const st = sphere(1, glassMat(0xfb7185, 0.25), 24);
        st.scale.set(1.3, 1.0, 1.0); st.position.set(1.4, -4.0, 0);
        g.add(st);
        // 소주잔
        M.glass = new THREE.Group();
        M.glass.position.copy(mouthC).add(V(-2.0, 0.9, 0.2));
        const cup = cyl(0.42, 0.32, 0.9, glassMat(0xe0f2fe, 0.3, { emissiveIntensity: 0.1 }), 24, true);
        const liquid = cyl(0.38, 0.3, 0.6, glassMat(ETOH, 0.5, { emissiveIntensity: 0.4 }), 24);
        liquid.position.y = -0.12;
        M.glass.add(cup, liquid);
        M.glass.rotation.z = -1.1;
        g.add(M.glass);
        const pour = curve([M.glass.position.clone().add(V(0.45, 0.25, 0)), mouthC.clone().add(V(-0.6, 0.3, 0)), mouthC.clone().add(V(0.4, -0.4, 0)), mouthC.clone().add(V(1.0, -1.0, 0))]);
        M.pour = makeFlow(g, pour, 18, 0.07, ETOH, 0.5, { spread: 0.08 });
        M.esoFlow = makeFlow(g, esoC, 26, 0.07, ETOH, 0.32, { spread: 0.12 });
        M.veinFlow = M.veins.map(c => makeFlow(g, c, 3, 0.05, ETOH, 0.25));
        M.mouthC = mouthC;
        return g;
      }

      /* ---------- (1) 위 ---------- */
      function buildStomachScene() {
        const g = new THREE.Group();
        g.userData.scenes = [1];
        M.st1 = buildStomach(g, V(-0.4, 0.4, 0), 1.05);
        return g;
      }

      /* ---------- (2) 위벽 단면 ---------- */
      function buildWall() {
        const g = new THREE.Group();
        g.userData.scenes = [2];
        const W = 6.4, D = 3.2;
        const mucus = new THREE.Mesh(new THREE.BoxGeometry(W, 0.2, D), glassMat(0xf8fafc, 0.25));
        mucus.position.y = 1.15; g.add(mucus);
        const cellMat = stdMat(0xf9a8d4, { emissiveIntensity: 0.15, transparent: true, opacity: 0.8, roughness: 0.6 });
        for (let x = 0; x < 14; x++) for (let z = 0; z < 5; z++) {
          if ((x % 5 === 2) && (z % 2 === 1)) continue; // 위소와
          const c = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.8, 0.55), cellMat);
          c.position.set(-W / 2 + 0.25 + x * 0.455, 0.6, -D / 2 + 0.35 + z * 0.62);
          g.add(c);
        }
        const lam = new THREE.Mesh(new THREE.BoxGeometry(W, 0.8, D), glassMat(0xfecdd3, 0.15));
        lam.position.y = -0.2; g.add(lam);
        const sub = new THREE.Mesh(new THREE.BoxGeometry(W, 1.0, D), glassMat(0xfde68a, 0.1));
        sub.position.y = -1.1; g.add(sub);
        M.caps = [];
        for (let k = 0; k < 4; k++) {
          const z = -1.1 + k * 0.75;
          const c = curve([[-3.0, -0.3, z], [-1.5, -0.05, z + 0.2], [0, -0.35, z - 0.1], [1.5, -0.05, z + 0.15], [3.0, -0.3, z]]);
          g.add(tube(c, 0.06, stdMat(0xef4444, { emissiveIntensity: 0.35 }), 40));
          M.caps.push(c);
        }
        const venC = curve([[-3.0, -1.1, 0], [0, -1.15, 0.1], [2.8, -1.1, 0], [3.8, -1.6, 0], [4.3, -3.0, 0]]);
        g.add(tube(venC, 0.2, stdMat(0x7c3aed, { emissiveIntensity: 0.35, transparent: true, opacity: 0.8 }), 50));
        M.venFlow = makeFlow(g, venC, 22, 0.07, ETOH, 0.18, { spread: 0.08 });
        M.diff = [];
        for (let i = 0; i < 80; i++) {
          const m = sphere(0.065, new THREE.MeshBasicMaterial({ color: ETOH }), 8);
          g.add(m);
          M.diff.push({ mesh: m, y: 1.3 + Math.random() * 1.6, x: (Math.random() - .5) * W * 0.9, z: (Math.random() - .5) * D * 0.85, v: 0.15 + Math.random() * 0.25, ph: Math.random() * 6 });
        }
        M.acidW = [];
        for (let i = 0; i < 16; i++) {
          const m = sphere(0.05, new THREE.MeshBasicMaterial({ color: 0xff4d4d }), 6);
          g.add(m);
          M.acidW.push({ mesh: m, x: -W / 2 + 0.25 + (2 + 5 * (i % 3)) * 0.455, z: -D / 2 + 0.35 + (1 + 2 * (i % 2)) * 0.62, t: Math.random() });
        }
        return g;
      }

      /* ---------- (3) 융모 · 위창자간막정맥 · 문맥 · 간 ---------- */
      function buildLiver(parent, pos, sc) {
        const liv = new THREE.Group();
        liv.position.copy(pos); liv.scale.setScalar(sc);
        const mat = stdMat(0x9a3412, { emissiveIntensity: 0.2, roughness: 0.45 });
        const a = sphere(1, mat, 28); a.scale.set(1.7, 0.95, 1.0);
        const b = sphere(1, mat, 28); b.scale.set(0.9, 0.7, 0.8); b.position.set(-1.3, -0.25, 0.1);
        liv.add(a, b);
        parent.add(liv);
        return { grp: liv, mat };
      }

      function buildVilli() {
        const g = new THREE.Group();
        g.userData.scenes = [3];
        const base = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.5, 3.0), stdMat(0xf9a8d4, { emissiveIntensity: 0.12, transparent: true, opacity: 0.7 }));
        base.position.set(-2.2, -1.6, 0); g.add(base);
        const vMat = glassMat(0xfda4af, 0.35, { emissiveIntensity: 0.2 });
        M.villi = [];
        for (let x = 0; x < 4; x++) for (let z = 0; z < 3; z++) {
          const vx = -3.8 + x * 1.05 + (z % 2) * 0.3, vz = -1.0 + z * 1.0;
          const v = new THREE.Group();
          const body = cyl(0.3, 0.34, 2.0, vMat, 16);
          const tip = sphere(0.3, vMat, 16); tip.position.y = 1.0;
          const cap = tube(curve([[-0.15, -1.0, 0], [-0.17, 0.6, 0], [0, 1.05, 0], [0.17, 0.6, 0], [0.15, -1.0, 0]]), 0.035, stdMat(0xef4444, { emissiveIntensity: 0.5 }), 24);
          const lac = cyl(0.05, 0.05, 1.8, stdMat(0xf8fafc, { emissiveIntensity: 0.3 }), 8);
          v.add(body, tip, cap, lac);
          v.position.set(vx, -0.35, vz);
          g.add(v); M.villi.push(v);
        }
        M.lumenE = [];
        for (let i = 0; i < 60; i++) {
          const m = sphere(0.065, new THREE.MeshBasicMaterial({ color: ETOH }), 8);
          g.add(m);
          M.lumenE.push({ mesh: m, k: Math.floor(Math.random() * 12), t: Math.random(), a: Math.random() * 6.28 });
        }
        const smv = curve([[-4.2, -1.9, 0], [-2.2, -2.0, 0.2], [0.0, -1.9, 0], [1.4, -1.0, 0], [2.0, 0.4, 0], [2.6, 1.3, 0]]);
        g.add(tube(smv, 0.16, stdMat(0x7c3aed, { emissiveIntensity: 0.35 }), 60));
        const gastric = curve([[0.6, 2.6, 0.2], [1.5, 2.0, 0.1], [2.4, 1.4, 0]]);
        g.add(tube(gastric, 0.1, stdMat(0x7c3aed, { emissiveIntensity: 0.3, transparent: true, opacity: 0.7 }), 20));
        const portal = curve([[2.6, 1.3, 0], [3.2, 1.7, 0], [3.8, 2.0, 0]]);
        g.add(tube(portal, 0.26, stdMat(0x6d28d9, { emissiveIntensity: 0.5 }), 20));
        M.smvFlow = makeFlow(g, smv, 30, 0.07, ETOH, 0.14, { spread: 0.08 });
        M.gasFlow = makeFlow(g, gastric, 6, 0.06, ETOH, 0.25);
        M.portFlow = makeFlow(g, portal, 10, 0.08, ETOH, 0.5, { spread: 0.1 });
        M.liv3 = buildLiver(g, V(4.6, 2.3, 0), 0.95);
        return g;
      }

      /* ---------- (4) 시뮬레이터 ---------- */
      function buildSim() {
        const g = new THREE.Group();
        g.userData.scenes = [4];
        M.st4 = buildStomach(g, V(-2.3, 1.2, 0), 0.82);
        const coil = [];
        for (let i = 0; i <= 80; i++) { const t = i / 80; coil.push(V(-1.6 + Math.cos(t * 18) * 1.1 + t * 1.2, -1.6 - t * 1.8 + Math.sin(t * 18) * 0.35, Math.sin(t * 18) * 0.8)); }
        const coilC = new THREE.CatmullRomCurve3(coil);
        g.add(tube(coilC, 0.2, glassMat(0xfda4af, 0.35), 240));
        M.coilC = coilC;
        M.intE = makeFlow(g, coilC, 40, 0.07, ETOH, 0.06);
        const smv = curve([[-0.5, -2.6, -0.6], [0.8, -2.2, -0.3], [1.6, -0.8, 0], [1.8, 0.6, 0]]);
        const gv = curve([[-1.4, 1.3, 0], [0.2, 1.0, 0], [1.8, 0.6, 0]]);
        const pv = curve([[1.8, 0.6, 0], [2.3, 1.3, 0], [2.6, 1.8, 0]]);
        g.add(tube(smv, 0.13, stdMat(0x7c3aed, { emissiveIntensity: 0.35 }), 40));
        g.add(tube(gv, 0.09, stdMat(0x7c3aed, { emissiveIntensity: 0.35 }), 30));
        g.add(tube(pv, 0.22, stdMat(0x6d28d9, { emissiveIntensity: 0.5 }), 20));
        M.smv4 = makeFlow(g, smv, 20, 0.07, ETOH, 0.3);
        M.gv4 = makeFlow(g, gv, 10, 0.06, ETOH, 0.3);
        M.pv4 = makeFlow(g, pv, 10, 0.08, ETOH, 0.6);
        M.liv4 = buildLiver(g, V(3.4, 2.2, 0), 0.8);
        return g;
      }

      /* ---------- 업데이트 ---------- */
      function update(dt, now, sc) {
        const s = dt / 1000;
        if (sc === 0 || sceneGroups[0].visible) {
          const c = (state.sceneTime % 9000) / 9000;
          const pouring = c < 0.45;
          M.glass.rotation.z = pouring ? -1.7 : lerpTo(M.glass.rotation.z, -1.1, dt);
          stepFlow(M.pour, dt, pouring ? 1 : 0.0);
          M.pour.forEach(p => p.mesh.visible = pouring);
          stepFlow(M.esoFlow, dt, 1);
          M.veinFlow.forEach(f => stepFlow(f, dt, 0.8));
          if (sc === 0) { P.phase = 'ORAL'; P.stomachPct = lerpTo(P.stomachPct, 95, dt, 0.001); P.bac = 0; P.gastricAbs = 0; P.intAbs = 0; }
        }
        if (sc === 1 || sceneGroups[1].visible) {
          const fed = Math.floor(state.sceneTime / 8000) % 2 === 1;
          P.fed = fed;
          stepStomach(M.st1, dt, now, fed ? 0.15 : 1.0, fed ? 0.9 : 0.55, fed ? 1 : 0);
          if (sc === 1) {
            P.phase = fed ? 'FED' : 'FASTING';
            P.stomachPct = lerpTo(P.stomachPct, fed ? 85 : 35, dt, 0.002);
            P.bac = lerpTo(P.bac, fed ? 0.006 : 0.012, dt, 0.0015);
          }
        }
        if (sc === 2 || sceneGroups[2].visible) {
          M.diff.forEach(d => {
            d.ph += s;
            d.y -= s * d.v * (d.y > 1.2 ? 0.35 : 1.0);
            if (d.y < -0.25) { d.y = 1.3 + Math.random() * 1.6; d.x = (Math.random() - .5) * 5.8; }
            d.mesh.position.set(d.x + Math.sin(d.ph * 1.7) * 0.08, d.y, d.z + Math.cos(d.ph * 1.3) * 0.08);
          });
          stepFlow(M.venFlow, dt, 1);
          M.acidW.forEach(a => { a.t += s * 0.5; if (a.t > 1) a.t = 0; a.mesh.position.set(a.x, 0.3 + a.t * 1.6, a.z); });
          if (sc === 2) { P.phase = 'DIFFUSE'; P.gastricAbs = lerpTo(P.gastricAbs, 20, dt, 0.0006); P.bac = lerpTo(P.bac, 0.004, dt, 0.001); }
        }
        if (sc === 3 || sceneGroups[3].visible) {
          M.lumenE.forEach(e => {
            e.t += s * 0.35;
            if (e.t > 1) { e.t = 0; e.k = Math.floor(Math.random() * 12); e.a = Math.random() * 6.28; }
            const v = M.villi[e.k].position;
            const r = 0.75 * (1 - Math.min(1, e.t * 1.6));
            e.mesh.position.set(v.x + Math.cos(e.a) * (0.3 + r), v.y + 1.6 - e.t * 2.8, v.z + Math.sin(e.a) * (0.3 + r));
          });
          M.villi.forEach((v, i) => { v.rotation.z = Math.sin(now * 0.0012 + i) * 0.06; });
          stepFlow(M.smvFlow, dt, 1); stepFlow(M.gasFlow, dt, 1); stepFlow(M.portFlow, dt, 1);
          M.liv3.mat.emissiveIntensity = 0.2 + 0.25 * (0.5 + 0.5 * Math.sin(now * 0.003));
          if (sc === 3) { P.phase = 'PORTAL'; P.intAbs = lerpTo(P.intAbs, 80, dt, 0.0006); P.gastricAbs = lerpTo(P.gastricAbs, 20, dt, 0.001); P.bac = lerpTo(P.bac, 0.012, dt, 0.0008); P.stomachPct = lerpTo(P.stomachPct, 5, dt, 0.001); }
        }
        if (sc === 4 || sceneGroups[4].visible) updateSim(dt, now, sc === 4);
      }

      function updateSim(dt, now, active) {
        if (active) {
          const min = (dt / 1000) * 1.0;             // 화면 1초 = 1분
          SIM.t += min;
          const kEmpty = SIM.fed ? 0.012 : 0.07;      // 위 배출 속도 (1/분)
          const kGas = 0.0035;                        // 위 점막 흡수 (1/분)
          const fpe = SIM.fed ? 0.18 : 0.04;          // 위의 첫 통과 대사 비율 (예시)
          const emptied = SIM.S * kEmpty * min, gAbs = SIM.S * kGas * min;
          SIM.S = Math.max(0, SIM.S - emptied - gAbs);
          const toBlood = emptied * (1 - fpe) + gAbs;
          SIM.fp += emptied * fpe;
          SIM.absG += gAbs; SIM.absI += emptied * (1 - fpe);
          SIM.B += toBlood;
          const vmax = 0.12 * min, km = 0.4;          // 간 분해 (g/분, 포화)
          SIM.B = Math.max(0, SIM.B - vmax * SIM.B / (km + SIM.B));
          P.bac = SIM.B / VD * 100;
          const tot = SIM.absG + SIM.absI;
          P.gastricAbs = tot > 0.01 ? SIM.absG / tot * 100 : 0;
          P.intAbs = tot > 0.01 ? SIM.absI / tot * 100 : 0;
          P.stomachPct = Math.min(100, SIM.S / DOSE * 100);
          P.fed = SIM.fed;
          P.phase = SIM.fed ? 'SIM·FED' : 'SIM·FAST';
          if (SIM.hist.length === 0 || SIM.t - SIM.hist[SIM.hist.length - 1][0] >= 1) {
            SIM.hist.push([SIM.t, P.bac]);
            if (SIM.hist.length > 240) SIM.hist.shift();
            drawChart();
          }
          const clock = document.getElementById('simClock');
          if (clock) clock.textContent = `${Math.floor(SIM.t / 60)}시간 ${String(Math.floor(SIM.t % 60)).padStart(2, '0')}분`;
        }
        const amt = Math.min(1, SIM.S / DOSE);
        const rate = Math.min(1.5, SIM.S * (SIM.fed ? 0.012 : 0.07) * 6);
        stepStomach(M.st4, dt, now, SIM.fed ? 0.2 : 1.0, amt, SIM.fed ? 1 : 0);
        stepFlow(M.intE, dt, 0.3 + rate);
        M.intE.forEach((p, i) => p.mesh.visible = i < Math.round(M.intE.length * Math.min(1, rate + 0.05 * (SIM.B > 0.2))));
        [M.smv4, M.gv4, M.pv4].forEach(f => { stepFlow(f, dt, 0.3 + rate); f.forEach(p => p.mesh.visible = rate > 0.03 || SIM.B > 0.3); });
        M.liv4.mat.emissiveIntensity = 0.15 + Math.min(1, P.bac / 0.02) * 0.9;
      }

      function drawChart() {
        const svg = document.getElementById('bacChart');
        if (!svg) return;
        const W = 220, H = 56, maxT = Math.max(120, SIM.t), maxY = 0.02;
        const pts = SIM.hist.map(([t, y]) => `${(t / maxT * W).toFixed(1)},${(H - Math.min(1, y / maxY) * (H - 4)).toFixed(1)}`).join(' ');
        svg.innerHTML = `<rect x="0" y="0" width="${W}" height="${H}" fill="rgba(15,23,42,.6)" rx="6"/>`
          + `<line x1="0" x2="${W}" y1="${H - 0.01 / maxY * (H - 4)}" y2="${H - 0.01 / maxY * (H - 4)}" stroke="rgba(148,163,184,.35)" stroke-dasharray="3 3"/>`
          + `<text x="4" y="${H - 0.01 / maxY * (H - 4) - 3}" fill="#94a3b8" font-size="8">0.010%</text>`
          + `<polyline points="${pts}" fill="none" stroke="${SIM.fed ? '#34d399' : '#fbbf24'}" stroke-width="2"/>`;
      }

      function drink() {
        SIM.S += DOSE;
        if (SIM.hist.length === 0) SIM.hist.push([SIM.t, P.bac]);
      }

      function setPreset(p) {
        SIM.fed = p === 'fed';
        Object.assign(SIM, { S: 0, B: 0, absG: 0, absI: 0, t: 0, hist: [], fp: 0 });
        P.bac = 0; P.gastricAbs = 0; P.intAbs = 0; P.stomachPct = 0;
        drawChart();
        document.querySelectorAll('.sim-preset-btn').forEach(b => {
          b.className = b.dataset.preset === p
            ? "sim-preset-btn px-2.5 py-1.5 rounded-lg text-xs font-bold bg-amber-500/25 text-amber-300 border border-amber-400/60 transition cursor-pointer"
            : "sim-preset-btn px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-900/90 hover:bg-slate-800 text-slate-300 border border-slate-700 transition cursor-pointer";
        });
      }

      function hud() {
        dom.telemetryPhaseLabel.textContent = P.phase;
        dom.telemetryPhaseLabel.className = (P.fed ? 'text-emerald-300' : 'text-amber-400') + ' font-bold';
        dom.hudA.textContent = P.bac.toFixed(3);
        const sp = Math.round(P.stomachPct);
        dom.hudB.textContent = `${sp}%`;
        dom.hudBBar.style.width = `${Math.max(5, sp)}%`;
        dom.hudC.textContent = `위 ${Math.round(P.gastricAbs)}% · 소장 ${Math.round(P.intAbs)}%`;
        dom.hudCBar.style.width = `${Math.max(5, P.intAbs)}%`;
      }

      const labels = [
        { id: 'glass', scenes: [0], text: '소주 한 잔 (약 50 mL)', color: '#67E8F9', pos: () => M.glass.position.clone().add(V(-0.2, 0.9, 0)) },
        { id: 'oral', scenes: [0], text: '입안 점막 · 혀 밑 정맥: 소량 흡수', color: '#C4B5FD', pos: () => M.mouthC.clone().add(V(0.2, -1.5, 0.6)) },
        { id: 'eso', scenes: [0], text: '식도 → 위', color: '#FDA4AF', pos: V(1.2, -1.4, 0.3) },
        { id: 'fed', scenes: [1], text: () => P.fed ? '식사 후: 음식이 섞여 위 배출 느림' : '공복: 날문이 빨리 열림', color: () => P.fed ? '#34D399' : '#FBBF24', pos: V(-1.0, 3.0, 0.3) },
        { id: 'pyl', scenes: [1], text: '날문 괄약근 → 샘창자', color: '#FB7185', pos: V(2.6, -0.6, 0.6) },
        { id: 'acid', scenes: [1], text: '● 위산(H⁺) 분비', color: '#FF6B6B', pos: V(-2.6, 0.2, 0.6) },
        { id: 'etohLeg', scenes: [1, 2, 3], text: '● 에탄올', color: '#67E8F9', pos: V(-3.0, -2.4, 0.5) },
        { id: 'grad', scenes: [2], text: '농도 높음 (위 안쪽)', color: '#67E8F9', pos: V(-2.4, 2.9, 1.2) },
        { id: 'muc', scenes: [2], text: '점액층 · 위 점막 상피', color: '#F9A8D4', pos: V(2.8, 1.2, 1.6) },
        { id: 'cap', scenes: [2], text: '모세혈관 (농도 낮음)', color: '#FCA5A5', pos: V(-2.6, -0.3, 1.7) },
        { id: 'gv', scenes: [2], text: '위정맥 → 문맥', color: '#C4B5FD', pos: V(4.0, -2.4, 0.3) },
        { id: 'villi', scenes: [3], text: '소장 융모 (약 80% 흡수)', color: '#FDA4AF', pos: V(-2.4, 1.6, 1.2) },
        { id: 'smv', scenes: [3], text: '위창자간막정맥', color: '#C4B5FD', pos: V(0.6, -2.4, 0.4) },
        { id: 'gas', scenes: [3], text: '위정맥 (위에서 흡수된 것)', color: '#C4B5FD', pos: V(0.8, 3.0, 0.3) },
        { id: 'portal', scenes: [3], text: '문맥 → 간', color: '#A78BFA', pos: V(3.0, 1.1, 0.5) },
        { id: 'liver', scenes: [3], text: '간', color: '#FDBA74', pos: V(4.6, 3.5, 0) },
        { id: 'sSt', scenes: [4], text: () => `위 속 에탄올 ${Math.round(P.stomachPct)}%`, color: '#67E8F9', pos: V(-2.6, 3.0, 0) },
        { id: 'sLiv', scenes: [4], text: () => `간 도착 → 혈중 ${P.bac.toFixed(3)}%`, color: '#FDBA74', pos: V(3.4, 3.4, 0) }
      ];

      function bindSim() {
        document.querySelectorAll('.sim-preset-btn').forEach(b => b.addEventListener('click', () => setPreset(b.dataset.preset)));
        document.getElementById('manualHoldBtn').addEventListener('click', drink);
        setPreset('fast');
      }

      return {
        build() { return [buildMouth(), buildStomachScene(), buildWall(), buildVilli(), buildSim()]; },
        update, hud, labels, bindSim, legendScene: 1,
        onScene(i) {}
      };
    })();
