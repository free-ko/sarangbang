import sys
p = sys.argv[1]
s = open(p).read()
def rep(old, new, count=1):
    global s
    n = s.count(old)
    assert n == count, (n, old[:90])
    s = s.replace(old, new)

# ---------- CSS ----------
rep(".hotbar{display:flex;gap:8px;", ".hotbar{display:flex;gap:6px;")
rep(".slot{position:relative;width:64px;", ".slot{position:relative;width:60px;")
rep("@keyframes rain{", """.cine-screen{position:absolute;left:330px;top:64px;width:560px;height:264px;box-sizing:border-box;overflow:hidden;background:#15141B;border:6px solid #2B2A33;border-radius:10px;box-shadow:0 0 0 4px #4A3B5C,0 0 60px rgba(255,236,190,.25);color:#FFF8EE;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:0 24px;text-align:center}
.cine-film{position:absolute;inset:0;background:radial-gradient(circle at 30% 40%,#E8607A 0 14%,transparent 36%),radial-gradient(circle at 70% 60%,#6C8FD9 0 14%,transparent 36%),radial-gradient(circle at 50% 28%,#FFD27A 0 8%,transparent 26%),#2A2340;background-size:180% 180%;animation:film 5s ease-in-out infinite alternate}
.cine-screen.paused .cine-film{animation-play-state:paused;filter:brightness(.55)}
.cine-tag{position:absolute;left:10px;top:10px;padding:2px 8px;background:#E2574C;color:#FFFFFF;border-radius:6px;font-size:12px;font-weight:700}
.cine-bar{position:absolute;left:0;right:0;bottom:0;display:flex;align-items:center;gap:8px;padding:8px 12px;background:rgba(20,20,28,.72);font-size:13px;text-align:left}
.cine-bar .grow{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.beam{position:absolute;left:330px;top:322px;width:560px;height:330px;pointer-events:none;z-index:2000;clip-path:polygon(0 0,100% 0,54% 100%,46% 100%);background:linear-gradient(to top,rgba(255,240,200,.24),rgba(255,240,200,.03));opacity:0;transition:opacity .8s}
.beam.on{opacity:1}
.cine-seat{position:absolute;width:44px;height:30px;box-sizing:border-box;background:#C8405E;border:2.5px solid #2B2A33;border-radius:10px 10px 4px 4px}
.cine-seat.couple{width:100px;background:#F2A3B9}
@keyframes film{0%{background-position:0% 0%}100%{background-position:100% 100%}}
@keyframes rain{""")

# ---------- 마을: 영화관 건물 ----------
rep("""      <!-- 지하철역 -->""", """      <!-- 사랑방 영화관 -->
      <svg class="abs" style="left:316px;top:282px;z-index:398" width="130" height="118" viewBox="0 0 130 118" aria-hidden="true">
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
      </svg>

      <!-- 지하철역 -->""")
rep("""          <div class="abs" style="left:27%;top:60%;""", """          <div class="abs" style="left:25%;top:36%;width:9%;height:13%;background:#4A3B5C;border:1.5px solid var(--ink);border-radius:3px"></div>
          <div class="abs" style="left:27%;top:60%;""")

# ---------- 영화관 장면 ----------
def seats(y, couple_x=None):
    out = []
    xs = list(range(150, 520, 52)) + list(range(600, 965, 52))
    for x in xs:
        if couple_x is not None and couple_x - 2 <= x < couple_x + 100:
            continue
        out.append(f'<div class="cine-seat" style="left:{x}px;top:{y - 30}px;z-index:{y}"></div>')
    if couple_x is not None:
        out.append(f'<div class="cine-seat couple" style="left:{couple_x}px;top:{y - 30}px;z-index:{y}"></div>')
    return '\n        '.join(out)

rep("""      <div class="room-shade" id="roomShade" hidden></div>""", """      <!-- 영화관 안 -->
      <div class="scene" id="scene-cinema" hidden>
        <div class="abs" style="left:0;top:0;width:1280px;height:800px;background:#2E2640"></div>
        <div class="abs" style="left:0;top:340px;width:1280px;height:300px;background:repeating-linear-gradient(90deg,#5A2F45 0 40px,#55293F 40px 80px)"></div>
        <div class="abs" style="left:0;top:330px;width:1280px;height:18px;box-sizing:border-box;background:#9A6B45;border-top:3px solid #2B2A33;border-bottom:3px solid #2B2A33"></div>
        <div class="abs" style="left:0;top:640px;width:1280px;height:160px;box-sizing:border-box;background:#2E2640;border-top:3px solid #2B2A33"></div>
        <div class="abs" style="left:270px;top:40px;width:70px;height:296px;background:repeating-linear-gradient(90deg,#C8405E 0 14px,#A8324E 14px 18px);border:3px solid #2B2A33;border-radius:0 0 30px 6px"></div>
        <div class="abs" style="left:880px;top:40px;width:70px;height:296px;background:repeating-linear-gradient(90deg,#C8405E 0 14px,#A8324E 14px 18px);border:3px solid #2B2A33;border-radius:0 0 6px 30px"></div>
        <div class="abs" style="left:260px;top:30px;width:700px;height:24px;box-sizing:border-box;background:#A8324E;border:3px solid #2B2A33;border-radius:6px"></div>
        <div class="cine-screen" id="cineScreen"></div>
        <svg class="abs" style="left:120px;top:206px" width="150" height="130" viewBox="0 0 150 130" aria-hidden="true">
          <rect x="4" y="70" width="142" height="56" rx="6" fill="#FFD27A" stroke="#2B2A33" stroke-width="3"/>
          <path d="M4 86h142" stroke="#2B2A33" stroke-width="2.5"/>
          <rect x="30" y="10" width="56" height="60" rx="4" fill="#CFE3FA" fill-opacity=".7" stroke="#2B2A33" stroke-width="3"/>
          <circle cx="44" cy="54" r="7" fill="#FFF8EE" stroke="#2B2A33" stroke-width="1.5"/><circle cx="58" cy="58" r="7" fill="#FFF8EE" stroke="#2B2A33" stroke-width="1.5"/><circle cx="72" cy="52" r="7" fill="#FFF8EE" stroke="#2B2A33" stroke-width="1.5"/><circle cx="52" cy="44" r="6" fill="#FFF8EE" stroke="#2B2A33" stroke-width="1.5"/><circle cx="66" cy="40" r="6" fill="#FFF8EE" stroke="#2B2A33" stroke-width="1.5"/>
          <path d="M100 70 l4-26 h22 l4 26 z" fill="#FFFFFF" stroke="#2B2A33" stroke-width="2.5"/>
          <path d="M108 44 v26 M122 44 v26" stroke="#E2574C" stroke-width="4"/>
          <circle cx="108" cy="40" r="6" fill="#FFF8EE" stroke="#2B2A33" stroke-width="1.5"/><circle cx="118" cy="37" r="6" fill="#FFF8EE" stroke="#2B2A33" stroke-width="1.5"/>
        </svg>
        <div class="abs" style="left:146px;top:176px;padding:2px 10px;background:#2B2A33;color:#FFD27A;border-radius:8px;font-family:var(--display);font-size:14px">팝콘</div>
        """ + seats(440) + """
        """ + seats(510, couple_x=600) + """
        """ + seats(575) + """
        <div class="abs" style="left:610px;top:514px;z-index:511;padding:0 8px;background:var(--paper);border:2px solid var(--ink);border-radius:999px;font-size:11px;white-space:nowrap">커플석</div>
        <div class="beam" id="cineBeam"></div>
        <div class="abs" style="left:516px;top:604px;width:88px;height:24px;box-sizing:border-box;background:#7DBB6A;border:2.5px solid #2B2A33;border-radius:6px"></div>
        <div class="abs" style="left:520px;top:638px;padding:2px 8px;background:var(--leaf);color:#FFFFFF;border-radius:6px;font-size:12px;font-weight:700">나가는 문</div>
      </div>
      <div class="room-shade" id="roomShade" hidden></div>""")

# 핫바 9 · 채팅 폭 · 휴대폰
rep('<div class="hud hud-opt chat" style="left:24px;bottom:20px;width:310px;', '<div class="hud hud-opt chat" style="left:24px;bottom:20px;width:300px;')
rep('<div class="hud hotbar" style="left:50%;bottom:20px;margin-left:-295px">', '<div class="hud hotbar" style="left:50%;bottom:20px;margin-left:-305px">')
rep("""<span id="slot8Label">카페</span></button>
      </div>""", """<span id="slot8Label">카페</span></button>
        <button type="button" class="slot" data-act="9" aria-label="영화관 들어가고 나가기, 단축키 9"><span class="num">9</span><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2B2A33" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="6" width="18" height="13" rx="2" fill="#4A3B5C"/><path d="M10 10l5 2.5-5 2.5z" fill="#FFD27A" stroke="#FFD27A"/><path d="M7 3l3 3M17 3l-3 3"/></svg><span id="slot9Label">영화관</span></button>
      </div>""")
rep("""      <button type="button" class="btn small" data-act="8" id="quick8">카페</button>""", """      <button type="button" class="btn small" data-act="8" id="quick8">카페</button>
      <button type="button" class="btn small" data-act="9" id="quick9">영화관</button>""")

# ---------- 주민 ----------
rep("""    { name: '혼자 온 곰', x: 660, y: 560, lv: 3, color: '#9A6B45', scene: 'cafe' },""", """    { name: '혼자 온 곰', x: 660, y: 560, lv: 3, color: '#9A6B45', scene: 'cafe' },
    { name: '팝콘 든 햄스터', x: 300, y: 470, lv: 2, color: '#E8A33D', scene: 'cinema' },
    { name: '눈물 많은 강아지', x: 820, y: 545, lv: 3, color: '#A9C7E8', scene: 'cinema' },""")

# ---------- 장면 · 장소 ----------
rep("""  const SPAWN = { village: [393, 594], subway: [340, 440], cafe: [560, 520] };""", """  SCENES.cinema = {
    bounds: { x1: 90, x2: 1000, y1: 380, y2: 600 },
    wander: [140, 960, 400, 590],
    obst: [],
  };
  SCENES.village.obst.push({ x1: 326, x2: 436, y1: 336, y2: 398 });
  const SPAWN = { village: [393, 594], subway: [340, 440], cafe: [560, 520], cinema: [560, 590] };
  const COUPLE = { x: 650, y: 510, a: [626, 516], b: [674, 516] };""")
rep("""    { id: 'cafeExit', scene: 'cafe', x: 560, y: 592, r: 60, label: '카페 나가기', open: () => setScene('village') },""", """    { id: 'cafeExit', scene: 'cafe', x: 560, y: 592, r: 60, label: '카페 나가기', open: () => setScene('village') },
    { id: 'cinema', scene: 'village', x: 381, y: 412, r: 50, label: '영화관 들어가기', open: () => enterCinema() },
    { id: 'cineScreen', scene: 'cinema', x: 600, y: 410, r: 120, label: '영화 같이 보기', open: () => openCinema() },
    { id: 'popcorn', scene: 'cinema', x: 200, y: 400, r: 80, label: '팝콘 사기', open: () => buyPopcorn() },
    { id: 'cinemaExit', scene: 'cinema', x: 560, y: 600, r: 50, label: '영화관 나가기', open: () => setScene('village') },""")
rep("if (['1', '2', '3', '4', '5', '6', '7', '8'].includes(e.key))", "if (['1', '2', '3', '4', '5', '6', '7', '8', '9'].includes(e.key))")
rep("""    if (k === '7') { if (scene === 'cafe') toast('카페에서 나간 뒤 지하철을 탈 수 있어요'); else goTo(scene === 'village' ? 'station' : 'exit1'); return; }
    if (k === '8') { if (scene === 'subway') toast('지하철에서 내린 뒤 카페에 갈 수 있어요'); else goTo(scene === 'village' ? 'cafe' : 'cafeExit'); return; }""",
"""    const outFirst = { subway: '지하철에서 내린', cafe: '카페에서 나간', cinema: '영화관에서 나간' }[scene];
    if (k === '7') { if (scene === 'cafe' || scene === 'cinema') toast(`${outFirst} 뒤 지하철을 탈 수 있어요`); else goTo(scene === 'village' ? 'station' : 'exit1'); return; }
    if (k === '8') { if (scene === 'subway' || scene === 'cinema') toast(`${outFirst} 뒤 카페에 갈 수 있어요`); else goTo(scene === 'village' ? 'cafe' : 'cafeExit'); return; }
    if (k === '9') { if (scene === 'subway' || scene === 'cafe') toast(`${outFirst} 뒤 영화관에 갈 수 있어요`); else goTo(scene === 'village' ? 'cinema' : 'cinemaExit'); return; }""")
rep("cafe: '카페', cafeExit: '카페 문' };", "cafe: '카페', cafeExit: '카페 문', cinema: '영화관', cinemaExit: '영화관 문' };")
rep("cafe: [890, 232], cafeExit: [560, 596] };", "cafe: [890, 232], cafeExit: [560, 596], cinema: [381, 416], cinemaExit: [560, 598] };")

# 반복: 데이트 상대 · 화면 시간 · 대사
rep("""      if (o.goal) { if (o.arrived) o.moving = false; draw(o); return; }""", """      if (date && date.p === o) {
        o.moving = false;
        o.talk -= dt;
        if (o.talk <= 0 && cinema.id && !cinema.paused) { say(o, pick(DATE_BUBBLES)); o.talk = 6 + Math.random() * 6; }
        draw(o); return;
      }
      if (o.goal) { if (o.arrived) o.moving = false; draw(o); return; }""")
rep("say(o, pick(o.scene === 'subway' ? SUB_BUBBLES : o.scene === 'cafe' ? CAFE_BUBBLES : BUBBLES));", "say(o, pick(o.scene === 'subway' ? SUB_BUBBLES : o.scene === 'cafe' ? CAFE_BUBBLES : o.scene === 'cinema' ? (cinema.id && !cinema.paused ? CINE_BUBBLES : CINE_IDLE) : BUBBLES));")
rep("""    tickPromise(free);
    maybeOffer(free);""", """    tickPromise(free);
    maybeOffer(free);
    if (scene === 'cinema') tickScreen();""")
rep("""      if (!blockedIn(o.scene, x, y) && !nearRoom) { o.tx = x; o.ty = y; return; }""", """      const nearDate = date && o.scene === 'cinema' && Math.hypot(x - COUPLE.x, y - COUPLE.y) < 110;
      if (!blockedIn(o.scene, x, y) && !nearRoom && !nearDate) { o.tx = x; o.ty = y; return; }""")
rep("    if (!free || promise || room || performance.now() - lastOffer < 75000) return;", "    if (!free || promise || room || date || performance.now() - lastOffer < 75000) return;")

# ---------- 장면 전환 ----------
rep("""      $('#scene-cafe').hidden = next !== 'cafe';""", """      $('#scene-cafe').hidden = next !== 'cafe';
      $('#scene-cinema').hidden = next !== 'cinema';""")
rep("""      [me.x, me.y] = next === 'village' && prev === 'cafe' ? [890, 240] : SPAWN[next];""", """      [me.x, me.y] = next === 'village' && prev === 'cafe' ? [890, 240] : next === 'village' && prev === 'cinema' ? [381, 424] : SPAWN[next];""")
rep("""next === 'cafe' ? `손님 ${n}명이 있어요` : `마을 주민 ${n}명이 있어요`;""", """next === 'cafe' ? `손님 ${n}명이 있어요` : next === 'cinema' ? `관객 ${n}명이 있어요` : `마을 주민 ${n}명이 있어요`;""")
rep("""      $('#slot8Label').textContent = $('#quick8').textContent = next === 'cafe' ? '나가기' : '카페';""", """      $('#slot8Label').textContent = $('#quick8').textContent = next === 'cafe' ? '나가기' : '카페';
      $('#slot9Label').textContent = $('#quick9').textContent = next === 'cinema' ? '나가기' : '영화관';
      if (next === 'cinema') renderScreen();""")
rep("""      else if (prev === 'cafe') { toast('카페에서 나왔어요'); addChat('알림', '카페에서 나왔어요'); }""", """      else if (next === 'cinema') { toast(date ? `${date.p.name}님과 영화관에 왔어요` : '사랑방 영화관에 들어왔어요'); addChat('알림', '사랑방 영화관에 들어왔어요'); }
      else if (prev === 'cafe') { toast('카페에서 나왔어요'); addChat('알림', '카페에서 나왔어요'); }
      else if (prev === 'cinema') { toast('영화관에서 나왔어요'); addChat('알림', '영화관에서 나왔어요'); }""")

# ---------- 창: 데이트 표시 ----------
rep("""    clearKeys();
    delete panel.dataset.room;""", """    clearKeys();
    delete panel.dataset.room;
    delete panel.dataset.date;""")
rep("""    const wasRoom = panel.dataset.room;
    delete panel.dataset.room;""", """    const wasRoom = panel.dataset.room, wasDate = panel.dataset.date;
    delete panel.dataset.room;
    delete panel.dataset.date;""")
rep("""    if (wasRoom && room) endRoom();""", """    if (wasRoom && room) endRoom();
    if (wasDate && date) endDate();""")

# ---------- 둘만의 자리: 영화 신청 ----------
rep("""      <div class="actions"><button type="button" class="btn" id="roomLeave">자리에서 일어나기</button></div>`, false, false, true);""", """      <div class="reward" id="movieAsk" style="flex-wrap:wrap;background:var(--lemon)" hidden><span style="flex:1;min-width:160px"><b>${esc(p.name)}님</b>이 영화 보러 가자고 해요</span><button type="button" class="btn small" id="movieNo">다음에요</button><button type="button" class="btn small primary" id="movieYes">좋아요, 가요!</button></div>
      <div class="actions"><button type="button" class="btn" id="roomLeave">자리에서 일어나기</button><button type="button" class="btn honey" id="roomMovie" ${room.movieAsked ? 'disabled' : ''}>영화 보러 갈래요?</button></div>`, false, false, true);""")
rep("""    $('#roomLeave', panel).addEventListener('click', closeModal);""", """    $('#roomLeave', panel).addEventListener('click', closeModal);
    $('#roomMovie', panel).addEventListener('click', askMovie);
    $('#movieYes', panel).addEventListener('click', () => answerMovie(true));
    $('#movieNo', panel).addEventListener('click', () => answerMovie(false));""")
rep("""    setTimeout(() => roomReply(pick(ROOM_REPLIES)), 1300);
  }""", """    setTimeout(() => {
      roomReply(pick(ROOM_REPLIES));
      if (room && !room.movieAsked && room.log.filter(m => m.me).length >= 3 && Math.random() < 0.4) setTimeout(partnerAskMovie, 1500);
    }, 1300);
  }""")

# ---------- 영화관 로직 ----------
rep("""  /* ---------- 의견 게시판 ---------- */""", """  /* ---------- 영화관 ---------- */
  const CINE_BUBBLES = ['이 장면 좋다', 'ㅋㅋㅋ', '쉿!', 'ㅠㅠ', '팝콘 먹을래요?', '♥', '와…'];
  const CINE_IDLE = ['누가 영상 좀 올려 줘요', '오늘 뭐 보지?', '팝콘 사 올까요?', '스크린 크다!'];
  const DATE_BUBBLES = ['같이 보니까 더 재밌어요', '♥', '팝콘 먹을래요?', 'ㅋㅋㅋ', '(두근두근)', '이 장면 우리 같다'];
  const CINE_REACT = ['♥ 설레요', 'ㅋㅋㅋ', 'ㅠㅠ 감동', '와…'];
  const ICON_FILM = '<svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#2B2A33" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="6" width="18" height="13" rx="2" fill="#4A3B5C"/><path d="M10 10l5 2.5-5 2.5z" fill="#FFD27A" stroke="#FFD27A"/><path d="M7 3l3 3M17 3l-3 3"/></svg>';
  const cinema = { id: null, startedAt: 0, pausedAt: 0, paused: false };
  let date = null;
  const ytId = u => { const m = String(u).trim().match(/(?:youtube\\.com\\/(?:watch\\?(?:.*&)?v=|embed\\/|shorts\\/|live\\/)|youtu\\.be\\/)([\\w-]{11})/); return m ? m[1] : null; };
  const cineSec = () => !cinema.id ? 0 : Math.max(0, ((cinema.paused ? cinema.pausedAt : performance.now()) - cinema.startedAt) / 1000);
  const mmss = t => `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(Math.floor(t) % 60).padStart(2, '0')}`;

  function enterCinema() { say(me, '영화 보러 가요', 1500); setScene('cinema'); }
  function renderScreen() {
    const sc = $('#cineScreen');
    sc.classList.toggle('paused', !!cinema.id && cinema.paused);
    $('#cineBeam').classList.toggle('on', !!cinema.id && !cinema.paused);
    if (!cinema.id) {
      sc.innerHTML = `${ICON_FILM}<div style="font-family:var(--display);font-size:22px">지금은 상영 중인 영상이 없어요</div><div style="font-size:14px;color:#C9C7D1">스크린 앞에서 Space를 누르고 유튜브 링크를 올려 보세요</div>`;
      return;
    }
    sc.innerHTML = `<div class="cine-film"></div>
      <span class="cine-tag">YouTube</span>
      ${cinema.paused ? '<svg style="position:relative" width="64" height="64" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="rgba(20,20,28,.6)"/><rect x="8" y="7" width="3" height="10" rx="1" fill="#FFF8EE"/><rect x="13" y="7" width="3" height="10" rx="1" fill="#FFF8EE"/></svg>' : ''}
      <div style="position:relative;font-size:13px;color:#E4E2EA">연습 버전이라 영상은 나오지 않아요</div>
      <div class="cine-bar"><span class="grow">${cinema.paused ? '일시정지' : '같이 보는 중'} · 영상 ${esc(cinema.id)}</span><span id="cineTime">${mmss(cineSec())}</span></div>`;
  }
  function tickScreen() {
    const t = $('#cineTime');
    if (t) t.textContent = mmss(cineSec());
    const m = $('#cineModalTime', panel);
    if (m) m.textContent = mmss(cineSec());
  }
  function cineReact(o) {
    const xs = others.filter(x => x.scene === 'cinema' && (!date || x === date.p));
    if (!xs.length) return;
    setTimeout(() => { const w = date ? date.p : pick(xs); say(w, pick(o)); }, 900 + Math.random() * 700);
  }
  function startMovie(id) {
    cinema.id = id; cinema.paused = false; cinema.startedAt = cinema.pausedAt = performance.now();
    renderScreen();
    sound('chime');
    toast('상영을 시작했어요. 영화관에 있는 모두가 같은 장면을 봐요');
    addChat('알림', '영화관에서 새 영상을 상영해요');
    cineReact(date ? ['좋아요! 이거 봐요 ♥', '오 이거 궁금했어요'] : ['오 이거 보고 싶었어요', '불 꺼 주세요!', '팝콘 준비 완료']);
  }
  function togglePause() {
    const now = performance.now();
    if (cinema.paused) { cinema.startedAt += now - cinema.pausedAt; cinema.paused = false; toast('다시 재생해요. 모두의 화면이 같이 움직여요'); }
    else { cinema.pausedAt = now; cinema.paused = true; toast('일시정지했어요. 모두의 화면이 같이 멈춰요'); cineReact(['앗 멈췄다', '화장실 다녀와요?']); }
    renderScreen();
  }
  function openCinema() {
    const n = others.filter(o => o.scene === 'cinema').length + 1;
    const d = date;
    const watchUrl = cinema.id ? `https://www.youtube.com/watch?v=${cinema.id}` : '';
    openModal(`${head(d ? '둘이서 영화 보기' : '사랑방 영화관', d ? `${esc(d.p.name)}님과 커플석에 나란히 앉았어요` : `관객 ${n}명이 같은 영상을 같은 시간으로 함께 봐요`, ICON_FILM)}
      <div class="reward" style="background:${cinema.id ? 'var(--lemon)' : 'var(--white)'}">${cinema.id ? `<span style="flex:1"><b>${cinema.paused ? '일시정지' : '상영 중'}</b> · 영상 ${esc(cinema.id)}</span><b id="cineModalTime">${mmss(cineSec())}</b>` : '<span>아직 상영 중인 영상이 없어요. 유튜브 링크를 올리면 바로 상영해요.</span>'}</div>
      <label for="cineUrl" style="font-weight:700;font-size:14px">${cinema.id ? '다른 영상으로 바꾸기' : '유튜브 링크'}</label>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><input id="cineUrl" class="fb-input" style="flex:1;min-width:200px" type="url" inputmode="url" autocomplete="off" placeholder="https://youtu.be/..."><button type="button" class="btn primary" id="cinePlay">상영하기</button></div>
      <p id="cineErr" class="small" role="alert" style="margin:0;color:var(--rose-dark)" hidden>유튜브 영상 링크가 아니에요. youtube.com/watch?v=… 이나 youtu.be/… 링크를 붙여 넣어 주세요.</p>
      ${cinema.id ? `<div class="chips"><button type="button" class="btn small" id="cinePause">${cinema.paused ? '다시 재생' : '일시정지'}</button><button type="button" class="btn small" id="cineRestart">처음부터</button><a class="btn small" href="${watchUrl}" target="_blank" rel="noopener noreferrer">유튜브에서 열기</a></div>
      <div class="chips">${CINE_REACT.map(r => `<button type="button" class="chip" data-react="${esc(r)}">${esc(r)}</button>`).join('')}</div>` : ''}
      <p class="small" style="margin:0">연습 버전에서는 영상이 나오지 않아요. 실제 버전에서는 이 스크린에 유튜브 영상이 나오고, 누가 재생하거나 멈추면 영화관에 있는 모두에게 똑같이 적용돼요.</p>
      <div class="actions"><button type="button" class="btn" data-close-now>${d ? '영화 다 봤어요' : '스크린에서 물러나기'}</button></div>`, false, false, true);
    if (d) panel.dataset.date = '1';
    const input = $('#cineUrl', panel);
    const play = () => {
      const id = ytId(input.value);
      if (!id) { $('#cineErr', panel).hidden = false; input.focus(); return; }
      startMovie(id); openCinema();
    };
    $('#cinePlay', panel).addEventListener('click', play);
    input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); play(); } });
    input.addEventListener('input', () => { $('#cineErr', panel).hidden = true; });
    if (!cinema.id) { input.focus(); if (d) cineReact(['어떤 거 볼까요?', '보고 싶은 거 골라 줘요!']); return; }
    $('#cinePause', panel).addEventListener('click', () => { togglePause(); openCinema(); });
    $('#cineRestart', panel).addEventListener('click', () => { cinema.startedAt = cinema.pausedAt = performance.now(); renderScreen(); toast('처음부터 다시 봐요'); openCinema(); });
    $$('[data-react]', panel).forEach(b => b.addEventListener('click', () => {
      const r = b.dataset.react;
      say(me, r, 2000);
      floaty(560 + Math.random() * 100, 300, r.startsWith('♥') ? HEART(30) : esc(r), r.startsWith('♥') ? 'h' : '');
      if (Math.random() < 0.6) cineReact(r.startsWith('♥') ? ['♥', '(두근)'] : [r]);
    }));
  }
  function buyPopcorn() {
    say(me, '팝콘 하나 주세요!', 1800);
    sound('pop');
    setTimeout(() => { floaty(me.x, me.y - SIZE[me.lv] - 20, '팝콘 냠냠'); if (date) say(date.p, '같이 먹어요 ♥', 2000); }, 700);
  }

  /* 카페 둘만의 자리 → 영화 */
  function askMovie() {
    if (!room || room.movieAsked) return;
    room.movieAsked = true;
    const btn = $('#roomMovie', panel); if (btn) btn.disabled = true;
    room.log.push({ me: true, text: '우리 영화 보러 갈래요?' });
    say(me, '영화 보러 갈래요?', 2000);
    renderRoomLog();
    setTimeout(() => {
      if (!room) return;
      if (Math.random() < 0.8) { roomReply(pick(['좋아요! 같이 가요 ♥', '팝콘은 제가 살게요!'])); sound('chime'); setTimeout(goMovie, 1400); }
      else roomReply(pick(['오늘은 여기서 이야기만 해요 ㅎㅎ', '다음에 꼭 같이 가요!']));
    }, 1300);
  }
  function partnerAskMovie() {
    if (!room || room.movieAsked) return;
    room.movieAsked = true;
    roomReply('우리 영화 보러 갈래요?');
    const box = $('#movieAsk', panel), btn = $('#roomMovie', panel);
    if (box) box.hidden = false;
    if (btn) btn.disabled = true;
    sound('chime');
  }
  function answerMovie(yes) {
    if (!room) return;
    $('#movieAsk', panel).hidden = true;
    room.log.push({ me: true, text: yes ? '좋아요, 가요!' : '다음에 같이 가요!' });
    renderRoomLog();
    if (yes) setTimeout(goMovie, 900);
    else setTimeout(() => roomReply('알겠어요 ㅎㅎ 다음에 꼭이요'), 1000);
  }
  function goMovie() {
    if (!room) return;
    const r = room;
    room = null; promise = null;
    delete panel.dataset.room;
    closeModal();
    $('#roomShade').hidden = true;
    const lock = $('#roomLock'); if (lock) lock.remove();
    date = { p: r.p };
    r.p.goal = null; r.p.arrived = false; r.p.moving = false; r.p.scene = 'cinema';
    say(me, '영화 보러 가요!', 1500);
    setScene('cinema');
    setTimeout(() => {
      if (!date) return;
      [me.x, me.y] = COUPLE.a; me.face = 'right'; me.moving = false;
      [date.p.x, date.p.y] = COUPLE.b; date.p.face = 'left';
      draw(me); draw(date.p);
      bigHeart(COUPLE.x, COUPLE.y - 110); burstHearts(COUPLE.x, COUPLE.y - 70);
      addChat('알림', `${date.p.name}님과 영화관 커플석에 앉았어요`);
      openCinema();
    }, 800);
  }
  function endDate() {
    const d = date;
    date = null;
    say(me, '오늘 영화 재밌었어요!', 2500);
    setTimeout(() => say(d.p, '저도요! 다음에 또 봐요 ♥', 2500), 700);
    setTimeout(() => sendHome(d.p), 3500);
    toast(`${d.p.name}님과 영화를 다 봤어요`);
    gainLove(5, '약속을 지키고 영화까지 같이 봐서');
  }

  /* ---------- 의견 게시판 ---------- */""")

open(p, 'w').write(s)
print('ok')
