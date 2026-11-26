import re, sys
p = sys.argv[1]
s = open(p).read()
def rep(old, new, count=1):
    global s
    n = s.count(old)
    assert n == count, (n, old[:90])
    s = s.replace(old, new)

HEARTP = 'M12 21s-7-4.5-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6c-2.5 4.5-9.5 9-9.5 9z'

# ---------- CSS ----------
rep(".swatch.on{outline:3px solid var(--ink);outline-offset:3px}", """.swatch.on{outline:3px solid var(--ink);outline-offset:3px}
.fade{position:absolute;inset:0;z-index:3500;background:#14161C;opacity:0;pointer-events:none;transition:opacity .45s}
.fade.on{opacity:1}
.tunnel{position:absolute;overflow:hidden;background:#1E2230;border:3px solid var(--ink);border-radius:10px;box-sizing:border-box}
.streak{position:absolute;left:0;width:140px;height:4px;border-radius:2px;background:linear-gradient(90deg,transparent,#FFD27A,transparent);animation:streak 1.3s linear infinite}
.led{position:absolute;top:50%;left:0;white-space:nowrap;font-family:var(--display);font-size:20px;color:#FF9F43;transform:translateY(-50%);animation:marquee 12s linear infinite}
.strap{position:absolute;top:190px;transform-origin:top center;animation:sway 2.4s ease-in-out infinite}
.seat{position:absolute;box-sizing:border-box;border:3px solid var(--ink);border-radius:10px;background:repeating-linear-gradient(90deg,#6C8FD9 0 56px,#5A7CC4 56px 60px)}
.floaty.bump{color:var(--ink);font-size:24px}
.bigheart{position:absolute;z-index:2700;pointer-events:none;animation:bigheart 1.9s ease-out forwards}
.chip.line{height:auto;min-height:44px;padding:8px 14px;text-align:left}
@keyframes streak{from{transform:translateX(560px)}to{transform:translateX(-180px)}}
@keyframes marquee{from{transform:translate(400px,-50%)}to{transform:translate(-620px,-50%)}}
@keyframes sway{0%,100%{transform:rotate(-7deg)}50%{transform:rotate(7deg)}}
@keyframes rumble{0%,100%{transform:translateY(0)}50%{transform:translateY(1.5px)}}
@keyframes bigheart{0%{transform:translate(-50%,0) scale(0);opacity:0}20%{transform:translate(-50%,-10px) scale(1.4);opacity:1}35%{transform:translate(-50%,-12px) scale(1)}100%{transform:translate(-50%,-110px) scale(1.15);opacity:0}}
.a-rumble{animation:rumble .5s ease-in-out infinite}""")

# ---------- 마을 장면 감싸기 · 지하철역 ----------
rep("""    <div class="world" id="world">
      <!-- 땅 -->""", """    <div class="world" id="world">
      <div class="scene" id="scene-village">
      <!-- 땅 -->""")
rep("""      <!-- 바닷가 -->""", """      <!-- 지하철역 -->
      <svg class="abs" style="left:338px;top:470px;z-index:548" width="110" height="80" viewBox="0 0 110 80" aria-hidden="true">
        <rect x="8" y="22" width="94" height="54" rx="6" fill="#55535E" stroke="#2B2A33" stroke-width="3"/>
        <path d="M22 70 h66 M26 60 h58 M30 50 h50 M34 40 h42" stroke="#8E9AAF" stroke-width="5"/>
        <rect x="4" y="18" width="8" height="58" rx="3" fill="#7DBB6A" stroke="#2B2A33" stroke-width="2.5"/>
        <rect x="98" y="18" width="8" height="58" rx="3" fill="#7DBB6A" stroke="#2B2A33" stroke-width="2.5"/>
        <rect x="24" y="0" width="62" height="24" rx="6" fill="#2E9E5B" stroke="#2B2A33" stroke-width="2.5"/>
        <circle cx="36" cy="12" r="6.5" fill="#FFFFFF" stroke="#2B2A33" stroke-width="1.5"/>
        <path d="M36 15 s-3-2-3.8-3.8 a1.9 1.9 0 0 1 3.8-1.4 a1.9 1.9 0 0 1 3.8 1.4 c-.8 1.8-3.8 3.8-3.8 3.8z" fill="#E8607A"/>
        <text x="62" y="17" text-anchor="middle" font-family="Jua, sans-serif" font-size="12" fill="#FFFFFF">사랑역</text>
      </svg>
      <div class="label" style="left:350px;top:432px;z-index:549">지하철역</div>

      <!-- 바닷가 -->""")
rep("""      <div class="prompt" id="prompt" hidden>""", """      </div>

      <!-- 지하철 안 -->
      <div class="scene a-rumble" id="scene-subway" hidden>
        <div class="abs" style="left:0;top:0;width:1280px;height:800px;background:#3A3F4E"></div>
        <div class="abs" style="left:440px;top:104px;width:400px;height:52px;box-sizing:border-box;background:#14161C;border:3px solid #2B2A33;border-radius:10px;overflow:hidden">
          <div class="led">이번 역은 설렘역입니다 · 다음 역은 두근역 · 내리실 문은 왼쪽입니다 ♥</div>
        </div>
        <div class="abs" style="left:40px;top:176px;width:1200px;height:510px;box-sizing:border-box;background:#E9EEF3;border:4px solid #2B2A33;border-radius:28px"></div>
        <div class="tunnel" style="left:70px;top:196px;width:180px;height:92px"><span class="streak" style="top:22px"></span><span class="streak" style="top:60px;animation-delay:.6s"></span></div>
        <div class="tunnel" style="left:350px;top:196px;width:240px;height:92px"><span class="streak" style="top:30px;animation-delay:.3s"></span><span class="streak" style="top:66px;animation-delay:.9s"></span></div>
        <div class="tunnel" style="left:610px;top:196px;width:240px;height:92px"><span class="streak" style="top:18px;animation-delay:.5s"></span><span class="streak" style="top:56px;animation-delay:1.1s"></span></div>
        <div class="tunnel" style="left:950px;top:196px;width:256px;height:92px"><span class="streak" style="top:26px;animation-delay:.2s"></span><span class="streak" style="top:62px;animation-delay:.8s"></span></div>
        <div class="abs" style="left:262px;top:186px;width:76px;height:164px;box-sizing:border-box;display:flex;gap:3px;background:#2B2A33;border:3px solid #2B2A33;border-radius:8px">
          <div style="flex:1;position:relative;background:#C9D3DD"><div style="position:absolute;left:6px;right:6px;top:14px;height:56px;background:#1E2230;border-radius:4px"></div></div>
          <div style="flex:1;position:relative;background:#C9D3DD"><div style="position:absolute;left:6px;right:6px;top:14px;height:56px;background:#1E2230;border-radius:4px"></div></div>
        </div>
        <div class="abs" style="left:862px;top:186px;width:76px;height:164px;box-sizing:border-box;display:flex;gap:3px;background:#2B2A33;border:3px solid #2B2A33;border-radius:8px">
          <div style="flex:1;position:relative;background:#C9D3DD"><div style="position:absolute;left:6px;right:6px;top:14px;height:56px;background:#1E2230;border-radius:4px"></div></div>
          <div style="flex:1;position:relative;background:#C9D3DD"><div style="position:absolute;left:6px;right:6px;top:14px;height:56px;background:#1E2230;border-radius:4px"></div></div>
        </div>
        <div class="abs" style="left:262px;top:318px;padding:2px 8px;background:var(--leaf);color:#FFFFFF;border-radius:6px;font-size:12px;font-weight:700">내리는 문</div>
        <div class="abs" style="left:862px;top:318px;padding:2px 8px;background:var(--leaf);color:#FFFFFF;border-radius:6px;font-size:12px;font-weight:700">내리는 문</div>
        <div class="abs" style="left:60px;top:184px;width:1160px;height:6px;background:#9AA5B1;border-radius:3px"></div>
        """ + "\n        ".join(f'<svg class="strap" style="left:{x}px;animation-delay:{(i % 4) * 0.3:.1f}s" width="16" height="34" viewBox="0 0 16 34" aria-hidden="true"><path d="M8 0 V18" stroke="#9AA5B1" stroke-width="3"/><circle cx="8" cy="25" r="6" fill="none" stroke="#F2B640" stroke-width="3"/></svg>' for i, x in enumerate([110, 170, 230, 390, 470, 550, 650, 730, 810, 990, 1070, 1150])) + """
        <div class="seat" style="left:70px;top:296px;width:180px;height:50px"></div>
        <div class="seat" style="left:350px;top:296px;width:500px;height:50px"></div>
        <div class="seat" style="left:950px;top:296px;width:256px;height:50px;background:repeating-linear-gradient(90deg,#F2B6C3 0 56px,#E8A0B0 56px 60px)"></div>
        <div class="abs" style="left:44px;top:346px;width:1192px;height:226px;background:#D5DCE3 repeating-linear-gradient(90deg,transparent 0 79px,#C7CFD8 79px 80px)"></div>
        <div class="seat" style="left:70px;top:574px;width:490px;height:50px"></div>
        <div class="seat" style="left:620px;top:574px;width:586px;height:50px"></div>
        <div class="tunnel" style="left:100px;top:630px;width:440px;height:40px"><span class="streak" style="top:16px;animation-delay:.4s"></span></div>
        <div class="tunnel" style="left:640px;top:630px;width:540px;height:40px"><span class="streak" style="top:16px;animation-delay:1s"></span></div>
        <div class="abs" style="left:444px;top:300px;width:16px;height:172px;box-sizing:border-box;background:linear-gradient(90deg,#F2B640,#FFE08A,#F2B640);border:2.5px solid #2B2A33;border-radius:8px;z-index:470"></div>
        <div class="abs" style="left:744px;top:300px;width:16px;height:172px;box-sizing:border-box;background:linear-gradient(90deg,#F2B640,#FFE08A,#F2B640);border:2.5px solid #2B2A33;border-radius:8px;z-index:470"></div>
      </div>

      <div class="prompt" id="prompt" hidden>""")
rep("""    <div class="start" id="start">""", """    <div class="fade" id="fade"></div>
    <div class="start" id="start">""")

# 미니맵 · 접속 인원 · 소리 버튼
rep('<div class="hud hud-opt card" style="right:24px;top:84px;', '<div class="hud hud-opt card" id="minimapCard" style="right:24px;top:84px;')
rep("""          <span id="mapMe" """, """          <div class="abs" style="left:27%;top:60%;width:7%;height:8%;background:var(--leaf);border:1.5px solid var(--ink);border-radius:3px"></div>
          <span id="mapMe" """)
rep("""          마을 주민 4명이 있어요""", """          <span id="peopleText">마을 주민 4명이 있어요</span>""")
rep("""          <span class="badge" id="inboxBadge" hidden></span>
        </button>""", """          <span class="badge" id="inboxBadge" hidden></span>
        </button>
        <button type="button" id="soundBtn" class="pill" style="width:48px;height:48px;padding:0;justify-content:center;background:var(--paper);cursor:pointer" aria-label="소리 끄기" aria-pressed="false"></button>""")

# 핫바 7 · 채팅 폭 · 휴대폰 버튼
rep('<div class="hud hud-opt chat" style="left:24px;bottom:20px;width:380px;', '<div class="hud hud-opt chat" style="left:24px;bottom:20px;width:350px;')
rep('<div class="hud hotbar" style="left:50%;bottom:20px;margin-left:-223px">', '<div class="hud hotbar" style="left:50%;bottom:20px;margin-left:-259px">')
rep("""운세</button>
      </div>""", """운세</button>
        <button type="button" class="slot" data-act="7" aria-label="지하철 타고 내리기, 단축키 7"><span class="num">7</span><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2B2A33" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="3" width="14" height="14" rx="3" fill="#7DBB6A"/><path d="M5 10h14"/><circle cx="9" cy="13.5" r="1" fill="#2B2A33"/><circle cx="15" cy="13.5" r="1" fill="#2B2A33"/><path d="M8 17l-2 4M16 17l2 4"/></svg><span id="slot7Label">지하철</span></button>
      </div>""")
rep("""      <button type="button" class="btn small" data-act="6">운세</button>""", """      <button type="button" class="btn small" data-act="6">운세</button>
      <button type="button" class="btn small" data-act="7" id="quick7">지하철</button>""")

# ---------- 저장 ----------
rep("profile: null, fortune: null });", "profile: null, fortune: null, muted: false });")
rep("        d.fortune = d.fortune || null;", "        d.fortune = d.fortune || null;\n        d.muted = !!d.muted;")

# ---------- 주민 · 승객 ----------
rep("""    { name: '비 오는 펭귄', x: 780, y: 470, lv: 3, color: '#F2B640' },
    { name: '설레는 다람쥐', x: 1060, y: 590, lv: 2, color: '#7DBB6A' },
    { name: '조용한 여우', x: 600, y: 540, lv: 4, color: '#6C8FD9' },
  ].map(o => { const e = makeEnt(o); e.wait = Math.random() * 2; e.tx = o.x; e.ty = o.y; e.talk = 3 + Math.random() * 6; return e; });""",
"""    { name: '비 오는 펭귄', x: 780, y: 470, lv: 3, color: '#F2B640', scene: 'village' },
    { name: '설레는 다람쥐', x: 1060, y: 590, lv: 2, color: '#7DBB6A', scene: 'village' },
    { name: '조용한 여우', x: 600, y: 540, lv: 4, color: '#6C8FD9', scene: 'village' },
    { name: '졸린 판다', x: 560, y: 420, lv: 2, color: '#8E9AAF', scene: 'subway' },
    { name: '책 읽는 부엉이', x: 820, y: 520, lv: 3, color: '#B07A4C', scene: 'subway' },
    { name: '이어폰 낀 토끼', x: 380, y: 530, lv: 4, color: '#F2B6C3', scene: 'subway' },
  ].map(o => { const e = makeEnt(o); e.wait = Math.random() * 2; e.tx = o.x; e.ty = o.y; e.talk = 3 + Math.random() * 6; e.lastBump = 0; e.el.hidden = o.scene !== 'village'; return e; });""")

# ---------- 장면 · 충돌 ----------
rep("""  const BOUNDS = { x1: 30, x2: 1250, y1: 140, y2: 612 };
  const OBST = [
    { x1: 540, x2: 745, y1: 150, y2: 288 },
    { x1: 206, x2: 266, y1: 362, y2: 402 },
    { x1: 832, x2: 968, y1: 330, y2: 398 },
    { x1: 470, x2: 516, y1: 250, y2: 296 },
    { x1: 84, x2: 150, y1: 506, y2: 550 },
    { x1: 728, x2: 804, y1: 516, y2: 558 },
  ];
  const blocked = (x, y) => OBST.some(o => x > o.x1 && x < o.x2 && y > o.y1 && y < o.y2);""",
"""  let scene = 'village', transit = false;
  const SCENES = {
    village: {
      bounds: { x1: 30, x2: 1250, y1: 140, y2: 612 },
      wander: [80, 1180, 330, 600],
      obst: [
        { x1: 540, x2: 745, y1: 150, y2: 288 },
        { x1: 206, x2: 266, y1: 362, y2: 402 },
        { x1: 832, x2: 968, y1: 330, y2: 398 },
        { x1: 470, x2: 516, y1: 250, y2: 296 },
        { x1: 84, x2: 150, y1: 506, y2: 550 },
        { x1: 728, x2: 804, y1: 516, y2: 558 },
        { x1: 344, x2: 442, y1: 494, y2: 550 },
      ],
    },
    subway: {
      bounds: { x1: 90, x2: 1000, y1: 362, y2: 560 },
      wander: [140, 980, 380, 550],
      obst: [
        { x1: 436, x2: 468, y1: 452, y2: 480 },
        { x1: 736, x2: 768, y1: 452, y2: 480 },
      ],
    },
  };
  const SPAWN = { village: [393, 594], subway: [340, 440] };
  const blockedIn = (sc, x, y) => SCENES[sc].obst.some(o => x > o.x1 && x < o.x2 && y > o.y1 && y < o.y2);
  const blocked = (x, y) => blockedIn(scene, x, y);
  const dist = (a, x, y) => Math.hypot(a.x - x, (a.y - y) * 1.6);""")
rep("""    { id: 'mail', x: 236""", """    { id: 'mail', scene: 'village', x: 236""")
rep("""    { id: 'board', x: 900""", """    { id: 'board', scene: 'village', x: 900""")
rep("""    { id: 'npc', x: 494""", """    { id: 'npc', scene: 'village', x: 494""")
rep("""    { id: 'song', x: 116""", """    { id: 'song', scene: 'village', x: 116""")
rep("""    { id: 'fortune', x: 765""", """    { id: 'fortune', scene: 'village', x: 765""")
rep("""    { id: 'beach', test: (x, y) => y >= 572, label: '유리병 줍기', open: () => openBottle() },
  ];
  let zone = null;""", """    { id: 'station', scene: 'village', x: 393, y: 562, r: 72, label: '지하철 타기', open: () => rideSubway(), px: 393, py: 392 },
    { id: 'beach', scene: 'village', test: (x, y) => y >= 572, label: '유리병 줍기', open: () => openBottle() },
    { id: 'exit1', scene: 'subway', x: 300, y: 380, r: 75, label: '마을로 내리기', open: () => getOff(), px: 300, py: 232 },
    { id: 'exit2', scene: 'subway', x: 900, y: 380, r: 75, label: '마을로 내리기', open: () => getOff(), px: 900, py: 232 },
  ];
  let zone = null, nearP = null;""")

rep("if (['1', '2', '3', '4', '5', '6'].includes(e.key))", "if (['1', '2', '3', '4', '5', '6', '7'].includes(e.key))")
rep("""  function interact() {
    if (zone) zone.open();""", """  function interact() {
    if (nearP) openConfess(nearP);
    else if (zone) zone.open();""")
rep("const PLACE = { mail: '우체통', beach: '유리병 바닷가', board: '게시판', song: '주크박스', fortune: '사랑 점집' };",
    "const PLACE = { mail: '우체통', beach: '유리병 바닷가', board: '게시판', song: '주크박스', fortune: '사랑 점집', station: '지하철역', exit1: '내리는 문' };")
rep("const TARGETS = { mail: [236, 445], board: [900, 445], song: [116, 580], fortune: [765, 584] };",
    "const TARGETS = { mail: [236, 445], board: [900, 445], song: [116, 580], fortune: [765, 584], station: [393, 590], exit1: [300, 395] };")
rep("""    if (k === '4') { emote(); return; }""", """    if (k === '4') { emote(); return; }
    if (k === '7') { goTo(scene === 'village' ? 'station' : 'exit1'); return; }""")
rep("""  function goTo(id) {
    if (zone && zone.id === id) { zone.open(); return; }""", """  function goTo(id) {
    const target = ZONES.find(x => x.id === id);
    if (target.scene !== scene) { target.open(); return; }
    if (zone && zone.id === id) { zone.open(); return; }""")

# ---------- 이동 · 부딪힘 ----------
rep("""  function tryMove(e, nx, ny) {
    nx = Math.max(BOUNDS.x1, Math.min(BOUNDS.x2, nx));
    ny = Math.max(BOUNDS.y1, Math.min(BOUNDS.y2, ny));""", """  function tryMove(e, nx, ny) {
    const B = SCENES[scene].bounds;
    nx = Math.max(B.x1, Math.min(B.x2, nx));
    ny = Math.max(B.y1, Math.min(B.y2, ny));
    const hit = others.find(o => o.scene === scene && dist(o, nx, ny) < 34 && dist(o, nx, ny) < dist(o, e.x, e.y));
    if (hit) { bump(hit); return; }""")
rep("""  function pickTarget(o) {
    for (let i = 0; i < 12; i++) {
      const x = 80 + Math.random() * 1100, y = 330 + Math.random() * 270;
      if (!blocked(x, y)) { o.tx = x; o.ty = y; return; }
    }
  }""", """  function pickTarget(o) {
    const [x1, x2, y1, y2] = SCENES[o.scene].wander;
    for (let i = 0; i < 12; i++) {
      const x = x1 + Math.random() * (x2 - x1), y = y1 + Math.random() * (y2 - y1);
      if (!blockedIn(o.scene, x, y)) { o.tx = x; o.ty = y; return; }
    }
  }
  function bump(p) {
    const now = performance.now();
    if (now - p.lastBump < 1500) return;
    p.lastBump = now;
    floaty((me.x + p.x) / 2, Math.min(me.y, p.y) - SIZE[me.lv] - 10, '쿵!', 'bump');
    sound('bump');
    p.wait = Math.max(p.wait, 2.5);
    p.face = me.x < p.x ? 'left' : 'right';
    if (Math.random() < 0.6) say(p, pick(['앗!', '어머', '죄송해요', '괜찮아요?']), 1800);
  }""")
rep("    const free = playing && modal.hidden;", "    const free = playing && modal.hidden && !transit;")
rep("""    others.forEach((o, i) => {
      if (o.wait > 0) { o.wait -= dt; o.moving = false; }""", """    others.forEach((o, i) => {
      mapDots[i].hidden = o.scene !== 'village';
      if (o.scene !== scene) { o.el.hidden = true; return; }
      o.el.hidden = false;
      if (o.wait > 0) { o.wait -= dt; o.moving = false; }""")
rep("if (blocked(nx, ny)) { pickTarget(o); o.wait = 0.4; o.moving = false; }", "if (blockedIn(o.scene, nx, ny) || dist(me, nx, ny) < 34) { pickTarget(o); o.wait = 0.4; o.moving = false; }")
rep("if (o.talk <= 0 && playing) { say(o, pick(BUBBLES));", "if (o.talk <= 0 && playing) { say(o, pick(o.scene === 'subway' ? SUB_BUBBLES : BUBBLES));")
rep("""    zone = ZONES.find(z => (z.test ? z.test(me.x, me.y) : Math.hypot(me.x - z.x, me.y - z.y) < z.r)) || null;""",
    """    zone = ZONES.find(z => z.scene === scene && (z.test ? z.test(me.x, me.y) : Math.hypot(me.x - z.x, me.y - z.y) < z.r)) || null;
    const close = others.filter(o => o.scene === scene).map(o => [o, dist(o, me.x, me.y)]).filter(([, d]) => d < 64).sort((a, b) => a[1] - b[1]);
    nearP = free && close.length ? close[0][0] : null;""")
rep("""    const prompt = $('#prompt');
    if (zone && free) {""", """    const prompt = $('#prompt');
    if (nearP && !auto) {
      prompt.hidden = false;
      $('#promptText').textContent = `${nearP.name}에게 고백하기`;
      prompt.style.left = nearP.x + 'px';
      prompt.style.top = (nearP.y - SIZE[nearP.lv] * 1.13 - 52) + 'px';
    } else if (zone && free) {""")
rep("    $('#actBtn').textContent = zone ? zone.label : '가까이 가서 눌러요';", "    $('#actBtn').textContent = nearP ? '고백하기' : zone ? zone.label : '가까이 가서 눌러요';")
rep("""  function interact() {
    if (nearP) openConfess(nearP);""", """  function interact() {
    if (nearP && !auto) openConfess(nearP);""")

# 채팅 태그 색
rep("<span class=\"${l.kind === '마을' ? 'tag-v' : 'tag-n'}\">", "<span class=\"${l.kind === '알림' ? 'tag-n' : 'tag-v'}\">")
rep("if (text) { addChat('마을', `${myName()}: ${text}`); say(me, text, 3500); }", "if (text) { addChat(scene === 'subway' ? '지하철' : '마을', `${myName()}: ${text}`); say(me, text, 3500); }")

# ---------- 고백 · 지하철 · 소리 ----------
rep("""  const randomName = () => `${pick(ADJ)} ${pick(ANIMAL)}`;""", """  /* ---------- 소리 ---------- */
  let actx = null;
  function tone(freq, start, dur, vol, type = 'sine') {
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(vol, start + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    o.connect(g); g.connect(actx.destination);
    o.start(start); o.stop(start + dur + 0.05);
  }
  function sound(kind) {
    if (state.muted) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
      const t = actx.currentTime;
      if (kind === 'chime') { tone(880, t, 0.45, 0.2); tone(1318.5, t + 0.13, 0.7, 0.2); }
      else if (kind === 'bump') tone(150, t, 0.18, 0.3, 'triangle');
      else if (kind === 'door') { tone(659.3, t, 0.3, 0.14); tone(523.3, t + 0.25, 0.4, 0.14); }
    } catch (e) {}
  }
  const SOUND_ON = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2B2A33" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="#FFD27A"/><path d="M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12"/></svg>';
  const SOUND_OFF = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2B2A33" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="#D5DCE3"/><path d="M17 9l5 6M22 9l-5 6"/></svg>';
  function renderSound() {
    const b = $('#soundBtn');
    b.innerHTML = state.muted ? SOUND_OFF : SOUND_ON;
    b.setAttribute('aria-label', state.muted ? '소리 켜기' : '소리 끄기');
    b.setAttribute('aria-pressed', String(state.muted));
  }
  $('#soundBtn').addEventListener('click', () => { state.muted = !state.muted; save(); renderSound(); if (!state.muted) sound('chime'); });
  renderSound();

  /* ---------- 지하철 ---------- */
  const SUB_BUBBLES = ['이번 역 어디예요?', '덜컹덜컹', '졸려요…', '다음 역에서 내려요', '♥', '사람 많다'];
  function setScene(next) {
    if (transit || scene === next) return;
    transit = true; auto = null; clearKeys();
    sound('door');
    $('#fade').classList.add('on');
    setTimeout(() => {
      scene = next;
      $('#scene-village').hidden = next !== 'village';
      $('#scene-subway').hidden = next !== 'subway';
      $('#minimapCard').hidden = next !== 'village';
      [me.x, me.y] = SPAWN[next];
      me.face = 'right';
      $('#peopleText').textContent = next === 'subway' ? '승객 4명이 타고 있어요' : '마을 주민 4명이 있어요';
      $('#slot7Label').textContent = next === 'subway' ? '내리기' : '지하철';
      $('#quick7').textContent = next === 'subway' ? '내리기' : '지하철';
      $('#fade').classList.remove('on');
      transit = false;
      if (next === 'subway') { toast('지하철을 탔어요. 이번 역은 설렘역이에요'); addChat('알림', '사랑방 2호선에 탔어요'); }
      else { toast('사랑방 마을로 돌아왔어요'); addChat('알림', '설렘역에서 내렸어요'); }
    }, 450);
  }
  function rideSubway() { say(me, '지하철 타러 가요!', 1500); setScene('subway'); }
  function getOff() { say(me, '저 내려요!', 1800); setScene('village'); }

  /* ---------- 고백하기 ---------- */
  const CONFESS_SUBWAY = ['저 내려요', '이번 역에서 같이 내릴래요?', '자리 양보해 드릴까요?', '혹시 몇 호선 타세요?'];
  const CONFESS_COMMON = ['오늘부터 손 잡아도 돼요?', '커피 한 잔 할래요?', '자꾸 눈이 가요', '내일도 여기 올 거예요?', '같이 노래 들을래요?', '사실 아까부터 보고 있었어요'];
  function replyTo(line) {
    if (/내려요|내릴래요/.test(line)) return pick(['앗, 비켜 드릴게요!', '저도 여기서 내려요!', '같이 내려요 ♥']);
    if (/손/.test(line)) return pick(['…네, 좋아요 ♥', '어머, 두근거려요', '천천히요!']);
    if (/자리/.test(line)) return pick(['괜찮아요, 마음만 받을게요 ♥', '고마워요!']);
    return pick(['어머… 두근', '좋아요!', '저도요 ♥', '얼굴 빨개졌어요', '생각해 볼게요']);
  }
  function bigHeart(x, y) {
    const d = document.createElement('div');
    d.className = 'bigheart';
    d.style.left = x + 'px'; d.style.top = y + 'px';
    d.innerHTML = `<svg width="64" height="64" viewBox="0 0 24 24" aria-hidden="true"><path d="${'""" + HEARTP + """'}" fill="#E8607A" stroke="#2B2A33" stroke-width="1.4"/></svg>`;
    world.appendChild(d);
    const done = () => d.remove();
    d.addEventListener('animationend', done);
    setTimeout(done, 2400);
  }
  function openConfess(p) {
    const groups = scene === 'subway' ? [['지하철에서', CONFESS_SUBWAY], ['언제든', CONFESS_COMMON]] : [['언제든', CONFESS_COMMON], ['지하철에서', CONFESS_SUBWAY]];
    openModal(`${head('고백하기', `${esc(p.name)}님에게 마음을 전해요`, HEART(40, 'a-beat'))}
      ${groups.map(([t, list]) => `<div class="field"><div class="flabel">${t}</div><div class="chips">${list.map(l => `<button type="button" class="chip line" data-line="${esc(l)}">${esc(l)}</button>`).join('')}</div></div>`).join('')}
      <div class="field">
        <label class="flabel" for="ownLine">직접 쓰기</label>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <input id="ownLine" type="text" maxlength="30" autocomplete="off" placeholder="30자 안에서 마음을 적어요" style="flex:1;min-width:180px;height:48px;padding:0 12px;box-sizing:border-box;background:var(--white);border:2.5px solid var(--ink);border-radius:12px;font-family:inherit;font-size:16px;color:var(--ink)">
          <button type="button" class="btn primary" id="sendOwn">전하기</button>
        </div>
        <p class="err" id="err" hidden>한 글자 이상 적어 주세요.</p>
      </div>`);
    $$('[data-line]', panel).forEach(b => b.addEventListener('click', () => confess(p, b.dataset.line)));
    const own = $('#ownLine', panel);
    const sendOwn = () => { const t = own.value.trim(); if (!t) { $('#err', panel).hidden = false; own.focus(); return; } confess(p, t); };
    $('#sendOwn', panel).addEventListener('click', sendOwn);
    own.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); sendOwn(); } });
  }
  function confess(p, line) {
    closeModal();
    p.wait = Math.max(p.wait, 4);
    me.face = p.x < me.x ? 'left' : 'right';
    p.face = me.x < p.x ? 'left' : 'right';
    say(me, line, 3500);
    sound('chime');
    bigHeart((me.x + p.x) / 2, Math.min(me.y, p.y) - SIZE[me.lv] - 30);
    floaty((me.x + p.x) / 2, Math.min(me.y, p.y) - SIZE[me.lv] - 60, '띠롱♪');
    burstHearts(me.x, me.y - SIZE[me.lv]);
    addChat(scene === 'subway' ? '지하철' : '마을', `${myName()} → ${p.name}: ${line}`);
    setTimeout(() => {
      const r = replyTo(line);
      say(p, r, 3500);
      if (r !== '생각해 볼게요') burstHearts(p.x, p.y - SIZE[p.lv]);
    }, 1200);
  }

  const randomName = () => `${pick(ADJ)} ${pick(ANIMAL)}`;""")

open(p, 'w').write(s)
js = re.search(r'<script>(.*)</script>', s, re.S).group(1)
open(p + '.check.js', 'w').write(js)
print('patched')
