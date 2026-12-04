    /* =========================================================================
     * 2편 3D 모형과 물리
     * ========================================================================= */
    const EP = (() => {
      const M = {};
      const P = state.phys;
      Object.assign(P, { acal: 0, ratio: 0.1, atp: 0.1, phase: 'READY', flush: false });
      const SIM = { mode: 'normal', E: 0, A: 0, Ac: 0, nadh: 0.1, atp: 0.1 };

      /* ---------- 분자 모형 ---------- */
      const atomMat = {
        C: stdMat(0x334155, { emissiveIntensity: 0.15 }),
        O: stdMat(0xef4444, { emissiveIntensity: 0.3 }),
        H: stdMat(0xf8fafc, { emissiveIntensity: 0.2 })
      };
      function atom(el, x, y, z, parent) {
        const r = el === 'H' ? 0.09 : (el === 'O' ? 0.16 : 0.17);
        const m = sphere(r, atomMat[el], 12); m.position.set(x, y, z); parent.add(m); return m;
      }
      function mol(kind, glow) {
        const g = new THREE.Group();
        if (kind === 'etoh') {        // CH3-CH2-OH
          atom('C', -0.25, 0, 0, g); atom('C', 0.05, 0.12, 0, g); atom('O', 0.33, -0.02, 0, g); atom('H', 0.48, 0.08, 0, g);
          atom('H', -0.4, 0.12, 0.12, g); atom('H', -0.32, -0.12, 0.1, g); atom('H', -0.3, -0.02, -0.16, g);
        } else if (kind === 'acal') { // CH3-CHO
          atom('C', -0.22, 0, 0, g); atom('C', 0.08, 0.1, 0, g); atom('O', 0.34, 0.0, 0, g); atom('H', 0.1, 0.26, 0, g);
          atom('H', -0.37, 0.1, 0.12, g); atom('H', -0.3, -0.14, 0.08, g);
        } else if (kind === 'acet') { // CH3-COO⁻
          atom('C', -0.22, 0, 0, g); atom('C', 0.08, 0.06, 0, g); atom('O', 0.3, 0.2, 0, g); atom('O', 0.3, -0.12, 0, g);
          atom('H', -0.37, 0.1, 0.12, g); atom('H', -0.3, -0.14, 0.08, g);
        } else if (kind === 'co2') {
          atom('O', -0.28, 0, 0, g); atom('C', 0, 0, 0, g); atom('O', 0.28, 0, 0, g);
        } else if (kind === 'h2o') {
          atom('O', 0, 0, 0, g); atom('H', 0.14, 0.1, 0, g); atom('H', -0.14, 0.1, 0, g);
        }
        if (glow) { const halo = sphere(0.45, new THREE.MeshBasicMaterial({ color: glow, transparent: true, opacity: 0.16, depthWrite: false }), 12); g.add(halo); }
        g.scale.setScalar(1.4);
        return g;
      }
      // NAD⁺ (주황) ↔ NADH (파랑 + 수소)
      function nad() {
        const g = new THREE.Group();
        const mat = stdMat(0xf59e0b, { emissiveIntensity: 0.6 });
        const a = sphere(0.16, mat, 12), b = sphere(0.16, mat, 12);
        a.position.x = -0.2; b.position.x = 0.2;
        const bar = cyl(0.05, 0.05, 0.4, mat, 8); bar.rotation.z = Math.PI / 2;
        const h = sphere(0.09, atomMat.H, 10); h.position.set(0.2, 0.2, 0); h.visible = false;
        g.add(a, b, bar, h);
        g.userData = { mat, h };
        return g;
      }
      function setNad(n, reduced) {
        n.userData.h.visible = reduced;
        n.userData.mat.color.setHex(reduced ? 0x3b82f6 : 0xf59e0b);
        n.userData.mat.emissive.setHex(reduced ? 0x3b82f6 : 0xf59e0b);
      }

      /* ---------- 효소 반응 무대 ---------- */
      function enzyme(color, size) {
        const g = new THREE.Group();
        const mat = stdMat(color, { emissiveIntensity: 0.3, roughness: 0.5, transparent: true, opacity: 0.85 });
        const lobes = [[-0.5, 0.1, 0, 0.75], [0.5, 0.05, 0, 0.7], [0, 0.55, -0.1, 0.55], [0, -0.45, 0.2, 0.5]];
        lobes.forEach(l => { const s = sphere(l[3] * size, mat, 20); s.position.set(l[0] * size, l[1] * size, l[2] * size); g.add(s); });
        g.userData.mat = mat;
        return g;
      }
      function station(parent, pos, enzColor, inK, outK, inGlow, outGlow) {
        const S = { lanes: [], enz: enzyme(enzColor, 1.0) };
        S.enz.position.copy(pos);
        parent.add(S.enz);
        for (let k = 0; k < 3; k++) {
          const a = mol(inK, inGlow), b = mol(outK, outGlow), n = nad();
          parent.add(a, b, n);
          S.lanes.push({ a, b, n, off: k / 3, z: (k - 1) * 0.5 });
        }
        S.pos = pos;
        return S;
      }
      function stepStation(S, dt, speed = 1) {
        const p0 = S.pos;
        let busy = 0;
        S.lanes.forEach(L => {
          const c = ((state.sceneTime / 4200) * speed + L.off) % 1;
          const zIn = L.z;
          // 기질: 왼쪽 → 효소
          if (c < 0.4) {
            const k = c / 0.4;
            L.a.visible = true; L.b.visible = false;
            L.a.position.set(p0.x - 3.2 + k * 3.0, p0.y + Math.sin(k * 6) * 0.25, p0.z + zIn);
            L.a.rotation.y += dt * 0.002;
          } else if (c < 0.55) {
            L.a.visible = false; L.b.visible = false; busy++;
          } else {
            const k = (c - 0.55) / 0.45;
            L.a.visible = false; L.b.visible = true;
            L.b.position.set(p0.x + 0.4 + k * 3.0, p0.y - 0.1 + Math.sin(k * 5) * 0.25, p0.z + zIn);
            L.b.rotation.y += dt * 0.002;
          }
          // 조효소: 위 → 효소 → 아래 오른쪽
          if (c < 0.45) {
            const k = c / 0.45; setNad(L.n, false);
            L.n.position.set(p0.x - 0.6 + zIn * 0.4, p0.y + 2.6 - k * 1.9, p0.z + 0.9);
          } else {
            const k = (c - 0.45) / 0.55; setNad(L.n, true);
            L.n.position.set(p0.x + 0.6 + k * 1.8, p0.y - 0.8 - k * 1.6, p0.z + 0.9 + zIn * 0.4);
          }
        });
        S.enz.userData.mat.emissiveIntensity = 0.25 + busy * 0.35;
        S.enz.rotation.y = Math.sin(state.sceneTime * 0.001) * 0.2;
      }

      /* ---------- (0) 간세포 세포질 · ADH ---------- */
      function buildADH() {
        const g = new THREE.Group();
        g.userData.scenes = [0];
        const cell = sphere(1, glassMat(0xfdba74, 0.08), 40);
        cell.scale.set(6, 3.6, 3.2); g.add(cell);
        const sinus = tube(curve([[-5.5, -2.8, -1.5], [-4.6, 0, -1.2], [-5.4, 2.8, -1.0]]), 0.5, glassMat(0xdc2626, 0.3), 30);
        g.add(sinus);
        const nuc = sphere(1, glassMat(0x8b5cf6, 0.18), 24); nuc.scale.set(1.2, 1, 1); nuc.position.set(3.2, 1.6, -1.8); g.add(nuc);
        M.adh = station(g, V(0, 0, 0), 0x38bdf8, 'etoh', 'acal', 0x67e8f9, 0xfb923c);
        // CYP2E1 (소포체) 표시
        const er = tube(curve([[1.8, -2.2, -1.2], [2.8, -1.6, -1.0], [3.6, -2.4, -1.1], [4.4, -1.8, -1.0]]), 0.18, glassMat(0xa3e635, 0.35), 30);
        g.add(er);
        return g;
      }

      /* ---------- (1) 미토콘드리아 · ALDH2 ---------- */
      function buildMito(parent, pos, sc, opacity = 0.14) {
        const grp = new THREE.Group();
        grp.position.copy(pos); grp.scale.setScalar(sc);
        const outer = sphere(1, glassMat(0x84cc16, opacity), 40); outer.scale.set(5.2, 2.6, 2.5);
        const inner = sphere(1, glassMat(0x65a30d, opacity * 0.8), 40); inner.scale.set(4.8, 2.25, 2.15);
        grp.add(outer, inner);
        for (let i = 0; i < 7; i++) {
          const cr = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.06, 6, 32, Math.PI), stdMat(0x4d7c0f, { emissiveIntensity: 0.35, transparent: true, opacity: 0.7 }));
          cr.position.set(-3.6 + i * 1.2, i % 2 ? 1.0 : -1.0, 0); cr.rotation.z = i % 2 ? Math.PI : 0; cr.scale.set(0.45, 0.9, 1.4);
          grp.add(cr);
        }
        parent.add(grp);
        return grp;
      }
      function buildALDH() {
        const g = new THREE.Group();
        g.userData.scenes = [1];
        buildMito(g, V(0, 0, 0), 1.0);
        M.aldh = station(g, V(0, 0, 0.3), 0xfb923c, 'acal', 'acet', 0xfb923c, 0x34d399);
        M.flushHalo = sphere(0.8, new THREE.MeshBasicMaterial({ color: 0xff4d4d, transparent: true, opacity: 0, depthWrite: false }), 20);
        M.flushHalo.position.set(-3.6, 2.4, 0.5);
        g.add(M.flushHalo);
        return g;
      }

      /* ---------- (2) 전자전달계 · ATP 합성효소 ---------- */
      function buildETC() {
        const g = new THREE.Group();
        g.userData.scenes = [2];
        const mem = new THREE.Mesh(new THREE.BoxGeometry(10, 0.7, 3.6), glassMat(0xa3e635, 0.25));
        g.add(mem);
        const heads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.1, 6, 6), stdMat(0x84cc16, { emissiveIntensity: 0.15 }), 26 * 9 * 2);
        const o = new THREE.Object3D(); let k = 0;
        for (let x = 0; x < 26; x++) for (let z = 0; z < 9; z++) for (let s = 0; s < 2; s++) { o.position.set(-4.9 + x * 0.39, s ? 0.38 : -0.38, -1.6 + z * 0.4); o.updateMatrix(); heads.setMatrixAt(k++, o.matrix); }
        g.add(heads);
        const cx = [-3.6, -1.6, 0.4, 2.0];
        const cols = [0x3b82f6, 0x8b5cf6, 0xec4899, 0xf97316];
        M.cplx = cx.map((x, i) => {
          const c = new THREE.Group();
          const body = cyl(0.55, 0.6, 1.6, stdMat(cols[i], { emissiveIntensity: 0.35 }), 18);
          c.add(body);
          if (i === 0) { const arm = cyl(0.35, 0.35, 1.2, stdMat(cols[0], { emissiveIntensity: 0.35 }), 14); arm.position.set(-0.4, -1.1, 0); arm.rotation.z = 0.4; c.add(arm); }
          c.position.set(x, 0, 0);
          if (i === 2) { c.scale.set(0.45, 0.5, 0.45); c.position.y = 0.9; }  // 시토크롬 c (막 바깥 표면)
          g.add(c);
          return c;
        });
        // ATP 합성효소
        M.synth = new THREE.Group();
        M.synth.position.set(3.9, 0, 0);
        const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.8, 12), stdMat(0xfbbf24, { emissiveIntensity: 0.3 }));
        M.rotor = ring;
        const stalk = cyl(0.12, 0.12, 1.3, stdMat(0xfcd34d, { emissiveIntensity: 0.3 }), 10); stalk.position.y = -1.0;
        const head = new THREE.Group(); head.position.y = -2.0;
        for (let i = 0; i < 6; i++) { const s = sphere(0.36, stdMat(i % 2 ? 0xf59e0b : 0xfcd34d, { emissiveIntensity: 0.3 }), 14); s.position.set(Math.cos(i * 1.047) * 0.5, 0, Math.sin(i * 1.047) * 0.5); head.add(s); }
        M.synth.add(ring, stalk, head);
        g.add(M.synth);
        // 전자 경로
        const ePath = curve([[-3.9, -1.6, 0.6], [-3.6, -0.3, 0.6], [-2.6, 0, 0.7], [-1.6, 0.2, 0.7], [-0.5, 0.75, 0.7], [0.4, 0.95, 0.7], [1.3, 0.6, 0.7], [2.0, 0.0, 0.7], [2.2, -1.2, 0.7]]);
        g.add(tube(ePath, 0.025, new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.4 }), 80));
        M.elec = makeFlow(g, ePath, 10, 0.07, 0xfde047, 0.35);
        M.nadhs = [];
        for (let i = 0; i < 3; i++) { const n = nad(); g.add(n); M.nadhs.push({ n, off: i / 3 }); }
        // H⁺
        M.prot = [];
        for (let i = 0; i < 40; i++) {
          const m = sphere(0.07, new THREE.MeshBasicMaterial({ color: 0xff5c7a }), 8);
          g.add(m);
          M.prot.push({ mesh: m, src: [-3.6, -1.6, 2.0][i % 3], t: Math.random(), back: i % 4 === 0, z: (Math.random() - .5) * 2.6, x: (Math.random() - .5) * 8 });
        }
        M.atps = [];
        for (let i = 0; i < 8; i++) {
          const m = sphere(0.12, new THREE.MeshBasicMaterial({ color: 0xfacc15 }), 10);
          g.add(m);
          M.atps.push({ mesh: m, t: i / 8, a: Math.random() * 6.28 });
        }
        M.o2 = mol('h2o'); M.o2.position.set(2.4, -1.9, 0.7); g.add(M.o2);
        return g;
      }

      /* ---------- (3) 아세트산 → 근육 → TCA ---------- */
      function buildFate() {
        const g = new THREE.Group();
        g.userData.scenes = [3];
        const livMat = stdMat(0x9a3412, { emissiveIntensity: 0.2, roughness: 0.45 });
        const liv = sphere(1, livMat, 28); liv.scale.set(1.6, 1.0, 1.0); liv.position.set(-3.8, 1.4, 0); g.add(liv);
        M.fat = [];
        for (let i = 0; i < 14; i++) {
          const f = sphere(0.14 + Math.random() * 0.08, stdMat(0xfde047, { emissiveIntensity: 0.4 }), 10);
          f.position.set(-3.8 + (Math.random() - .5) * 2.2, 1.4 + (Math.random() - .5) * 1.2, 0.7 + Math.random() * 0.3);
          g.add(f); M.fat.push(f);
        }
        const vessel = curve([[-2.4, 1.0, 0], [-0.8, 0.2, 0.2], [0.6, -0.6, 0], [1.6, -1.0, 0]]);
        g.add(tube(vessel, 0.22, glassMat(0xdc2626, 0.4, { emissiveIntensity: 0.3 }), 40));
        M.acFlow = [];
        for (let i = 0; i < 12; i++) { const m = mol('acet', 0x34d399); m.scale.setScalar(0.9); g.add(m); M.acFlow.push({ m, t: i / 12, c: vessel }); }
        // 근육섬유와 근육세포 속 미토콘드리아 + TCA 고리
        const fibMat = stdMat(0xb91c1c, { emissiveIntensity: 0.12, roughness: 0.55, transparent: true, opacity: 0.6 });
        for (let i = 0; i < 4; i++) { const f = cyl(0.45, 0.45, 4.2, fibMat, 16); f.rotation.z = Math.PI / 2; f.position.set(3.4, -1.8 - (i % 2) * 0.6, -1.2 + i * 0.6); g.add(f); }
        buildMito(g, V(3.4, 0.6, 0.4), 0.42, 0.22);
        M.tca = new THREE.Group(); M.tca.position.set(3.4, 0.6, 0.9);
        const tr = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.05, 8, 40), stdMat(0xfbbf24, { emissiveIntensity: 0.6 }));
        M.tca.add(tr);
        for (let i = 0; i < 8; i++) { const n = sphere(0.1, stdMat(0xfde68a, { emissiveIntensity: 0.6 }), 10); n.position.set(Math.cos(i * 0.785) * 0.75, Math.sin(i * 0.785) * 0.75, 0); M.tca.add(n); }
        g.add(M.tca);
        M.out = [];
        for (let i = 0; i < 10; i++) { const m = mol(i % 2 ? 'co2' : 'h2o'); m.scale.setScalar(1.1); g.add(m); M.out.push({ m, t: i / 10, co2: i % 2 === 1 }); }
        return g;
      }

      /* ---------- (4) 시뮬레이터 ---------- */
      function buildSim() {
        const g = new THREE.Group();
        g.userData.scenes = [4];
        const cols = [0x67e8f9, 0xfb923c, 0x34d399];
        M.pools = [-3.2, 0, 3.2].map((x, i) => {
          const m = sphere(1, glassMat(cols[i], 0.55, { emissiveIntensity: 0.5 }), 32);
          m.position.set(x, 0.6, 0); m.scale.setScalar(0.2); g.add(m); return m;
        });
        M.rings = [-1.6, 1.6].map((x, i) => {
          const r = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.12, 10, 30), stdMat(i ? 0xfb923c : 0x38bdf8, { emissiveIntensity: 0.5 }));
          r.position.set(x, 0.6, 0); r.rotation.y = Math.PI / 2; g.add(r); return r;
        });
        const line = curve([[-4.4, 0.6, 0], [4.6, 0.6, 0]]);
        g.add(tube(line, 0.05, new THREE.MeshBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.4 }), 20));
        M.simFlow = makeFlow(g, line, 30, 0.07, 0xfde68a, 0.15);
        M.tokens = [];
        for (let i = 0; i < 10; i++) { const n = nad(); n.position.set(-2.7 + i * 0.6, -1.4, 0.6); g.add(n); M.tokens.push(n); }
        M.atpS = [];
        for (let i = 0; i < 30; i++) { const m = sphere(0.1, new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.9 }), 8); m.visible = false; g.add(m); M.atpS.push({ m, life: 0, v: V(0, 0, 0) }); }
        M.face = sphere(0.7, new THREE.MeshBasicMaterial({ color: 0xff4d4d, transparent: true, opacity: 0, depthWrite: false }), 20);
        M.face.position.set(0, 2.9, 0); g.add(M.face);
        return g;
      }

      /* ---------- 업데이트 ---------- */
      function update(dt, now, sc) {
        const s = dt / 1000;
        if (sc === 0 || sceneGroups[0].visible) {
          stepStation(M.adh, dt, 1);
          if (sc === 0) { P.phase = 'ADH'; P.acal = lerpTo(P.acal, 55, dt, 0.0008); P.ratio = lerpTo(P.ratio, 0.6, dt, 0.0008); P.atp = lerpTo(P.atp, 0.3, dt); }
        }
        if (sc === 1 || sceneGroups[1].visible) {
          stepStation(M.aldh, dt, 1);
          M.flushHalo.material.opacity = 0.15 + 0.12 * Math.sin(now * 0.004);
          if (sc === 1) { P.phase = 'ALDH2'; P.acal = lerpTo(P.acal, 15, dt, 0.0008); P.ratio = lerpTo(P.ratio, 0.85, dt, 0.0008); P.atp = lerpTo(P.atp, 0.4, dt); }
        }
        if (sc === 2 || sceneGroups[2].visible) {
          stepFlow(M.elec, dt, 1.2);
          M.nadhs.forEach(o => {
            const c = ((state.sceneTime / 3500) + o.off) % 1;
            setNad(o.n, c < 0.5);
            const k = c < 0.5 ? c / 0.5 : (c - 0.5) / 0.5;
            o.n.position.set(c < 0.5 ? -5.2 + k * 1.3 : -3.9 - k * 1.4, c < 0.5 ? -2.4 + k * 0.6 : -1.8 - k * 0.6, 0.8 + o.off);
          });
          M.prot.forEach(p => {
            p.t += s * 0.45;
            if (p.t > 1) { p.t = 0; p.x = (Math.random() - .5) * 8; }
            if (p.back) {
              p.mesh.position.set(3.9 + Math.cos(p.t * 12) * 0.5, 1.8 - p.t * 2.6, Math.sin(p.t * 12) * 0.5);
            } else if (p.t < 0.5) {
              p.mesh.position.set(p.src + Math.sin(p.z * 5) * 0.2, -1.6 + p.t * 2 * 2.2, p.z * 0.3);
            } else {
              p.mesh.position.set(p.x * 0.5 + p.src * 0.3, 0.9 + (p.t - 0.5) * 1.6, p.z);
            }
          });
          M.rotor.rotation.y += s * 4;
          M.atps.forEach(a => {
            a.t += s * 0.3;
            if (a.t > 1) { a.t = 0; a.a = Math.random() * 6.28; }
            a.mesh.position.set(3.9 + Math.cos(a.a) * (0.6 + a.t * 1.5), -2.0 - a.t * 1.2, Math.sin(a.a) * (0.6 + a.t * 1.5));
          });
          if (sc === 2) { P.phase = 'ETC'; P.ratio = lerpTo(P.ratio, 0.35, dt, 0.0008); P.atp = lerpTo(P.atp, 0.9, dt, 0.001); P.acal = lerpTo(P.acal, 8, dt, 0.001); }
        }
        if (sc === 3 || sceneGroups[3].visible) {
          M.acFlow.forEach(a => {
            a.t += s * 0.16;
            if (a.t > 1) a.t = 0;
            if (a.t < 0.7) { a.m.visible = true; a.m.position.copy(a.c.getPointAt(a.t / 0.7)); }
            else { const k = (a.t - 0.7) / 0.3; a.m.position.copy(a.c.getPointAt(1).lerp(V(3.4, 0.6, 0.9), k)); a.m.visible = k < 0.95; }
            a.m.rotation.y += s;
          });
          M.tca.rotation.z -= s * 1.2;
          M.out.forEach(o => {
            o.t += s * 0.22;
            if (o.t > 1) o.t = 0;
            o.m.position.set(3.4 + (o.co2 ? 1 : -1) * (0.4 + o.t * 1.8), 0.6 + o.t * 2.4, 0.9 + (o.co2 ? 0.3 : -0.3));
            o.m.rotation.y += s * 2;
          });
          const fatK = 0.6 + 0.4 * Math.sin(state.sceneTime * 0.0006);
          M.fat.forEach((f, i) => f.scale.setScalar(fatK * (0.8 + (i % 3) * 0.2)));
          if (sc === 3) { P.phase = 'TCA'; P.acal = lerpTo(P.acal, 3, dt, 0.001); P.atp = lerpTo(P.atp, 1, dt, 0.001); P.ratio = lerpTo(P.ratio, 0.7, dt, 0.0006); }
        }
        if (sc === 4 || sceneGroups[4].visible) updateSim(dt, now, sc === 4);
      }

      function updateSim(dt, now, active) {
        const s = dt / 1000;
        if (active) {
          const min = s * 1.5;                       // 화면 1초 = 1.5분
          const low = SIM.mode === 'low';
          const r1 = 0.11 * SIM.E / (0.3 + SIM.E) * min;              // ADH
          const r2 = (low ? 0.025 : 0.3) * SIM.A / (0.05 + SIM.A) * min; // ALDH2
          const r3 = 0.08 * SIM.Ac * min;                              // 아세트산 → 조직
          SIM.E = Math.max(0, SIM.E - r1);
          SIM.A = Math.max(0, SIM.A + r1 - r2);
          SIM.Ac = Math.max(0, SIM.Ac + r2 - r3);
          const flux = (r1 + r2) / Math.max(min, 1e-6);
          SIM.nadh = lerpTo(SIM.nadh, Math.min(0.95, 0.1 + flux * 3.5), dt, 0.002);
          SIM.atp = lerpTo(SIM.atp, Math.min(1, 0.1 + flux * 3 + r3 / Math.max(min, 1e-6) * 2), dt, 0.002);
          P.acal = Math.min(100, SIM.A / 0.6 * 100);
          P.ratio = SIM.nadh; P.atp = SIM.atp;
          P.flush = SIM.A > 0.25;
          P.phase = low ? 'ALDH2↓' : 'ALDH2 OK';
          if (Math.random() < SIM.atp * 0.3) {
            const a = M.atpS.find(x => x.life <= 0);
            if (a) { a.life = 1.4; a.m.position.set(3.2 + (Math.random() - .5), 0.6, (Math.random() - .5)); a.v.set((Math.random() - .5) * 1.4, 1 + Math.random(), (Math.random() - .5) * 1.4); }
          }
        }
        const sz = [SIM.E / 6.5, SIM.A / 0.6, SIM.Ac / 1.5];
        M.pools.forEach((p, i) => p.scale.setScalar(lerpTo(p.scale.x, 0.2 + Math.min(1.3, Math.sqrt(sz[i]) * 1.2), dt, 0.006)));
        M.rings.forEach(r => r.rotation.x += s * 2);
        stepFlow(M.simFlow, dt, 0.4 + (SIM.E > 0.05 ? 1.5 : 0));
        const nR = Math.round(SIM.nadh * 10);
        M.tokens.forEach((t, i) => setNad(t, i < nR));
        M.atpS.forEach(a => { if (a.life > 0) { a.life -= s; a.m.visible = true; a.m.position.addScaledVector(a.v, s); a.m.material.opacity = Math.min(0.9, a.life); } else a.m.visible = false; });
        M.face.material.opacity = lerpTo(M.face.material.opacity, P.flush ? 0.45 + Math.sin(now * 0.006) * 0.1 : 0, dt, 0.005);
      }

      function drink() { SIM.E += 6.5; }
      function setPreset(p) {
        SIM.mode = p;
        Object.assign(SIM, { E: 0, A: 0, Ac: 0, nadh: 0.1, atp: 0.1 });
        document.querySelectorAll('.sim-preset-btn').forEach(b => {
          b.className = b.dataset.preset === p
            ? "sim-preset-btn px-2.5 py-1.5 rounded-lg text-xs font-bold bg-amber-500/25 text-amber-300 border border-amber-400/60 transition cursor-pointer"
            : "sim-preset-btn px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-900/90 hover:bg-slate-800 text-slate-300 border border-slate-700 transition cursor-pointer";
        });
      }

      function hud() {
        dom.telemetryPhaseLabel.textContent = P.phase;
        dom.telemetryPhaseLabel.className = (P.flush ? 'text-rose-300' : 'text-amber-400') + ' font-bold';
        dom.hudA.textContent = Math.round(P.acal);
        const r = Math.round(P.ratio * 100);
        dom.hudB.textContent = r > 60 ? 'NADH 많음' : r > 30 ? '증가' : '균형';
        dom.hudBBar.style.width = `${Math.max(5, r)}%`;
        const a = Math.round(P.atp * 100);
        dom.hudC.textContent = `${a}%`;
        dom.hudCBar.style.width = `${Math.max(5, a)}%`;
      }

      const labels = [
        { id: 'adh', scenes: [0], text: '알코올탈수소효소 (ADH)', color: '#7DD3FC', pos: V(0, 1.6, 0.4) },
        { id: 'in0', scenes: [0], text: '에탄올 C₂H₅OH', color: '#67E8F9', pos: V(-3.0, 0.8, 0.6) },
        { id: 'out0', scenes: [0], text: '아세트알데하이드 CH₃CHO', color: '#FDBA74', pos: V(3.0, 0.8, 0.6) },
        { id: 'nad0', scenes: [0, 1], text: 'NAD⁺ (주황) → NADH (파랑)', color: '#93C5FD', pos: V(1.6, -2.6, 1.0) },
        { id: 'sin', scenes: [0], text: '굴모세혈관 (문맥 혈액)', color: '#FCA5A5', pos: V(-4.6, 2.4, -1) },
        { id: 'cyp', scenes: [0], text: 'CYP2E1 (소포체 · 만성 음주 시 증가)', color: '#BEF264', pos: V(3.4, -2.6, -1) },
        { id: 'aldh', scenes: [1], text: 'ALDH2 (미토콘드리아)', color: '#FDBA74', pos: V(0, 1.6, 0.6) },
        { id: 'in1', scenes: [1], text: '아세트알데하이드 (독성)', color: '#FB923C', pos: V(-3.0, 0.8, 0.8) },
        { id: 'out1', scenes: [1], text: '아세트산 CH₃COO⁻', color: '#34D399', pos: V(3.0, 0.8, 0.8) },
        { id: 'flush', scenes: [1], text: '쌓이면 얼굴 붉어짐·두근거림·두통', color: '#FF6B6B', pos: V(-3.6, 3.0, 0.5) },
        { id: 'c1', scenes: [2], text: '복합체 I (NADH → NAD⁺)', color: '#93C5FD', pos: V(-3.6, 1.3, 0.6) },
        { id: 'c3', scenes: [2], text: '복합체 III', color: '#C4B5FD', pos: V(-1.6, 1.3, 0.6) },
        { id: 'c4', scenes: [2], text: '복합체 IV: O₂ → H₂O', color: '#FDBA74', pos: V(2.0, 1.3, 0.6) },
        { id: 'syn', scenes: [2], text: 'ATP 합성효소 (회전)', color: '#FDE047', pos: V(3.9, -3.3, 0.5) },
        { id: 'hp', scenes: [2], text: 'H⁺ 기울기 (막 사이 공간)', color: '#FF8FA3', pos: V(-0.8, 2.3, 0.5) },
        { id: 'liv3', scenes: [3], text: '간: 과잉 NADH → 지방 방울(지방간)', color: '#FDE047', pos: V(-3.8, 2.9, 0.5) },
        { id: 'ac3', scenes: [3], text: '혈액 속 아세트산', color: '#34D399', pos: V(-0.6, -0.6, 0.5) },
        { id: 'tca', scenes: [3], text: '근육 미토콘드리아: 아세틸-CoA → TCA 회로', color: '#FCD34D', pos: V(3.4, 2.0, 0.8) },
        { id: 'out3', scenes: [3], text: 'CO₂ (날숨) · H₂O (소변·땀)', color: '#E5E7EB', pos: V(4.8, 3.4, 0.8) },
        { id: 'p1', scenes: [4], text: '에탄올', color: '#67E8F9', pos: V(-3.2, -0.6, 0.8) },
        { id: 'p2', scenes: [4], text: '아세트알데하이드', color: '#FB923C', pos: V(0, -0.6, 0.8) },
        { id: 'p3', scenes: [4], text: '아세트산', color: '#34D399', pos: V(3.2, -0.6, 0.8) },
        { id: 'tok', scenes: [4], text: 'NAD⁺ ↔ NADH 비율', color: '#93C5FD', pos: V(0, -2.1, 0.6) },
        { id: 'face', scenes: [4], text: () => P.flush ? '⚠ 아세트알데하이드 축적 → 얼굴 붉어짐' : '안정', color: () => P.flush ? '#FF6B6B' : '#94A3B8', pos: V(0, 3.9, 0) }
      ];

      function bindSim() {
        document.querySelectorAll('.sim-preset-btn').forEach(b => b.addEventListener('click', () => setPreset(b.dataset.preset)));
        document.getElementById('manualHoldBtn').addEventListener('click', drink);
        setPreset('normal');
      }

      return {
        build() { return [buildADH(), buildALDH(), buildETC(), buildFate(), buildSim()]; },
        update, hud, labels, bindSim, legendScene: 2,
        onScene(i) {}
      };
    })();
