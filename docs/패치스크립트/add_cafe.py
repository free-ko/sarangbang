import re, sys
p = sys.argv[1]
s = open(p).read()
def rep(old, new, count=1):
    global s
    n = s.count(old)
    assert n == count, (n, old[:90])
    s = s.replace(old, new)

# ---------- CSS ----------
rep(".cmt.admin{background:var(--lemon)}", """.cmt.admin{background:var(--lemon)}
.world{transition:filter 1s}
.stage.lonely .world{filter:grayscale(.85) brightness(.82)}
.rain{position:absolute;inset:0;z-index:3300;pointer-events:none;opacity:0;transition:opacity 1s;background:repeating-linear-gradient(100deg,transparent 0 22px,rgba(210,220,235,.5) 22px 23px);background-size:220px 220px;animation:rain .45s linear infinite}
.stage.lonely .rain{opacity:1}
.promise-bar{position:absolute;left:50%;top:8px;transform:translateX(-50%);z-index:3200;display:flex;align-items:center;gap:8px;max-width:calc(100% - 24px);box-sizing:border-box;padding:6px 14px;background:var(--ink);color:var(--white);border:2px solid var(--honey);border-radius:999px;font-size:13px;white-space:nowrap;overflow:hidden}
.promise-bar span{overflow:hidden;text-overflow:ellipsis}
.room-shade{position:absolute;inset:0;z-index:2300;pointer-events:none;background:radial-gradient(circle at var(--cx) var(--cy),transparent 0 120px,rgba(20,22,28,.62) 200px);animation:panelIn .6s ease-out}
.room-lock{position:absolute;z-index:2350;transform:translateX(-50%);display:flex;align-items:center;gap:6px;padding:4px 12px;background:var(--paper);border:2.5px solid var(--ink);border-radius:999px;font-family:var(--display);font-size:14px;white-space:nowrap}
.modal.soft{background:rgba(43,42,51,.12);place-items:end center}
.msg{max-width:80%;padding:8px 12px;border:2px solid var(--ink);font-size:14px;line-height:1.5;overflow-wrap:anywhere}
.msg.me{align-self:flex-end;background:var(--rose-soft);border-radius:14px 14px 2px 14px}
.msg.you{align-self:flex-start;background:var(--white);border-radius:14px 14px 14px 2px}
.steam{position:absolute;width:4px;height:14px;border-radius:2px;background:rgba(255,255,255,.85);animation:note 2.2s ease-out infinite}
@keyframes rain{from{background-position:0 0}to{background-position:-40px 220px}}""")

# ---------- 마을: 카페 건물 ----------
rep("""      <!-- 지하철역 -->""", """      <!-- 사랑방 카페 -->
      <svg class="abs" style="left:836px;top:92px;z-index:200" width="112" height="108" viewBox="0 0 112 108" aria-hidden="true">
        <rect x="8" y="34" width="96" height="70" rx="6" fill="#FFF1DC" stroke="#2B2A33" stroke-width="3"/>
        <path d="M2 42 L14 18 H98 L110 42 Z" fill="#7DBB6A"/>
        <path d="M30 18 L26 42 M50 18 L48 42 M66 18 L68 42 M86 18 L90 42" stroke="#FFFFFF" stroke-width="6"/>
        <path d="M2 42 L14 18 H98 L110 42 Z" fill="none" stroke="#2B2A33" stroke-width="3" stroke-linejoin="round"/>
        <rect x="16" y="54" width="22" height="22" rx="3" fill="#CFE3FA" stroke="#2B2A33" stroke-width="2.5"/>
        <rect x="74" y="54" width="22" height="22" rx="3" fill="#CFE3FA" stroke="#2B2A33" stroke-width="2.5"/>
        <rect x="43" y="60" width="26" height="44" rx="3" fill="#9A6B45" stroke="#2B2A33" stroke-width="2.5"/>
        <rect x="26" y="0" width="60" height="18" rx="5" fill="#2B2A33"/>
        <text x="56" y="13" text-anchor="middle" font-family="Jua, sans-serif" font-size="11" fill="#FFD27A">사랑방 카페</text>
      </svg>

      <!-- 지하철역 -->""")
rep("""          <div class="abs" style="left:27%;top:60%;""", """          <div class="abs" style="left:66%;top:13%;width:8%;height:12%;background:#7DBB6A;border:1.5px solid var(--ink);border-radius:3px"></div>
          <div class="abs" style="left:27%;top:60%;""")

# ---------- 카페 장면 ----------
def table(cx, cy, name):
    return f"""        <div class="abs" style="left:{cx-80}px;top:{cy-14}px;width:160px;height:56px;border-radius:50%;background:rgba(255,241,220,.55);border:2px dashed #9A6B45"></div>
        <div class="abs" style="left:{cx-82}px;top:{cy-12}px;width:28px;height:30px;background:#E8607A;border:2.5px solid #2B2A33;border-radius:8px"></div>
        <div class="abs" style="left:{cx+54}px;top:{cy-12}px;width:28px;height:30px;background:#E8607A;border:2.5px solid #2B2A33;border-radius:8px"></div>
        <svg class="abs" style="left:{cx-32}px;top:{cy-34}px;z-index:{cy}" width="64" height="48" viewBox="0 0 64 48" aria-hidden="true"><rect x="29" y="18" width="6" height="28" fill="#9A6B45" stroke="#2B2A33" stroke-width="2"/><ellipse cx="32" cy="16" rx="30" ry="12" fill="#FFF1DC" stroke="#2B2A33" stroke-width="3"/><rect x="14" y="6" width="10" height="9" rx="2" fill="#FFFFFF" stroke="#2B2A33" stroke-width="1.8"/><rect x="40" y="6" width="10" height="9" rx="2" fill="#FFFFFF" stroke="#2B2A33" stroke-width="1.8"/></svg>
        <span class="steam" style="left:{cx-15}px;top:{cy-50}px;z-index:{cy+1}"></span>
        <span class="steam" style="left:{cx+11}px;top:{cy-52}px;z-index:{cy+1};animation-delay:1.1s"></span>
        <div class="abs" style="left:{cx}px;top:{cy+30}px;transform:translateX(-50%);z-index:{cy+2};padding:1px 8px;background:var(--paper);border:2px solid var(--ink);border-radius:999px;font-size:12px;white-space:nowrap">{name}</div>"""
rep("""      <div class="prompt" id="prompt" hidden>""", """      <!-- 카페 안 -->
      <div class="scene" id="scene-cafe" hidden>
        <div class="abs" style="left:0;top:0;width:1280px;height:320px;background:#F7E6D2"></div>
        <div class="abs" style="left:0;top:300px;width:1280px;height:22px;box-sizing:border-box;background:#C98E5A;border-top:3px solid #2B2A33;border-bottom:3px solid #2B2A33"></div>
        <div class="abs" style="left:0;top:322px;width:1280px;height:308px;background:repeating-linear-gradient(0deg,#D9A066 0 38px,#CB915A 38px 40px)"></div>
        <div class="abs" style="left:0;top:630px;width:1280px;height:170px;box-sizing:border-box;background:#F7E6D2;border-top:3px solid #2B2A33"></div>
        <div class="abs" style="left:330px;top:140px;width:360px;height:152px;box-sizing:border-box;overflow:hidden;background:linear-gradient(#A9D8F0,#E3F3FB);border:4px solid #2B2A33;border-radius:12px">
          <svg class="a-cloud" style="position:absolute;left:0;top:18px;animation-duration:38s" width="90" height="38" viewBox="0 0 120 50" aria-hidden="true"><path d="M20 44 a16 16 0 0 1 4 -31 a22 22 0 0 1 40 -4 a18 18 0 0 1 32 12 a12 12 0 0 1 4 23 z" fill="#FFFFFF"/></svg>
          <div style="position:absolute;left:116px;top:0;bottom:0;width:4px;background:#2B2A33"></div>
          <div style="position:absolute;left:236px;top:0;bottom:0;width:4px;background:#2B2A33"></div>
        </div>
        <div class="label" style="left:466px;top:100px;font-size:14px">1층 창가</div>
        <div class="abs" style="left:740px;top:100px;width:250px;height:76px;box-sizing:border-box;padding:8px 12px;background:#2B2A33;color:#FFF8EE;border-radius:10px;font-family:var(--display);font-size:14px;line-height:1.45">오늘의 메뉴<br><span style="color:#FFD27A">설렘 라떼 · 두근 에이드 · 고백 쿠키</span></div>
        <svg class="abs" style="left:846px;top:196px" width="44" height="56" viewBox="0 0 44 56" aria-hidden="true"><rect x="9" y="28" width="26" height="22" rx="10" fill="#7DBB6A" stroke="#2B2A33" stroke-width="2.5"/><circle cx="22" cy="20" r="15" fill="#FFE3CC" stroke="#2B2A33" stroke-width="2.5"/><circle cx="16.5" cy="20" r="2" fill="#2B2A33"/><circle cx="27.5" cy="20" r="2" fill="#2B2A33"/><ellipse cx="13" cy="25" rx="3" ry="1.8" fill="#F4A3B4"/><ellipse cx="31" cy="25" rx="3" ry="1.8" fill="#F4A3B4"/><path d="M8 10 h28 v-4 h-28 z" fill="#2B2A33"/></svg>
        <div class="abs" style="left:740px;top:236px;width:250px;height:64px;box-sizing:border-box;background:#9A6B45;border:3px solid #2B2A33;border-radius:8px"></div>
        <svg class="abs" style="left:760px;top:206px" width="44" height="36" viewBox="0 0 44 36" aria-hidden="true"><rect x="4" y="4" width="36" height="30" rx="4" fill="#C9D3DD" stroke="#2B2A33" stroke-width="2.5"/><rect x="12" y="20" width="10" height="10" rx="2" fill="#FFFFFF" stroke="#2B2A33" stroke-width="1.5"/></svg>
        <div class="abs" style="left:868px;top:178px;padding:2px 8px;background:#FFFFFF;border:2px solid #2B2A33;border-radius:10px;font-size:12px">카페 주인</div>
        <svg class="abs" style="left:100px;top:300px;z-index:360" width="50" height="64" viewBox="0 0 50 64" aria-hidden="true"><path d="M12 40 h26 l-4 22 h-18 z" fill="#C98E5A" stroke="#2B2A33" stroke-width="2.5"/><circle cx="25" cy="26" r="16" fill="#7DBB6A" stroke="#2B2A33" stroke-width="2.5"/><circle cx="18" cy="20" r="4" fill="#95CC82"/></svg>
        <svg class="abs" style="left:980px;top:300px;z-index:360" width="50" height="64" viewBox="0 0 50 64" aria-hidden="true"><path d="M12 40 h26 l-4 22 h-18 z" fill="#C98E5A" stroke="#2B2A33" stroke-width="2.5"/><circle cx="25" cy="26" r="16" fill="#7DBB6A" stroke="#2B2A33" stroke-width="2.5"/><circle cx="18" cy="20" r="4" fill="#95CC82"/></svg>
""" + table(510, 430, '1층 창가 자리') + "\n" + table(250, 520, '푹신한 소파 자리') + "\n" + table(820, 520, '구석 2인석') + """
        <div class="abs" style="left:516px;top:604px;width:88px;height:24px;box-sizing:border-box;background:#E8607A;border:2.5px solid #2B2A33;border-radius:6px"></div>
        <div class="abs" style="left:520px;top:638px;padding:2px 8px;background:var(--leaf);color:#FFFFFF;border-radius:6px;font-size:12px;font-weight:700">나가는 문</div>
      </div>
      <div class="room-shade" id="roomShade" hidden></div>

      <div class="prompt" id="prompt" hidden>""")

rep("""    <div class="fade" id="fade"></div>""", """    <div class="fade" id="fade"></div>
    <div class="rain" aria-hidden="true"></div>
    <div class="promise-bar" id="promiseBar" role="status" hidden><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FFD27A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M17 11h1.5a2.5 2.5 0 0 1 0 5H17"/><path d="M8 3v3M12 3v3"/></svg><span></span></div>""")

# 핫바 8 · 채팅 폭 · 휴대폰
rep('<div class="hud hud-opt chat" style="left:24px;bottom:20px;width:350px;', '<div class="hud hud-opt chat" style="left:24px;bottom:20px;width:310px;')
rep('<div class="hud hotbar" style="left:50%;bottom:20px;margin-left:-259px">', '<div class="hud hotbar" style="left:50%;bottom:20px;margin-left:-295px">')
rep("""<span id="slot7Label">지하철</span></button>
      </div>""", """<span id="slot7Label">지하철</span></button>
        <button type="button" class="slot" data-act="8" aria-label="카페 들어가고 나가기, 단축키 8"><span class="num">8</span><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2B2A33" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" fill="#FFF1DC"/><path d="M17 11h1.5a2.5 2.5 0 0 1 0 5H17"/><path d="M8 3v3M12 3v3"/></svg><span id="slot8Label">카페</span></button>
      </div>""")
rep("""      <button type="button" class="btn small" data-act="7" id="quick7">지하철</button>""", """      <button type="button" class="btn small" data-act="7" id="quick7">지하철</button>
      <button type="button" class="btn small" data-act="8" id="quick8">카페</button>""")

# ---------- 저장 ----------
rep("muted: false, feedback: freshFeedback() });", "muted: false, feedback: freshFeedback(), stood: null });")

# ---------- 주민 ----------
rep("""    { name: '이어폰 낀 토끼', x: 380, y: 530, lv: 4, color: '#F2B6C3', scene: 'subway' },""", """    { name: '이어폰 낀 토끼', x: 380, y: 530, lv: 4, color: '#F2B6C3', scene: 'subway' },
    { name: '혼자 온 곰', x: 660, y: 560, lv: 3, color: '#9A6B45', scene: 'cafe' },""")
rep("e.lastBump = 0; e.el.hidden = o.scene !== 'village'; return e; });", "e.lastBump = 0; e.home = o.scene; e.el.hidden = o.scene !== 'village'; return e; });")

# ---------- 장면 ----------
rep("""  const SPAWN = { village: [393, 594], subway: [340, 440] };""", """  SCENES.cafe = {
    bounds: { x1: 90, x2: 1000, y1: 350, y2: 600 },
    wander: [140, 960, 370, 580],
    obst: [
        { x1: 486, x2: 534, y1: 400, y2: 432 },
        { x1: 226, x2: 274, y1: 490, y2: 522 },
        { x1: 796, x2: 844, y1: 490, y2: 522 },
    ],
  };
  SCENES.village.obst.push({ x1: 844, x2: 940, y1: 150, y2: 202 });
  const SPAWN = { village: [393, 594], subway: [340, 440], cafe: [560, 520] };
  const SPOTS = {
    window: { name: '1층 창가 자리', x: 510, y: 430, a: [450, 444], b: [570, 444] },
    sofa: { name: '푹신한 소파 자리', x: 250, y: 520, a: [190, 534], b: [310, 534] },
    corner: { name: '구석 2인석', x: 820, y: 520, a: [760, 534], b: [880, 534] },
  };""")
rep("""    { id: 'exit2', scene: 'subway', x: 900, y: 380, r: 75, label: '마을로 내리기', open: () => getOff(), px: 900, py: 232 },""",
    """    { id: 'exit2', scene: 'subway', x: 900, y: 380, r: 75, label: '마을로 내리기', open: () => getOff(), px: 900, py: 232 },
    { id: 'cafe', scene: 'village', x: 890, y: 222, r: 55, label: '카페 들어가기', open: () => enterCafe() },
    { id: 'spot_window', scene: 'cafe', x: 510, y: 440, r: 80, label: '1층 창가 자리', open: () => sitSpot('window') },
    { id: 'spot_sofa', scene: 'cafe', x: 250, y: 530, r: 80, label: '푹신한 소파 자리', open: () => sitSpot('sofa') },
    { id: 'spot_corner', scene: 'cafe', x: 820, y: 530, r: 80, label: '구석 2인석', open: () => sitSpot('corner') },
    { id: 'cafeExit', scene: 'cafe', x: 560, y: 592, r: 60, label: '카페 나가기', open: () => setScene('village') },""")
rep("if (['1', '2', '3', '4', '5', '6', '7'].includes(e.key))", "if (['1', '2', '3', '4', '5', '6', '7', '8'].includes(e.key))")
rep("""    if (k === '7') { goTo(scene === 'village' ? 'station' : 'exit1'); return; }""", """    if (k === '7') { if (scene === 'cafe') toast('카페에서 나간 뒤 지하철을 탈 수 있어요'); else goTo(scene === 'village' ? 'station' : 'exit1'); return; }
    if (k === '8') { if (scene === 'subway') toast('지하철에서 내린 뒤 카페에 갈 수 있어요'); else goTo(scene === 'village' ? 'cafe' : 'cafeExit'); return; }""")
rep("station: '지하철역', exit1: '내리는 문' };", "station: '지하철역', exit1: '내리는 문', cafe: '카페', cafeExit: '카페 문' };")
rep("station: [393, 590], exit1: [300, 395] };", "station: [393, 590], exit1: [300, 395], cafe: [890, 232], cafeExit: [560, 596] };")

rep("    const free = playing && modal.hidden && !transit;", "    const free = playing && modal.hidden && !transit && !room;")
rep("""    others.forEach((o, i) => {
      mapDots[i].hidden = o.scene !== 'village';
      if (o.scene !== scene) { o.el.hidden = true; return; }
      o.el.hidden = false;""", """    others.forEach((o, i) => {
      if (o.goal && !o.arrived) {
        const gx = o.goal[0] - o.x, gy = o.goal[1] - o.y, gd = Math.hypot(gx, gy);
        if (gd < 3) { o.arrived = true; o.moving = false; o.face = 'left'; if (o.scene === scene) say(o, '먼저 와 있을게요!', 2500); }
        else { const st = Math.min(75 * dt, gd); o.x += gx / gd * st; o.y += gy / gd * st; o.face = gx < 0 ? 'left' : 'right'; o.moving = true; }
      }
      mapDots[i].hidden = o.scene !== 'village';
      if (o.scene !== scene) { o.el.hidden = true; return; }
      o.el.hidden = false;
      if (o.goal) { if (o.arrived) o.moving = false; draw(o); return; }""")
rep("say(o, pick(o.scene === 'subway' ? SUB_BUBBLES : BUBBLES));", "say(o, pick(o.scene === 'subway' ? SUB_BUBBLES : o.scene === 'cafe' ? CAFE_BUBBLES : BUBBLES));")
rep("""    nearP = free && close.length ? close[0][0] : null;""", """    nearP = free && close.length ? close[0][0] : null;
    tickPromise(free);
    maybeOffer(free);""")

# pickTarget: 둘만의 자리 피하기
rep("""      if (!blockedIn(o.scene, x, y)) { o.tx = x; o.ty = y; return; }""", """      const nearRoom = room && o.scene === 'cafe' && Math.hypot(x - SPOTS[room.spot].x, y - SPOTS[room.spot].y) < 120;
      if (!blockedIn(o.scene, x, y) && !nearRoom) { o.tx = x; o.ty = y; return; }""")

# ---------- 장면 전환 ----------
rep("""    setTimeout(() => {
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
    }, 450);""", """    setTimeout(() => {
      const prev = scene;
      scene = next;
      $('#scene-village').hidden = next !== 'village';
      $('#scene-subway').hidden = next !== 'subway';
      $('#scene-cafe').hidden = next !== 'cafe';
      $('#minimapCard').hidden = next !== 'village';
      [me.x, me.y] = next === 'village' && prev === 'cafe' ? [890, 240] : SPAWN[next];
      me.face = 'right';
      const n = others.filter(o => o.scene === next).length + 1;
      $('#peopleText').textContent = next === 'subway' ? `승객 ${n}명이 타고 있어요` : next === 'cafe' ? `손님 ${n}명이 있어요` : `마을 주민 ${n}명이 있어요`;
      $('#slot7Label').textContent = $('#quick7').textContent = next === 'subway' ? '내리기' : '지하철';
      $('#slot8Label').textContent = $('#quick8').textContent = next === 'cafe' ? '나가기' : '카페';
      $('#fade').classList.remove('on');
      transit = false;
      if (next === 'subway') { toast('지하철을 탔어요. 이번 역은 설렘역이에요'); addChat('알림', '사랑방 2호선에 탔어요'); }
      else if (next === 'cafe') { toast('사랑방 카페에 들어왔어요'); addChat('알림', '사랑방 카페에 들어왔어요'); }
      else if (prev === 'cafe') { toast('카페에서 나왔어요'); addChat('알림', '카페에서 나왔어요'); }
      else { toast('사랑방 마을로 돌아왔어요'); addChat('알림', '설렘역에서 내렸어요'); }
    }, 450);""")
rep("""      else if (kind === 'door') { tone(659.3, t, 0.3, 0.14); tone(523.3, t + 0.25, 0.4, 0.14); }""", """      else if (kind === 'door') { tone(659.3, t, 0.3, 0.14); tone(523.3, t + 0.25, 0.4, 0.14); }
      else if (kind === 'sad') { tone(523.3, t, 0.4, 0.12, 'triangle'); tone(440, t + 0.35, 0.4, 0.12, 'triangle'); tone(349.2, t + 0.7, 0.9, 0.12, 'triangle'); }""")

# ---------- 창 (부드러운 배경 · 둘만의 자리 닫기) ----------
rep("""  function openModal(html, wide = false, dark = false) {
    clearKeys();""", """  function openModal(html, wide = false, dark = false, soft = false) {
    clearKeys();
    delete panel.dataset.room;
    modal.classList.toggle('soft', soft);""")
rep("""  function closeModal() {
    modal.hidden = true;
    panel.innerHTML = '';""", """  function closeModal() {
    const wasRoom = panel.dataset.room;
    delete panel.dataset.room;
    modal.hidden = true;
    modal.classList.remove('soft');
    panel.innerHTML = '';
    if (wasRoom && room) endRoom();""")

# ---------- 고백 창에 카페 약속 ----------
rep("""님에게 마음을 전해요`, HEART(40, 'a-beat'))}""", """님에게 마음을 전해요`, HEART(40, 'a-beat'))}
      <div class="reward" style="flex-direction:column;align-items:stretch;gap:10px;background:var(--lemon)">
        <span><b>카페 약속 잡기</b> · 둘만 이야기할 수 있는 조용한 자리로 불러요. 상대가 수락하면 2분 안에 만나야 해요.</span>
        <div class="chips">${Object.entries(SPOTS).map(([k, v]) => `<button type="button" class="chip line" data-spot="${k}" ${promise ? 'disabled' : ''}>${v.name}로 와 주세요</button>`).join('')}</div>
        ${promise ? `<span class="small">이미 ${esc(promise.p.name)}님과 약속이 있어요</span>` : ''}
      </div>""")
rep("""    $$('[data-line]', panel).forEach(b => b.addEventListener('click', () => confess(p, b.dataset.line)));""", """    $$('[data-line]', panel).forEach(b => b.addEventListener('click', () => confess(p, b.dataset.line)));
    $$('[data-spot]', panel).forEach(b => b.addEventListener('click', () => requestPromise(p, b.dataset.spot)));""")

# ---------- 카페 · 약속 로직 ----------
rep("""  /* ---------- 의견 게시판 ---------- */""", """  /* ---------- 카페 약속 · 둘만의 자리 ---------- */
  const CAFE_BUBBLES = ['라떼 맛있다', '창가 자리 좋네요', '♥', '누구 기다려요?', '여기 조용해서 좋아요'];
  const ROOM_QUICK = ['오늘 하루 어땠어요?', '와 줘서 고마워요', '여기 자주 와요?', '사실 조금 떨려요'];
  const ROOM_REPLIES = ['저도 그렇게 생각해요', '여기 커피 진짜 맛있네요', 'ㅎㅎ 와 줘서 고마워요', '사실 저도 조금 떨려요', '다음에도 또 와요!', '이야기하니까 마음이 편해요', '그 얘기 더 해 줘요'];
  const ICON_CUP = '<svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#2B2A33" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" fill="#FFF1DC"/><path d="M17 11h1.5a2.5 2.5 0 0 1 0 5H17"/><path d="M8 3v3M12 3v3"/></svg>';
  const ICON_LOCK = '<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#2B2A33" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="10" width="14" height="10" rx="2" fill="#FFD27A"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>';
  const BROKEN = s => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><g transform="translate(-1 0) rotate(-8 12 12)"><path d="M12 6A5.5 5.5 0 0 0 2.5 12c2.5 4.5 9.5 9 9.5 9l-1.5-4 2-3-2-3z" fill="#B8B6C0" stroke="#2B2A33" stroke-width="1.4" stroke-linejoin="round"/></g><g transform="translate(1 0) rotate(8 12 12)"><path d="M12 6a5.5 5.5 0 0 1 9.5 6c-2.5 4.5-9.5 9-9.5 9l-1.5-4 2-3-2-3z" fill="#B8B6C0" stroke="#2B2A33" stroke-width="1.4" stroke-linejoin="round"/></g></svg>`;
  let promise = null, room = null, lastOffer = performance.now();

  function enterCafe() { say(me, '커피 한 잔 하러 가요', 1500); setScene('cafe'); }
  function sitSpot(k) {
    if (promise && promise.spot === k) toast(promise.p.arrived ? `${promise.p.name}님이 기다리고 있어요` : `여기서 ${promise.p.name}님을 기다려요`);
    else toast('약속한 사람과 둘이 앉는 자리예요. 사람 옆에서 Space를 눌러 약속을 잡아 보세요');
  }
  function bumpStood() {
    const d = todayStr();
    if (!state.stood || state.stood.day !== d) state.stood = { day: d, count: 0 };
    state.stood.count++; save();
    return state.stood.count;
  }
  function sendHome(p) {
    p.goal = null; p.arrived = false; p.scene = p.home;
    pickTarget(p); p.x = p.tx; p.y = p.ty; pickTarget(p); p.wait = 1;
  }
  function makePromise(p, spotKey, willCome) {
    promise = { p, spot: spotKey, deadline: performance.now() + 120000, willCome };
    toast(`${p.name}님과 ${SPOTS[spotKey].name}에서 만나기로 했어요. 2분 안에 카페로 가요`);
    addChat('알림', `${p.name}님과 카페 약속 (${SPOTS[spotKey].name})`);
    if (!willCome) return;
    promise.timer = setTimeout(() => {
      if (!promise || promise.p !== p) return;
      p.scene = 'cafe'; p.x = 560; p.y = 580; p.goal = SPOTS[spotKey].b; p.arrived = false; p.wait = 0;
    }, 12000 + Math.random() * 25000);
  }
  function requestPromise(p, spotKey) {
    closeModal();
    if (promise) { toast(`이미 ${promise.p.name}님과 약속이 있어요`); return; }
    p.wait = Math.max(p.wait, 5);
    say(me, `${SPOTS[spotKey].name}로 와 줄래요?`, 2500);
    setTimeout(() => {
      say(p, '음…', 1200);
      setTimeout(() => {
        if (promise) return;
        if (Math.random() < 0.7) {
          makePromise(p, spotKey, Math.random() < 0.75);
          say(p, '좋아요! 거기서 봐요', 3000); sound('chime'); burstHearts(p.x, p.y - SIZE[p.lv]);
        } else { say(p, '미안해요, 오늘은 어려워요 ㅠ', 3000); rejected(); }
      }, 1300);
    }, 900);
  }
  function rejected() {
    const n = bumpStood();
    sound('sad');
    floaty(me.x, me.y - SIZE[me.lv] - 20, BROKEN(36), 'h');
    toast(n >= 2 ? `약속이 거절됐어요… 오늘 벌써 ${n}번째예요` : '약속이 거절됐어요…');
    setTimeout(() => say(me, pick(['괜찮아요…', '하하… 네', 'ㅠ']), 2200), 1500);
  }
  function maybeOffer(free) {
    if (!free || promise || room || performance.now() - lastOffer < 75000) return;
    const cands = others.filter(o => o.scene === scene && !o.goal);
    if (!cands.length) return;
    lastOffer = performance.now();
    const p = pick(cands), spotKey = pick(Object.keys(SPOTS));
    p.wait = 6; say(p, '저기요…', 2000);
    setTimeout(() => { if (modal.hidden && !promise && !room && !transit) openOffer(p, spotKey); }, 1200);
  }
  function openOffer(p, spotKey) {
    openModal(`${head('카페 약속 신청', `${esc(p.name)}님이 둘이서 이야기하고 싶대요`, ICON_CUP)}
      <div class="reply" style="background:var(--rose-soft);font-size:16px">"카페 ${esc(SPOTS[spotKey].name)}로 와 주세요. 기다릴게요!"</div>
      <p class="small" style="margin:0">수락하면 2분 안에 카페 ${esc(SPOTS[spotKey].name)}로 가야 해요. 둘이 만나면 다른 사람은 들을 수 없는 조용한 자리가 열려요.</p>
      <div class="actions"><button type="button" class="btn" id="offerNo">다음에요</button><button type="button" class="btn primary" id="offerYes">좋아요, 갈게요</button></div>`);
    $('#offerYes', panel).addEventListener('click', () => { closeModal(); makePromise(p, spotKey, Math.random() < 0.9); say(p, '꼭 와요!', 2500); sound('chime'); burstHearts(p.x, p.y - SIZE[p.lv]); });
    $('#offerNo', panel).addEventListener('click', () => { closeModal(); say(p, '아쉽다… ㅠ', 2500); toast(`${p.name}님의 약속을 거절했어요`); });
  }
  function tickPromise(free) {
    const bar = $('#promiseBar');
    if (!promise || room) { bar.hidden = true; return; }
    const p = promise.p, sp = SPOTS[promise.spot];
    const left = Math.max(0, promise.deadline - performance.now());
    const mm = Math.floor(left / 60000), ss = String(Math.floor(left / 1000) % 60).padStart(2, '0');
    bar.hidden = false;
    bar.querySelector('span').textContent = p.arrived ? `${p.name}님이 ${sp.name}에서 기다리고 있어요 · ${mm}:${ss}` : `${p.name}님과 ${sp.name} 약속 · ${mm}:${ss} 남음`;
    const atSpot = scene === 'cafe' && Math.hypot(me.x - sp.x, me.y - sp.y) < 85;
    if (atSpot && p.arrived && p.scene === 'cafe' && free) { startRoom(); return; }
    if (left <= 0) { if (p.arrived) partnerLeft(); else lonely(); return; }
    if (atSpot && !p.arrived) {
      promise.waitT = (promise.waitT || 0) + 1;
      if (promise.waitT % 480 === 60) say(me, pick(['언제 오지…', '두근두근', '조금 일찍 왔나?', '…']), 2000);
    }
  }
  function startRoom() {
    const p = promise.p, sp = SPOTS[promise.spot];
    clearTimeout(promise.timer);
    room = { p, spot: promise.spot, log: [] };
    [me.x, me.y] = sp.a; me.face = 'right'; me.moving = false;
    [p.x, p.y] = sp.b; p.face = 'left'; p.arrived = true;
    const shade = $('#roomShade');
    shade.style.setProperty('--cx', sp.x + 'px'); shade.style.setProperty('--cy', (sp.y - 20) + 'px');
    shade.hidden = false;
    const lock = document.createElement('div');
    lock.className = 'room-lock'; lock.id = 'roomLock';
    lock.style.left = sp.x + 'px'; lock.style.top = (sp.y - 140) + 'px';
    lock.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2B2A33" stroke-width="2" aria-hidden="true"><rect x="5" y="10" width="14" height="10" rx="2" fill="#FFD27A"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>둘만의 자리';
    world.appendChild(lock);
    sound('chime'); bigHeart(sp.x, sp.y - 120); burstHearts(sp.x, sp.y - 70);
    addChat('알림', `${p.name}님과 ${sp.name}에서 만났어요`);
    setTimeout(openRoomChat, 900);
  }
  function openRoomChat() {
    if (!room) return;
    const p = room.p, sp = SPOTS[room.spot];
    openModal(`${head('둘만의 자리', `${esc(p.name)}님과 ${esc(sp.name)} · 다른 사람은 이 대화를 볼 수 없어요`, ICON_LOCK)}
      <div id="roomLog" style="display:flex;flex-direction:column;gap:8px;max-height:240px;overflow:auto;padding:4px"></div>
      <div class="chips">${ROOM_QUICK.map(q => `<button type="button" class="chip line" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><input id="roomInput" class="fb-input" style="flex:1;min-width:180px" type="text" maxlength="60" autocomplete="off" placeholder="둘만 볼 수 있는 이야기를 적어요"><button type="button" class="btn primary" id="roomSend">보내기</button></div>
      <div class="actions"><button type="button" class="btn" id="roomLeave">자리에서 일어나기</button></div>`, false, false, true);
    panel.dataset.room = '1';
    renderRoomLog();
    const input = $('#roomInput', panel);
    const send = t => { t = t.trim(); if (!t) return; roomSay(t); input.value = ''; input.focus(); };
    $$('[data-q]', panel).forEach(b => b.addEventListener('click', () => send(b.dataset.q)));
    $('#roomSend', panel).addEventListener('click', () => send(input.value));
    input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); send(input.value); } });
    $('#roomLeave', panel).addEventListener('click', closeModal);
    if (!room.log.length) setTimeout(() => roomReply(pick(['진짜 와 줬네요 ㅎㅎ', '와 줘서 고마워요!'])), 700);
  }
  function renderRoomLog() {
    const box = $('#roomLog', panel);
    if (!box || !room) return;
    box.innerHTML = room.log.length ? room.log.map(m => `<div class="msg ${m.me ? 'me' : 'you'}">${esc(m.text)}</div>`).join('') : '<p class="small" style="margin:0;text-align:center">조용한 카페 자리예요. 먼저 말을 걸어 보세요.</p>';
    box.scrollTop = box.scrollHeight;
  }
  function roomSay(text) {
    if (!room) return;
    room.log.push({ me: true, text });
    say(me, '…', 900);
    renderRoomLog();
    setTimeout(() => roomReply(pick(ROOM_REPLIES)), 1300);
  }
  function roomReply(text) {
    if (!room) return;
    room.log.push({ me: false, text });
    say(room.p, '…', 900);
    renderRoomLog();
  }
  function endRoom() {
    const r = room;
    room = null; promise = null;
    $('#roomShade').hidden = true;
    const lock = $('#roomLock'); if (lock) lock.remove();
    say(me, '오늘 즐거웠어요!', 2500);
    setTimeout(() => say(r.p, '저도요! 또 봐요 ♥', 2500), 700);
    setTimeout(() => sendHome(r.p), 3500);
    toast(`${r.p.name}님과 둘만의 대화를 마쳤어요`);
    gainLove(3, '약속을 지켜서');
  }
  function partnerLeft() {
    const p = promise.p, sp = SPOTS[promise.spot];
    promise = null;
    if (scene === 'cafe') say(p, '…안 오시나 봐요', 3000);
    sound('sad');
    toast(`약속에 가지 않아서 ${p.name}님이 쓸쓸하게 돌아갔어요`);
    addChat('알림', `${p.name}님이 ${sp.name}에서 기다리다 돌아갔어요`);
    setTimeout(() => sendHome(p), 3000);
  }
  function lonely() {
    const p = promise.p, sp = SPOTS[promise.spot];
    clearTimeout(promise.timer);
    promise = null;
    const n = bumpStood();
    stage.classList.add('lonely');
    sound('sad');
    say(me, '…', 2000);
    setTimeout(() => say(me, 'ㅠㅠ', 2500), 2000);
    floaty(me.x, me.y - SIZE[me.lv] - 20, BROKEN(40), 'h');
    addChat('알림', `${p.name}님이 ${sp.name}에 오지 않았어요…`);
    setTimeout(() => showLonely(p, n), 1800);
    setTimeout(() => stage.classList.remove('lonely'), 12000);
  }
  function showLonely(p, n) {
    const line = n === 1 ? '괜찮아요. 오늘은 혼자 커피를 마셔요.' : n === 2 ? '오늘 벌써 두 번째예요… 커피가 식어 가요.' : '또 차였어요… 그래도 사랑방은 당신 편이에요.';
    openModal(`<span style="font-size:13px;color:var(--honey);font-weight:700">약속 시간이 지났어요</span>
      <div class="lvstage"><div class="a-grow">${BROKEN(120)}</div></div>
      <h2 style="margin:0;font-family:var(--display);font-weight:400;font-size:28px">${esc(p.name)}님이 오지 않았어요</h2>
      <p style="margin:0;color:#E4E2EA">${line}</p>
      <p class="small" style="margin:0;color:#C9C7D1">오늘 바람맞은 횟수 ${n}번</p>
      <div class="actions" style="width:100%"><button type="button" class="btn honey" id="coldCoffee">식은 커피 마시기</button></div>`, false, true);
    $('#coldCoffee', panel).addEventListener('click', () => {
      closeModal();
      stage.classList.remove('lonely');
      say(me, '다음엔 오겠지!', 2500);
      gainLove(1, '씩씩하게 기다려서');
    });
  }

  /* ---------- 의견 게시판 ---------- */""")

open(p, 'w').write(s)
js = re.search(r'<script>(.*)</script>', s, re.S).group(1)
open(p + '.check.js', 'w').write(js)
print('patched')
