import re, sys
p = sys.argv[1]
s = open(p).read()
def rep(old, new, count=1):
    global s
    n = s.count(old)
    assert n == count, (n, old[:90])
    s = s.replace(old, new)

# CSS
rep(".chip.line{height:auto;min-height:44px;padding:8px 14px;text-align:left}", """.chip.line{height:auto;min-height:44px;padding:8px 14px;text-align:left}
.fb-row{display:flex;flex-direction:column;gap:6px;width:100%;box-sizing:border-box;padding:14px 16px;background:var(--white);border:2.5px solid var(--ink);border-radius:14px;text-align:left;cursor:pointer}
.fb-row:hover{background:var(--paper)}
.fb-meta{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:12px}
.fb-title{font-family:var(--display);font-size:18px;line-height:1.3;overflow-wrap:anywhere}
.fb-first{font-size:14px;color:var(--ink-soft);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.status{padding:2px 8px;border:2px solid var(--ink);border-radius:999px;font-size:12px;font-weight:700}
.hot{padding:2px 8px;background:var(--rose);color:var(--white);border-radius:6px;font-size:11px;font-weight:700}
.fb-input{box-sizing:border-box;width:100%;height:48px;padding:0 12px;background:var(--white);border:2.5px solid var(--ink);border-radius:12px;font-family:inherit;font-size:16px;color:var(--ink)}
.cmt{display:flex;flex-direction:column;gap:4px;padding:10px 12px;background:var(--white);border:2px solid var(--ink);border-radius:12px;font-size:14px;line-height:1.6;overflow-wrap:anywhere}
.cmt .who{font-weight:700;font-size:13px}
.cmt.admin{background:var(--lemon)}""")

# 집 이름표를 조금 내려 HUD 버튼과 겹치지 않게
rep('<div class="label" style="left:590px;top:50px;font-size:18px;z-index:283">사랑방</div>', '<div class="label" style="left:590px;top:70px;font-size:18px;z-index:283">사랑방</div>')

# HUD 버튼
rep("""        <button type="button" id="soundBtn" """, """        <button type="button" id="feedbackBtn" class="pill" style="height:48px;padding:0 14px;background:var(--paper);font-family:var(--display);font-size:15px;cursor:pointer;gap:6px">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2B2A33" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z" fill="#CFE3FA"/><path d="M8 9h8M8 12h5"/></svg>
          의견 남기기
        </button>
        <button type="button" id="soundBtn" """)
rep("""      <button type="button" class="btn small" data-act="7" id="quick7">지하철</button>""", """      <button type="button" class="btn small" data-act="7" id="quick7">지하철</button>
      <button type="button" class="btn small" data-act="feedback">의견</button>""")
rep("$$('[data-act]').forEach(b => b.addEventListener('click', () => { if (begin()) (b.dataset.act === 'inbox' ? openInbox() : hotbar(b.dataset.act)); }));",
    "$$('[data-act]').forEach(b => b.addEventListener('click', () => { if (!begin()) return; const a = b.dataset.act; if (a === 'inbox') openInbox(); else if (a === 'feedback') openFeedback(); else hotbar(a); }));\n  $('#feedbackBtn').addEventListener('click', () => { if (begin()) openFeedback(); });")

# 저장
rep("profile: null, fortune: null, muted: false });", """profile: null, fortune: null, muted: false, feedback: freshFeedback() });
  function freshFeedback() {
    return {
      admin: false, liked: [], hidden: [],
      posts: [
        { id: 'f1', category: '아이디어', title: '지하철 말고 놀이공원도 생기면 좋겠어요', body: '관람차 타면서 고백하는 장면이 있으면 재밌을 것 같아요!', status: '검토 중', likes: 7, mine: false, comments: [{ label: '익명1', body: '관람차 완전 좋아요' }, { label: '운영자', admin: true, body: '좋은 아이디어 고마워요! 다음 장면 후보로 적어 둘게요.' }] },
        { id: 'f2', category: '불편', title: '휴대폰에서 방향 버튼이 조금 작아요', body: '손가락이 커서 그런지 자꾸 옆 버튼이 눌려요.', status: '반영 예정', likes: 5, mine: false, comments: [{ label: '익명1', body: '저도 그래요!' }, { label: '글쓴이', body: '공감해 주셔서 고마워요' }] },
        { id: 'f3', category: '칭찬', title: '유리병 답장 받고 힘났어요', body: '모르는 분이 따뜻하게 답장해 주셔서 오늘 하루가 좋았어요.', status: '접수', likes: 3, mine: false, comments: [] },
        { id: 'f4', category: '건의', title: '편지에 사진도 붙일 수 있나요?', body: '글로만 쓰기 어려운 마음도 있어서요.', status: '반영 안 함', likes: 2, mine: false, comments: [{ label: '운영자', admin: true, body: '사진은 누군지 드러날 수 있어서 이번에는 넣지 않기로 했어요.' }] },
      ],
    };
  }""")
rep("        d.muted = !!d.muted;", "        d.muted = !!d.muted;\n        d.feedback = d.feedback || freshFeedback();")

# 의견 게시판
rep("""  const randomName = () => `${pick(ADJ)} ${pick(ANIMAL)}`;""", """  /* ---------- 의견 게시판 ---------- */
  const FB_CATS = ['건의', '불편', '칭찬', '아이디어'];
  const FB_STATUS = { '접수': '#CFE3FA', '검토 중': '#FFF1B8', '반영 예정': '#F7CDD7', '반영 완료': '#D6F0E4', '반영 안 함': '#E4E2EA' };
  const FB_HOT = 5;
  const ICON_FB = '<svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#2B2A33" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z" fill="#CFE3FA"/><path d="M8 9h8M8 12h5"/></svg>';
  const statusPill = st => `<span class="status" style="background:${FB_STATUS[st]}">${esc(st)}</span>`;
  let fbTab = '전체';
  function openFeedback(tab = fbTab) {
    fbTab = tab;
    const F = state.feedback;
    const list = F.posts.filter(x => !F.hidden.includes(x.id) && (tab === '전체' || (tab === 'HOT' ? x.likes >= FB_HOT : x.category === tab)));
    const rows = list.length ? list.map(x => `<button type="button" class="fb-row" data-post="${x.id}">
        <span class="fb-meta"><span class="tagpill" style="padding:2px 8px">${esc(x.category)}</span>${x.likes >= FB_HOT ? '<span class="hot">HOT</span>' : ''}${statusPill(x.status)}${x.mine ? '<span class="lvtag" style="background:var(--rose)">내 글</span>' : ''}</span>
        <span class="fb-title">${esc(x.title)}</span>
        <span class="fb-first">${esc(x.body.split('\\n')[0])}</span>
        <span class="small" style="display:flex;align-items:center;gap:4px">${HEART(14)}${x.likes} · 댓글 ${x.comments.length} · 익명</span>
      </button>`).join('') : '<p class="small" style="margin:0">아직 이 탭에 올라온 의견이 없어요.</p>';
    openModal(`${head('의견 게시판', '사랑방을 더 좋게 만들 의견을 익명으로 남겨 주세요', ICON_FB)}
      <div class="row-between">
        <div class="chips">${['전체', 'HOT', ...FB_CATS].map(c => `<button type="button" class="chip${c === tab ? ' on' : ''}" data-tab="${c}" aria-pressed="${c === tab}">${c}</button>`).join('')}</div>
        <button type="button" class="btn primary small" id="fbWrite">의견 쓰기</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:10px">${rows}</div>
      <div class="row-between">
        <label class="small" style="display:flex;align-items:center;gap:8px;cursor:pointer"><input type="checkbox" id="fbAdmin" ${F.admin ? 'checked' : ''} style="width:20px;height:20px;accent-color:var(--rose)">운영자로 보기 (연습용)</label>
        ${F.hidden.length ? `<button type="button" class="btn small" id="fbUnhide">숨긴 글 ${F.hidden.length}개 다시 보기</button>` : ''}
      </div>`, true);
    $$('[data-tab]', panel).forEach(b => b.addEventListener('click', () => openFeedback(b.dataset.tab)));
    $$('[data-post]', panel).forEach(b => b.addEventListener('click', () => openFeedbackPost(b.dataset.post)));
    $('#fbWrite', panel).addEventListener('click', openFeedbackWrite);
    $('#fbAdmin', panel).addEventListener('change', e => { F.admin = e.target.checked; save(); toast(F.admin ? '운영자로 보고 있어요' : '참여자로 보고 있어요'); });
    const un = $('#fbUnhide', panel);
    if (un) un.addEventListener('click', () => { F.hidden = []; save(); openFeedback(); });
  }
  function openFeedbackWrite() {
    let cat = FB_CATS[0];
    openModal(`${head('의견 쓰기', '글쓴이는 "익명"으로만 보여요', ICON_FB)}
      <div class="field"><div class="flabel">어떤 의견인가요?</div><div class="chips" id="fbCats">${FB_CATS.map(c => `<button type="button" class="chip${c === cat ? ' on' : ''}" data-cat="${c}" aria-pressed="${c === cat}">${c}</button>`).join('')}</div></div>
      <div class="field"><label class="flabel" for="fbTitle">제목</label><input id="fbTitle" class="fb-input" type="text" maxlength="40" autocomplete="off" placeholder="한 줄로 적어 주세요"></div>
      <div class="field"><label class="flabel" for="fbBody">내용</label><textarea id="fbBody" class="lined" rows="6" maxlength="1000" placeholder="불편했던 점, 바라는 점, 좋았던 점을 편하게 적어 주세요"></textarea><div class="row-between small"><span>익명으로 올라가요</span><span id="fbCount">0 / 1000자</span></div></div>
      <p class="err" id="err" hidden></p>
      <div class="actions"><button type="button" class="btn" id="fbBack">목록으로</button><button type="button" class="btn primary" id="fbSubmit">올리기</button></div>`);
    $$('#fbCats .chip', panel).forEach(b => b.addEventListener('click', () => {
      cat = b.dataset.cat;
      $$('#fbCats .chip', panel).forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
    }));
    const body = $('#fbBody', panel);
    body.addEventListener('input', () => { $('#fbCount', panel).textContent = `${body.value.length} / 1000자`; $('#err', panel).hidden = true; });
    $('#fbBack', panel).addEventListener('click', () => openFeedback());
    $('#fbSubmit', panel).addEventListener('click', () => {
      const title = $('#fbTitle', panel).value.trim(), text = body.value.trim(), err = $('#err', panel);
      if (!title) { err.textContent = '제목을 적어 주세요.'; err.hidden = false; $('#fbTitle', panel).focus(); return; }
      if (!text) { err.textContent = '내용을 적어 주세요.'; err.hidden = false; body.focus(); return; }
      const id = 'f' + Date.now();
      state.feedback.posts.unshift({ id, category: cat, title, body: text, status: '접수', likes: 0, mine: true, comments: [] });
      save();
      toast('의견을 올렸어요');
      openFeedbackPost(id);
    });
  }
  function myLabelFor(x) {
    if (state.feedback.admin) return '운영자';
    if (x.mine) return '글쓴이';
    if (!x.myNo) {
      const nums = x.comments.map(c => Number((c.label.match(/^익명(\\d+)$/) || [])[1] || 0));
      x.myNo = Math.max(0, ...nums) + 1;
    }
    return `익명${x.myNo}`;
  }
  function openFeedbackPost(id) {
    const F = state.feedback, x = F.posts.find(y => y.id === id);
    if (!x) { openFeedback(); return; }
    const liked = F.liked.includes(x.id);
    const comments = x.comments.length ? x.comments.map(c => `<div class="cmt${c.admin ? ' admin' : ''}"><span class="who">${esc(c.label)}${c.mine ? ' (나)' : ''}</span>${esc(c.body)}</div>`).join('') : '<p class="small" style="margin:0">첫 댓글을 남겨 주세요.</p>';
    openModal(`${head('의견 게시판', '', ICON_FB)}
      <div class="fb-meta"><span class="tagpill" style="padding:2px 8px">${esc(x.category)}</span>${x.likes >= FB_HOT ? '<span class="hot">HOT</span>' : ''}${statusPill(x.status)}</div>
      <h3 style="margin:0;font-family:var(--display);font-weight:400;font-size:24px;text-wrap:balance;overflow-wrap:anywhere">${esc(x.title)}</h3>
      <div class="small">익명${x.mine ? ' (내 글)' : ''}</div>
      <div class="letter-body" style="font-size:16px;line-height:1.7">${esc(x.body)}</div>
      <div class="row-between">
        <button type="button" class="btn small" id="fbLike" aria-pressed="${liked}" style="border-radius:999px;background:${liked ? 'var(--rose-soft)' : 'var(--white)'}" ${x.mine ? 'disabled' : ''}>${HEART(18)}${liked ? '공감했어요' : '공감'} · ${x.likes}</button>
        ${F.admin ? `<label class="flabel" style="display:flex;align-items:center;gap:8px">상태 <select id="fbStatus" style="height:44px;padding:0 10px;background:var(--white);border:2.5px solid var(--ink);border-radius:12px;font-family:inherit;font-size:14px;color:var(--ink)">${Object.keys(FB_STATUS).map(st => `<option${st === x.status ? ' selected' : ''}>${st}</option>`).join('')}</select></label>` : ''}
      </div>
      <div class="field"><div class="flabel">댓글 ${x.comments.length}</div>${comments}</div>
      <div class="field">
        <label class="flabel" for="fbCmt">${esc(myLabelFor(x))}(으)로 댓글 달기</label>
        <textarea id="fbCmt" class="lined" rows="2" maxlength="300" placeholder="300자 안에서 적어 주세요"></textarea>
        <p class="err" id="err" hidden>댓글을 한 글자 이상 적어 주세요.</p>
      </div>
      ${x.mine ? '' : '<div class="row-between"><span class="small">불편한 글이면 숨기거나 신고할 수 있어요.</span><span style="display:flex;gap:8px"><button type="button" class="btn small" id="fbHide">숨기기</button><button type="button" class="btn small" id="fbReport">신고하기</button></span></div>'}
      <div class="actions"><button type="button" class="btn" id="fbBack">목록으로</button><button type="button" class="btn primary" id="fbSend">댓글 달기</button></div>`, true);
    const like = $('#fbLike', panel);
    if (!x.mine) like.addEventListener('click', () => {
      if (F.liked.includes(x.id)) return;
      F.liked.push(x.id); x.likes++; save();
      if (x.likes === FB_HOT) toast('공감 5개가 모여 HOT 의견이 됐어요');
      openFeedbackPost(x.id);
    });
    const st = $('#fbStatus', panel);
    if (st) st.addEventListener('change', () => { x.status = st.value; save(); toast(`상태를 "${x.status}"(으)로 바꿨어요`); openFeedbackPost(x.id); });
    $('#fbBack', panel).addEventListener('click', () => openFeedback());
    $('#fbSend', panel).addEventListener('click', () => {
      const ta = $('#fbCmt', panel), text = ta.value.trim();
      if (!text) { $('#err', panel).hidden = false; ta.focus(); return; }
      const label = myLabelFor(x);
      x.comments.push({ label, body: text, mine: true, admin: label === '운영자' });
      save();
      openFeedbackPost(x.id);
    });
    const hide = $('#fbHide', panel);
    if (hide) hide.addEventListener('click', () => { F.hidden.push(x.id); save(); toast('이 의견을 숨겼어요'); openFeedback(); });
    const report = $('#fbReport', panel);
    if (report) report.addEventListener('click', () => { report.disabled = true; report.textContent = '신고했어요'; toast('신고했어요. 3명이 신고하면 모두에게서 숨겨져요'); });
  }

  const randomName = () => `${pick(ADJ)} ${pick(ANIMAL)}`;""")

open(p, 'w').write(s)
js = re.search(r'<script>(.*)</script>', s, re.S).group(1)
open(p + '.check.js', 'w').write(js)
print('patched')
