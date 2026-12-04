    const ttsManager = {
      supported: 'speechSynthesis' in window,
      koVoice: null,

      init() {
        if (!this.supported) {
          dom.ttsStatusText.textContent = "음성 미지원 (자막 모드)";
          return;
        }
        const loadVoices = () => {
          const voices = window.speechSynthesis.getVoices();
          this.koVoice = voices.find(v => v.lang.includes('ko') && (v.name.includes('Google') || v.name.includes('Heami') || v.name.includes('Yuna')))
                      || voices.find(v => v.lang.includes('ko'));
        };
        loadVoices();
        window.speechSynthesis.onvoiceschanged = loadVoices;
      },

      speak(text) {
        if (!this.supported || state.isMuted || !state.hasStarted) return;
        try {
          window.speechSynthesis.cancel();
          const utterance = new SpeechSynthesisUtterance(text);
          if (this.koVoice) utterance.voice = this.koVoice;
          utterance.lang = 'ko-KR';
          utterance.rate = 1.02;

          utterance.onstart = () => {
            dom.ttsStatusText.textContent = "나레이션 재생 중...";
            dom.ttsIndicatorDot.className = "w-2 h-2 rounded-full bg-amber-400 animate-ping";
          };
          utterance.onend = () => {
            dom.ttsStatusText.textContent = "나레이션 대기 중";
            dom.ttsIndicatorDot.className = "w-2 h-2 rounded-full bg-emerald-400";
          };
          window.speechSynthesis.speak(utterance);
        } catch (e) {}
      },

      stop() {
        if (!this.supported) return;
        try {
          window.speechSynthesis.cancel();
          dom.ttsStatusText.textContent = state.isMuted ? "음소거됨" : "일시정지됨";
          dom.ttsIndicatorDot.className = "w-2 h-2 rounded-full bg-slate-500";
        } catch (e) {}
      }
    };
