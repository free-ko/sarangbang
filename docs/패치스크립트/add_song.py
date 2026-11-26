import re, sys
p = sys.argv[1]
s = open(p).read()
def rep(old, new):
    global s
    n = s.count(old)
    assert n == 1, (n, old[:60])
    s = s.replace(old, new)

# 1. CSS
rep(".a-grow{animation:grow 1.4s ease-in-out infinite}",
""".a-grow{animation:grow 1.4s ease-in-out infinite}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes note{0%{transform:translate(0,0) rotate(-8deg);opacity:0}20%{opacity:1}100%{transform:translate(16px,-48px) rotate(10deg);opacity:0}}
.a-spin{animation:spin 4s linear infinite}
.a-note{animation:note 2.4s ease-out infinite}
.song-card{display:flex;align-items:center;gap:18px;padding:18px;background:var(--white);border:2.5px solid var(--ink);border-radius:18px;flex-wrap:wrap}
.song-card .info{flex:1;min-width:180px;display:flex;flex-direction:column;gap:4px}
.song-card .title{font-family:var(--display);font-size:26px;line-height:1.2;text-wrap:balance}
a.btn{text-decoration:none;color:inherit}
a.btn.primary{color:var(--white)}""")

# 2. 주크박스
rep("      <!-- 바닷가 -->", """      <!-- 주크박스 -->
      <svg class="abs" style="left:80px;top:448px;z-index:546" width="72" height="98" viewBox="0 0 72 98" aria-hidden="true">
        <path d="M6 40 a30 30 0 0 1 60 0 V92 H6 Z" fill="#C8405E" stroke="#2B2A33" stroke-width="3" stroke-linejoin="round"/>
        <path d="M14 42 a22 22 0 0 1 44 0 V54 H14 Z" fill="#FFD27A" stroke="#2B2A33" stroke-width="2.5"/>
        <circle cx="36" cy="44" r="7" fill="#2B2A33"/><circle cx="36" cy="44" r="2" fill="#FFD27A"/>
        <rect x="14" y="60" width="44" height="22" rx="4" fill="#FFF8EE" stroke="#2B2A33" stroke-width="2.5"/>
        <path d="M20 66h32M20 71h32M20 76h32" stroke="#2B2A33" stroke-width="1.5"/>
        <rect x="4" y="90" width="64" height="6" rx="2" fill="#9A6B45" stroke="#2B2A33" stroke-width="2"/>
      </svg>
      <svg class="abs a-note" style="left:140px;top:452px;z-index:547" width="16" height="20" viewBox="0 0 16 20" aria-hidden="true"><path d="M6 15 V3 l8 -2 v4 l-8 2" fill="none" stroke="#2B2A33" stroke-width="2" stroke-linejoin="round"/><ellipse cx="4" cy="15" rx="3.5" ry="2.8" fill="#E8607A" stroke="#2B2A33" stroke-width="1.5"/></svg>
      <svg class="abs a-note" style="left:96px;top:444px;z-index:547;animation-delay:1.2s" width="14" height="18" viewBox="0 0 16 20" aria-hidden="true"><path d="M6 15 V3 l8 -2 v4 l-8 2" fill="none" stroke="#2B2A33" stroke-width="2" stroke-linejoin="round"/><ellipse cx="4" cy="15" rx="3.5" ry="2.8" fill="#FFD27A" stroke="#2B2A33" stroke-width="1.5"/></svg>
      <div class="label" style="left:40px;top:412px;z-index:548">사랑 노래 주크박스</div>

      <!-- 바닷가 -->""")

# 미니맵
rep("""          <span id="mapMe" """, """          <div class="abs" style="left:6%;top:56%;width:5%;height:12%;background:var(--rose-soft);border:1.5px solid var(--ink);border-radius:3px"></div>
          <span id="mapMe" """)

# 3. 핫바
rep('<div class="hud hotbar" style="left:50%;bottom:20px;margin-left:-158px">', '<div class="hud hotbar" style="left:50%;bottom:20px;margin-left:-187px">')
rep("""감정</button>
      </div>""", """감정</button>
        <button type="button" class="slot" data-act="5" aria-label="오늘의 사랑 노래, 단축키 5"><span class="num">5</span><svg width="22" height="22" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22" fill="#2B2A33"/><circle cx="24" cy="24" r="9" fill="#E8607A"/><circle cx="24" cy="24" r="2.5" fill="#FFF8EE"/></svg>노래</button>
      </div>""")
rep("""      <button type="button" class="btn small" data-act="3">게시판</button>""", """      <button type="button" class="btn small" data-act="3">게시판</button>
      <button type="button" class="btn small" data-act="5">노래</button>""")

# 4. 장소 · 충돌
rep("""    { id: 'beach', test:""", """    { id: 'song', x: 116, y: 562, r: 82, label: '오늘의 사랑 노래 듣기', open: () => openSong(), px: 116, py: 370 },
    { id: 'beach', test:""")
rep("""    { x1: 470, x2: 516, y1: 250, y2: 296 },""", """    { x1: 470, x2: 516, y1: 250, y2: 296 },
    { x1: 84, x2: 150, y1: 506, y2: 550 },""")
rep("""if (['1', '2', '3', '4'].includes(e.key))""", """if (['1', '2', '3', '4', '5'].includes(e.key))""")
rep("""    else if (k === '4') emote();""", """    else if (k === '4') emote();
    else if (k === '5') openSong();""")

# 5. 퀘스트 · 저장
rep("""    { id: 'heart', label: '공감 누르기', goal: 3, bonus: 1 },""", """    { id: 'heart', label: '공감 누르기', goal: 3, bonus: 1 },
    { id: 'song', label: '오늘의 노래 듣기', goal: 1, bonus: 1 },""")
rep("quests: { send: 0, reply: 0, heart: 0 }", "quests: { send: 0, reply: 0, heart: 0, song: 0 }")
rep("if (s && s.v === 1 && s.data) return s.data;", "if (s && s.v === 1 && s.data) { s.data.quests = { ...fresh().quests, ...s.data.quests }; return s.data; }")

# 6. 노래 데이터 · 창
rep("""  /* ---------- 저장 ---------- */""", """  const MOODS = ['짝사랑', '썸', '연애 중', '이별', '위로'];
  const MOOD_LINE = { '짝사랑': '혼자 마음을 키우는 날에', '썸': '설레는 마음이 커지는 날에', '연애 중': '옆 사람에게 고마운 날에', '이별': '마음을 정리하고 싶은 날에', '위로': '조금 지친 마음을 달래고 싶은 날에' };
  const SONGS = [
    { mood: '짝사랑', title: '기다리다', artist: '윤하' },
    { mood: '짝사랑', title: '좋은 날', artist: '아이유' },
    { mood: '짝사랑', title: '주저하는 연인들을 위해', artist: '잔나비' },
    { mood: '썸', title: '우주를 줄게', artist: '볼빨간사춘기' },
    { mood: '썸', title: '사랑은 은하수 다방에서', artist: '10CM' },
    { mood: '썸', title: '선물', artist: '멜로망스' },
    { mood: '썸', title: '벚꽃 엔딩', artist: '버스커 버스커' },
    { mood: '연애 중', title: '너의 모든 순간', artist: '성시경' },
    { mood: '연애 중', title: '모든 날, 모든 순간', artist: '폴킴' },
    { mood: '연애 중', title: '오랜 날 오랜 밤', artist: '악동뮤지션' },
    { mood: '연애 중', title: '감사', artist: '김동률' },
    { mood: '이별', title: '바람이 분다', artist: '이소라' },
    { mood: '이별', title: '예뻤어', artist: 'DAY6' },
    { mood: '이별', title: '사랑했지만', artist: '김광석' },
    { mood: '이별', title: '정말 사랑했을까', artist: '브라운 아이드 소울' },
    { mood: '위로', title: '좋은 밤 좋은 꿈', artist: '너드커넥션' },
    { mood: '위로', title: '그건 아마 우리의 잘못은 아닐 거야', artist: '백예린' },
  ];

  /* ---------- 저장 ---------- */""")

rep("""  function ladderHTML(cur) {""", """  const ICON_RECORD = (s, cls = 'a-spin') => `<svg class="${cls}" width="${s}" height="${s}" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22" fill="#2B2A33"/><circle cx="24" cy="24" r="16" fill="none" stroke="#55535E" stroke-width="1.5"/><circle cx="24" cy="24" r="12" fill="none" stroke="#55535E" stroke-width="1"/><circle cx="24" cy="24" r="8" fill="#E8607A"/><circle cx="24" cy="24" r="2.5" fill="#FFF8EE"/></svg>`;
  function todaySong() {
    const d = new Date();
    const key = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
    return SONGS[(key * 7) % SONGS.length];
  }
  let songMood = null, songIdx = 0;
  function openSong(mood = songMood) {
    songMood = mood;
    const list = mood ? SONGS.filter(x => x.mood === mood) : null;
    const s = list ? list[songIdx % list.length] : todaySong();
    const url = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(`${s.artist} ${s.title}`);
    const questDone = state.quests.song >= 1;
    openModal(`${head('사랑 노래 주크박스', mood ? `${MOOD_LINE[mood]} 들어 보세요` : '오늘의 사랑 노래를 골라 왔어요', ICON_RECORD(46))}
      <div class="song-card">
        ${ICON_RECORD(96)}
        <div class="info">
          <span class="tagpill">${mood ? esc(mood) : '오늘의 노래 · ' + esc(s.mood)}</span>
          <span class="title">${esc(s.title)}</span>
          <span style="font-size:16px;color:var(--ink-soft)">${esc(s.artist)}</span>
        </div>
      </div>
      <div class="actions">
        <a class="btn primary" id="listen" href="${url}" target="_blank" rel="noopener noreferrer">유튜브에서 듣기${questDone ? '' : ' <span class="plus">퀘스트 ♥+1</span>'}</a>
        ${mood ? '<button type="button" class="btn" id="nextSong">다른 곡 추천</button>' : ''}
      </div>
      <p class="small" style="margin:0">유튜브 검색 결과가 새 창으로 열려요.</p>
      <div class="field">
        <div class="flabel">지금 마음은 어떤가요?</div>
        <div class="chips">${[null, ...MOODS].map(m => `<button type="button" class="chip${m === mood ? ' on' : ''}" data-mood="${m || ''}" aria-pressed="${m === mood}">${m || '오늘의 노래'}</button>`).join('')}</div>
      </div>`);
    $$('[data-mood]', panel).forEach(b => b.addEventListener('click', () => { songIdx = 0; openSong(b.dataset.mood || null); }));
    const next = $('#nextSong', panel);
    if (next) next.addEventListener('click', () => { songIdx++; openSong(mood); });
    $('#listen', panel).addEventListener('click', () => {
      addChat('알림', `지금 듣는 노래: ${s.title} - ${s.artist}`);
      say(me, `♪ ${s.title}`, 3500);
      progress('song');
    });
  }

  function ladderHTML(cur) {""")
open(p, 'w').write(s)
js = re.search(r'<script>(.*)</script>', s, re.S).group(1)
open(p + '.check.js', 'w').write(js)
print('ok')
