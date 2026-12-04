    /**
     * =========================================================================
     * 1편: 소주 한 잔의 여정 — 입에서 간까지, 흡수 경로 (True 3D Three.js)
     * 입안·식도 · 위(공복/식사) · 위벽 확산과 위정맥 · 소장 융모와 위창자간막정맥 · 흡수 시뮬레이터
     * =========================================================================
     */
    const SCENES = [
      {
        id: 0,
        num: "SCENE 01",
        title: "입안과 식도: 첫 만남",
        badgeText: "소주 한 잔 ≈ 50 mL · 에탄올 약 6~7 g",
        badgeClass: "bg-amber-500/20 border-amber-400/45 text-amber-200",
        camInfo: "3D CAM: ORAL CAVITY · ESOPHAGUS",
        cameraTarget: { theta: -0.45, phi: 1.42, radius: 13.8, targetX: -0.4, targetY: 0.6, targetZ: 0 },
        cardTitle: "아주 적은 양만 흡수",
        cardColor: "text-amber-300",
        cardBody: "소주 한 잔이 구강에 들어오면 입안과 식도 점막을 통해 아주 적은 양의 에탄올이 흡수됩니다. 머무는 시간이 짧아 흡수량은 미미하고, 대부분은 식도를 따라 위로 내려갑니다.",
        durationMs: 15000,
        subtitleHtml: "소주 한 잔(약 50 mL, 에탄올 약 6~7 g)이 <span class='text-amber-300 font-bold'>입안</span>과 <span class='text-sky-300 font-bold'>식도</span>를 지나며 아주 일부만 흡수되고, 대부분은 <span class='text-rose-300 font-bold'>위</span>로 내려갑니다.",
        narrationText: "소주 한 잔은 약 오십 밀리리터, 그 안에 든 에탄올은 약 육에서 칠 그램입니다. 입안에 들어온 에탄올은 입안과 식도 점막을 통해 아주 적은 양이 흡수되지만, 머무는 시간이 짧아 그 양은 미미합니다. 대부분은 식도를 따라 위로 내려갑니다."
      },
      {
        id: 1,
        num: "SCENE 02",
        title: "위: 공복과 식사 후의 차이",
        badgeText: "위 배출 속도가 흡수 속도를 결정",
        badgeClass: "bg-rose-500/20 border-rose-400/45 text-rose-200",
        camInfo: "3D CAM: STOMACH · PYLORIC SPHINCTER",
        cameraTarget: { theta: 0.15, phi: 1.4, radius: 14.0, targetX: 0.3, targetY: 0.4, targetZ: 0 },
        cardTitle: "음식이 있으면 천천히",
        cardColor: "text-rose-300",
        cardBody: "위에서는 위산이 분비되고 알코올 음료는 위산 분비를 자극할 수 있습니다. 공복이면 날문이 빨리 열려 에탄올이 곧바로 소장으로 넘어가지만, 음식과 함께 마시면 위 배출이 늦어져 혈중 농도가 천천히, 더 낮게 오릅니다.",
        durationMs: 18000,
        subtitleHtml: "<span class='text-amber-300 font-bold'>공복</span>에는 날문이 빨리 열려 에탄올이 곧장 소장으로, <span class='text-emerald-300 font-bold'>식사 후</span>에는 위 배출이 늦어져 혈중 농도가 <span class='text-sky-300 font-bold'>천천히·낮게</span> 오릅니다.",
        narrationText: "위에 도착하면 위산이 분비되고, 알코올 음료는 위산 분비를 자극할 수 있습니다. 이때 중요한 것은 위에서 소장으로 넘어가는 속도입니다. 공복이면 날문이 빨리 열려 에탄올이 곧바로 소장으로 넘어가 흡수가 빨라집니다. 반대로 음식과 함께 마시면 위 배출이 늦어지고, 그동안 위의 알코올 분해효소가 일부를 먼저 분해해서 혈중 농도가 천천히, 더 낮게 오릅니다."
      },
      {
        id: 2,
        num: "SCENE 03",
        title: "위벽 통과: 농도 차에 의한 단순 확산",
        badgeText: "위에서 약 20% 흡수 → 위정맥 → 문맥",
        badgeClass: "bg-sky-500/20 border-sky-400/40 text-sky-200",
        camInfo: "3D CAM: GASTRIC WALL CROSS-SECTION",
        cameraTarget: { theta: 0.55, phi: 1.32, radius: 9.6, targetX: 0.4, targetY: 0.0, targetZ: 0 },
        cardTitle: "녹이는 것이 아니라 스며드는 것",
        cardColor: "text-sky-300",
        cardBody: "에탄올은 작고 물과 지방에 모두 잘 녹는 분자라서, 위벽을 녹이지 않고 농도가 높은 위 안쪽에서 낮은 혈액 쪽으로 세포막을 그대로 통과합니다(단순 확산). 높은 농도는 위 점막을 자극·손상할 수 있습니다. 흡수된 에탄올은 위정맥을 거쳐 문맥으로 갑니다.",
        durationMs: 18000,
        subtitleHtml: "에탄올은 <span class='text-sky-300 font-bold'>농도 차</span>에 따라 위 점막을 그대로 통과(<span class='text-amber-300 font-bold'>단순 확산</span>)해 모세혈관으로 들어가고, <span class='text-violet-300 font-bold'>위정맥 → 문맥</span>을 따라 간으로 향합니다.",
        narrationText: "에탄올은 작고, 물과 지방에 모두 잘 녹는 분자입니다. 그래서 위벽을 녹이는 것이 아니라, 농도가 높은 위 안쪽에서 농도가 낮은 혈액 쪽으로 세포막을 그대로 통과합니다. 이것을 단순 확산이라고 합니다. 다만 농도가 높으면 위 점막을 자극하고 손상시킬 수 있습니다. 위에서는 전체의 약 이십 퍼센트가 흡수되고, 위정맥을 거쳐 문맥으로 모여 간으로 향합니다."
      },
      {
        id: 3,
        num: "SCENE 04",
        title: "소장 융모와 문맥: 간으로 가는 길",
        badgeText: "소장에서 약 80% 흡수 → 위창자간막정맥 → 문맥 → 간",
        badgeClass: "bg-emerald-500/20 border-emerald-400/45 text-emerald-200",
        camInfo: "3D CAM: INTESTINAL VILLI · PORTAL VEIN · LIVER",
        cameraTarget: { theta: 0.1, phi: 1.38, radius: 12.5, targetX: 0.6, targetY: 0.3, targetZ: 0 },
        cardTitle: "흡수의 주 무대",
        cardColor: "text-emerald-300",
        cardBody: "소장은 융모와 미세융모로 표면적이 매우 넓어 에탄올의 대부분(약 80%)을 빠르게 흡수합니다. 융모 속 모세혈관으로 들어간 에탄올은 상장간막정맥(위창자간막정맥)을 지나 문맥으로 모여 간에 먼저 도착합니다.",
        durationMs: 18000,
        subtitleHtml: "넓은 <span class='text-emerald-300 font-bold'>소장 융모</span>가 대부분을 흡수하고, 에탄올은 <span class='text-violet-300 font-bold'>위창자간막정맥 → 문맥</span>을 지나 <span class='text-amber-300 font-bold'>간</span>에 먼저 도착합니다.",
        narrationText: "흡수의 주 무대는 소장입니다. 소장은 융모와 미세융모 덕분에 표면적이 매우 넓어서, 에탄올의 약 팔십 퍼센트를 빠르게 흡수합니다. 융모 속 모세혈관으로 들어간 에탄올은 위창자간막정맥을 지나 문맥으로 모이고, 온몸으로 퍼지기 전에 간에 먼저 도착합니다."
      },
      {
        id: 4,
        num: "SCENE 05",
        title: "흡수 시뮬레이터: 공복 vs 식사 후",
        badgeText: "혈중알코올농도 변화 (70 kg 성인 예시)",
        badgeClass: "bg-amber-500/25 border-amber-400/50 text-amber-200",
        camInfo: "3D CAM: INTERACTIVE 360° · STOMACH → PORTAL → LIVER",
        cameraTarget: { theta: 0.2, phi: 1.32, radius: 15.0, targetX: 0.4, targetY: -1.2, targetZ: 0 },
        cardTitle: "직접 마셔 보고 비교하기",
        cardColor: "text-amber-300",
        cardBody: "'공복'과 '식사 후'를 고르고 '한 잔 마시기'를 눌러 보세요. 위에 남은 에탄올, 위·소장 흡수 비율, 혈중알코올농도 곡선이 함께 바뀝니다. 숫자는 70 kg 성인을 가정한 이해용 예시값입니다.",
        durationMs: 999999,
        subtitleHtml: "<span class='text-amber-300 font-bold'>공복/식사 후</span>를 고르고 <span class='text-sky-300 font-bold'>한 잔 마시기</span>를 눌러 보세요. 식사 후에는 혈중알코올농도가 <span class='text-emerald-300 font-bold'>더 천천히, 더 낮게</span> 오릅니다.",
        narrationText: "이제 직접 비교해 볼 차례입니다. 공복과 식사 후 중 하나를 고르고, 한 잔 마시기를 눌러 보세요. 위에 남은 에탄올과 위, 소장의 흡수 비율, 그리고 혈중알코올농도 곡선이 함께 바뀝니다. 같은 한 잔이라도 식사 후에는 혈중알코올농도가 더 천천히, 더 낮게 오르는 것을 확인할 수 있습니다."
      }
    ];
