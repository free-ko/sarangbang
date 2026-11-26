import re, sys
p = sys.argv[1]
s = open(p).read()
def rep(old, new, count=1):
    global s
    n = s.count(old)
    assert n == count, (n, old[:80])
    s = s.replace(old, new)

# CSS
rep(".swatch.on{outline:3px solid var(--ink);outline-offset:3px}", """.swatch.on{outline:3px solid var(--ink);outline-offset:3px}
.fortune-top{display:flex;align-items:center;gap:16px;flex-wrap:wrap;padding:16px;background:var(--white);border:2.5px solid var(--ink);border-radius:18px}
.score{font-family:var(--display);font-size:44px;line-height:1;color:var(--rose-dark);font-variant-numeric:tabular-nums}
.lucky{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}
.lucky > div{display:flex;flex-direction:column;gap:4px;padding:12px 14px;border:2px solid var(--ink);border-radius:14px;background:var(--white);font-size:14px}
.lucky .k{font-size:12px;color:var(--ink-soft)}
.lucky .v{font-family:var(--display);font-size:17px;display:flex;align-items:center;gap:8px}
input[type=date]{height:48px;padding:0 12px;background:var(--white);border:2.5px solid var(--ink);border-radius:12px;font-family:inherit;font-size:16px;color:var(--ink)}""")

# 지도: 사랑 점집
rep("      <!-- 바닷가 -->", """      <!-- 사랑 점집 -->
      <svg class="abs" style="left:720px;top:470px;z-index:556" width="92" height="88" viewBox="0 0 92 88" aria-hidden="true">
        <path d="M8 82 L46 8 L84 82 Z" fill="#A77BD9"/>
        <path d="M46 8 L30 82 M46 8 L62 82" stroke="#F7CDD7" stroke-width="7"/>
        <path d="M8 82 L46 8 L84 82 Z" fill="none" stroke="#2B2A33" stroke-width="3" stroke-linejoin="round"/>
        <path d="M36 82 Q46 52 56 82 Z" fill="#2B2A33"/>
        <path d="M46 0 L48 6 L54 8 L48 10 L46 16 L44 10 L38 8 L44 6 Z" fill="#FFD27A" stroke="#2B2A33" stroke-width="1.5" stroke-linejoin="round"/>
        <rect x="72" y="78" width="14" height="6" rx="2" fill="#9A6B45" stroke="#2B2A33" stroke-width="2"/>
        <circle cx="79" cy="70" r="9" fill="#CFE3FA" stroke="#2B2A33" stroke-width="2.5"/>
        <circle cx="76" cy="67" r="2.5" fill="#FFFFFF"/>
      </svg>
      <svg class="abs a-twinkle" style="left:704px;top:488px;z-index:557;animation-delay:.4s" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 L14 10 L22 12 L14 14 L12 22 L10 14 L2 12 L10 10 Z" fill="#FFD27A" stroke="#2B2A33" stroke-width="1.5" stroke-linejoin="round"/></svg>
      <svg class="abs a-twinkle" style="left:812px;top:500px;z-index:557;animation-delay:1s" width="12" height="12" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 L14 10 L22 12 L14 14 L12 22 L10 14 L2 12 L10 10 Z" fill="#FFD27A" stroke="#2B2A33" stroke-width="1.5" stroke-linejoin="round"/></svg>
      <div class="label" style="left:716px;top:436px;z-index:558">사랑 점집</div>

      <!-- 바닷가 -->""")

# 미니맵
rep("""          <span id="mapMe" """, """          <div class="abs" style="left:57%;top:60%;width:6%;height:10%;background:#A77BD9;border:1.5px solid var(--ink);border-radius:3px"></div>
          <span id="mapMe" """)

# 핫바 · 휴대폰 버튼
rep('<div class="hud hotbar" style="left:50%;bottom:20px;margin-left:-187px">', '<div class="hud hotbar" style="left:50%;bottom:20px;margin-left:-223px">')
rep("""노래</button>
      </div>""", """노래</button>
        <button type="button" class="slot" data-act="6" aria-label="사랑 운세, 단축키 6"><span class="num">6</span><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="11" r="8" fill="#CFE3FA" stroke="#2B2A33" stroke-width="2"/><rect x="7" y="18" width="10" height="4" rx="1.5" fill="#9A6B45" stroke="#2B2A33" stroke-width="1.6"/><circle cx="9.5" cy="8.5" r="2" fill="#FFFFFF"/></svg>운세</button>
      </div>""")
rep("""      <button type="button" class="btn small" data-act="5">노래</button>""", """      <button type="button" class="btn small" data-act="5">노래</button>
      <button type="button" class="btn small" data-act="6">운세</button>""")

# 장소 · 충돌 · 단축키
rep("""    { id: 'beach', test:""", """    { id: 'fortune', x: 765, y: 575, r: 80, label: '사랑 운세 보기', open: () => openFortune(), px: 765, py: 398 },
    { id: 'beach', test:""")
rep("""    { x1: 84, x2: 150, y1: 506, y2: 550 },""", """    { x1: 84, x2: 150, y1: 506, y2: 550 },
    { x1: 728, x2: 804, y1: 516, y2: 558 },""")
rep("""if (['1', '2', '3', '4', '5'].includes(e.key))""", """if (['1', '2', '3', '4', '5', '6'].includes(e.key))""")
rep("const PLACE = { mail: '우체통', beach: '유리병 바닷가', board: '게시판', song: '주크박스' };",
    "const PLACE = { mail: '우체통', beach: '유리병 바닷가', board: '게시판', song: '주크박스', fortune: '사랑 점집' };")
rep("const TARGETS = { mail: [236, 445], board: [900, 445], song: [116, 580] };",
    "const TARGETS = { mail: [236, 445], board: [900, 445], song: [116, 580], fortune: [765, 584] };")
rep("goTo({ '1': 'mail', '2': 'beach', '3': 'board', '5': 'song' }[k]);",
    "goTo({ '1': 'mail', '2': 'beach', '3': 'board', '5': 'song', '6': 'fortune' }[k]);")

# 퀘스트 · 저장
rep("""    { id: 'song', label: '오늘의 노래 듣기', goal: 1, bonus: 1 },""", """    { id: 'song', label: '오늘의 노래 듣기', goal: 1, bonus: 1 },
    { id: 'fortune', label: '사랑 운세 보기', goal: 1, bonus: 1 },""")
rep("quests: { send: 0, reply: 0, heart: 0, song: 0 }", "quests: { send: 0, reply: 0, heart: 0, song: 0, fortune: 0 }")
rep("hidden: [], profile: null });", "hidden: [], profile: null, fortune: null });")
rep("        d.profile = d.profile || null;", "        d.profile = d.profile || null;\n        d.fortune = d.fortune || null;")

# 운세 창
rep("""  const randomName = () => `${pick(ADJ)} ${pick(ANIMAL)}`;""", """  /* ---------- 사랑 운세 ---------- */
  const WEATHERS = [
    { id: '맑음', bonus: 4, line: '햇살처럼 솔직하게 마음을 말하기 좋은 날이에요.' },
    { id: '흐림', bonus: 0, line: '서두르지 말고 상대 이야기를 먼저 들어 보세요.' },
    { id: '비', bonus: 2, line: '따뜻한 차 한 잔 같은 작은 배려가 마음을 움직여요.' },
    { id: '눈', bonus: 5, line: '오래 마음에 둔 말을 꺼내 보기 좋은 날이에요.' },
    { id: '바람', bonus: 3, line: '새로운 사람과 이야기가 술술 풀리는 날이에요.' },
  ];
  const F_MSGS = [
    '먼저 건넨 짧은 인사가 오늘의 분위기를 바꿔요.',
    '마음을 숨기기보다 조금 드러낼 때 좋은 일이 생겨요.',
    '오랜만에 연락이 닿은 사람과 이야기가 잘 통해요.',
    '서운한 마음은 차분하게 말하면 오히려 가까워져요.',
    '상대의 작은 변화를 알아봐 주면 큰 점수를 얻어요.',
    '혼자 보내는 시간이 마음을 정리하는 데 도움이 돼요.',
    '웃음이 많은 날이에요. 가벼운 농담이 마음을 열어요.',
    '약속은 짧고 확실하게 잡을수록 잘 풀려요.',
    '고민을 털어놓으면 생각보다 쉽게 답이 보여요.',
    '오늘은 듣는 쪽에 서면 마음을 얻어요.',
    '작은 메시지 하나가 오래 기억에 남아요.',
    '조급함을 내려놓으면 흐름이 자연스럽게 이어져요.',
  ];
  const F_ITEMS = ['따뜻한 캔커피', '손편지', '작은 사탕', '손수건', '핸드크림', '필름 카메라', '머리끈', '줄 이어폰'];
  const F_COLORS = [['#E8607A', '딸기 분홍'], ['#6C8FD9', '하늘 파랑'], ['#7DBB6A', '풀잎 초록'], ['#F2B640', '햇살 노랑'], ['#A77BD9', '라벤더 보라'], ['#FFFFFF', '눈송이 하양']];
  const F_PLACES = [['mail', '우체통이에요'], ['board', '게시판이에요'], ['beach', '유리병 바닷가예요'], ['song', '주크박스예요']];
  const TTI = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'];
  const ICON_BALL = '<svg class="a-grow" width="46" height="46" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="11" r="8" fill="#CFE3FA" stroke="#2B2A33" stroke-width="1.8"/><rect x="7" y="18" width="10" height="4" rx="1.5" fill="#9A6B45" stroke="#2B2A33" stroke-width="1.5"/><circle cx="9.5" cy="8.5" r="2" fill="#FFFFFF"/></svg>';
  const todayStr = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  function hashStr(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function zodiac(m, d) {
    const Z = [[1, 19, '염소자리'], [2, 18, '물병자리'], [3, 20, '물고기자리'], [4, 19, '양자리'], [5, 20, '황소자리'], [6, 21, '쌍둥이자리'], [7, 22, '게자리'], [8, 22, '사자자리'], [9, 23, '처녀자리'], [10, 22, '천칭자리'], [11, 21, '전갈자리'], [12, 21, '사수자리'], [12, 31, '염소자리']];
    for (const [mm, dd, n] of Z) if (m < mm || (m === mm && d <= dd)) return n;
    return '염소자리';
  }
  function readFortune(birth, weatherId, day) {
    const [y, m, d] = birth.split('-').map(Number);
    const w = WEATHERS.find(x => x.id === weatherId);
    const seed = hashStr(`${birth}|${day}|${weatherId}`);
    return {
      star: zodiac(m, d),
      tti: TTI[((y - 4) % 12 + 12) % 12],
      score: Math.min(99, 55 + (seed % 41) + w.bonus),
      weather: w,
      msg: F_MSGS[seed % F_MSGS.length],
      item: F_ITEMS[(seed >>> 5) % F_ITEMS.length],
      color: F_COLORS[(seed >>> 9) % F_COLORS.length],
      place: F_PLACES[(seed >>> 13) % F_PLACES.length],
    };
  }
  function openFortune(edit = false) {
    const f = state.fortune;
    const ready = !edit && f && f.birth && f.weather && f.date === todayStr();
    if (!ready) {
      let weather = f && f.date === todayStr() ? f.weather : null;
      openModal(`${head('사랑 점집', '생년월일과 오늘 날씨로 사랑 운세를 봐 드려요', ICON_BALL)}
        <div class="field">
          <label class="flabel" for="birth">생년월일</label>
          <input type="date" id="birth" min="1930-01-01" max="${todayStr()}" value="${f && f.birth ? esc(f.birth) : ''}">
          <p class="small" style="margin:0">이 브라우저에만 저장되고 다른 사람에게 보이지 않아요.</p>
        </div>
        <div class="field">
          <div class="flabel">창밖을 보면 오늘 날씨는 어떤가요?</div>
          <div class="chips">${WEATHERS.map(w => `<button type="button" class="chip${w.id === weather ? ' on' : ''}" data-w="${w.id}" aria-pressed="${w.id === weather}">${w.id}</button>`).join('')}</div>
        </div>
        <p class="err" id="err" hidden></p>
        <div class="actions"><button type="button" class="btn primary" id="seeFortune">운세 보기</button></div>`);
      $$('[data-w]', panel).forEach(b => b.addEventListener('click', () => {
        weather = b.dataset.w;
        $$('[data-w]', panel).forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
        $('#err', panel).hidden = true;
      }));
      $('#seeFortune', panel).addEventListener('click', () => {
        const birth = $('#birth', panel).value, err = $('#err', panel);
        if (!birth || birth < '1930-01-01' || birth > todayStr()) { err.textContent = '생년월일을 골라 주세요.'; err.hidden = false; $('#birth', panel).focus(); return; }
        if (!weather) { err.textContent = '오늘 날씨를 하나 골라 주세요.'; err.hidden = false; return; }
        state.fortune = { birth, weather, date: todayStr() };
        save();
        openFortune();
      });
      return;
    }
    const r = readFortune(f.birth, f.weather, f.date);
    openModal(`${head('오늘의 사랑 운세', `${r.star} · ${r.tti}띠 · 오늘 날씨 ${r.weather.id}`, ICON_BALL)}
      <div class="fortune-top">
        <div style="display:flex;flex-direction:column;align-items:center;gap:2px;min-width:110px">
          <span class="small">사랑 지수</span>
          <span class="score">${r.score}</span>
          <span class="small">100점 만점</span>
        </div>
        <div style="flex:1;min-width:200px;display:flex;flex-direction:column;gap:8px">
          <div class="bar" style="height:16px"><div style="width:${r.score}%"></div></div>
          <p style="margin:0;font-size:16px;line-height:1.6">${esc(r.msg)}</p>
          <p class="small" style="margin:0">${esc(r.weather.line)}</p>
        </div>
      </div>
      <div class="lucky">
        <div><span class="k">행운의 색</span><span class="v"><span style="width:18px;height:18px;border-radius:50%;background:${r.color[0]};border:2px solid var(--ink)"></span>${esc(r.color[1])}</span></div>
        <div><span class="k">행운의 물건</span><span class="v">${esc(r.item)}</span></div>
        <div><span class="k">행운의 장소</span><span class="v">${esc(r.place[1].replace(/(이에요|예요)$/, ''))}</span></div>
      </div>
      <p class="small" style="margin:0">재미로 보는 운세예요. 띠는 양력 생일 기준이에요. 내일 다시 오면 새 운세를 볼 수 있어요.</p>
      <div class="actions">
        <button type="button" class="btn" id="redo">다시 입력하기</button>
        <button type="button" class="btn primary" id="goLucky">행운의 장소로 가기</button>
      </div>`);
    $('#redo', panel).addEventListener('click', () => openFortune(true));
    $('#goLucky', panel).addEventListener('click', () => { closeModal(); goTo(r.place[0]); });
    if (state.quests.fortune < 1) {
      addChat('알림', `오늘의 사랑 지수는 ${r.score}점, 행운의 장소는 ${r.place[1]}`);
      progress('fortune');
    }
  }

  const randomName = () => `${pick(ADJ)} ${pick(ANIMAL)}`;""")
open(p, 'w').write(s)
js = re.search(r'<script>(.*)</script>', s, re.S).group(1)
open(p + '.check.js', 'w').write(js)
print('patched')
