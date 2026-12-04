    /**
     * =========================================================================
     * 3편: 온몸으로 퍼지는 에탄올 — 폐·뇌·소뇌·전정기관·장 (True 3D Three.js)
     * 간정맥→우심장→폐(날숨·음주 측정) · 좌심장→뇌(GABA·NMDA) · 소뇌·반고리관 · 장 수분 흡수 · 전신 시뮬레이터
     * =========================================================================
     */
    const SCENES = [
      {
        id: 0,
        num: "SCENE 01",
        title: "간에서 폐까지: 날숨으로 나가는 에탄올",
        badgeText: "간정맥 → 아래대정맥 → 우심방·우심실 → 폐동맥 → 폐",
        badgeClass: "bg-sky-500/20 border-sky-400/40 text-sky-200",
        camInfo: "3D CAM: HEPATIC VEIN · RIGHT HEART · ALVEOLUS",
        cameraTarget: { theta: 0.05, phi: 1.42, radius: 14.8, targetX: 0.3, targetY: 1.0, targetZ: 0 },
        cardTitle: "음주 측정의 원리",
        cardColor: "text-sky-300",
        cardBody: "간에서 다 분해되지 못한 에탄올은 간정맥과 아래대정맥을 거쳐 우심방·우심실로 들어가고, 폐동맥을 타고 폐에 도착합니다. 폐포에서 일부가 공기 중으로 확산되어 날숨으로 나가는데, 날숨 속 농도가 혈중농도의 약 2100분의 1이라는 점을 이용해 음주 측정을 합니다.",
        durationMs: 18000,
        subtitleHtml: "에탄올은 <span class='text-violet-300 font-bold'>간정맥 → 아래대정맥 → 우심장 → 폐동맥</span>을 거쳐 폐에 닿고, 폐포에서 일부가 <span class='text-sky-300 font-bold'>날숨</span>으로 나가 <span class='text-amber-300 font-bold'>음주 측정</span>에 쓰입니다.",
        narrationText: "간에서 미처 분해되지 못한 에탄올은 간정맥과 아래대정맥을 거쳐 우심방과 우심실로 들어가고, 폐동맥을 타고 폐에 도착합니다. 폐포에서는 에탄올 일부가 공기 중으로 확산되어 날숨으로 빠져나갑니다. 날숨 속 알코올 농도는 혈중 농도의 약 이천백분의 일로 거의 일정해서, 음주 측정기는 이 원리로 혈중알코올농도를 추정합니다."
      },
      {
        id: 1,
        num: "SCENE 02",
        title: "좌심장에서 뇌로: 억제는 강하게, 흥분은 약하게",
        badgeText: "GABA-A 수용체 작용 증강 · NMDA 수용체 억제",
        badgeClass: "bg-violet-500/20 border-violet-400/45 text-violet-200",
        camInfo: "3D CAM: LEFT HEART · AORTA · NEURONAL MEMBRANE",
        cameraTarget: { theta: 0.2, phi: 1.36, radius: 13.8, targetX: 0.3, targetY: 0.9, targetZ: 0 },
        cardTitle: "왜 판단력이 흐려질까",
        cardColor: "text-violet-300",
        cardBody: "폐정맥 → 좌심방 → 좌심실 → 대동맥을 거쳐 온몸으로 퍼진 에탄올은 혈액-뇌 장벽을 쉽게 지나 뇌에 닿습니다. 억제성 GABA-A 수용체의 Cl⁻ 유입을 늘리고, 흥분성 NMDA 수용체는 억제해 신경 활동 전체를 가라앉힙니다. 먼저 판단·억제를 맡는 이마엽 기능이 떨어집니다.",
        durationMs: 18000,
        subtitleHtml: "<span class='text-rose-300 font-bold'>좌심실 → 대동맥</span>으로 퍼진 에탄올이 뇌에서 <span class='text-emerald-300 font-bold'>GABA-A(억제)</span>는 키우고 <span class='text-sky-300 font-bold'>NMDA(흥분)</span>는 막아 판단력과 반응이 둔해집니다.",
        narrationText: "폐를 지난 혈액은 폐정맥을 거쳐 좌심방과 좌심실로 들어가고, 대동맥을 따라 온몸으로 퍼집니다. 에탄올은 혈액뇌장벽을 쉽게 통과해 뇌에 닿습니다. 뇌에서 에탄올은 억제성 가바 에이 수용체의 염화 이온 유입을 늘리고, 흥분성 엔엠디에이 수용체는 억제합니다. 그 결과 신경 활동 전체가 가라앉고, 판단과 억제를 맡는 이마엽의 기능이 먼저 떨어집니다."
      },
      {
        id: 2,
        num: "SCENE 03",
        title: "소뇌와 전정기관: 비틀거림과 어지러움",
        badgeText: "소뇌 협응 저하 · 팽대마루 밀도 변화 → 위치성 알코올 안진",
        badgeClass: "bg-emerald-500/20 border-emerald-400/45 text-emerald-200",
        camInfo: "3D CAM: CEREBELLUM · SEMICIRCULAR CANALS · EYES",
        cameraTarget: { theta: -0.2, phi: 1.36, radius: 11.5, targetX: 0.3, targetY: 0.3, targetZ: 0 },
        cardTitle: "균형을 잃는 두 가지 이유",
        cardColor: "text-emerald-300",
        cardBody: "에탄올은 소뇌의 신경 회로를 억제해 협응·균형·말소리를 흐트러뜨립니다. 또 반고리관 팽대마루에 먼저 스며들어 주변 내림프보다 가벼워지게 하므로, 머리 위치만 바꿔도 도는 것처럼 느끼고 눈이 떨리는 안진(위치성 알코올 안진)이 나타납니다.",
        durationMs: 18000,
        subtitleHtml: "<span class='text-emerald-300 font-bold'>소뇌</span>가 억제되어 비틀거리고, <span class='text-sky-300 font-bold'>반고리관 팽대마루</span>가 가벼워져 머리만 기울여도 빙글 도는 느낌과 <span class='text-amber-300 font-bold'>안진</span>이 생깁니다.",
        narrationText: "에탄올은 운동을 조율하는 소뇌의 신경 회로를 억제해서, 걸음이 비틀거리고 손놀림과 말소리가 흐트러지게 합니다. 균형을 감지하는 전정기관도 영향을 받습니다. 에탄올이 반고리관의 팽대마루에 먼저 스며들면 주변 내림프보다 가벼워지는데, 그래서 머리 위치만 바꿔도 몸이 도는 것처럼 느끼고 눈이 떨리는 위치성 알코올 안진이 나타납니다."
      },
      {
        id: 3,
        num: "SCENE 04",
        title: "장과 콩팥: 설사와 잦은 소변",
        badgeText: "소장 Na⁺·물 흡수 감소 · 장운동 변화 · 항이뇨호르몬 억제",
        badgeClass: "bg-amber-500/20 border-amber-400/45 text-amber-200",
        camInfo: "3D CAM: SMALL INTESTINE EPITHELIUM · Na⁺/K⁺-ATPase",
        cameraTarget: { theta: 0.35, phi: 1.3, radius: 12.5, targetX: 0.9, targetY: 0.1, targetZ: 0 },
        cardTitle: "물이 장 속에 남는 이유",
        cardColor: "text-amber-300",
        cardBody: "혈액을 타고 장 점막으로 돌아온 에탄올과 아세트알데하이드는 Na⁺/K⁺-ATPase 등 나트륨 운반을 방해하고 융모와 밀착연접을 손상시켜, 나트륨과 물의 흡수를 줄입니다. 장운동도 달라져 물이 많은 내용물이 빨리 내려가 설사가 생깁니다. 콩팥에서는 항이뇨호르몬(바소프레신) 분비가 억제되어 소변이 늘어납니다.",
        durationMs: 18000,
        subtitleHtml: "에탄올이 <span class='text-amber-300 font-bold'>Na⁺/K⁺-ATPase</span>와 융모를 방해해 <span class='text-sky-300 font-bold'>물 흡수</span>가 줄고 장운동이 변해 <span class='text-rose-300 font-bold'>설사</span>가, 항이뇨호르몬 억제로 <span class='text-violet-300 font-bold'>잦은 소변</span>이 생깁니다.",
        narrationText: "혈액을 타고 장 점막으로 돌아온 에탄올과 아세트알데하이드는 나트륨 칼륨 펌프 같은 나트륨 운반을 방해하고, 융모와 세포 사이 밀착연접을 손상시킵니다. 나트륨이 흡수되지 못하면 물도 따라 들어가지 못해 장 속에 남지요. 장운동까지 달라져 물이 많은 내용물이 빨리 내려가면 설사가 됩니다. 콩팥에서는 항이뇨호르몬 분비가 억제되어 소변이 늘고, 몸은 더 빨리 탈수됩니다."
      },
      {
        id: 4,
        num: "SCENE 05",
        title: "전신 영향 시뮬레이터: 몇 잔이면 어디까지",
        badgeText: "혈중알코올농도별 뇌·소뇌·폐·장·콩팥 반응 (70 kg 성인 예시)",
        badgeClass: "bg-amber-500/25 border-amber-400/50 text-amber-200",
        camInfo: "3D CAM: INTERACTIVE 360° · WHOLE BODY",
        cameraTarget: { theta: 0.1, phi: 1.4, radius: 14.0, targetX: 0, targetY: -1.0, targetZ: 0 },
        cardTitle: "잔 수에 따라 달라지는 몸",
        cardColor: "text-amber-300",
        cardBody: "잔 수를 골라 혈중알코올농도에 따라 뇌(판단), 소뇌(균형), 폐(날숨 알코올), 장(물 흡수), 콩팥(소변)이 어떻게 반응하는지 보세요. '1시간 흐르기'를 누르면 시간당 약 0.015%씩 줄어듭니다. 숫자와 증상 구간은 개인차가 큰 대략적인 예시입니다.",
        durationMs: 999999,
        subtitleHtml: "<span class='text-amber-300 font-bold'>잔 수</span>를 고르면 장기별 반응이 바뀌고, <span class='text-sky-300 font-bold'>1시간 흐르기</span>로 시간당 약 0.015%씩 줄어드는 것을 볼 수 있습니다. 남은 것은 결국 CO₂와 물로 나갑니다.",
        narrationText: "마지막으로 전신에서 일어나는 변화를 한눈에 확인해 볼까요. 잔 수를 고르면 혈중알코올농도에 따라 뇌의 판단, 소뇌의 균형, 폐의 날숨 알코올, 장의 물 흡수, 콩팥의 소변량이 어떻게 달라지는지 보입니다. 한 시간 흐르기를 누르면 혈중 농도가 시간당 약 영 점 영일오 퍼센트씩 줄어듭니다. 이렇게 분해되고 남은 것은 결국 이산화탄소와 물이 되어 몸 밖으로 나갑니다."
      }
    ];
