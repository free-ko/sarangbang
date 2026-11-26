import re, sys
p = sys.argv[1]
s = open(p).read()
def rep(old, new, count=1):
    global s
    n = s.count(old)
    assert n == count, (n, old[:90])
    s = s.replace(old, new)
def rep_re(pat, new, flags=re.S):
    global s
    s2, n = re.subn(pat, lambda m: new, s, flags=flags)
    assert n == 1, (n, pat[:90])
    s = s2

# ---------- CSS ----------
rep("@keyframes film{", """.travel{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px}
.travel-card{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:4px;min-height:88px;padding:12px 14px;border:2.5px solid var(--ink);border-radius:14px;box-shadow:0 4px 0 var(--ink);font-family:inherit;font-size:13px;line-height:1.45;color:var(--ink);text-align:left;cursor:pointer}
.travel-card b{font-family:var(--display);font-weight:400;font-size:18px}
.travel-card:not(:disabled):hover{transform:translateY(-2px)}
.travel-card:disabled{opacity:.65;cursor:default;box-shadow:none}
.travel-card .lvtag{position:absolute;right:10px;top:10px}
@keyframes film{""")

# ---------- 마을: 카페 · 영화관 건물 빼기 ----------
rep_re(r"      <!-- 사랑방 카페 -->.*?(      <!-- 지하철역 -->)", "      <!-- 지하철역 -->")
rep("""          <div class="abs" style="left:66%;top:13%;width:8%;height:12%;background:#7DBB6A;border:1.5px solid var(--ink);border-radius:3px"></div>\n""", "")
rep("""          <div class="abs" style="left:25%;top:36%;width:9%;height:13%;background:#4A3B5C;border:1.5px solid var(--ink);border-radius:3px"></div>\n""", "")
rep("  SCENES.village.obst.push({ x1: 844, x2: 940, y1: 150, y2: 202 });\n", "")
rep("  SCENES.village.obst.push({ x1: 326, x2: 436, y1: 336, y2: 398 });\n", "")

# ---------- 지하철: 내릴 역 고르기 ----------
rep("이번 역은 설렘역입니다 · 다음 역은 두근역 · 내리실 문은 왼쪽입니다 ♥", "왼쪽 문은 사랑방 마을역 · 오른쪽 문은 번화가역 · 내릴 역의 문 앞에서 Space를 눌러 주세요 ♥")
rep("""        <div class="abs" style="left:262px;top:318px;padding:2px 8px;background:var(--leaf);color:#FFFFFF;border-radius:6px;font-size:12px;font-weight:700">내리는 문</div>
        <div class="abs" style="left:862px;top:318px;padding:2px 8px;background:var(--leaf);color:#FFFFFF;border-radius:6px;font-size:12px;font-weight:700">내리는 문</div>""",
"""        <div class="abs" style="left:300px;top:318px;transform:translateX(-50%);padding:2px 8px;background:var(--leaf);color:#FFFFFF;border-radius:6px;font-size:12px;font-weight:700;white-space:nowrap">사랑방 마을역</div>
        <div class="abs" style="left:900px;top:318px;transform:translateX(-50%);padding:2px 8px;background:#6C8FD9;color:#FFFFFF;border-radius:6px;font-size:12px;font-weight:700;white-space:nowrap">번화가역</div>""")
rep("""    { id: 'exit1', scene: 'subway', x: 300, y: 380, r: 75, label: '마을로 내리기', open: () => getOff(), px: 300, py: 232 },
    { id: 'exit2', scene: 'subway', x: 900, y: 380, r: 75, label: '마을로 내리기', open: () => getOff(), px: 900, py: 232 },""",
"""    { id: 'exit1', scene: 'subway', x: 300, y: 380, r: 75, label: '사랑방 마을역에서 내리기', open: () => getOff('village'), px: 300, py: 232 },
    { id: 'exit2', scene: 'subway', x: 900, y: 380, r: 75, label: '번화가역에서 내리기', open: () => getOff('street'), px: 900, py: 232 },""")

# ---------- 번화가 장면 ----------
CAFE_SVG = """<svg class="abs" style="left:515px;top:205px;z-index:340" width="140" height="135" viewBox="0 0 112 108" aria-hidden="true">
          <rect x="8" y="34" width="96" height="70" rx="6" fill="#FFF1DC" stroke="#2B2A33" stroke-width="3"/>
          <path d="M2 42 L14 18 H98 L110 42 Z" fill="#7DBB6A"/>
          <path d="M30 18 L26 42 M50 18 L48 42 M66 18 L68 42 M86 18 L90 42" stroke="#FFFFFF" stroke-width="6"/>
          <path d="M2 42 L14 18 H98 L110 42 Z" fill="none" stroke="#2B2A33" stroke-width="3" stroke-linejoin="round"/>
          <rect x="16" y="54" width="22" height="22" rx="3" fill="#CFE3FA" stroke="#2B2A33" stroke-width="2.5"/>
          <rect x="74" y="54" width="22" height="22" rx="3" fill="#CFE3FA" stroke="#2B2A33" stroke-width="2.5"/>
          <rect x="43" y="60" width="26" height="44" rx="3" fill="#9A6B45" stroke="#2B2A33" stroke-width="2.5"/>
          <rect x="26" y="0" width="60" height="18" rx="5" fill="#2B2A33"/>
          <text x="56" y="13" text-anchor="middle" font-family="Jua, sans-serif" font-size="11" fill="#FFD27A">사랑방 카페</text>
        </svg>"""
CINEMA_SVG = """<svg class="abs" style="left:710px;top:195px;z-index:340" width="160" height="145" viewBox="0 0 130 118" aria-hidden="true">
          <rect x="8" y="30" width="114" height="84" rx="6" fill="#4A3B5C" stroke="#2B2A33" stroke-width="3"/>
          <rect x="2" y="2" width="126" height="30" rx="6" fill="#2B2A33"/>
          <circle cx="12" cy="17" r="3" fill="#FFD27A"/><circle cx="118" cy="17" r="3" fill="#FFD27A"/>
          <text x="65" y="23" text-anchor="middle" font-family="Jua, sans-serif" font-size="15" fill="#FFD27A">사랑방 영화관</text>
          <rect x="18" y="44" width="30" height="38" rx="3" fill="#F7CDD7" stroke="#2B2A33" stroke-width="2.5"/>
          <path d="M33 54 s-5-3-6.5-6 a3.2 3.2 0 0 1 6.5-2.6 a3.2 3.2 0 0 1 6.5 2.6 c-1.5 3-6.5 6-6.5 6z" fill="#E8607A"/>
          <path d="M23 66h20M23 72h14" stroke="#2B2A33" stroke-width="2"/>
          <rect x="82" y="44" width="30" height="38" rx="3" fill="#CFE3FA" stroke="#2B2A33" stroke-width="2.5"/>
          <path d="M92 54 l10 6 l-10 6 z" fill="#2B2A33"/>
          <rect x="50" y="62" width="30" height="52" rx="3" fill="#C8405E" stroke="#2B2A33" stroke-width="2.5"/>
          <path d="M65 62 v52" stroke="#2B2A33" stroke-width="2"/>
        </svg>"""
STATION_SVG = """<svg class="abs" style="left:340px;top:262px;z-index:340" width="110" height="80" viewBox="0 0 110 80" aria-hidden="true">
          <rect x="8" y="22" width="94" height="54" rx="6" fill="#55535E" stroke="#2B2A33" stroke-width="3"/>
          <path d="M22 70 h66 M26 60 h58 M30 50 h50 M34 40 h42" stroke="#8E9AAF" stroke-width="5"/>
          <rect x="4" y="18" width="8" height="58" rx="3" fill="#6C8FD9" stroke="#2B2A33" stroke-width="2.5"/>
          <rect x="98" y="18" width="8" height="58" rx="3" fill="#6C8FD9" stroke="#2B2A33" stroke-width="2.5"/>
          <rect x="18" y="0" width="74" height="24" rx="6" fill="#3F63B5" stroke="#2B2A33" stroke-width="2.5"/>
          <text x="55" y="17" text-anchor="middle" font-family="Jua, sans-serif" font-size="12" fill="#FFFFFF">번화가역</text>
        </svg>"""
def lamp(x):
    return f"""<svg class="abs" style="left:{x - 14}px;top:196px;z-index:346" width="28" height="152" viewBox="0 0 28 152" aria-hidden="true"><rect x="11" y="26" width="6" height="122" fill="#55535E" stroke="#2B2A33" stroke-width="2"/><rect x="6" y="144" width="16" height="6" rx="2" fill="#2B2A33"/><circle cx="14" cy="16" r="12" fill="#FFE08A" stroke="#2B2A33" stroke-width="2.5"/><circle cx="14" cy="16" r="20" fill="#FFE08A" opacity=".25"/></svg>"""

rep("""      <!-- 카페 안 -->""", """      <!-- 번화가 -->
      <div class="scene" id="scene-street" hidden>
        <div class="abs" style="left:0;top:0;width:1280px;height:340px;background:linear-gradient(#6C5B9E,#E7A6B8)"></div>
        <svg class="abs a-twinkle" style="left:470px;top:110px" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 L14 10 L22 12 L14 14 L12 22 L10 14 L2 12 L10 10 Z" fill="#FFD27A" stroke="#2B2A33" stroke-width="1.5"/></svg>
        <svg class="abs a-twinkle" style="left:690px;top:84px;animation-delay:.7s" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 L14 10 L22 12 L14 14 L12 22 L10 14 L2 12 L10 10 Z" fill="#FFD27A" stroke="#2B2A33" stroke-width="1.5"/></svg>
        <svg class="abs a-twinkle" style="left:930px;top:130px;animation-delay:1.3s" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 L14 10 L22 12 L14 14 L12 22 L10 14 L2 12 L10 10 Z" fill="#FFD27A" stroke="#2B2A33" stroke-width="1.5"/></svg>
        <div class="abs" style="left:0;top:330px;width:1280px;height:340px;background:repeating-linear-gradient(90deg,transparent 0 78px,rgba(43,42,51,.06) 78px 80px),repeating-linear-gradient(0deg,#EADFCF 0 38px,#DCCDB8 38px 40px)"></div>
        <div class="abs" style="left:0;top:326px;width:1280px;height:16px;box-sizing:border-box;background:#B9A68F;border-top:3px solid #2B2A33;border-bottom:3px solid #2B2A33"></div>
        <div class="abs" style="left:0;top:668px;width:1280px;height:132px;box-sizing:border-box;background:var(--grass);border-top:3px solid #2B2A33"></div>
        """ + STATION_SVG + """
        """ + CAFE_SVG + """
        """ + CINEMA_SVG + """
        <svg class="abs" style="left:905px;top:262px;z-index:340" width="110" height="80" viewBox="0 0 110 80" aria-hidden="true">
          <rect x="4" y="30" width="102" height="46" rx="4" fill="none" stroke="#2B2A33" stroke-width="2.5" stroke-dasharray="6 5"/>
          <path d="M10 76 V44 M30 76 V44 M50 76 V44 M70 76 V44 M90 76 V44" stroke="#C9A06B" stroke-width="5"/>
          <path d="M6 52 h98 M6 66 h98" stroke="#C9A06B" stroke-width="4"/>
          <rect x="22" y="2" width="66" height="30" rx="4" fill="#FFF8EE" stroke="#2B2A33" stroke-width="2.5"/>
          <text x="55" y="22" text-anchor="middle" font-family="Jua, sans-serif" font-size="12" fill="#2B2A33">곧 문 열어요</text>
        </svg>
        """ + lamp(482) + lamp(684) + lamp(888) + """
        <svg class="abs" style="left:570px;top:466px;z-index:540" width="140" height="80" viewBox="0 0 140 80" aria-hidden="true">
          <ellipse cx="70" cy="56" rx="66" ry="22" fill="#8FCBE0" stroke="#2B2A33" stroke-width="3"/>
          <ellipse cx="70" cy="52" rx="52" ry="14" fill="#BDE3F0"/>
          <rect x="62" y="18" width="16" height="36" rx="4" fill="#D5DCE3" stroke="#2B2A33" stroke-width="2.5"/>
          <path d="M70 18 C60 4 50 6 44 22 M70 18 C80 4 90 6 96 22" fill="none" stroke="#8FCBE0" stroke-width="4" stroke-linecap="round"/>
          <path d="M70 4 a6 6 0 0 1 0 12" fill="none" stroke="#FFFFFF" stroke-width="3"/>
        </svg>
        <div class="abs" style="left:640px;top:552px;transform:translateX(-50%);z-index:541;padding:2px 10px;background:var(--paper);border:2px solid var(--ink);border-radius:999px;font-family:var(--display);font-size:13px;white-space:nowrap">번화가 광장</div>
        <div class="abs" style="left:180px;top:590px;width:110px;height:20px;box-sizing:border-box;background:#9A6B45;border:2.5px solid #2B2A33;border-radius:6px;z-index:608"></div>
        <div class="abs" style="left:990px;top:590px;width:110px;height:20px;box-sizing:border-box;background:#9A6B45;border:2.5px solid #2B2A33;border-radius:6px;z-index:608"></div>
      </div>

      <!-- 카페 안 -->""")

# ---------- 핫바: 7·8·9 → 이동 ----------
rep_re(r'        <button type="button" class="slot" data-act="7".*?<span id="slot9Label">영화관</span></button>\n',
"""        <button type="button" class="slot" data-act="7" aria-label="이동하기, 단축키 7"><span class="num">7</span><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2B2A33" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z" fill="#D6F0E4"/><path d="M9 4v14M15 6v14"/></svg><span>이동</span></button>
""")
rep('<div class="hud hotbar" style="left:50%;bottom:20px;margin-left:-305px">', '<div class="hud hotbar" style="left:50%;bottom:20px;margin-left:-239px">')
rep("""      <button type="button" class="btn small" data-act="7" id="quick7">지하철</button>
      <button type="button" class="btn small" data-act="8" id="quick8">카페</button>
      <button type="button" class="btn small" data-act="9" id="quick9">영화관</button>""", """      <button type="button" class="btn small" data-act="7">이동</button>""")
rep("if (['1', '2', '3', '4', '5', '6', '7', '8', '9'].includes(e.key))", "if (['1', '2', '3', '4', '5', '6', '7'].includes(e.key))")
rep_re(r"    const outFirst = .*?\n    if \(k === '9'\)[^\n]*\n", "    if (k === '7') { openTravel(); return; }\n")
rep_re(r"  const PLACE = \{[^\n]*\n", "  const PLACE = { mail: '우체통', beach: '유리병 바닷가', board: '게시판', song: '주크박스', fortune: '사랑 점집' };\n")
rep_re(r"  const TARGETS = \{[^\n]*\n", "  const TARGETS = { mail: [236, 445], board: [900, 445], song: [116, 580], fortune: [765, 584] };\n")

# ---------- 장면 · 장소 ----------
rep("""  const SPAWN = { village: [393, 594], subway: [340, 440], cafe: [560, 520], cinema: [560, 590] };""", """  SCENES.street = {
    bounds: { x1: 60, x2: 1220, y1: 352, y2: 640 },
    wander: [120, 1160, 380, 630],
    obst: [
      { x1: 345, x2: 445, y1: 300, y2: 354 },
      { x1: 520, x2: 650, y1: 300, y2: 354 },
      { x1: 715, x2: 865, y1: 300, y2: 354 },
      { x1: 905, x2: 1015, y1: 300, y2: 354 },
      { x1: 580, x2: 700, y1: 494, y2: 544 },
    ],
  };
  const SPAWN = { village: [393, 594], subway: [340, 440], street: [395, 400], cafe: [560, 520], cinema: [560, 590] };""")
rep("""    { id: 'cafe', scene: 'village', x: 890, y: 222, r: 55, label: '카페 들어가기', open: () => enterCafe() },""",
"""    { id: 'tStation', scene: 'street', x: 395, y: 372, r: 60, label: '지하철 타기', open: () => rideSubway(), px: 395, py: 210 },
    { id: 'cafe', scene: 'street', x: 585, y: 372, r: 60, label: '카페 들어가기', open: () => enterCafe(), px: 585, py: 160 },
    { id: 'cinema', scene: 'street', x: 790, y: 372, r: 65, label: '영화관 들어가기', open: () => enterCinema(), px: 790, py: 150 },
    { id: 'lot', scene: 'street', x: 960, y: 372, r: 55, label: '빈 가게 보기', open: () => openLot(), px: 960, py: 210 },""")
rep("""    { id: 'cafeExit', scene: 'cafe', x: 560, y: 592, r: 60, label: '카페 나가기', open: () => setScene('village') },""", """    { id: 'cafeExit', scene: 'cafe', x: 560, y: 592, r: 60, label: '카페 나가기', open: () => setScene('street') },""")
rep("""    { id: 'cinema', scene: 'village', x: 381, y: 412, r: 50, label: '영화관 들어가기', open: () => enterCinema() },\n""", "")
rep("""    { id: 'cinemaExit', scene: 'cinema', x: 560, y: 600, r: 50, label: '영화관 나가기', open: () => setScene('village') },""", """    { id: 'cinemaExit', scene: 'cinema', x: 560, y: 600, r: 50, label: '영화관 나가기', open: () => setScene('street') },""")

# 주민
rep("""    { name: '팝콘 든 햄스터',""", """    { name: '쇼핑백 든 고양이', x: 300, y: 560, lv: 3, color: '#C9A0DC', scene: 'street' },
    { name: '버스킹 하는 너구리', x: 900, y: 600, lv: 4, color: '#8E7A6B', scene: 'street' },
    { name: '팝콘 든 햄스터',""")
rep("o.scene === 'cinema' ? (cinema.id && !cinema.paused ? CINE_BUBBLES : CINE_IDLE) : BUBBLES", "o.scene === 'cinema' ? (cinema.id && !cinema.paused ? CINE_BUBBLES : CINE_IDLE) : o.scene === 'street' ? STREET_BUBBLES : BUBBLES")

# 채팅 머리말
rep("addChat(scene === 'subway' ? '지하철' : '마을', `${myName()}: ${text}`)", "addChat(CHAT_TAG[scene], `${myName()}: ${text}`)")
rep("addChat(scene === 'subway' ? '지하철' : '마을', `${myName()} → ${p.name}: ${line}`)", "addChat(CHAT_TAG[scene], `${myName()} → ${p.name}: ${line}`)")

# ---------- 장면 전환 ----------
rep_re(r"  function setScene\(next\) \{.*?  function getOff\(\) \{[^\n]*\n", """  const SCENE_NAME = { village: '사랑방 마을', subway: '지하철', street: '번화가', cafe: '카페', cinema: '영화관' };
  const CHAT_TAG = { village: '마을', subway: '지하철', street: '번화가', cafe: '카페', cinema: '영화관' };
  const STREET_BUBBLES = ['카페 갈까요?', '오늘 영화 뭐 하지?', '♥', '여기 분위기 좋다', '분수 예쁘다'];
  const STREET_SIDE = ['street', 'cafe', 'cinema'];
  function arrivePos(next, prev) {
    if (next === 'street') return prev === 'cafe' ? [585, 400] : prev === 'cinema' ? [790, 400] : [395, 400];
    return SPAWN[next];
  }
  function arriveMsg(next, prev) {
    const hop = prev !== 'subway' && next !== 'subway' && STREET_SIDE.includes(prev) !== STREET_SIDE.includes(next);
    if (hop) return `지하철을 타고 ${SCENE_NAME[next]}에 왔어요`;
    if (next === 'subway') return '지하철을 탔어요. 내릴 역의 문 앞에서 Space를 눌러요';
    if (next === 'cafe') return '사랑방 카페에 들어왔어요';
    if (next === 'cinema') return date ? `${date.p.name}님과 영화관에 왔어요` : '사랑방 영화관에 들어왔어요';
    if (next === 'street') return prev === 'subway' ? '번화가역에서 내렸어요' : prev === 'cafe' ? '카페에서 나왔어요' : prev === 'cinema' ? '영화관에서 나왔어요' : '번화가에 왔어요';
    return prev === 'subway' ? '사랑방 마을역에서 내렸어요' : '사랑방 마을로 돌아왔어요';
  }
  function setScene(next) {
    if (transit || scene === next) return;
    transit = true; auto = null; clearKeys();
    sound('door');
    $('#fade').classList.add('on');
    setTimeout(() => {
      const prev = scene;
      scene = next;
      Object.keys(SCENE_NAME).forEach(k => { $('#scene-' + k).hidden = k !== next; });
      $('#minimapCard').hidden = next !== 'village';
      [me.x, me.y] = arrivePos(next, prev);
      me.face = 'right';
      const n = others.filter(o => o.scene === next).length + 1;
      $('#peopleText').textContent = { subway: `승객 ${n}명이 타고 있어요`, street: `번화가에 ${n}명이 있어요`, cafe: `손님 ${n}명이 있어요`, cinema: `관객 ${n}명이 있어요` }[next] || `마을 주민 ${n}명이 있어요`;
      if (next === 'cinema') renderScreen();
      $('#fade').classList.remove('on');
      transit = false;
      const msg = arriveMsg(next, prev);
      toast(msg); addChat('알림', msg);
    }, 450);
  }
  function rideSubway() { say(me, '지하철 타러 가요!', 1500); setScene('subway'); }
  function getOff(to) { say(me, '저 내려요!', 1800); setScene(to); }

  /* ---------- 이동 ---------- */
  const ICON_MAP = '<svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#2B2A33" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z" fill="#D6F0E4"/><path d="M9 4v14M15 6v14"/></svg>';
  const TRAVEL = [
    { id: 'village', desc: '편지, 유리병, 게시판, 노래, 운세가 있어요', bg: '#D6F0E4' },
    { id: 'street', desc: '카페와 영화관이 모여 있어요', bg: '#E4DCF0' },
    { id: 'subway', desc: '사람과 부딪히면 고백할 수 있어요', bg: '#E9EEF3' },
    { id: 'cafe', desc: '약속한 사람과 둘만 이야기해요', bg: '#FFF1DC' },
    { id: 'cinema', desc: '유튜브 영상을 같이 봐요', bg: '#F7CDD7' },
  ];
  function openTravel() {
    openModal(`${head('어디로 갈까요?', `지금은 ${SCENE_NAME[scene]}에 있어요`, ICON_MAP)}
      <div class="travel">${TRAVEL.map(t => {
        const here = t.id === scene;
        const tag = here ? '<span class="lvtag">지금 여기</span>' : promise && t.id === 'cafe' ? '<span class="lvtag" style="background:var(--rose)">약속 장소</span>' : '';
        return `<button type="button" class="travel-card" data-go="${t.id}" style="background:${t.bg}" ${here ? 'disabled' : ''}><b>${SCENE_NAME[t.id]}</b><span>${t.desc}</span>${tag}</button>`;
      }).join('')}</div>
      <p class="small" style="margin:0">사랑방 마을과 번화가는 지하철로 이어져 있어요. 여기서 고르면 바로 이동해요.</p>`);
    $$('[data-go]', panel).forEach(b => b.addEventListener('click', () => { closeModal(); setScene(b.dataset.go); }));
  }
  function openLot() {
    say(me, '여긴 뭐가 생길까?', 2000);
    toast('아직 빈 가게예요. 생겼으면 하는 곳이 있으면 의견 게시판에 남겨 주세요');
  }
""")

# 약속 안내: 이동 단축키
rep("toast(`${p.name}님과 ${SPOTS[spotKey].name}에서 만나기로 했어요. 2분 안에 카페로 가요`);", "toast(`${p.name}님과 ${SPOTS[spotKey].name}에서 만나기로 했어요. 2분 안에 카페로 가요 (7번 이동)`);")

open(p, 'w').write(s)
print('ok')
