    /**
     * =========================================================================
     * 2편: 혈관과 산소 — 교감신경·일산화탄소·회복 지연 (True 3D Three.js)
     * 교감신경줄기·부신속질 · 심장 β1/혈관 α1·산화질소 · 헤모글로빈-CO · 근육 조직과 미토콘드리아 · 시뮬레이터
     * =========================================================================
     */
    const SCENES = [
      {
        id: 0,
        num: "SCENE 01",
        title: "교감신경절과 부신수질의 점화",
        badgeText: "니코틴 → 에피네프린·노르에피네프린 분비",
        badgeClass: "bg-amber-500/20 border-amber-400/45 text-amber-200",
        camInfo: "3D CAM: SYMPATHETIC CHAIN · ADRENAL MEDULLA",
        cameraTarget: { theta: -0.3, phi: 1.45, radius: 11.5, targetX: 0, targetY: 0.2, targetZ: 0 },
        cardTitle: "몸 전체의 가속 페달",
        cardColor: "text-amber-300",
        cardBody: "니코틴은 뇌뿐 아니라 교감신경절과 부신수질의 니코틴 수용체도 자극합니다. 부신수질은 에피네프린을, 교감신경 말단은 노르에피네프린을 내보내 몇 분 안에 심장과 혈관이 긴장 상태로 바뀝니다.",
        durationMs: 16000,
        subtitleHtml: "니코틴이 <span class='text-amber-300 font-bold'>교감신경절</span>과 <span class='text-orange-300 font-bold'>부신수질</span>의 수용체를 자극하면 <span class='text-rose-300 font-bold'>에피네프린</span>과 <span class='text-violet-300 font-bold'>노르에피네프린</span>이 혈액으로 퍼집니다.",
        narrationText: "니코틴은 뇌에만 작용하지 않습니다. 척추 옆 교감신경절과 콩팥 위 부신수질에도 니코틴 수용체가 있습니다. 니코틴이 이곳을 자극하면 부신수질은 에피네프린을, 교감신경 말단은 노르에피네프린을 내보내고, 몇 분 안에 몸 전체가 긴장 상태로 바뀝니다."
      },
      {
        id: 1,
        num: "SCENE 02",
        title: "심장은 빨라지고 혈관은 좁아진다",
        badgeText: "β1 → cAMP ↑ 심박수 · α1 → 혈관 수축 · 산화질소 ↓",
        badgeClass: "bg-rose-500/20 border-rose-400/45 text-rose-200",
        camInfo: "3D CAM: HEART · ARTERY CROSS-SECTION",
        cameraTarget: { theta: 0.25, phi: 1.4, radius: 10.5, targetX: 0.4, targetY: 0.1, targetZ: 0 },
        cardTitle: "수용체가 바꾸는 심혈관",
        cardColor: "text-rose-300",
        cardBody: "카테콜아민이 심장의 β1 수용체에 붙으면 세포 안 cAMP가 늘어 심박수와 수축력이 올라갑니다. 혈관 민무늬근의 α1 수용체는 혈관을 수축시킵니다. 연기 속 활성산소는 혈관내피의 산화질소를 파괴해 혈관이 잘 이완되지 못합니다.",
        durationMs: 18000,
        subtitleHtml: "<span class='text-rose-300 font-bold'>β1 수용체 → cAMP</span>가 심박수를 올리고, <span class='text-orange-300 font-bold'>α1 수용체</span>가 혈관을 좁히며, <span class='text-emerald-300 font-bold'>산화질소</span>는 활성산소에 파괴됩니다. 한 개비 뒤 심박수는 분당 약 10~20회 오릅니다.",
        narrationText: "에피네프린과 노르에피네프린이 심장의 베타1 수용체에 붙으면, 세포 안에서 고리형 에이엠피가 늘어나 심박수와 수축력이 올라갑니다. 혈관의 알파1 수용체는 민무늬근을 수축시켜 혈관을 좁히지요. 여기에 연기 속 활성산소가 혈관을 이완시키는 산화질소를 파괴합니다. 그 결과 한 개비를 피운 뒤 심박수는 분당 약 십에서 이십 회, 혈압도 함께 올라갑니다."
      },
      {
        id: 2,
        num: "SCENE 03",
        title: "일산화탄소, 헤모글로빈을 점령하다",
        badgeText: "CO 친화력 O₂의 약 200배 이상 · 카복시헤모글로빈",
        badgeClass: "bg-slate-500/25 border-slate-400/50 text-slate-200",
        camInfo: "3D CAM: HEMOGLOBIN TETRAMER · HEME IRON",
        cameraTarget: { theta: 0.4, phi: 1.3, radius: 8.2, targetX: 0, targetY: 0.1, targetZ: 0 },
        cardTitle: "산소 자리를 빼앗는 기체",
        cardColor: "text-slate-200",
        cardBody: "일산화탄소는 헴의 철에 산소보다 약 200배 이상 강하게 붙어 카복시헤모글로빈을 만듭니다. 남은 헴은 산소를 더 꽉 붙잡아(산소해리곡선 왼쪽 이동) 조직에 산소를 잘 내놓지 못합니다.",
        durationMs: 18000,
        subtitleHtml: "<span class='text-slate-200 font-bold'>일산화탄소</span>가 헴의 철을 차지해 <span class='text-slate-300 font-bold'>카복시헤모글로빈</span>이 되고, 남은 헴은 <span class='text-rose-300 font-bold'>산소를 놓지 않아</span> 조직으로 가는 산소가 줄어듭니다.",
        narrationText: "연기 속 일산화탄소는 헤모글로빈의 헴 철에 산소보다 약 이백 배 이상 강하게 결합해 카복시헤모글로빈을 만듭니다. 그만큼 산소를 실을 자리가 줄어들지요. 게다가 남아 있는 헴은 산소를 더 꽉 붙잡아서, 산소해리곡선이 왼쪽으로 이동하고 조직에 산소를 잘 내놓지 못합니다."
      },
      {
        id: 3,
        num: "SCENE 04",
        title: "산소 부족과 조직 회복 지연",
        badgeText: "시토크롬 c 산화효소 억제 · 콜라겐 합성 지연",
        badgeClass: "bg-sky-500/20 border-sky-400/40 text-sky-200",
        camInfo: "3D CAM: MUSCLE FIBERS · CAPILLARY · MITOCHONDRIA",
        cameraTarget: { theta: -0.35, phi: 1.32, radius: 11.0, targetX: 0.3, targetY: 0.2, targetZ: 0 },
        cardTitle: "물리치료에서 중요한 이유",
        cardColor: "text-sky-300",
        cardBody: "혈관 수축으로 혈류가 줄고, 혈액이 실어 나르는 산소도 줄어듭니다. 일산화탄소는 미토콘드리아의 시토크롬 c 산화효소에도 붙어 세포 호흡을 방해합니다. 그 결과 근육·힘줄·인대·뼈의 콜라겐 합성과 회복이 늦어집니다.",
        durationMs: 18000,
        subtitleHtml: "혈류와 산소가 줄고 <span class='text-sky-300 font-bold'>미토콘드리아 호흡</span>까지 방해받아, 근육·힘줄·뼈의 <span class='text-amber-300 font-bold'>콜라겐 합성과 회복</span>이 늦어집니다. 재활에서 금연을 권하는 핵심 근거입니다.",
        narrationText: "물리치료에서 이 내용이 중요한 이유가 여기에 있습니다. 혈관이 좁아져 혈류가 줄고, 혈액이 운반하는 산소도 줄어듭니다. 일산화탄소는 미토콘드리아의 시토크롬 씨 산화효소에도 붙어 세포 호흡 자체를 방해합니다. 그 결과 섬유모세포의 콜라겐 합성이 느려지고, 근육과 힘줄, 인대와 뼈의 회복이 늦어집니다. 수술 후나 손상 뒤 재활에서 금연을 권하는 핵심 근거입니다."
      },
      {
        id: 4,
        num: "SCENE 05",
        title: "흡연·금연 심혈관 시뮬레이터",
        badgeText: "심박수 · 카복시헤모글로빈 · 조직 산소 공급 (예시값)",
        badgeClass: "bg-amber-500/25 border-amber-400/50 text-amber-200",
        camInfo: "3D CAM: INTERACTIVE 360° · VESSEL + TISSUE",
        cameraTarget: { theta: 0.2, phi: 1.36, radius: 12.5, targetX: 0.2, targetY: -0.9, targetZ: 0 },
        cardTitle: "상태를 바꿔 가며 비교하기",
        cardColor: "text-amber-300",
        cardBody: "아래에서 비흡연·한 개비 직후·하루 한 갑·금연 하루 뒤를 골라 보세요. 혈관 굵기, 회색(일산화탄소)으로 바뀐 적혈구 수, 근육으로 가는 산소 입자가 함께 바뀝니다. 숫자는 이해를 돕는 예시값입니다.",
        durationMs: 999999,
        subtitleHtml: "<span class='text-amber-300 font-bold'>상태를 골라</span> 혈관 굵기와 <span class='text-slate-300 font-bold'>카복시헤모글로빈</span>, 조직 산소를 비교해 보세요. 금연하면 일산화탄소는 하루 안팎에 대부분 빠져나갑니다.",
        narrationText: "이제 직접 비교해 볼 차례입니다. 아래에서 비흡연, 한 개비 직후, 하루 한 갑, 금연 하루 뒤를 골라 보세요. 혈관의 굵기와 일산화탄소에 점령된 적혈구, 근육으로 들어가는 산소의 양이 함께 바뀝니다. 금연하면 혈액 속 일산화탄소는 하루 안팎이면 대부분 빠져나가, 산소 운반이 빠르게 회복됩니다."
      }
    ];
