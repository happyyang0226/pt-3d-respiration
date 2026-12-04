"""흡연의 생화학 시리즈 편 HTML 만들기.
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


EPISODES = [
    dict(
        file="ep1.html", js="ep1.js", ep="ep1_ep.js",
        TITLE="한 모금의 여정: 흡입부터 뇌 보상회로까지 (1편 - True 3D)",
        EPBADGE="EPISODE 01",
        H1='한 모금의 여정: <span class="text-amber-300">니코틴</span>이 <span class="text-rose-400">뇌 보상회로</span>를 켜기까지',
        TABS=tabs(["흡입과 연기 성분", "폐포 흡수·뇌 도달", "nAChR 결합", "도파민 보상회로", "내성·금단 시뮬레이터"]),
        START_TITLE="한 모금의 여정: 흡입부터 뇌 보상회로까지",
        START_DESC='담배 한 모금의 연기가 기도를 지나 <span class="text-sky-300 font-semibold">폐포</span>에서 흡수되고, '
                   '<span class="text-amber-300 font-semibold">니코틴성 아세틸콜린 수용체</span>를 열어 '
                   '<span class="text-rose-300 font-semibold">도파민 보상회로</span>를 켜는 과정을 360° 3D로 따라가 보세요.',
        HUD_A="혈중 니코틴 (상대값)", HUD_A_UNIT="%", HUD_B="도파민 신호", HUD_C="수용체 · 갈망",
        LEGEND='''          <div class="text-[11px] font-bold text-sky-300 mb-1.5 border-b border-slate-800 pb-1">니코틴 흡수 경로 (약 10~20초)</div>
          <ol class="text-[11px] text-slate-200 space-y-1 list-decimal list-inside">
            <li>폐포 → 폐포-모세혈관 막 통과</li>
            <li>폐정맥 → 좌심방·좌심실</li>
            <li>대동맥 → 목동맥</li>
            <li>혈액-뇌 장벽 통과 → 뇌</li>
          </ol>''',
        SIM=sim_html("흡연자 유형:", [("naive", "처음 피우는 사람"), ("chronic", "매일 피우는 사람")], "💨 한 모금 피우기",
                     '\n              <span class="text-[11px] text-slate-300 font-mono-tech whitespace-nowrap">경과 <span id="simClock" class="text-amber-300 font-bold">0시간 00분</span></span>'),
        NEXT='시리즈 다음 편: <strong class="text-slate-300">2편 혈관과 산소 (교감신경·일산화탄소)</strong>',
    ),
    dict(
        file="ep2.html", js="ep2.js", ep="ep2_ep.js",
        TITLE="혈관과 산소: 교감신경·일산화탄소·회복 지연 (2편 - True 3D)",
        EPBADGE="EPISODE 02",
        H1='혈관과 산소: <span class="text-rose-400">교감신경</span>·<span class="text-slate-300">일산화탄소</span>·<span class="text-sky-300">회복 지연</span>',
        TABS=tabs(["교감신경·부신수질", "심장·혈관 반응", "CO-헤모글로빈", "조직 산소·회복", "심혈관 시뮬레이터"]),
        START_TITLE="혈관과 산소: 교감신경·일산화탄소·회복 지연",
        START_DESC='니코틴이 <span class="text-amber-300 font-semibold">부신수질</span>과 교감신경을 자극해 심장과 혈관을 바꾸고, '
                   '<span class="text-slate-200 font-semibold">일산화탄소</span>가 헤모글로빈과 미토콘드리아를 방해해 '
                   '<span class="text-sky-300 font-semibold">조직 회복</span>을 늦추는 과정을 3D로 살펴보세요.',
        HUD_A="심박수 (HR)", HUD_A_UNIT="BPM", HUD_B="카복시헤모글로빈 (COHb)", HUD_C="조직 산소 공급",
        LEGEND='''          <div class="text-[11px] font-bold text-sky-300 mb-1.5 border-b border-slate-800 pb-1">비흡연 ↔ 흡연 비교 (6초마다 바뀜)</div>
          <ul class="text-[11px] text-slate-200 space-y-1">
            <li class="flex justify-between"><span class="text-rose-300 font-semibold">● 모세혈관 혈류</span><span>혈관 수축으로 감소</span></li>
            <li class="flex justify-between"><span class="text-sky-300 font-semibold">● 산소 입자</span><span>COHb 증가로 감소</span></li>
            <li class="flex justify-between"><span class="text-lime-300 font-semibold">● 미토콘드리아</span><span>세포 호흡 저하</span></li>
            <li class="flex justify-between"><span class="text-amber-300 font-semibold">● 콜라겐</span><span>합성 속도 느려짐</span></li>
          </ul>''',
        SIM=sim_html("상태:", [("none", "비흡연"), ("puff", "한 개비 직후"), ("pack", "하루 한 갑"), ("quit", "금연 하루 뒤")], "💨 한 모금 더"),
        NEXT='이전 편: <strong class="text-slate-300">1편 한 모금의 여정 (니코틴과 뇌)</strong>',
    ),
]


def main():
    shell = (SRC / "shell.html").read_text(encoding="utf-8")
    eng1 = (SRC / "engine.js").read_text(encoding="utf-8")
    eng2 = (SRC / "engine2.js").read_text(encoding="utf-8").replace("%%TTS%%\n", (SRC / "tts_block.js").read_text(encoding="utf-8"))
    OUT.mkdir(exist_ok=True)
    for e in EPISODES:
        script = (SRC / e["js"]).read_text(encoding="utf-8") + "\n" + eng1 + "\n" + (SRC / e["ep"]).read_text(encoding="utf-8") + "\n" + eng2
        html = shell
        for k, v in e.items():
            html = html.replace(f"%%{k}%%", v) if k.isupper() else html
        html = html.replace("%%SCRIPT%%", script.rstrip("\n"))
        assert "%%" not in html, [l for l in html.splitlines() if "%%" in l][:3]
        (OUT / e["file"]).write_text(html, encoding="utf-8")
        print("wrote", OUT / e["file"], len(html))


if __name__ == "__main__":
    main()
