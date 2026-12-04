    /* ---------- 3D 공간 이름표 ---------- */
    const spatialLabelNodes = {};
    function initSpatialLabels() {
      dom.spatialLabelsLayer.innerHTML = '';
      EP.labels.forEach(def => {
        const el = document.createElement('div');
        el.className = 'spatial-tag px-2.5 py-1 rounded-lg bg-slate-950/85 border text-[11px] font-bold shadow-lg backdrop-blur-sm flex items-center gap-1.5';
        dom.spatialLabelsLayer.appendChild(el);
        spatialLabelNodes[def.id] = el;
        el._last = '';
      });
    }

    function updateSpatialLabelsProjection() {
      if (!camera3D) return;
      const rect = dom.viewport.getBoundingClientRect();
      EP.labels.forEach(def => {
        const el = spatialLabelNodes[def.id];
        if (!el) return;
        if (!def.scenes.includes(state.currentScene)) { el.style.opacity = '0'; return; }
        const text = typeof def.text === 'function' ? def.text() : def.text;
        const color = typeof def.color === 'function' ? def.color() : def.color;
        const key = text + color;
        if (el._last !== key) {
          el.innerHTML = `<span class="w-1.5 h-1.5 rounded-full" style="background:${color}"></span><span>${text}</span>`;
          el.style.color = color;
          el.style.borderColor = color;
          el._last = key;
        }
        const p = (typeof def.pos === 'function' ? def.pos() : def.pos).clone();
        p.project(camera3D);
        if (p.z > 1) { el.style.opacity = '0'; return; }
        el.style.left = `${(p.x * 0.5 + 0.5) * rect.width}px`;
        el.style.top = `${(-p.y * 0.5 + 0.5) * rect.height}px`;
        el.style.opacity = '0.95';
      });
    }

    /* ---------- 카메라 · 장면 그룹 · 물리 ---------- */
    function updateSimulationAnd3D(dt, now) {
      const target = SCENES[state.currentScene].cameraTarget;
      const lerp = 1 - Math.exp(-dt * 0.0042);
      ['theta', 'phi', 'radius', 'targetX', 'targetY', 'targetZ'].forEach(k => {
        state.cam[k] += (target[k] - state.cam[k]) * lerp;
      });
      const userLerp = 1 - Math.exp(-dt * 0.014);
      state.cam.userZoomMult += (state.cam.targetUserZoomMult - state.cam.userZoomMult) * userLerp;
      state.cam.userPanX += (state.cam.targetUserPanX - state.cam.userPanX) * userLerp;
      state.cam.userPanY += (state.cam.targetUserPanY - state.cam.userPanY) * userLerp;
      dom.zoomLevelLabel.textContent = `${Math.round(state.cam.userZoomMult * 100)}%`;
      if (!state.cam.dragMode) state.cam.theta += Math.sin(now * 0.00065) * 0.00045;

      const effTheta = state.cam.theta + state.cam.userThetaOffset;
      const effPhi = Math.max(0.35, Math.min(2.65, state.cam.phi + state.cam.userPhiOffset));
      const effRadius = Math.max(3.2, Math.min(22.0, state.cam.radius / state.cam.userZoomMult));
      const lookX = state.cam.targetX + state.cam.userPanX;
      const lookY = state.cam.targetY + state.cam.userPanY;
      const lookZ = state.cam.targetZ;
      camera3D.position.set(
        lookX + effRadius * Math.sin(effPhi) * Math.sin(effTheta),
        lookY + effRadius * Math.cos(effPhi),
        lookZ + effRadius * Math.sin(effPhi) * Math.cos(effTheta)
      );
      camera3D.lookAt(lookX, lookY, lookZ);

      // 장면 그룹 부드럽게 바꾸기
      sceneGroups.forEach(g => {
        const on = g.userData.scenes.includes(state.currentScene);
        g.userData.k = lerpTo(g.userData.k, on ? 1 : 0, dt, 0.008);
        g.visible = g.userData.k > 0.02;
        const s = 0.6 + 0.4 * g.userData.k;
        g.scale.set(s, s, s);
      });

      state.sceneTime += dt;
      EP.update(dt, now, state.currentScene);
      EP.hud();
      updateSpatialLabelsProjection();
      if (ambientStars) ambientStars.rotation.y += dt * 0.00004;
    }

    function mainLoop(now) {
      const dt = Math.min(50, now - state.lastFrameTime);
      state.lastFrameTime = now;

      if (state.isPlaying && state.hasStarted && state.currentScene < 4) {
        const scene = SCENES[state.currentScene];
        state.sceneElapsedMs += dt;
        const progress = Math.min(100, (state.sceneElapsedMs / scene.durationMs) * 100);
        dom.sceneProgressBar.style.width = `${progress}%`;

        if (state.sceneElapsedMs >= scene.durationMs) {
          goToScene(state.currentScene + 1, true);
        }
      }

      updateSimulationAnd3D(dt, now);
      if (renderer3D && scene3D && camera3D) {
        renderer3D.render(scene3D, camera3D);
      }
      requestAnimationFrame(mainLoop);
    }

    /**
     * =========================================================================
     * 한국어 음성 나레이션 (Web Speech API)
     * =========================================================================
     */
%%TTS%%
    /**
     * =========================================================================
     * 씬 전환 및 3D 카메라 제어 바인딩
     * =========================================================================
     */
    function setUserZoom(nextZoom) {
      state.cam.targetUserZoomMult = Math.max(0.55, Math.min(3.2, nextZoom));
    }

    function resetUserCameraView() {
      state.cam.userThetaOffset = 0;
      state.cam.userPhiOffset = 0;
      state.cam.targetUserZoomMult = 1.0;
      state.cam.targetUserPanX = 0;
      state.cam.targetUserPanY = 0;
    }

    function goToScene(index, autoSpeak = true) {
      if (index < 0) index = 0;
      if (index >= SCENES.length) index = SCENES.length - 1;

      state.currentScene = index;
      state.sceneElapsedMs = 0;
      state.sceneTime = 0;
      const scene = SCENES[index];

      dom.sceneTabs.forEach((tab, idx) => {
        tab.className = idx === index
          ? "scene-tab py-2.5 px-2 font-bold text-center border-b-2 border-amber-400 text-amber-300 bg-slate-900/80 transition truncate cursor-pointer"
          : "scene-tab py-2.5 px-2 font-medium text-center border-b-2 border-transparent text-slate-400 hover:text-slate-200 transition truncate cursor-pointer";
      });

      dom.hudSceneNum.textContent = scene.num;
      dom.hudSceneTitle.textContent = scene.title;
      dom.hudSubBadge.innerHTML = `<span>${scene.badgeText}</span>`;
      dom.hudSubBadge.className = `inline-flex items-center gap-2 px-2.5 py-1 rounded-lg border text-[11px] w-fit backdrop-blur-sm ${scene.badgeClass}`;
      dom.hudCameraInfo.textContent = scene.camInfo;
      dom.floatingCardTitle.innerHTML = `<span class="w-2 h-2 rounded-full bg-amber-400"></span><span class="${scene.cardColor}">${scene.cardTitle}</span>`;
      dom.floatingCardBody.textContent = scene.cardBody;
      dom.subtitleText.innerHTML = scene.subtitleHtml;
      dom.currentSceneCounter.textContent = index + 1;
      dom.sceneProgressBar.style.width = index === 4 ? "100%" : "0%";

      dom.sceneLegend.classList.toggle('hidden', index !== EP.legendScene);
      dom.simulatorControls.classList.toggle('hidden', index !== 4);
      dom.prevSceneBtn.disabled = index === 0;
      dom.nextSceneBtn.disabled = index === SCENES.length - 1;
      if (EP.onScene) EP.onScene(index);

      if (autoSpeak && state.hasStarted && !state.isMuted) {
        ttsManager.speak(scene.narrationText);
      }
    }

    function setPlayState(playing) {
      state.isPlaying = playing;
      dom.iconPlay.classList.toggle('hidden', playing);
      dom.iconPause.classList.toggle('hidden', !playing);
      dom.playPauseLabel.textContent = playing ? "일시정지" : "재생";

      if (playing) {
        if (!state.isMuted) ttsManager.speak(SCENES[state.currentScene].narrationText);
      } else {
        ttsManager.stop();
      }
    }

    function updateMuteUI() {
      dom.iconSoundOn.classList.toggle('hidden', state.isMuted);
      dom.iconSoundOff.classList.toggle('hidden', !state.isMuted);
      dom.muteBtnLabel.textContent = state.isMuted ? "음소거" : "음성 ON";
    }

    /* ---------- 음성 지원 확인: 안 되면 '크롬에서 열기' 안내 ---------- */
    function voiceAvailable() {
      return new Promise(ok => {
        if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') return ok(false);
        const has = () => { try { return window.speechSynthesis.getVoices().length > 0; } catch (e) { return false; } };
        if (has()) return ok(true);
        let done = false;
        const fin = v => { if (!done) { done = true; ok(v); } };
        try { window.speechSynthesis.addEventListener('voiceschanged', () => fin(has())); } catch (e) {}
        setTimeout(() => fin(has()), 1800);
      });
    }
    function showVoiceNotice() {
      const n = document.getElementById('voiceNotice');
      if (n) n.classList.remove('hidden');
    }
    function checkVoiceAndWarn() {
      voiceAvailable().then(ok => { if (!ok) showVoiceNotice(); });
    }

    function bindEvents() {
      const vn = document.getElementById('voiceNotice');
      document.getElementById('voiceNoticeClose').addEventListener('click', () => vn.classList.add('hidden'));
      document.getElementById('voiceNoticeCopy').addEventListener('click', e => {
        const b = e.currentTarget;
        const url = document.getElementById('voiceNoticeLink').href;
        Promise.resolve().then(() => navigator.clipboard.writeText(url))
          .then(() => { b.textContent = '복사됨 ✓'; })
          .catch(() => { b.textContent = '아래 주소를 길게 눌러 복사'; });
      });
      dom.startWithVoiceBtn.addEventListener('click', () => {
        state.hasStarted = true;
        state.isMuted = false;
        updateMuteUI();
        dom.startOverlay.classList.add('hidden');
        goToScene(0, true);
        setPlayState(true);
        checkVoiceAndWarn();
      });

      dom.startSilentBtn.addEventListener('click', () => {
        state.hasStarted = true;
        state.isMuted = true;
        updateMuteUI();
        dom.startOverlay.classList.add('hidden');
        goToScene(0, false);
        setPlayState(true);
      });

      const targetEl = dom.threeContainer;
      targetEl.addEventListener('contextmenu', e => e.preventDefault());
      targetEl.addEventListener('wheel', e => {
        e.preventDefault();
        setUserZoom(state.cam.targetUserZoomMult * (e.deltaY < 0 ? 1.12 : 0.89));
      }, { passive: false });
      targetEl.addEventListener('dblclick', () => resetUserCameraView());
      targetEl.addEventListener('mousedown', e => {
        state.cam.dragStartX = e.clientX;
        state.cam.dragStartY = e.clientY;
        state.cam.dragMode = (e.shiftKey || e.button === 1 || e.button === 2) ? 'pan' : 'orbit';
      });
      window.addEventListener('mousemove', e => {
        if (!state.cam.dragMode) return;
        const dx = e.clientX - state.cam.dragStartX;
        const dy = e.clientY - state.cam.dragStartY;
        state.cam.dragStartX = e.clientX;
        state.cam.dragStartY = e.clientY;
        if (state.cam.dragMode === 'pan') {
          const panSpeed = 0.008 / state.cam.userZoomMult;
          state.cam.targetUserPanX = Math.max(-3.5, Math.min(3.5, state.cam.targetUserPanX - dx * panSpeed));
          state.cam.targetUserPanY = Math.max(-3.5, Math.min(3.5, state.cam.targetUserPanY + dy * panSpeed));
        } else {
          state.cam.userThetaOffset -= dx * 0.0075;
          state.cam.userPhiOffset = Math.max(-0.9, Math.min(0.9, state.cam.userPhiOffset - dy * 0.0065));
        }
      });
      window.addEventListener('mouseup', () => { state.cam.dragMode = null; });

      targetEl.addEventListener('touchstart', e => {
        if (e.touches.length === 1) {
          state.cam.dragMode = 'orbit';
          state.cam.dragStartX = e.touches[0].clientX;
          state.cam.dragStartY = e.touches[0].clientY;
        } else if (e.touches.length === 2) {
          e.preventDefault();
          state.cam.dragMode = 'pinch';
          const t0 = e.touches[0], t1 = e.touches[1];
          state.cam.pinchStartDist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
          state.cam.pinchStartZoom = state.cam.targetUserZoomMult;
          state.cam.pinchCenterX = (t0.clientX + t1.clientX) * 0.5;
          state.cam.pinchCenterY = (t0.clientY + t1.clientY) * 0.5;
        }
      }, { passive: false });
      targetEl.addEventListener('touchmove', e => {
        if (e.touches.length === 1 && state.cam.dragMode === 'orbit') {
          const dx = e.touches[0].clientX - state.cam.dragStartX;
          const dy = e.touches[0].clientY - state.cam.dragStartY;
          state.cam.dragStartX = e.touches[0].clientX;
          state.cam.dragStartY = e.touches[0].clientY;
          state.cam.userThetaOffset -= dx * 0.0075;
          state.cam.userPhiOffset = Math.max(-0.9, Math.min(0.9, state.cam.userPhiOffset - dy * 0.0065));
        } else if (e.touches.length === 2 && state.cam.dragMode === 'pinch') {
          e.preventDefault();
          const t0 = e.touches[0], t1 = e.touches[1];
          const dist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
          const midX = (t0.clientX + t1.clientX) * 0.5, midY = (t0.clientY + t1.clientY) * 0.5;
          if (state.cam.pinchStartDist > 0) setUserZoom(state.cam.pinchStartZoom * (dist / state.cam.pinchStartDist));
          const panSpeed = 0.008 / state.cam.userZoomMult;
          state.cam.targetUserPanX = Math.max(-3.5, Math.min(3.5, state.cam.targetUserPanX - (midX - state.cam.pinchCenterX) * panSpeed));
          state.cam.targetUserPanY = Math.max(-3.5, Math.min(3.5, state.cam.targetUserPanY + (midY - state.cam.pinchCenterY) * panSpeed));
          state.cam.pinchCenterX = midX;
          state.cam.pinchCenterY = midY;
        }
      }, { passive: false });
      window.addEventListener('touchend', () => { state.cam.dragMode = null; });

      dom.resetCameraBtn.addEventListener('click', resetUserCameraView);
      dom.hudResetViewBtn.addEventListener('click', resetUserCameraView);
      dom.zoomInBtn.addEventListener('click', () => setUserZoom(state.cam.targetUserZoomMult * 1.25));
      dom.zoomOutBtn.addEventListener('click', () => setUserZoom(state.cam.targetUserZoomMult / 1.25));

      dom.muteToggleBtn.addEventListener('click', () => {
        state.isMuted = !state.isMuted;
        updateMuteUI();
        if (!state.isMuted) checkVoiceAndWarn();
        if (state.isMuted) ttsManager.stop();
        else if (state.isPlaying && state.hasStarted) ttsManager.speak(SCENES[state.currentScene].narrationText);
      });

      dom.sceneTabs.forEach((tab, idx) => {
        tab.addEventListener('click', () => {
          if (!state.hasStarted) {
            state.hasStarted = true;
            dom.startOverlay.classList.add('hidden');
          }
          goToScene(idx, true);
          if (!state.isPlaying) setPlayState(true);
        });
      });

      dom.playPauseBtn.addEventListener('click', () => {
        if (!state.hasStarted) {
          state.hasStarted = true;
          dom.startOverlay.classList.add('hidden');
        }
        setPlayState(!state.isPlaying);
      });
      dom.prevSceneBtn.addEventListener('click', () => goToScene(state.currentScene - 1, true));
      dom.nextSceneBtn.addEventListener('click', () => goToScene(state.currentScene + 1, true));
      dom.replayNarrationBtn.addEventListener('click', () => {
        state.sceneElapsedMs = 0;
        if (state.isMuted) {
          state.isMuted = false;
          updateMuteUI();
        }
        ttsManager.speak(SCENES[state.currentScene].narrationText);
      });

      EP.bindSim();
    }

    window.onload = function () {
      initThree3D();
      ttsManager.init();
      bindEvents();
      goToScene(0, false);
      requestAnimationFrame(mainLoop);
    };
