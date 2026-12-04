    /**
     * =========================================================================
     * 2편: 간의 분해 공장 — 에탄올에서 ATP까지 (True 3D Three.js)
     * ADH(세포질) · ALDH2(미토콘드리아) · 전자전달계와 ATP 합성효소 · 아세트산의 최종 운명 · 대사 시뮬레이터
     * =========================================================================
     */
    const SCENES = [
      {
        id: 0,
        num: "SCENE 01",
        title: "간세포 세포질: 알코올탈수소효소(ADH)",
        badgeText: "에탄올 → 아세트알데하이드 · NAD⁺ → NADH",
        badgeClass: "bg-sky-500/20 border-sky-400/40 text-sky-200",
        camInfo: "3D CAM: HEPATOCYTE CYTOSOL · ADH ACTIVE SITE",
        cameraTarget: { theta: 0.2, phi: 1.36, radius: 12.0, targetX: 0, targetY: 0.2, targetZ: 0 },
        cardTitle: "첫 번째 분해",
        cardColor: "text-sky-300",
        cardBody: "문맥으로 들어온 에탄올은 간세포 세포질의 알코올탈수소효소(ADH)를 만나 아세트알데하이드가 됩니다. 이때 조효소 NAD⁺가 수소를 받아 NADH로 바뀝니다. 오래 마시는 사람은 CYP2E1(미크로솜 에탄올 산화계)도 함께 늘어납니다.",
        durationMs: 18000,
        subtitleHtml: "<span class='text-sky-300 font-bold'>ADH</span>가 에탄올을 <span class='text-orange-300 font-bold'>아세트알데하이드</span>로 바꾸고, 그 수소를 <span class='text-amber-300 font-bold'>NAD⁺</span>가 받아 <span class='text-blue-300 font-bold'>NADH</span>가 됩니다.",
        narrationText: "문맥을 따라 간에 도착한 에탄올은 간세포의 세포질에서 알코올탈수소효소, 에이디에이치를 만납니다. 이 효소는 에탄올에서 수소를 떼어 내 아세트알데하이드로 바꿉니다. 떼어 낸 수소는 조효소 엔에이디 플러스가 받아 엔에이디에이치가 됩니다. 술을 오래 마셔 온 사람은 시와이피 투이원이라는 또 다른 분해 경로도 함께 늘어납니다."
      },
      {
        id: 1,
        num: "SCENE 02",
        title: "미토콘드리아: 알데하이드탈수소효소(ALDH2)",
        badgeText: "아세트알데하이드(독성) → 아세트산 · NAD⁺ → NADH",
        badgeClass: "bg-orange-500/20 border-orange-400/45 text-orange-200",
        camInfo: "3D CAM: MITOCHONDRIAL MATRIX · ALDH2",
        cameraTarget: { theta: 0.3, phi: 1.34, radius: 12.5, targetX: 0, targetY: 0.1, targetZ: 0 },
        cardTitle: "독성 물질을 빨리 치우는 효소",
        cardColor: "text-orange-300",
        cardBody: "아세트알데하이드는 독성이 강해 얼굴 붉어짐, 두근거림, 메스꺼움, 두통을 일으킵니다. 미토콘드리아의 ALDH2가 이를 아세트산으로 바꾸며 다시 NAD⁺를 NADH로 만듭니다. 동아시아인 상당수는 ALDH2 활성이 낮아 조금만 마셔도 얼굴이 붉어집니다.",
        durationMs: 18000,
        subtitleHtml: "<span class='text-orange-300 font-bold'>ALDH2</span>가 독성 아세트알데하이드를 <span class='text-emerald-300 font-bold'>아세트산</span>으로 바꾸며, 또 한 번 <span class='text-blue-300 font-bold'>NADH</span>가 만들어집니다.",
        narrationText: "아세트알데하이드는 독성이 강한 물질입니다. 얼굴이 붉어지고 가슴이 두근거리며, 메스꺼움과 두통을 일으키지요. 미토콘드리아 안의 알데하이드탈수소효소, 에이엘디에이치 투가 이것을 아세트산으로 바꾸고, 이때 다시 한 번 엔에이디 플러스가 엔에이디에이치로 바뀝니다. 동아시아인 상당수는 이 효소의 활성이 낮아서 조금만 마셔도 얼굴이 쉽게 붉어집니다."
      },
      {
        id: 2,
        num: "SCENE 03",
        title: "전자전달계와 ATP 합성",
        badgeText: "NADH → 복합체 I~IV → H⁺ 기울기 → ATP 합성효소",
        badgeClass: "bg-blue-500/20 border-blue-400/45 text-blue-200",
        camInfo: "3D CAM: INNER MITOCHONDRIAL MEMBRANE · ATP SYNTHASE",
        cameraTarget: { theta: 0.25, phi: 1.3, radius: 12.5, targetX: 1.6, targetY: -0.3, targetZ: 0 },
        cardTitle: "수소가 에너지로 바뀌는 곳",
        cardColor: "text-blue-300",
        cardBody: "NADH는 미토콘드리아 내막의 복합체 I에 전자(수소)를 넘기고 NAD⁺로 돌아갑니다. 전자가 복합체 III, IV를 거쳐 산소에 도달해 물이 되는 동안 H⁺가 막 바깥으로 퍼내집니다. 이 H⁺가 ATP 합성효소를 통해 돌아오며 회전자를 돌려 ATP를 만듭니다.",
        durationMs: 19000,
        subtitleHtml: "<span class='text-blue-300 font-bold'>NADH</span>의 전자가 복합체를 따라 흐르며 <span class='text-rose-300 font-bold'>H⁺</span>를 퍼내고, 돌아오는 H⁺가 <span class='text-amber-300 font-bold'>ATP 합성효소</span>를 돌려 ATP를 만듭니다.",
        narrationText: "이렇게 만들어진 엔에이디에이치는 미토콘드리아 내막의 전자전달계로 갑니다. 엔에이디에이치가 복합체 일에 전자를 넘기고 다시 엔에이디 플러스로 돌아가면, 전자는 복합체 삼과 사를 거쳐 마지막에 산소와 만나 물이 됩니다. 그동안 수소 이온이 막 바깥으로 퍼내지고, 이 수소 이온이 에이티피 합성효소를 통해 돌아오면서 회전자를 돌려 에이티피를 만듭니다."
      },
      {
        id: 3,
        num: "SCENE 04",
        title: "아세트산의 마지막 여정",
        badgeText: "아세트산 → 아세틸-CoA → TCA 회로 → CO₂ + H₂O",
        badgeClass: "bg-emerald-500/20 border-emerald-400/45 text-emerald-200",
        camInfo: "3D CAM: LIVER → BLOOD → MUSCLE · TCA CYCLE",
        cameraTarget: { theta: 0.05, phi: 1.38, radius: 12.5, targetX: 0.3, targetY: 0.2, targetZ: 0 },
        cardTitle: "남은 것은 결국 이산화탄소와 물",
        cardColor: "text-emerald-300",
        cardBody: "아세트산 대부분은 혈액을 타고 근육·심장·뇌로 가서 아세틸-CoA가 되고, TCA 회로와 전자전달계를 거쳐 이산화탄소와 물로 분해되며 에너지를 냅니다. 한편 간에 NADH가 지나치게 쌓이면 지방산 분해는 줄고 합성은 늘어 지방간이 생기기 쉽습니다.",
        durationMs: 18000,
        subtitleHtml: "<span class='text-emerald-300 font-bold'>아세트산</span>은 근육·심장에서 <span class='text-amber-300 font-bold'>아세틸-CoA → TCA 회로</span>를 거쳐 <span class='text-slate-200 font-bold'>CO₂와 H₂O</span>가 되고, 간에 쌓인 NADH는 <span class='text-yellow-300 font-bold'>지방간</span>을 부릅니다.",
        narrationText: "분해되고 남은 아세트산은 대부분 간을 떠나 혈액을 타고 근육과 심장, 뇌로 갑니다. 그곳에서 아세틸 코에이가 되어 티씨에이 회로로 들어가고, 전자전달계를 거쳐 결국 이산화탄소와 물로 분해되며 에너지를 냅니다. 이산화탄소는 날숨으로, 물은 소변과 땀으로 나갑니다. 한편 간에 엔에이디에이치가 지나치게 쌓이면 지방산 분해는 줄고 합성은 늘어나서, 지방간이 생기기 쉬워집니다."
      },
      {
        id: 4,
        num: "SCENE 05",
        title: "간 대사 시뮬레이터: ALDH2 정상 vs 결핍",
        badgeText: "에탄올 · 아세트알데하이드 · 아세트산 · NADH/NAD⁺ · ATP (예시값)",
        badgeClass: "bg-amber-500/25 border-amber-400/50 text-amber-200",
        camInfo: "3D CAM: INTERACTIVE 360° · METABOLIC PIPELINE",
        cameraTarget: { theta: 0.15, phi: 1.3, radius: 12.0, targetX: 0, targetY: -0.6, targetZ: 0 },
        cardTitle: "효소 활성에 따라 달라지는 대사",
        cardColor: "text-amber-300",
        cardBody: "'ALDH2 정상'과 'ALDH2 활성 낮음'을 골라 '한 잔 마시기'를 눌러 보세요. 활성이 낮으면 아세트알데하이드가 오래 쌓여 얼굴 붉어짐이 나타납니다. 공의 크기는 각 물질의 양을, 막대는 NADH/NAD⁺ 비와 ATP 생성을 나타냅니다. 숫자는 이해용 예시값입니다.",
        durationMs: 999999,
        subtitleHtml: "<span class='text-amber-300 font-bold'>ALDH2 정상/활성 낮음</span>을 고르고 한 잔을 마셔 보세요. 활성이 낮으면 <span class='text-orange-300 font-bold'>아세트알데하이드</span>가 오래 남아 얼굴이 붉어집니다.",
        narrationText: "이제 직접 비교해 볼 차례입니다. 에이엘디에이치 투 정상과 활성 낮음 중 하나를 고르고 한 잔 마시기를 눌러 보세요. 세 개의 공은 에탄올, 아세트알데하이드, 아세트산의 양을 나타냅니다. 활성이 낮으면 독성 아세트알데하이드가 오래 쌓여 얼굴이 붉어지는 것을 확인할 수 있습니다."
      }
    ];
