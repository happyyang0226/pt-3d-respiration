    /* =========================================================================
     * 2편 3D 모형과 물리
     * ========================================================================= */
    const EP = (() => {
      const M = {};
      const P = state.phys;
      Object.assign(P, { hr: 72, cohb: 1, o2: 100, constrict: 0, phase: 'READY', smoker: false });
      const PRESETS = {
        none:  { hr: 70, cohb: 1.0, o2: 100, constrict: 0.0,  label: '비흡연' },
        puff:  { hr: 86, cohb: 3.0, o2: 88,  constrict: 0.55, label: '한 개비 직후' },
        pack:  { hr: 78, cohb: 7.0, o2: 80,  constrict: 0.35, label: '하루 한 갑' },
        quit:  { hr: 72, cohb: 1.5, o2: 96,  constrict: 0.1,  label: '금연 하루 뒤' }
      };
      const SIM = { preset: 'none', boost: 0 };

      /* ---------- (0) 교감신경줄기 · 콩팥 · 부신 · 대동맥 ---------- */
      function buildSympathetic() {
        const g = new THREE.Group();
        g.userData.scenes = [0];
        const vMat = stdMat(0x94a3b8, { emissiveIntensity: 0.08, transparent: true, opacity: 0.75 });
        for (let i = 0; i < 12; i++) {
          const v = cyl(0.36, 0.38, 0.36, vMat, 16);
          v.position.set(-2.8, 3.0 - i * 0.52, -0.4);
          g.add(v);
        }
        const cord = tube(curve([[-2.8, 3.4, -0.85], [-2.8, 0, -0.9], [-2.8, -3.2, -0.85]]), 0.12, stdMat(0xfde68a, { emissiveIntensity: 0.3 }), 40);
        g.add(cord);
        // 교감신경줄기 (구슬 = 신경절)
        const chain = curve([[-1.95, 3.1, 0.1], [-1.9, 1.0, 0.15], [-1.95, -1.2, 0.1], [-2.0, -3.0, 0.05]]);
        g.add(tube(chain, 0.045, stdMat(0xf59e0b, { emissiveIntensity: 0.4 }), 40));
        M.ganglia = [];
        for (let i = 0; i < 9; i++) {
          const gg = sphere(0.14, stdMat(0xfbbf24, { emissiveIntensity: 0.4 }), 14);
          gg.position.copy(chain.getPointAt(i / 8));
          g.add(gg); M.ganglia.push(gg);
        }
        // 콩팥 + 부신
        const kid = sphere(1, stdMat(0x9f1239, { emissiveIntensity: 0.15, roughness: 0.5 }), 28);
        kid.scale.set(0.62, 1.05, 0.48); kid.position.set(0.3, -1.4, 0);
        g.add(kid);
        const adrenal = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.85, 3), glassMat(0xfb923c, 0.55, { emissiveIntensity: 0.3 }));
        adrenal.position.set(0.3, -0.05, 0);
        g.add(adrenal);
        M.medulla = sphere(0.2, stdMat(0xf97316, { emissiveIntensity: 0.8 }));
        M.medulla.position.set(0.3, -0.12, 0);
        g.add(M.medulla);
        M.medLight = new THREE.PointLight(0xf97316, 1, 3);
        M.medLight.position.copy(M.medulla.position);
        g.add(M.medLight);
        // 신경절 → 부신 신경
        const nerve = curve([chain.getPointAt(0.55), V(-1.0, -0.3, 0.2), V(0.1, -0.1, 0.05)]);
        g.add(tube(nerve, 0.035, stdMat(0xfde68a, { emissiveIntensity: 0.5 }), 24));
        M.nervePulse = makeFlow(g, nerve, 4, 0.06, 0xfef08a, 0.7);
        // 대동맥 + 부신정맥
        const aortaC = curve([[2.3, -3.2, -0.2], [2.25, 0, -0.1], [2.2, 3.4, 0]]);
        g.add(tube(aortaC, 0.3, stdMat(0xdc2626, { emissiveIntensity: 0.2, transparent: true, opacity: 0.45 }), 40));
        const vein = curve([[0.55, 0.0, 0], [1.4, 0.35, 0], [2.2, 0.6, -0.1]]);
        g.add(tube(vein, 0.09, stdMat(0x7c3aed, { emissiveIntensity: 0.2, transparent: true, opacity: 0.6 }), 20));
        M.epiVein = makeFlow(g, vein, 8, 0.07, 0xfb7185, 0.5);
        const up = curve([[2.2, 0.6, 0], [2.2, 2.0, 0], [2.2, 3.4, 0]]);
        M.epiUp = makeFlow(g, up, 14, 0.07, 0xfb7185, 0.35, { spread: 0.25 });
        M.nePulse = [];
        // 노르에피네프린: 신경절에서 퍼짐
        for (let i = 0; i < 24; i++) {
          const m = sphere(0.05, new THREE.MeshBasicMaterial({ color: 0xa78bfa }), 6);
          g.add(m);
          M.nePulse.push({ mesh: m, k: i % 9, t: Math.random(), d: V(Math.random() * 0.8 + 0.2, Math.random() - .5, Math.random() - .5).normalize() });
        }
        M.rbc0 = makeFlow(g, aortaC, 18, 0.1, 0xef4444, 0.12, { squash: true, spread: 0.2 });
        return g;
      }

      /* ---------- 심장 + 동맥 (장면 1과 시뮬레이터에서 함께 사용) ---------- */
      function buildHeart(parent, pos, scale) {
        const h = new THREE.Group();
        h.position.copy(pos); h.scale.setScalar(scale);
        const mat = stdMat(0xe11d48, { emissiveIntensity: 0.4 });
        const a = sphere(0.75, mat), b = sphere(0.68, mat);
        a.position.set(-0.32, 0.25, 0); b.position.set(0.38, 0.25, 0);
        const apex = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.4, 24), mat);
        apex.rotation.z = Math.PI; apex.position.y = -0.7;
        const arch = tube(curve([[0.1, 0.8, 0], [0.3, 1.5, 0], [1.0, 1.6, 0], [1.3, 1.0, 0]]), 0.2, mat, 24);
        h.add(a, b, apex, arch);
        const camp = [];
        for (let i = 0; i < 18; i++) {
          const m = sphere(0.06, new THREE.MeshBasicMaterial({ color: 0xfef08a }), 6);
          h.add(m);
          camp.push({ mesh: m, ph: Math.random() * 6, r: 0.25 + Math.random() * 0.5, y: Math.random() - .5 });
        }
        parent.add(h);
        return { grp: h, mat, camp, phase: 0 };
      }

      function buildArtery(parent, x0, x1, y, r) {
        const grp = new THREE.Group();
        grp.position.set((x0 + x1) / 2, y, 0);
        const len = x1 - x0;
        const wallMat = glassMat(0xf87171, 0.28, { emissiveIntensity: 0.2 });
        const wall = cyl(r, r, len, wallMat, 32, true);
        wall.rotation.z = Math.PI / 2;
        grp.add(wall);
        const rings = [];
        for (let i = 0; i < 9; i++) {
          const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 1.02, 0.05, 8, 32), stdMat(0xfb923c, { emissiveIntensity: 0.3 }));
          ring.rotation.y = Math.PI / 2;
          ring.position.x = -len / 2 + 0.3 + i * (len - 0.6) / 8;
          grp.add(ring); rings.push(ring);
        }
        const cells = [];
        for (let i = 0; i < 26; i++) {
          const m = sphere(0.12, stdMat(0xef4444, { emissiveIntensity: 0.3 }), 12);
          m.scale.set(1, 0.45, 1);
          grp.add(m);
          cells.push({ mesh: m, x: Math.random() * len - len / 2, a: Math.random() * 6.28, rr: Math.random(), sp: 0.8 + Math.random() * 0.5, co: false });
        }
        parent.add(grp);
        return { grp, wall, rings, cells, len, r };
      }

      function stepArtery(A, dt, constrict, flow, coFrac) {
        const s = dt / 1000;
        const k = 1 - constrict * 0.38;
        A.wall.scale.set(k, 1, k);
        A.rings.forEach((rg, i) => { rg.scale.set(k, k, 1); rg.material.emissiveIntensity = 0.25 + constrict * 1.2; });
        const coCount = Math.round(A.cells.length * coFrac);
        A.cells.forEach((c, i) => {
          c.x += s * c.sp * flow;
          if (c.x > A.len / 2) c.x -= A.len;
          const rr = c.rr * A.r * k * 0.7;
          c.mesh.position.set(c.x, Math.cos(c.a) * rr, Math.sin(c.a) * rr);
          c.mesh.rotation.z += s;
          const co = i < coCount;
          if (co !== c.co) {
            c.co = co;
            c.mesh.material.color.setHex(co ? 0x6b7280 : 0xef4444);
            c.mesh.material.emissive.setHex(co ? 0x374151 : 0xef4444);
          }
        });
      }

      function stepHeart(H, dt, hr) {
        H.phase += (dt / 1000) * (hr / 60) * Math.PI * 2;
        const p = Math.pow(Math.max(0, Math.sin(H.phase)), 4);
        H.grp.scale.setScalar(H.grp.userData.base * (1 + p * 0.1));
        H.mat.emissiveIntensity = 0.35 + p * 0.7;
        H.camp.forEach(c => {
          c.ph += (dt / 1000) * (hr / 30);
          c.mesh.position.set(Math.cos(c.ph) * c.r, c.y * 0.8, Math.sin(c.ph) * c.r * 0.6);
        });
      }

      function buildVessel() {
        const g = new THREE.Group();
        g.userData.scenes = [1];
        M.h1 = buildHeart(g, V(-2.6, 0.1, 0), 1.0);
        M.h1.grp.userData.base = 1.0;
        M.a1 = buildArtery(g, -0.8, 4.0, 0.2, 0.85);
        // 산화질소(초록)와 활성산소(빨간 불꽃)
        M.no = [];
        for (let i = 0; i < 28; i++) {
          const m = sphere(0.07, new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 1 }), 8);
          g.add(m);
          M.no.push({ mesh: m, life: Math.random() * 2, x: -0.6 + Math.random() * 4.4, a: Math.random() * 6.28 });
        }
        M.ros = [];
        for (let i = 0; i < 12; i++) {
          const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.09), new THREE.MeshBasicMaterial({ color: 0xff3b3b }));
          g.add(m);
          M.ros.push({ mesh: m, p: V(-0.6 + Math.random() * 4.4, 0.2 + (Math.random() - .5) * 2.2, (Math.random() - .5) * 2.2), v: V(Math.random() - .5, Math.random() - .5, Math.random() - .5) });
        }
        return g;
      }

      /* ---------- (2) 헤모글로빈 4량체 ---------- */
      function buildHb() {
        const g = new THREE.Group();
        g.userData.scenes = [2];
        const pos = [V(-0.62, 0.55, 0.38), V(0.62, 0.55, -0.38), V(-0.62, -0.55, -0.38), V(0.62, -0.55, 0.38)];
        M.hemes = [];
        pos.forEach((p, i) => {
          const sub = sphere(0.9, glassMat(i % 2 ? 0xfb7185 : 0xe11d48, 0.42, { emissiveIntensity: 0.25 }), 30);
          sub.position.copy(p);
          g.add(sub);
          const out = p.clone().normalize();
          const heme = cyl(0.3, 0.3, 0.06, stdMat(0xdc2626, { emissiveIntensity: 0.7 }), 20);
          heme.position.copy(p.clone().add(out.clone().multiplyScalar(0.62)));
          heme.lookAt(heme.position.clone().add(out));
          heme.rotateX(Math.PI / 2);
          const fe = sphere(0.08, stdMat(0xf97316, { emissiveIntensity: 1 }), 10);
          fe.position.copy(heme.position);
          g.add(heme, fe);
          M.hemes.push({ heme, fe, site: p.clone().add(out.clone().multiplyScalar(1.0)), out, co: i < 2, bound: 0 });
        });
        function mol(cA, cB) {
          const m = new THREE.Group();
          const a = sphere(0.13, stdMat(cA, { emissiveIntensity: 0.5 }), 12);
          const b = sphere(0.13, stdMat(cB, { emissiveIntensity: 0.5 }), 12);
          a.position.x = -0.11; b.position.x = 0.11;
          m.add(a, b);
          g.add(m);
          return m;
        }
        M.ligands = M.hemes.map(h => ({ m: h.co ? mol(0x1f2937, 0xef4444) : mol(0xef4444, 0xef4444), h, ph: Math.random() * 6 }));
        M.free = [];
        for (let i = 0; i < 12; i++) {
          const co = i < 5;
          const m = co ? mol(0x1f2937, 0xef4444) : mol(0xef4444, 0xef4444);
          M.free.push({ m, p: V((Math.random() - .5) * 6, (Math.random() - .5) * 4, (Math.random() - .5) * 4), v: V(Math.random() - .5, Math.random() - .5, Math.random() - .5).multiplyScalar(0.4) });
        }
        return g;
      }

      /* ---------- (3) 근육 조직 · 모세혈관 · 미토콘드리아 · 콜라겐 ---------- */
      function buildTissue(parent, y0, o = {}) {
        const grp = new THREE.Group();
        grp.position.y = y0;
        const fibers = [];
        const fMat = stdMat(0xb91c1c, { emissiveIntensity: 0.15, roughness: 0.55 });
        for (let i = 0; i < 7; i++) {
          const f = cyl(0.32, 0.32, 6.2, fMat, 16);
          f.rotation.z = Math.PI / 2;
          f.position.set(0, -0.6 - (i % 2) * 0.55, -1.2 + Math.floor(i / 2) * 0.62 + (i % 2) * 0.3);
          grp.add(f); fibers.push(f);
        }
        const capC = curve([[-3.1, 0.55, 0.2], [-1, 0.6, 0.3], [1, 0.5, 0.1], [3.1, 0.6, 0.2]]);
        grp.add(tube(capC, 0.16, glassMat(0xef4444, 0.45, { emissiveIntensity: 0.3 }), 40));
        const rbc = makeFlow(grp, capC, 16, 0.1, 0xef4444, 0.12, { squash: true });
        const o2 = [];
        for (let i = 0; i < 40; i++) {
          const m = sphere(0.05, new THREE.MeshBasicMaterial({ color: 0x7dd3fc }), 6);
          grp.add(m);
          o2.push({ mesh: m, t: Math.random(), x: -2.8 + Math.random() * 5.6, z: -1 + Math.random() * 2.2 });
        }
        const mitos = [];
        if (!o.noMito) {
          for (let i = 0; i < 3; i++) {
            const mg = new THREE.Group();
            const shell = sphere(0.42, glassMat(0xa3e635, 0.45, { emissiveIntensity: 0.4 }), 20);
            shell.scale.set(1.7, 0.75, 0.8);
            mg.add(shell);
            for (let k = 0; k < 5; k++) {
              const cr = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.025, 6, 20), stdMat(0x65a30d, { emissiveIntensity: 0.6 }));
              cr.rotation.y = Math.PI / 2; cr.position.x = -0.5 + k * 0.25; cr.scale.set(1, 0.9, 1);
              mg.add(cr);
            }
            mg.position.set(-2 + i * 1.6, -0.25, 1.15);
            grp.add(mg); mitos.push(mg);
          }
        }
        let collagen = null;
        if (!o.noCollagen) {
          collagen = new THREE.Group();
          collagen.position.set(3.6, -0.4, 0);
          const strands = [];
          [0xfde68a, 0xfcd34d, 0xfbbf24].forEach((c, k) => {
            const pts = [];
            for (let i = 0; i <= 60; i++) { const t = i / 60; pts.push(V(Math.cos(t * 18 + k * 2.09) * 0.16, t * 2.4 - 1.2, Math.sin(t * 18 + k * 2.09) * 0.16)); }
            const m = tube(curve(pts), 0.05, stdMat(c, { emissiveIntensity: 0.5 }), 120);
            collagen.add(m); strands.push(m);
          });
          collagen.userData.strands = strands;
          grp.add(collagen);
        }
        parent.add(grp);
        return { grp, fibers, rbc, o2, mitos, collagen, grow: 0 };
      }

      function stepTissue(T, dt, now, o2frac, flow) {
        const s = dt / 1000;
        stepFlow(T.rbc, dt, flow);
        const n = Math.round(T.o2.length * o2frac);
        T.o2.forEach((p, i) => {
          p.t += s * 0.45;
          if (p.t > 1) { p.t = 0; p.x = -2.8 + Math.random() * 5.6; }
          p.mesh.visible = i < n;
          p.mesh.position.set(p.x + Math.sin(p.t * 6 + i) * 0.1, 0.5 - p.t * 1.3, p.z);
        });
        T.mitos.forEach((m, i) => {
          m.children[0].material.emissiveIntensity = 0.15 + o2frac * 0.8 + Math.sin(now * 0.004 + i) * 0.05;
          m.rotation.y = Math.sin(now * 0.0006 + i) * 0.3;
        });
        if (T.collagen) {
          T.grow += s * 0.12 * (o2frac * o2frac);
          if (T.grow > 1.15) T.grow = 0.05;
          T.collagen.scale.set(1, Math.max(0.03, Math.min(1, T.grow)), 1);
          T.collagen.rotation.y += s * 0.6;
        }
      }

      function buildTissueScene() {
        const g = new THREE.Group();
        g.userData.scenes = [3];
        M.t3 = buildTissue(g, 0);
        return g;
      }

      /* ---------- (4) 시뮬레이터: 심장 + 동맥 + 조직 ---------- */
      function buildSim() {
        const g = new THREE.Group();
        g.userData.scenes = [4];
        M.h4 = buildHeart(g, V(-3.6, 1.7, 0), 0.6);
        M.h4.grp.userData.base = 0.6;
        M.a4 = buildArtery(g, -2.8, 3.4, 1.8, 0.62);
        M.t4 = buildTissue(g, -0.6, { noCollagen: true });
        return g;
      }

      /* ---------- 업데이트 ---------- */
      function update(dt, now, sc) {
        const s = dt / 1000;
        if (sc === 0 || sceneGroups[0].visible) {
          const pulse = 0.5 + 0.5 * Math.sin(state.sceneTime * 0.0015);
          stepFlow(M.nervePulse, dt, 0.6 + pulse);
          stepFlow(M.epiVein, dt, 0.6 + pulse);
          stepFlow(M.epiUp, dt, 0.6 + pulse);
          stepFlow(M.rbc0, dt, 1);
          M.medulla.material.emissiveIntensity = 0.6 + pulse * 1.2;
          M.medLight.intensity = 0.6 + pulse * 2;
          M.ganglia.forEach((gg, i) => { gg.material.emissiveIntensity = 0.3 + pulse * (0.6 + 0.4 * Math.sin(now * 0.01 + i)); });
          M.nePulse.forEach(n => {
            n.t += s * 0.5;
            if (n.t > 1) n.t = 0;
            n.mesh.position.copy(M.ganglia[n.k].position).addScaledVector(n.d, n.t * 1.1);
            n.mesh.visible = pulse > 0.25;
          });
          if (sc === 0) {
            P.phase = 'SYMPATH';
            P.hr = lerpTo(P.hr, 72 + pulse * 10, dt, 0.002);
            P.cohb = lerpTo(P.cohb, 2, dt, 0.001);
            P.o2 = lerpTo(P.o2, 95, dt, 0.001);
          }
        }
        if (sc === 1 || sceneGroups[1].visible) {
          const c = clamp01(state.sceneTime / 9000);
          const constrict = 0.15 + c * 0.55;
          const hr = 70 + c * 18;
          stepHeart(M.h1, dt, hr);
          stepArtery(M.a1, dt, constrict, 1.6 - constrict, 0);
          M.no.forEach(n => {
            n.life -= s * 0.4;
            const rr = 0.85 * (1 - constrict * 0.38) * 0.9;
            n.mesh.position.set(n.x, 0.2 + Math.cos(n.a) * rr, Math.sin(n.a) * rr);
            let hit = false;
            M.ros.forEach(r => { if (r.p.distanceTo(n.mesh.position) < 0.35 && Math.random() < 0.08 * (0.3 + c)) hit = true; });
            if (hit || n.life <= 0) { n.life = 1.5 + Math.random() * 2; n.x = -0.6 + Math.random() * 4.4; n.a = Math.random() * 6.28; n.mesh.material.opacity = 0.0; }
            n.mesh.material.opacity = Math.min(1, n.mesh.material.opacity + s * 1.5);
          });
          M.ros.forEach(r => {
            r.p.addScaledVector(r.v, s * 1.2);
            ['x', 'y', 'z'].forEach(k => {
              const lo = k === 'x' ? -0.8 : (k === 'y' ? -0.9 : -1.1), hi = k === 'x' ? 4.0 : (k === 'y' ? 1.3 : 1.1);
              if (r.p[k] < lo || r.p[k] > hi) r.v[k] *= -1;
            });
            r.mesh.position.copy(r.p);
            r.mesh.rotation.x += s * 4;
            r.mesh.visible = c > 0.1;
          });
          if (sc === 1) { P.phase = 'VESSEL'; P.hr = hr; P.constrict = constrict; P.cohb = lerpTo(P.cohb, 3, dt, 0.001); P.o2 = lerpTo(P.o2, 90, dt, 0.001); }
        }
        if (sc === 2 || sceneGroups[2].visible) {
          const cyc = (state.sceneTime % 6000) / 6000;
          M.ligands.forEach((L, i) => {
            const h = L.h;
            let off;
            if (h.co) {
              off = Math.max(0, 1 - state.sceneTime / 2500) * 2.5;  // 한 번 붙으면 떨어지지 않음
            } else {
              const ph = (cyc + i * 0.5) % 1;
              off = ph < 0.75 ? 0 : (ph - 0.75) / 0.25 * 1.2;       // 대부분 붙잡고 있다가 잠깐만 놓음
            }
            L.m.position.copy(h.site).addScaledVector(h.out, off);
            L.m.lookAt(L.m.position.clone().add(h.out));
            L.m.rotateY(Math.PI / 2);
            h.heme.material.emissive.setHex(h.co && off < 0.2 ? 0x6b7280 : 0xdc2626);
            h.heme.material.color.setHex(h.co && off < 0.2 ? 0x6b7280 : 0xdc2626);
          });
          M.free.forEach(f => {
            f.p.addScaledVector(f.v, s);
            ['x', 'y', 'z'].forEach(k => { const lim = k === 'x' ? 3.4 : 2.4; if (Math.abs(f.p[k]) > lim) f.v[k] *= -1; });
            if (f.p.length() < 2.0) f.p.setLength(2.0);
            f.m.position.copy(f.p);
            f.m.rotation.y += s;
          });
          if (sc === 2) { P.phase = 'CO-Hb'; P.cohb = lerpTo(P.cohb, 7, dt, 0.0012); P.o2 = lerpTo(P.o2, 82, dt, 0.001); P.hr = lerpTo(P.hr, 80, dt, 0.001); }
        }
        if (sc === 3 || sceneGroups[3].visible) {
          const smoker = Math.floor(state.sceneTime / 6500) % 2 === 1;
          P.smoker = smoker;
          const o2 = smoker ? 0.5 : 1.0;
          stepTissue(M.t3, dt, now, o2, smoker ? 0.55 : 1.1);
          if (sc === 3) {
            P.phase = smoker ? 'SMOKER' : 'NON-SMOKER';
            P.o2 = lerpTo(P.o2, smoker ? 78 : 100, dt, 0.003);
            P.cohb = lerpTo(P.cohb, smoker ? 6 : 1, dt, 0.003);
            P.hr = lerpTo(P.hr, smoker ? 80 : 70, dt, 0.003);
          }
        }
        if (sc === 4 || sceneGroups[4].visible) {
          const T = PRESETS[SIM.preset];
          SIM.boost *= Math.pow(0.5, s / 6);
          if (sc === 4) {
            P.phase = 'SIM';
            P.hr = lerpTo(P.hr, T.hr + SIM.boost * 14, dt, 0.003);
            P.cohb = lerpTo(P.cohb, T.cohb + SIM.boost * 0.8, dt, 0.0015);
            P.o2 = lerpTo(P.o2, T.o2 - SIM.boost * 6, dt, 0.002);
            P.constrict = lerpTo(P.constrict, Math.min(0.9, T.constrict + SIM.boost * 0.35), dt, 0.003);
          }
          stepHeart(M.h4, dt, P.hr);
          stepArtery(M.a4, dt, P.constrict, 1.6 - P.constrict, Math.min(0.5, P.cohb / 14));
          stepTissue(M.t4, dt, now, clamp01((P.o2 - 50) / 50), 1.4 - P.constrict);
        }
      }

      function hud() {
        dom.telemetryPhaseLabel.textContent = P.phase;
        dom.telemetryPhaseLabel.className = (P.phase === 'SMOKER' || P.phase === 'CO-Hb' ? 'text-rose-300' : P.phase === 'NON-SMOKER' ? 'text-emerald-300' : 'text-amber-400') + ' font-bold';
        dom.hudA.textContent = Math.round(P.hr);
        dom.hudB.textContent = `${P.cohb.toFixed(1)}%`;
        dom.hudBBar.style.width = `${Math.min(100, Math.max(5, P.cohb * 8))}%`;
        dom.hudC.textContent = `${Math.round(P.o2)}%`;
        dom.hudCBar.style.width = `${Math.min(100, Math.max(5, P.o2))}%`;
      }

      function setPreset(p) {
        SIM.preset = p;
        SIM.boost = 0;
        document.querySelectorAll('.sim-preset-btn').forEach(b => {
          b.className = b.dataset.preset === p
            ? "sim-preset-btn px-2.5 py-1.5 rounded-lg text-xs font-bold bg-amber-500/25 text-amber-300 border border-amber-400/60 transition cursor-pointer"
            : "sim-preset-btn px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-900/90 hover:bg-slate-800 text-slate-300 border border-slate-700 transition cursor-pointer";
        });
      }

      const labels = [
        { id: 'chain', scenes: [0], text: '교감신경줄기 (신경절)', color: '#FBBF24', pos: V(-1.5, 2.6, 0.3) },
        { id: 'adrenal', scenes: [0], text: '부신수질 → 에피네프린', color: '#FB923C', pos: V(0.3, 0.75, 0.2) },
        { id: 'kidney', scenes: [0], text: '콩팥 (신장)', color: '#FDA4AF', pos: V(0.3, -2.75, 0.3) },
        { id: 'aorta', scenes: [0], text: '혈액으로 퍼지는 카테콜아민', color: '#FB7185', pos: V(2.3, 2.9, 0.2) },
        { id: 'ne', scenes: [0], text: '● 노르에피네프린', color: '#C4B5FD', pos: V(-1.2, -1.9, 0.3) },
        { id: 'heart1', scenes: [1], text: () => `β1 → cAMP ↑ · 심박수 ${Math.round(P.hr)}`, color: '#FDA4AF', pos: V(-2.6, 1.6, 0.3) },
        { id: 'alpha1', scenes: [1], text: 'α1 → 민무늬근 수축 (혈관 좁아짐)', color: '#FDBA74', pos: V(1.6, 1.45, 0.3) },
        { id: 'no', scenes: [1], text: '● 산화질소 (혈관 이완)', color: '#34D399', pos: V(0.4, -1.1, 0.6) },
        { id: 'ros', scenes: [1], text: '◆ 활성산소 → 산화질소 파괴', color: '#FF6B6B', pos: V(3.0, -1.1, 0.6) },
        { id: 'co', scenes: [2], text: '일산화탄소 결합 헴 (카복시헤모글로빈)', color: '#CBD5E1', pos: V(-1.2, 2.3, 0.6) },
        { id: 'o2', scenes: [2], text: '산소를 꽉 붙잡음 (해리곡선 왼쪽 이동)', color: '#FCA5A5', pos: V(1.3, -2.2, 0.6) },
        { id: 'free', scenes: [2], text: '● 산소 O₂   ●● 일산화탄소 CO', color: '#E5E7EB', pos: V(-2.6, -2.4, 0) },
        { id: 'tissueState', scenes: [3], text: () => P.smoker ? '흡연: 혈류·산소 ↓' : '비흡연: 산소 공급 충분', color: () => P.smoker ? '#FB7185' : '#34D399', pos: V(0, 1.5, 0.3) },
        { id: 'mito', scenes: [3], text: '미토콘드리아 (시토크롬 c 산화효소)', color: '#BEF264', pos: V(-2.0, 0.35, 1.5) },
        { id: 'col', scenes: [3], text: '콜라겐 합성 (조직 회복)', color: '#FCD34D', pos: V(3.6, 1.2, 0) },
        { id: 'fiber', scenes: [3], text: '근육섬유', color: '#FCA5A5', pos: V(-1.5, -1.7, 0.8) },
        { id: 'simV', scenes: [4], text: () => `혈관 ${P.constrict > 0.3 ? '수축' : '정상'} · 회색 적혈구 = CO 결합`, color: '#FDBA74', pos: V(0.3, 2.85, 0.3) },
        { id: 'simT', scenes: [4], text: () => `조직 산소 ${Math.round(P.o2)}%`, color: '#7DD3FC', pos: V(0.0, -2.2, 0.6) }
      ];

      function bindSim() {
        document.querySelectorAll('.sim-preset-btn').forEach(b => b.addEventListener('click', () => setPreset(b.dataset.preset)));
        const btn = document.getElementById('manualHoldBtn');
        btn.addEventListener('click', () => { SIM.boost = Math.min(2, SIM.boost + 1); });
        setPreset('none');
      }

      return {
        build() { return [buildSympathetic(), buildVessel(), buildHb(), buildTissueScene(), buildSim()]; },
        update, hud, labels, bindSim, legendScene: 3,
        onScene(i) {}
      };
    })();
