    /**
     * =========================================================================
     * 1편: 한 모금의 여정 — 흡입부터 뇌 보상회로까지 (True 3D Three.js)
     * 기도 나무 · 허파꽈리-모세혈관 흡수 경로 · α4β2 수용체 5량체 · 도파민 시냅스 · 수용체 밭 시뮬레이터
     * =========================================================================
     */
    const SCENES = [
      {
        id: 0,
        num: "SCENE 01",
        title: "한 모금의 흡입: 연기가 폐포까지",
        badgeText: "연기 속 니코틴 · 일산화탄소 · 타르",
        badgeClass: "bg-amber-500/20 border-amber-400/45 text-amber-200",
        camInfo: "3D CAM: AIRWAY TREE · CIGARETTE TO ALVEOLI",
        cameraTarget: { theta: -0.35, phi: 1.42, radius: 14.2, targetX: -0.5, targetY: 1.1, targetZ: 0 },
        cardTitle: "한 모금에 들어오는 것",
        cardColor: "text-amber-300",
        cardBody: "담배 연기는 수천 가지 화학물질이 섞인 에어로졸입니다. 니코틴은 작은 연기 입자에 실려 기관과 기관지를 지나 폐포까지 내려가고, 일산화탄소는 기체로 함께 들어옵니다. 기도의 섬모 운동은 연기 자극으로 둔해집니다.",
        durationMs: 15000,
        subtitleHtml: "한 모금을 빨아들이면 <span class='text-amber-300 font-bold'>니코틴</span>을 실은 연기 입자와 <span class='text-slate-300 font-bold'>일산화탄소</span>가 기관·기관지를 지나 <span class='text-sky-300 font-bold'>폐포(허파꽈리)</span>까지 내려갑니다.",
        narrationText: "담배 한 모금을 빨아들이면, 수천 가지 화학물질이 섞인 연기가 입과 기관을 지나 기관지로 내려갑니다. 니코틴은 작은 연기 입자에 실려 폐포까지 도달하고, 일산화탄소는 기체 상태로 함께 들어옵니다. 이때 기도 표면의 섬모는 연기 자극으로 움직임이 둔해집니다."
      },
      {
        id: 1,
        num: "SCENE 02",
        title: "폐포막 통과와 뇌까지의 질주",
        badgeText: "약염기 니코틴 · 비이온형이 막을 통과",
        badgeClass: "bg-sky-500/20 border-sky-400/40 text-sky-200",
        camInfo: "3D CAM: ALVEOLUS–CAPILLARY · LUNG TO BRAIN ROUTE",
        cameraTarget: { theta: 0.05, phi: 1.45, radius: 13.5, targetX: 0.2, targetY: 0.7, targetZ: 0 },
        cardTitle: "왜 이렇게 빠를까?",
        cardColor: "text-sky-300",
        cardBody: "니코틴은 약염기라서 이온화되지 않은 형태일 때 지방질 세포막을 쉽게 통과합니다. 넓은 폐포 표면과 얇은 폐포-모세혈관 막을 지난 니코틴은 폐정맥 → 좌심장 → 동맥을 타고 약 10~20초 안에 뇌에 닿습니다.",
        durationMs: 17000,
        subtitleHtml: "니코틴은 <span class='text-amber-300 font-bold'>약염기</span>라서 이온화되지 않은 형태로 폐포막을 통과하고, <span class='text-rose-300 font-bold'>폐정맥 → 좌심장 → 동맥</span>을 거쳐 <span class='text-emerald-300 font-bold'>약 10~20초</span> 만에 뇌에 도착합니다.",
        narrationText: "니코틴은 약염기입니다. 이온화되지 않은 형태일 때 지방질로 된 세포막을 쉽게 통과하지요. 넓은 폐포 표면과 아주 얇은 막 덕분에 니코틴은 순식간에 모세혈관으로 들어가고, 폐정맥과 좌심장을 거쳐 동맥을 타고 약 십에서 이십 초 안에 뇌에 도착합니다. 정맥 주사보다도 빠른 경로입니다."
      },
      {
        id: 2,
        num: "SCENE 03",
        title: "니코틴성 아세틸콜린 수용체의 개방",
        badgeText: "α4β2 리간드 개폐 이온통로 · Na⁺·Ca²⁺ 유입",
        badgeClass: "bg-amber-500/20 border-amber-400/45 text-amber-200",
        camInfo: "3D CAM: RECEPTOR MACRO · PENTAMER PORE",
        cameraTarget: { theta: 0.5, phi: 1.12, radius: 8.6, targetX: 0, targetY: 0.2, targetZ: 0 },
        cardTitle: "열쇠를 닮은 니코틴",
        cardColor: "text-amber-300",
        cardBody: "니코틴은 아세틸콜린과 구조가 비슷해 α와 β 소단위 사이의 결합 자리에 들어갑니다. 다섯 소단위로 된 통로가 열리면 Na⁺와 Ca²⁺가 들어와 신경세포가 탈분극됩니다. 니코틴은 아세틸콜린에스테라제로 분해되지 않아 오래 머물고, 수용체는 곧 탈감작됩니다.",
        durationMs: 19000,
        subtitleHtml: "니코틴이 <span class='text-amber-300 font-bold'>α4β2 수용체</span>의 α–β 경계에 결합하면 통로가 열려 <span class='text-sky-300 font-bold'>Na⁺</span>와 <span class='text-emerald-300 font-bold'>Ca²⁺</span>가 들어오고, 오래 붙어 있으면 수용체는 <span class='text-rose-300 font-bold'>탈감작</span>됩니다.",
        narrationText: "뇌에 도착한 니코틴은 아세틸콜린과 모양이 비슷해서, 니코틴성 아세틸콜린 수용체, 주로 알파4 베타2 타입에 결합합니다. 이 수용체는 다섯 개의 소단위가 둘러싼 이온 통로입니다. 니코틴이 붙으면 통로가 열리고 나트륨과 칼슘 이온이 들어와 신경세포가 탈분극됩니다. 그런데 니코틴은 아세틸콜린 분해효소로 분해되지 않아 수용체에 오래 머물고, 결국 수용체는 반응하지 않는 탈감작 상태로 바뀝니다."
      },
      {
        id: 3,
        num: "SCENE 04",
        title: "도파민 보상회로의 점화",
        badgeText: "복측피개영역(VTA) → 측좌핵 · 중간변연 경로",
        badgeClass: "bg-rose-500/20 border-rose-400/45 text-rose-200",
        camInfo: "3D CAM: MESOLIMBIC PATHWAY · SYNAPSE INSET",
        cameraTarget: { theta: 0.12, phi: 1.42, radius: 12.0, targetX: 0.2, targetY: 0.2, targetZ: 0 },
        cardTitle: "쾌감과 학습의 회로",
        cardColor: "text-rose-300",
        cardBody: "복측피개영역 도파민 뉴런의 니코틴 수용체가 흥분하면 측좌핵에서 도파민이 분비됩니다. 이 보상 신호가 '피우면 좋다'는 학습을 강화해 중독의 핵심 고리가 됩니다.",
        durationMs: 17000,
        subtitleHtml: "<span class='text-amber-300 font-bold'>복측피개영역</span>의 도파민 뉴런이 흥분하면 <span class='text-rose-300 font-bold'>측좌핵</span>에 도파민이 분비되어 쾌감과 '다시 피우고 싶다'는 학습이 강화됩니다.",
        narrationText: "니코틴 수용체가 많은 곳 중 하나가 복측피개영역의 도파민 뉴런입니다. 이 뉴런이 흥분하면 측좌핵에서 도파민이 분비되고, 우리는 쾌감과 각성을 느낍니다. 이 보상 신호는 흡연 행동을 학습시키고 강화해서, 담배를 다시 찾게 만드는 중독의 핵심 고리가 됩니다."
      },
      {
        id: 4,
        num: "SCENE 05",
        title: "내성·금단 시뮬레이터",
        badgeText: "니코틴 반감기 약 2시간 · 수용체 상향조절",
        badgeClass: "bg-amber-500/25 border-amber-400/50 text-amber-200",
        camInfo: "3D CAM: INTERACTIVE 360° · RECEPTOR FIELD",
        cameraTarget: { theta: 0.3, phi: 1.12, radius: 10.5, targetX: 0, targetY: -1.1, targetZ: 0 },
        cardTitle: "직접 피워 보고 시간을 흘려 보기",
        cardColor: "text-amber-300",
        cardBody: "'한 모금' 버튼으로 니코틴 농도와 도파민 변화를 보세요. '매일 피우는 사람'은 수용체 수가 늘어난(상향조절) 상태에서 시작해, 같은 한 모금의 효과는 작고 농도가 떨어지면 갈망이 빨리 커집니다. 니코틴은 간에서 주로 CYP2A6에 의해 코티닌으로 대사됩니다.",
        durationMs: 999999,
        subtitleHtml: "<span class='text-amber-300 font-bold'>한 모금 버튼</span>을 누르고 시간을 흘려 보세요. 니코틴은 간의 <span class='text-sky-300 font-bold'>CYP2A6</span>로 코티닌이 되며 반감기는 약 2시간, 농도가 떨어지면 <span class='text-rose-300 font-bold'>갈망</span>이 커집니다.",
        narrationText: "이제 직접 확인해 볼 차례입니다. 한 모금 버튼을 누르면 혈중 니코틴과 도파민이 솟아오르고, 시간이 지나면 간의 시와이피 투에이식스 효소가 니코틴을 코티닌으로 바꾸면서 농도가 떨어집니다. 니코틴의 반감기는 약 두 시간입니다. 매일 피우는 사람을 선택하면, 늘어난 수용체 때문에 같은 한 모금의 효과는 작고, 농도가 떨어질 때 갈망은 더 빨리 커지는 것을 볼 수 있습니다."
      }
    ];
