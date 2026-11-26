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

# ---------- 같이 다니는 상대는 부딪히거나 고백 대상이 되지 않게 ----------
rep("const hit = others.find(o => o.scene === scene && dist(o, nx, ny) < 34", "const hit = others.find(o => o.scene === scene && !(date && date.p === o) && dist(o, nx, ny) < 34")
rep("const close = others.filter(o => o.scene === scene).map(", "const close = others.filter(o => o.scene === scene && !(date && date.p === o)).map(")

# ---------- 반복: 산책이면 내 옆을 따라와요 ----------
rep("""      if (date && date.p === o) {
        o.moving = false;
        o.talk -= dt;
        if (o.talk <= 0 && cinema.id && !cinema.paused) { say(o, pick(DATE_BUBBLES)); o.talk = 6 + Math.random() * 6; }
        draw(o); return;
      }""", """      if (date && date.p === o) {
        if (date.kind === 'walk') {
          const fx = me.x + (me.face === 'left' ? 48 : -48) - o.x, fy = me.y + 6 - o.y, fd = Math.hypot(fx, fy);
          if (fd > 8) { const st = Math.min(SPEED * 0.95 * dt, fd); o.x += fx / fd * st; o.y += fy / fd * st; o.face = fx < 0 ? 'left' : 'right'; o.moving = true; }
          else { o.moving = false; o.face = me.face; }
        } else o.moving = false;
        o.talk -= dt;
        if (o.talk <= 0 && (date.kind === 'walk' || (cinema.id && !cinema.paused))) { say(o, pick(date.kind === 'walk' ? WALK_BUBBLES : DATE_BUBBLES)); o.talk = 6 + Math.random() * 6; }
        draw(o); return;
      }""")
rep("""    if (scene === 'cinema') tickScreen();""", """    if (scene === 'cinema') tickScreen();
    tickWalk(free);""")

# ---------- 장면을 옮기면 같이 다니는 상대도 따라와요 ----------
rep("""      if (next === 'cinema') renderScreen();
      $('#fade').classList.remove('on');""", """      if (next === 'cinema') renderScreen();
      if (date && date.kind === 'walk') {
        date.p.scene = next; date.p.x = me.x - 48; date.p.y = me.y + 6;
        if (next === 'cinema') { date.kind = 'movie'; setTimeout(seatMovie, 350); }
      }
      $('#fade').classList.remove('on');""")

# ---------- 고백 창: 같이 가자고 하기 ----------
rep("""      ${groups.map(([t, list]) => `<div class="field"><div class="flabel">${t}</div>""", """      <div class="field"><div class="flabel">같이 가자고 하기</div><div class="chips">${OUTINGS.map(o => `<button type="button" class="chip line" data-out="${o.kind}" ${date ? 'disabled' : ''}>${esc(o.ask)}</button>`).join('')}</div>${date ? `<span class="small">지금은 ${esc(date.p.name)}님과 함께 있어요</span>` : ''}</div>
      ${groups.map(([t, list]) => `<div class="field"><div class="flabel">${t}</div>""")
rep("""    $$('[data-spot]', panel).forEach(b => b.addEventListener('click', () => requestPromise(p, b.dataset.spot)));
    const own""", """    $$('[data-spot]', panel).forEach(b => b.addEventListener('click', () => requestPromise(p, b.dataset.spot)));
    $$('[data-out]', panel).forEach(b => b.addEventListener('click', () => inviteOut(p, b.dataset.out)));
    const own""")

# ---------- 둘만의 자리: 버튼 두 개 · 상대가 먼저 묻기 ----------
rep("""      <div class="reward" id="movieAsk" style="flex-wrap:wrap;background:var(--lemon)" hidden><span style="flex:1;min-width:160px"><b>${esc(p.name)}님</b>이 영화 보러 가자고 해요</span><button type="button" class="btn small" id="movieNo">다음에요</button><button type="button" class="btn small primary" id="movieYes">좋아요, 가요!</button></div>
      <div class="actions"><button type="button" class="btn" id="roomLeave">자리에서 일어나기</button><button type="button" class="btn honey" id="roomMovie" ${room.movieAsked ? 'disabled' : ''}>영화 보러 갈래요?</button></div>`, false, false, true);""",
"""      <div class="reward" id="movieAsk" style="flex-wrap:wrap;background:var(--lemon)" hidden><span style="flex:1;min-width:160px" id="movieAskText"></span><button type="button" class="btn small" id="movieNo">다음에요</button><button type="button" class="btn small primary" id="movieYes">좋아요, 가요!</button></div>
      <div class="field"><div class="flabel">같이 나가자고 하기</div><div class="chips">${OUTINGS.map(o => `<button type="button" class="chip line" data-room-out="${o.kind}" ${room.movieAsked ? 'disabled' : ''}>${esc(o.ask)}</button>`).join('')}</div></div>
      <div class="actions"><button type="button" class="btn" id="roomLeave">자리에서 일어나기</button></div>`, false, false, true);""")
rep("""    $('#roomMovie', panel).addEventListener('click', askMovie);""", """    $$('[data-room-out]', panel).forEach(b => b.addEventListener('click', () => askMovie(b.dataset.roomOut)));""")

rep_re(r"  /\* 카페 둘만의 자리 → 영화 \*/.*?(  function endDate\(\) \{)", """  /* ---------- 같이 나가기: 번화가 산책 · 영화 ---------- */
  const OUTINGS = [
    { kind: 'walk', ask: '번화가 같이 걸을래요?', yes: ['좋아요! 같이 걸어요', '마침 산책하고 싶었어요 ♥'], no: ['오늘은 좀 피곤해요 ㅠ', '다음에 같이 걸어요!'] },
    { kind: 'movie', ask: '영화 보러 갈래요?', yes: ['좋아요! 같이 가요 ♥', '팝콘은 제가 살게요!'], no: ['오늘은 여기서 이야기만 해요 ㅎㅎ', '다음에 꼭 같이 가요!'] },
  ];
  const outing = k => OUTINGS.find(o => o.kind === k);
  const WALK_BUBBLES = ['분수 예쁘다', '저 가게 뭐 생길까요?', '같이 걸으니까 좋아요', '♥', '영화관 들어가 볼래요?', '오늘 날씨 좋네요'];
  const WALK_MS = 60000;
  const roomBtns = on => $$('[data-room-out]', panel).forEach(b => { b.disabled = !on; });

  function askMovie(kind) {
    if (!room || room.movieAsked) return;
    const o = outing(kind);
    room.movieAsked = true;
    roomBtns(false);
    room.log.push({ me: true, text: o.ask });
    say(me, o.ask, 2000);
    renderRoomLog();
    setTimeout(() => {
      if (!room) return;
      if (Math.random() < 0.8) { roomReply(pick(o.yes)); sound('chime'); setTimeout(() => goOut(kind), 1400); }
      else roomReply(pick(o.no));
    }, 1300);
  }
  function partnerAskMovie() {
    if (!room || room.movieAsked) return;
    const o = pick(OUTINGS);
    room.movieAsked = true;
    room.askKind = o.kind;
    roomReply(o.ask);
    $('#movieAskText', panel).innerHTML = `<b>${esc(room.p.name)}님</b>이 ${o.kind === 'walk' ? '번화가를 같이 걷자고' : '영화 보러 가자고'} 해요`;
    $('#movieAsk', panel).hidden = false;
    roomBtns(false);
    sound('chime');
  }
  function answerMovie(yes) {
    if (!room) return;
    $('#movieAsk', panel).hidden = true;
    room.log.push({ me: true, text: yes ? '좋아요, 가요!' : '다음에 같이 가요!' });
    renderRoomLog();
    if (yes) setTimeout(() => goOut(room.askKind), 900);
    else setTimeout(() => roomReply('알겠어요 ㅎㅎ 다음에 꼭이요'), 1000);
  }
  function goOut(kind) {
    if (!room) return;
    const r = room;
    room = null; promise = null;
    delete panel.dataset.room;
    closeModal();
    $('#roomShade').hidden = true;
    const lock = $('#roomLock'); if (lock) lock.remove();
    gainLove(3, '약속을 지켜서');
    startOuting(r.p, kind);
  }
  function inviteOut(p, kind) {
    closeModal();
    if (date) { toast(`지금은 ${date.p.name}님과 함께 있어요`); return; }
    const o = outing(kind);
    p.wait = Math.max(p.wait, 5);
    me.face = p.x < me.x ? 'left' : 'right';
    p.face = me.x < p.x ? 'left' : 'right';
    say(me, o.ask, 2500);
    addChat(CHAT_TAG[scene], `${myName()} → ${p.name}: ${o.ask}`);
    setTimeout(() => {
      say(p, '음…', 1100);
      setTimeout(() => {
        if (date) return;
        if (Math.random() < 0.65) { say(p, pick(o.yes), 2500); sound('chime'); burstHearts(p.x, p.y - SIZE[p.lv]); setTimeout(() => startOuting(p, kind), 1200); }
        else { say(p, pick(o.no), 3000); toast(`${p.name}님이 다음에 가자고 했어요`); }
      }, 1200);
    }, 900);
  }
  function startOuting(p, kind) {
    if (date) return;
    date = { p, kind, until: performance.now() + WALK_MS };
    p.goal = null; p.arrived = false; p.wait = 0;
    const dest = kind === 'movie' ? 'cinema' : 'street';
    say(me, kind === 'movie' ? '영화 보러 가요!' : '번화가로 가요!', 1500);
    const begin = () => {
      if (!date) return;
      if (kind === 'movie') { seatMovie(); return; }
      date.until = performance.now() + WALK_MS;
      p.scene = scene; p.x = me.x - 48; p.y = me.y + 6;
      toast(`${p.name}님과 같이 걸어요. 1분 동안 어디든 같이 다녀요`);
      addChat('알림', `${p.name}님과 번화가 산책을 시작했어요`);
      burstHearts(me.x, me.y - SIZE[me.lv]);
    };
    if (scene === dest) { begin(); return; }
    p.scene = dest;
    setScene(dest);
    setTimeout(begin, 800);
  }
  function seatMovie() {
    if (!date || scene !== 'cinema') return;
    date.kind = 'movie';
    date.p.scene = 'cinema';
    [me.x, me.y] = COUPLE.a; me.face = 'right'; me.moving = false;
    [date.p.x, date.p.y] = COUPLE.b; date.p.face = 'left';
    draw(me); draw(date.p);
    bigHeart(COUPLE.x, COUPLE.y - 110); burstHearts(COUPLE.x, COUPLE.y - 70);
    addChat('알림', `${date.p.name}님과 영화관 커플석에 앉았어요`);
    openCinema();
  }
  function tickWalk(free) {
    if (!date || date.kind !== 'walk' || promise) return;
    const left = Math.max(0, date.until - performance.now());
    const bar = $('#promiseBar');
    bar.hidden = false;
    bar.querySelector('span').textContent = `${date.p.name}님과 같이 걷는 중 · ${mmss(Math.ceil(left / 1000))} 남음 · 영화관에 들어가면 같이 영화를 봐요`;
    if (left <= 0 && free) endWalk();
  }
  function endWalk() {
    const d = date;
    date = null;
    $('#promiseBar').hidden = true;
    say(d.p, '같이 걸어서 좋았어요 ♥', 2500);
    setTimeout(() => say(me, '저도요! 또 걸어요', 2500), 700);
    setTimeout(() => sendHome(d.p), 3500);
    toast(`${d.p.name}님과 산책을 마쳤어요`);
    gainLove(3, '같이 산책해서');
  }
  function endDate() {""")

open(p, 'w').write(s)
print('ok')
