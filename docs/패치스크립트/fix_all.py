import re, sys
p = sys.argv[1]
s = open(p).read()
def rep(old, new, count=1):
    global s
    n = s.count(old)
    assert n == count, (n, old[:80])
    s = s.replace(old, new)

# ---------- CSS ----------
rep("a.btn{text-decoration:none;color:inherit}", """a.btn{text-decoration:none;color:inherit}
.confirm{display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:12px 14px;background:var(--lemon);border:2.5px solid var(--ink);border-radius:14px;font-size:14px}
.confirm span{flex:1;min-width:180px}
.mhud{display:none;flex-direction:column;gap:10px}
body.compact .mhud{display:flex}
body.compact .hud-opt{display:none}
.mrow{display:flex;gap:10px;flex-wrap:wrap}
.mrow > .card{flex:1 1 260px;min-width:0;box-sizing:border-box;padding:12px 14px}
.swatch{width:44px;height:44px;border-radius:50%;border:2.5px solid var(--ink);cursor:pointer}
.swatch.on{outline:3px solid var(--ink);outline-offset:3px}""")

# ---------- 휴대폰에서 숨길 HUD ----------
rep('<div class="hud card" style="left:24px;top:108px;', '<div class="hud hud-opt card" style="left:24px;top:108px;')
rep('<div class="hud card" style="right:24px;top:84px;', '<div class="hud hud-opt card" style="right:24px;top:84px;')
rep('<div class="hud card" style="right:24px;top:268px;', '<div class="hud hud-opt card" style="right:24px;top:268px;')
rep('<div class="hud chat" style="left:24px;bottom:20px;', '<div class="hud hud-opt chat" style="left:24px;bottom:20px;')
rep('<div class="hud" style="right:24px;bottom:20px;', '<div class="hud hud-opt" style="right:24px;bottom:20px;')

rep('  <div class="below">', """  <div class="mhud" aria-label="내 상태">
    <div class="mrow">
      <div class="card" style="display:flex;gap:12px;align-items:center">
        <div id="mAvatar" style="width:56px;height:56px;flex:none;display:flex;align-items:center;justify-content:center;background:var(--rose-soft);border:2px solid var(--ink);border-radius:14px;overflow:hidden"></div>
        <div style="flex:1;min-width:0">
          <div class="row-between"><span id="mLvName" style="font-family:var(--display);font-size:16px"></span><span id="mLoveText" class="small"></span></div>
          <div class="bar" style="margin-top:6px"><div id="mLoveBar" style="width:0"></div></div>
          <div id="mLvHint" class="small" style="margin-top:6px"></div>
        </div>
      </div>
      <div class="card">
        <div style="font-family:var(--display);font-size:16px;margin-bottom:8px">오늘의 퀘스트</div>
        <div id="mQuests" style="display:flex;flex-direction:column;gap:9px"></div>
      </div>
    </div>
    <div class="card chat" style="padding:10px 12px">
      <div id="mChat"></div>
      <label style="display:flex;align-items:center;gap:8px;margin-top:6px;padding:6px 8px;background:rgba(255,255,255,.14);border-radius:8px">
        <input type="text" id="mChatInput" maxlength="40" placeholder="채팅하기" aria-label="채팅 입력" autocomplete="off" style="font-size:16px">
      </label>
    </div>
  </div>

  <div class="below">""")

# ---------- 화면 맞추기 ----------
rep("const fit = () => { world.style.transform = `scale(${stage.clientWidth / W})`; };",
    "const fit = () => { const w = stage.clientWidth; world.style.transform = `scale(${w / W})`; document.body.classList.toggle('compact', w < 760); };")

# ---------- 프로필 ----------
rep("  const ME_NAME = '수줍은 고양이';", """  const myName = () => (state.profile && state.profile.name) || '수줍은 고양이';
  const myColor = () => (state.profile && state.profile.color) || '#E8607A';
  const ADJ = ['수줍은', '설레는', '다정한', '용감한', '포근한', '반짝이는', '엉뚱한', '느긋한', '씩씩한', '말랑한'];
  const ANIMAL = ['고양이', '펭귄', '다람쥐', '여우', '토끼', '곰', '강아지', '부엉이', '햄스터', '수달'];
  const COLORS = [['#E8607A', '분홍'], ['#6C8FD9', '파랑'], ['#7DBB6A', '초록'], ['#F2B640', '노랑'], ['#A77BD9', '보라']];""")

# ---------- 저장 ----------
rep("letters: SAMPLE.map(l => ({ ...l, replies: [...l.replies] })), liked: [], quests: { send: 0, reply: 0, heart: 0, song: 0 }, unread: 0, npcMet: false });",
    "letters: SAMPLE.map((l, i) => ({ ...l, replies: [...l.replies], at: Date.now() - (i + 1) * 3600e3 })), liked: [], quests: { send: 0, reply: 0, heart: 0, song: 0 }, unread: 0, npcMet: false, drafts: { letter: '', cat: null, reply: {} }, hidden: [], profile: null });")
rep("if (s && s.v === 1 && s.data) { s.data.quests = { ...fresh().quests, ...s.data.quests }; return s.data; }",
    """if (s && s.v === 1 && s.data) {
        const d = s.data;
        d.quests = { ...fresh().quests, ...d.quests };
        d.drafts = { letter: '', cat: null, reply: {}, ...d.drafts };
        d.hidden = d.hidden || [];
        d.profile = d.profile || null;
        d.letters.forEach((l, i) => { if (!l.at) l.at = Date.now() - (i + 1) * 3600e3; });
        return d;
      }""")

rep("color: '#E8607A', ears: true });", "color: myColor(), ears: true });")
rep("'#E8607A', true", "myColor(), true", 3)

# ---------- 시작 흐름 ----------
rep("  $('#startBtn').addEventListener('click', startGame);", """  $('#startBtn').addEventListener('click', () => openProfile());
  const begin = () => { if (playing) return true; openProfile(); return false; };""")
rep("if (t === stage) { e.preventDefault(); startGame(); }", "if (t === stage) { e.preventDefault(); openProfile(); }")
rep("const on = e => { e.preventDefault(); startGame(); keys[dir] = true;", "const on = e => { e.preventDefault(); if (!begin()) return; keys[dir] = true;")
rep("$('#actBtn').addEventListener('click', () => { startGame(); interact(); });", "$('#actBtn').addEventListener('click', () => { if (begin()) interact(); });")
rep("$$('[data-act]').forEach(b => b.addEventListener('click', () => { startGame(); b.dataset.act === 'inbox' ? openInbox() : hotbar(b.dataset.act); }));",
    "$$('[data-act]').forEach(b => b.addEventListener('click', () => { if (begin()) (b.dataset.act === 'inbox' ? openInbox() : hotbar(b.dataset.act)); }));")
rep("$('#inboxBtn').addEventListener('click', () => { startGame(); openInbox(); });", "$('#inboxBtn').addEventListener('click', () => { if (begin()) openInbox(); });")
rep("    addChat('알림', `${ME_NAME}님이 사랑방에 들어왔어요`);", """    addChat('알림', `${ME_NAME}님이 사랑방에 들어왔어요`);
    state.letters.filter(l => l.mine && !l.replies.length).forEach((l, i) => scheduleReply(l.id, 4000 + i * 3000));""")

# ---------- 창 닫기 확인 ----------
rep("      if (!modal.hidden) { e.preventDefault(); closeModal(); }", "      if (!modal.hidden) { e.preventDefault(); requestClose(); }")
rep("$$('[data-close]', panel).forEach(b => b.addEventListener('click', closeModal));",
    "$$('[data-close]', panel).forEach(b => b.addEventListener('click', requestClose));\n    $$('[data-close-now]', panel).forEach(b => b.addEventListener('click', closeModal));")
rep("  modal.addEventListener('pointerdown', e => { if (e.target === modal) closeModal(); });", """  modal.addEventListener('pointerdown', e => { if (e.target === modal) requestClose(); });
  function requestClose() {
    const dirty = $$('textarea', panel).some(t => t.value.trim());
    if (!dirty || $('.confirm', panel)) { closeModal(); return; }
    const bar = document.createElement('div');
    bar.className = 'confirm';
    bar.setAttribute('role', 'alert');
    bar.innerHTML = '<span>쓰던 내용은 임시로 저장해 뒀어요. 창을 닫을까요?</span><button type="button" class="btn small" data-keep>계속 쓰기</button><button type="button" class="btn small primary" data-really>닫기</button>';
    panel.prepend(bar);
    panel.scrollTop = 0;
    bar.querySelector('[data-keep]').addEventListener('click', () => { bar.remove(); const t = $('textarea', panel); if (t) t.focus(); });
    bar.querySelector('[data-really]').addEventListener('click', closeModal);
    bar.querySelector('[data-keep]').focus();
  }""")

# ---------- 편지 임시 저장 ----------
rep("    let cat = CATS[0];", "    let cat = state.drafts.cat || CATS[0];")
rep("'이름 없이 닉네임으로만 보여요. 편하게 털어놓아 주세요.'", "'이름 없이 닉네임으로만 보이고, 쓴 시각도 보여 주지 않아요.'")
rep('placeholder="요즘 마음에 걸리는 사랑 고민을 적어 주세요"></textarea>', 'placeholder="요즘 마음에 걸리는 사랑 고민을 적어 주세요">${esc(state.drafts.letter)}</textarea>')
rep('<span id="count">0 / 500자</span>', '<span id="count">${state.drafts.letter.length} / 500자</span>')
rep('        <p class="err" id="err" hidden>고민을 한 글자 이상 적어 주세요.</p>', """        ${state.drafts.letter ? '<p class="small" style="margin:0">쓰던 내용을 불러왔어요.</p>' : ''}
        <p class="err" id="err" hidden>고민을 한 글자 이상 적어 주세요.</p>""")
rep('<button type="button" class="btn" data-close>다음에 쓸게요</button>', '<button type="button" class="btn" data-close-now>다음에 쓸게요</button>')
rep("      cat = b.dataset.cat;", "      cat = b.dataset.cat; state.drafts.cat = cat; save();")
rep("ta.addEventListener('input', () => { $('#count', panel).textContent = `${ta.value.length} / 500자`; $('#err', panel).hidden = true; });",
    "ta.addEventListener('input', () => { $('#count', panel).textContent = `${ta.value.length} / 500자`; $('#err', panel).hidden = true; state.drafts.letter = ta.value; save(); });")
rep("state.letters.unshift({ id, tag: cat, text, from: ME_NAME, hearts: 0, replies: [], mine: true, at: Date.now() });",
    "state.letters.unshift({ id, tag: cat, text, from: ME_NAME, hearts: 0, replies: [], mine: true, at: Date.now() });\n      state.drafts.letter = ''; state.drafts.cat = null;")

# ---------- 답장 예약 다시 걸기 ----------
rep("  function scheduleReply(id) {", "  function scheduleReply(id, ms = 7000) {")
rep("    }, 7000);", "    }, ms);")

# ---------- 답장 임시 저장 · 숨기기 ----------
rep("const pool = state.letters.filter(x => !x.mine);", "const pool = state.letters.filter(x => !x.mine && !state.hidden.includes(x.id));")
rep('placeholder="${esc(l.from)}님에게 한마디 건네 주세요"></textarea>', 'placeholder="${esc(l.from)}님에게 한마디 건네 주세요">${esc(state.drafts.reply[l.id] || \'\')}</textarea>')
rep("""      <div class="actions">
        <button type="button" class="btn" id="another">""", """      ${l.mine ? '' : '<div class="row-between"><span class="small">불편한 글이면 내 화면에서 숨길 수 있어요.</span><button type="button" class="btn small" id="hideIt">이 글 숨기기</button></div>'}
      <div class="actions">
        <button type="button" class="btn" id="another">""")
rep("    $('#another', panel).addEventListener('click', () => (id ? openBoard() : openBottle()));", """    $('#another', panel).addEventListener('click', () => (id ? openBoard() : openBottle()));
    const hideIt = $('#hideIt', panel);
    if (hideIt) hideIt.addEventListener('click', () => {
      state.hidden.push(l.id); save();
      toast('이 글을 숨겼어요');
      fromBoard ? openBoard() : closeModal();
    });
    const rta = $('#replyText', panel);
    if (rta) rta.addEventListener('input', () => { state.drafts.reply[l.id] = rta.value; save(); $('#err', panel).hidden = true; });""")
rep("      l.replies.push({ from: ME_NAME, text });\n      save();", "      l.replies.push({ from: ME_NAME, text });\n      delete state.drafts.reply[l.id];\n      save();")

# ---------- 게시판 ----------
rep("let list = state.letters.filter(l => boardFilter === '전체' || l.tag === boardFilter);",
    "let list = state.letters.filter(l => !state.hidden.includes(l.id) && (boardFilter === '전체' || l.tag === boardFilter));")
rep("""      <div class="board-grid" style="padding:4px">${cards}</div>`, true);""",
    """      <div class="board-grid" style="padding:4px">${cards}</div>
      ${state.hidden.length ? `<div class="row-between"><span class="small">숨긴 글 ${state.hidden.length}개</span><button type="button" class="btn small" id="unhide">숨긴 글 다시 보기</button></div>` : ''}`, true);""")
rep("    $$('.note-card', panel).forEach(b => b.addEventListener('click', () => openBottle(b.dataset.id, true)));", """    $$('.note-card', panel).forEach(b => b.addEventListener('click', () => openBottle(b.dataset.id, true)));
    const unhide = $('#unhide', panel);
    if (unhide) unhide.addEventListener('click', () => { state.hidden = []; save(); openBoard(); });""")

# ---------- 단축키: 장소까지 걸어가기 ----------
rep("""  function hotbar(k) {
    if (k === '1') openLetter();
    else if (k === '2') openBottle();
    else if (k === '3') openBoard();
    else if (k === '4') emote();
    else if (k === '5') openSong();
  }""", """  const PLACE = { mail: '우체통', beach: '유리병 바닷가', board: '게시판', song: '주크박스' };
  const TARGETS = { mail: [236, 445], board: [900, 445], song: [116, 580] };
  let auto = null;
  function hotbar(k) {
    if (k === '4') { emote(); return; }
    goTo({ '1': 'mail', '2': 'beach', '3': 'board', '5': 'song' }[k]);
  }
  function goTo(id) {
    if (zone && zone.id === id) { zone.open(); return; }
    const [tx, ty] = id === 'beach' ? [Math.max(200, Math.min(1100, me.x)), 600] : TARGETS[id];
    auto = { id, tx, ty, still: 0 };
    toast(`${PLACE[id]}까지 걸어가요`);
  }""")
rep("""    const dx = free ? (keys.right ? 1 : 0) - (keys.left ? 1 : 0) : 0;
    const dy = free ? (keys.down ? 1 : 0) - (keys.up ? 1 : 0) : 0;
    if (dx || dy) {
      const len = Math.hypot(dx, dy);
      tryMove(me, me.x + dx / len * SPEED * dt, me.y + dy / len * SPEED * dt);
      if (dx) me.face = dx < 0 ? 'left' : 'right';
      me.moving = true;
    } else me.moving = false;""", """    let dx = free ? (keys.right ? 1 : 0) - (keys.left ? 1 : 0) : 0;
    let dy = free ? (keys.down ? 1 : 0) - (keys.up ? 1 : 0) : 0;
    if (dx || dy) auto = null;
    else if (auto && free) {
      const ax = auto.tx - me.x, ay = auto.ty - me.y, ad = Math.hypot(ax, ay);
      if (ad > 3) { dx = ax / ad; dy = ay / ad; }
    }
    if (dx || dy) {
      const len = Math.hypot(dx, dy), px = me.x, py = me.y;
      tryMove(me, me.x + dx / len * SPEED * dt, me.y + dy / len * SPEED * dt);
      if (Math.abs(dx) > 0.1) me.face = dx < 0 ? 'left' : 'right';
      me.moving = true;
      if (auto) auto.still = Math.hypot(me.x - px, me.y - py) < 0.5 ? auto.still + dt : 0;
    } else me.moving = false;""")
rep("    zone = ZONES.find(z => (z.test ? z.test(me.x, me.y) : Math.hypot(me.x - z.x, me.y - z.y) < z.r)) || null;",
    """    zone = ZONES.find(z => (z.test ? z.test(me.x, me.y) : Math.hypot(me.x - z.x, me.y - z.y) < z.r)) || null;
    if (auto && free) {
      if (zone && zone.id === auto.id) { auto = null; zone.open(); }
      else if (auto.still > 0.6 || Math.hypot(auto.tx - me.x, auto.ty - me.y) <= 3) { const z = ZONES.find(x => x.id === auto.id); auto = null; z.open(); }
    }""")

# ---------- 주민 충돌 ----------
rep("else { const sp = 60 * dt; o.x += ox / d * sp; o.y += oy / d * sp; if (Math.abs(ox) > 1) o.face = ox < 0 ? 'left' : 'right'; o.moving = true; }",
    "else { const sp = 60 * dt, nx = o.x + ox / d * sp, ny = o.y + oy / d * sp; if (blocked(nx, ny)) { pickTarget(o); o.wait = 0.4; o.moving = false; } else { o.x = nx; o.y = ny; if (Math.abs(ox) > 1) o.face = ox < 0 ? 'left' : 'right'; o.moving = true; } }")

# ---------- 채팅 · HUD 휴대폰 복제 ----------
rep("""  const chatInput = $('#chatInput');
  chatInput.addEventListener('keydown', e => {
    if (e.key !== 'Enter' || e.isComposing) return;
    e.preventDefault();
    const text = chatInput.value.trim();
    if (text) { addChat('마을', `${ME_NAME}: ${text}`); say(me, text, 3500); }
    chatInput.value = '';
    chatInput.blur();
    stage.focus({ preventScroll: true });
  });""", """  [$('#chatInput'), $('#mChatInput')].forEach(input => input.addEventListener('keydown', e => {
    if (e.key !== 'Enter' || e.isComposing) return;
    e.preventDefault();
    if (!begin()) return;
    const text = input.value.trim();
    if (text) { addChat('마을', `${ME_NAME}: ${text}`); say(me, text, 3500); }
    input.value = '';
    input.blur();
    stage.focus({ preventScroll: true });
  }));""")
rep("e.preventDefault(); $('#chatInput').focus(); return; }", "e.preventDefault(); $(document.body.classList.contains('compact') ? '#mChatInput' : '#chatInput').focus(); return; }")
rep("$('#chatLog').innerHTML = chatLines", "$('#chatLog').innerHTML = $('#mChat').innerHTML = chatLines")
rep("    const badge = $('#inboxBadge');", """    $('#mLvName').textContent = $('#lvName').textContent;
    $('#mLoveText').textContent = $('#loveText').textContent;
    $('#mLvHint').textContent = $('#lvHint').textContent;
    $('#mLoveBar').style.width = $('#loveBar').style.width;
    $('#mAvatar').innerHTML = $('#lvAvatar').innerHTML;
    $('#mQuests').innerHTML = $('#quests').innerHTML;
    const badge = $('#inboxBadge');""")

# ---------- 사랑방 주인: 내 모습 바꾸기 ----------
rep("""<div class="actions"><button type="button" class="btn primary" data-close>알겠어요</button></div>`);""",
    """<div class="actions"><button type="button" class="btn" id="editMe">닉네임 · 옷 색 바꾸기</button><button type="button" class="btn primary" data-close>알겠어요</button></div>`);
    $('#editMe', panel).addEventListener('click', () => openProfile());""")

# ---------- 프로필 창 ----------
rep("""  function ladderHTML(cur) {""", """  const randomName = () => `${pick(ADJ)} ${pick(ANIMAL)}`;
  function openProfile() {
    const draft = { name: (state.profile && state.profile.name) || randomName(), color: myColor() };
    const render = focusId => {
      openModal(`${head(playing ? '내 모습 바꾸기' : (state.profile ? '다시 왔군요!' : '사랑방에 들어가기'), '닉네임은 무작위로 정해져서 누군지 알 수 없어요.')}
        <div style="display:flex;align-items:center;gap:18px;flex-wrap:wrap">
          <div style="width:110px;height:120px;flex:none;display:grid;place-items:center;background:var(--rose-soft);border:2.5px solid var(--ink);border-radius:18px"><div class="a-grow">${charSVG(Math.max(2, levelOf(state.love).lv), draft.color, true, 80)}</div></div>
          <div class="field" style="flex:1;min-width:200px">
            <div class="flabel">내 닉네임</div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><span style="font-family:var(--display);font-size:24px">${esc(draft.name)}</span><button type="button" class="btn small" id="reroll">다른 이름</button></div>
            <div class="flabel" style="margin-top:6px">옷 색</div>
            <div style="display:flex;gap:10px;flex-wrap:wrap">${COLORS.map(([c, n]) => `<button type="button" class="swatch${c === draft.color ? ' on' : ''}" id="sw-${n}" data-color="${c}" style="background:${c}" aria-label="${n}" aria-pressed="${c === draft.color}"></button>`).join('')}</div>
          </div>
        </div>
        <div class="actions"><button type="button" class="btn primary" id="enter">${playing ? '이 모습으로 바꾸기' : '이 모습으로 들어가기'}</button></div>`);
      $('#reroll', panel).addEventListener('click', () => { draft.name = randomName(); render('reroll'); });
      $$('[data-color]', panel).forEach(b => b.addEventListener('click', () => { draft.color = b.dataset.color; render(b.id); }));
      $('#enter', panel).addEventListener('click', () => {
        state.profile = { ...draft }; save();
        me.name = draft.name; me.color = draft.color;
        me.el.querySelector('.tag').textContent = `${draft.name} (나)`;
        setLook(me); renderHud();
        closeModal(); startGame();
      });
      if (focusId) $('#' + focusId, panel).focus();
    };
    render();
  }

  function ladderHTML(cur) {""")

# ---------- 처음부터 ----------
rep("    me.lv = levelOf(state.love).lv; setLook(me);", "    me.lv = levelOf(state.love).lv; me.name = myName(); me.color = myColor();\n    me.el.querySelector('.tag').textContent = `${myName()} (나)`; setLook(me);")

# ---------- 이름 함수로 바꾸기 ----------
s = s.replace('ME_NAME', 'myName()')
assert 'ME_NAME' not in s

open(p, 'w').write(s)
js = re.search(r'<script>(.*)</script>', s, re.S).group(1)
open(p + '.check.js', 'w').write(js)
print('patched')
