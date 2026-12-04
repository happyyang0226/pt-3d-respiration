"""음주의 생화학 시리즈 편 HTML 만들기.
src/shell.html(화면 틀) + engine.js·engine2.js(공통 3D 엔진) + epN.js(SCENES)·epN_ep.js(3D 모형·물리)
→ episodes/epN.html  (편 규약을 지키는 한 파일 HTML)
사용: python examples/smoke-series/src/make_episodes.py
"""
import pathlib

SRC = pathlib.Path(__file__).resolve().parent
OUT = SRC.parent / "episodes"


def tabs(names):
    out = []
    for i, n in enumerate(names):
        cls = ("scene-tab py-2.5 px-2 font-bold text-center border-b-2 border-amber-400 text-amber-300 bg-slate-900/80 transition truncate cursor-pointer"
               if i == 0 else
               "scene-tab py-2.5 px-2 font-medium text-center border-b-2 border-transparent text-slate-400 hover:text-slate-200 transition truncate cursor-pointer")
        out.append(f'        <button data-scene="{i}" class="{cls}">\n          {i+1:02d}. {n}\n        </button>')
    return "\n".join(out)


PRESET_OFF = "sim-preset-btn px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-900/90 hover:bg-slate-800 text-slate-300 border border-slate-700 transition cursor-pointer"


def sim_html(label, presets, action, extra=""):
    btns = "\n".join(f'              <button type="button" data-preset="{k}" class="{PRESET_OFF}">{v}</button>' for k, v in presets)
    return f'''          <div class="flex flex-col sm:flex-row items-center justify-between gap-2.5">
            <div class="flex flex-wrap items-center gap-1.5 justify-center sm:justify-start">
              <span class="text-[11px] font-semibold text-slate-400 mr-1">{label}</span>
{btns}
            </div>
            <div class="flex items-center gap-2">{extra}
            <button id="manualHoldBtn" type="button"
              class="w-full sm:w-auto px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-gradient-to-r from-amber-400 to-orange-400 hover:from-amber-300 hover:to-orange-300 text-slate-950 shadow-[0_0_20px_rgba(251,146,60,0.35)] transition active:scale-95 cursor-pointer">
              {action}
            </button>
            </div>
          </div>'''


SITE = "pt-3d-respiration.vercel.app/alcohol/"
EPISODES = [
    dict(
        file="ep1.html", js="ep1.js", ep="ep1_ep.js",
        TITLE="소주 한 잔의 여정: 입에서 간까지 (1편 - True 3D)",
        EPBADGE="EPISODE 01",
        H1='소주 한 잔의 여정: <span class="text-sky-300">입·위·소장</span>에서 <span class="text-amber-300">문맥·간</span>까지',
        TABS=tabs(["입안·식도", "위: 공복 vs 식사", "위벽 확산·위정맥", "소장 융모·문맥", "흡수 시뮬레이터"]),
        START_TITLE="소주 한 잔의 여정: 입에서 간까지",
        START_DESC='소주 한 잔의 에탄올이 <span class="text-sky-300 font-semibold">입안·식도·위·소장</span>에서 흡수되어 '
                   '<span class="text-violet-300 font-semibold">위정맥·위창자간막정맥·문맥</span>을 지나 '
                   '<span class="text-amber-300 font-semibold">간</span>에 도착하기까지를 360° 3D로 따라가 보세요.',
        HUD_A="혈중알코올농도 (예시)", HUD_A_UNIT="%", HUD_B="위에 남은 에탄올", HUD_C="흡수 비율",
        LEGEND='''          <div class="text-[11px] font-bold text-amber-300 mb-1.5 border-b border-slate-800 pb-1">공복 ↔ 식사 후 (8초마다 바뀜)</div>
          <ul class="text-[11px] text-slate-200 space-y-1">
            <li class="flex justify-between"><span class="text-amber-300 font-semibold">● 공복</span><span>날문 빨리 열림 · 흡수 빠름</span></li>
            <li class="flex justify-between"><span class="text-emerald-300 font-semibold">● 식사 후</span><span>위 배출 느림 · 최고 농도 낮음</span></li>
            <li class="flex justify-between"><span class="text-rose-300 font-semibold">● 위산</span><span>알코올 음료가 분비 자극</span></li>
          </ul>''',
        SIM=sim_html("상태:", [("fast", "공복"), ("fed", "식사 후")], "🍶 한 잔 마시기",
                     '\n              <svg id="bacChart" width="220" height="56" viewBox="0 0 220 56" class="hidden sm:block rounded-md"></svg>'
                     '\n              <span class="text-[11px] text-slate-300 font-mono-tech whitespace-nowrap">경과 <span id="simClock" class="text-amber-300 font-bold">0시간 00분</span></span>'),
        NEXT='시리즈 다음 편: <strong class="text-slate-300">2편 간의 분해 공장 (에탄올 → ATP)</strong>',
    ),
    dict(
        file="ep2.html", js="ep2.js", ep="ep2_ep.js",
        TITLE="간의 분해 공장: 에탄올에서 ATP까지 (2편 - True 3D)",
        EPBADGE="EPISODE 02",
        H1='간의 분해 공장: <span class="text-sky-300">ADH</span>·<span class="text-orange-300">ALDH2</span>·<span class="text-blue-300">NADH</span>에서 <span class="text-amber-300">ATP</span>까지',
        TABS=tabs(["ADH: 세포질", "ALDH2: 미토콘드리아", "전자전달계·ATP", "아세트산의 운명", "간 대사 시뮬레이터"]),
        START_TITLE="간의 분해 공장: 에탄올에서 ATP까지",
        START_DESC='에탄올이 <span class="text-sky-300 font-semibold">ADH</span>와 <span class="text-orange-300 font-semibold">ALDH2</span>를 거쳐 아세트산이 되고, '
                   '이때 생긴 <span class="text-blue-300 font-semibold">NADH</span>가 전자전달계에서 ATP를 만들며, '
                   '남은 아세트산이 근육에서 CO₂와 물이 되기까지를 3D로 살펴보세요.',
        HUD_A="아세트알데하이드 (상대값)", HUD_A_UNIT="%", HUD_B="NADH / NAD⁺", HUD_C="ATP 생성",
        LEGEND='''          <div class="text-[11px] font-bold text-blue-300 mb-1.5 border-b border-slate-800 pb-1">전자전달계 한눈에</div>
          <ol class="text-[11px] text-slate-200 space-y-1 list-decimal list-inside">
            <li>NADH → 복합체 I (NAD⁺로 돌아감)</li>
            <li>전자: 유비퀴논 → 복합체 III → 시토크롬 c</li>
            <li>복합체 IV: O₂ + 전자 + H⁺ → H₂O</li>
            <li>H⁺가 ATP 합성효소로 돌아오며 ATP 생성</li>
          </ol>''',
        SIM=sim_html("ALDH2:", [("normal", "정상"), ("low", "활성 낮음")], "🍶 한 잔 마시기"),
        NEXT='시리즈 다음 편: <strong class="text-slate-300">3편 온몸으로 퍼지는 에탄올</strong>',
    ),
    dict(
        file="ep3.html", js="ep3.js", ep="ep3_ep.js",
        TITLE="온몸으로 퍼지는 에탄올: 폐·뇌·소뇌·장 (3편 - True 3D)",
        EPBADGE="EPISODE 03",
        H1='온몸으로 퍼지는 에탄올: <span class="text-sky-300">폐</span>·<span class="text-violet-300">뇌</span>·<span class="text-emerald-300">소뇌</span>·<span class="text-amber-300">장</span>',
        TABS=tabs(["폐: 날숨·음주 측정", "뇌: GABA·NMDA", "소뇌·전정기관", "장·콩팥: 설사·소변", "전신 시뮬레이터"]),
        START_TITLE="온몸으로 퍼지는 에탄올: 폐·뇌·소뇌·장",
        START_DESC='간을 지난 에탄올이 <span class="text-sky-300 font-semibold">우심장 → 폐</span>에서 날숨으로 나가고, '
                   '<span class="text-rose-300 font-semibold">좌심장</span>을 거쳐 <span class="text-violet-300 font-semibold">뇌·소뇌·전정기관</span>과 '
                   '<span class="text-amber-300 font-semibold">장·콩팥</span>에 미치는 영향을 3D로 살펴보세요.',
        HUD_A="혈중알코올농도 (예시)", HUD_A_UNIT="%", HUD_B="균형 저하", HUD_C="장 물 흡수",
        LEGEND='''          <div class="text-[11px] font-bold text-sky-300 mb-1.5 border-b border-slate-800 pb-1">혈액 순환 경로</div>
          <ol class="text-[11px] text-slate-200 space-y-1 list-decimal list-inside">
            <li>간정맥 → 아래대정맥</li>
            <li>우심방 → 우심실 → 폐동맥</li>
            <li>폐 (일부 날숨 배출)</li>
            <li>폐정맥 → 좌심방 → 좌심실 → 대동맥 → 온몸</li>
          </ol>''',
        SIM=sim_html("마신 양:", [("1", "1잔"), ("3", "3잔"), ("5", "5잔"), ("7", "7잔")], "⏱ 1시간 흐르기",
                     '\n              <span id="simStage" class="text-[11px] text-amber-200 max-w-[13rem] leading-snug"></span>'),
        NEXT='이전 편: <strong class="text-slate-300">2편 간의 분해 공장</strong>',
    ),
]


def main():
    shell = (SRC / "shell.html").read_text(encoding="utf-8")
    eng1 = (SRC / "engine.js").read_text(encoding="utf-8")
    eng2 = (SRC / "engine2.js").read_text(encoding="utf-8").replace("%%TTS%%\n", (SRC / "tts_block.js").read_text(encoding="utf-8"))
    OUT.mkdir(exist_ok=True)
    for e in EPISODES:
        script = (SRC / e["js"]).read_text(encoding="utf-8") + "\n" + eng1 + "\n" + (SRC / e["ep"]).read_text(encoding="utf-8") + "\n" + eng2
        html = shell.replace("%%SITE_URL%%", "https://" + SITE).replace("%%SITE%%", SITE)
        for k, v in e.items():
            html = html.replace(f"%%{k}%%", v) if k.isupper() else html
        html = html.replace("%%SCRIPT%%", script.rstrip("\n"))
        assert "%%" not in html, [l for l in html.splitlines() if "%%" in l][:3]
        (OUT / e["file"]).write_text(html, encoding="utf-8")
        print("wrote", OUT / e["file"], len(html))


if __name__ == "__main__":
    main()
