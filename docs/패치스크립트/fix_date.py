import sys
p = sys.argv[1]
s = open(p).read()
def rep(old, new, count=1):
    global s
    n = s.count(old)
    assert n == count, (n, old[:90])
    s = s.replace(old, new)

# 1) 창을 닫아도 영화 데이트가 끝나지 않게
rep("    if (wasDate && date) endDate();\n", "")
rep("""      <div class="actions"><button type="button" class="btn" data-close-now>${d ? '영화 다 봤어요' : '스크린에서 물러나기'}</button></div>`, false, false, true);""",
    """      ${d ? '<p class="small" style="margin:0">창을 닫아도 같이 보는 중이에요. 스크린 앞에서 Space를 누르면 이 창이 다시 열려요.</p>' : ''}
      <div class="actions"><button type="button" class="btn" data-close-now>${d ? '창 닫기' : '스크린에서 물러나기'}</button>${d ? '<button type="button" class="btn primary" id="cineEnd">영화 다 봤어요</button>' : ''}</div>`, false, false, true);""")
rep("""    if (d) panel.dataset.date = '1';
""", """    if (d) $('#cineEnd', panel).addEventListener('click', () => { closeModal(); if (date && date.kind === 'movie') endDate(); });
""")

# 2) 영화관을 나가면 영화 데이트를 마무리해요
rep("""  function setScene(next) {
    if (transit || scene === next) return;
""", """  function setScene(next) {
    if (transit || scene === next) return;
    if (scene === 'cinema' && date && date.kind === 'movie') endDate();
""")

# 3) 같이 있는 상대는 예전에 걸어 둔 귀가·약속 타이머로 사라지지 않게
rep("""  function sendHome(p) {
    p.goal""", """  function sendHomeLater(p, ms) {
    clearTimeout(p.homeTimer);
    p.homeTimer = setTimeout(() => { if (date && date.p === p) return; sendHome(p); }, ms);
  }
  function sendHome(p) {
    p.goal""")
rep("    setTimeout(() => sendHome(r.p), 3500);", "    sendHomeLater(r.p, 3500);")
rep("    setTimeout(() => sendHome(p), 3000);", "    sendHomeLater(p, 3000);")
rep("    setTimeout(() => sendHome(d.p), 3500);", "    sendHomeLater(d.p, 3500);", 2)
rep("""      if (!promise || promise.p !== p) return;
      p.scene = 'cafe';""", """      if (!promise || promise.p !== p || (date && date.p === p)) return;
      p.scene = 'cafe';""")
rep("""    date = { p, kind, until: performance.now() + WALK_MS };
""", """    date = { p, kind, until: performance.now() + WALK_MS };
    clearTimeout(p.homeTimer);
    if (promise && promise.p === p) { clearTimeout(promise.timer); promise = null; }
""")

# 4) 상태 막대: 산책 10초 전 안내, 영화 보는 중 표시
rep("""    if (!date || date.kind !== 'walk' || promise) return;
    const left = Math.max(0, date.until - performance.now());
    const bar = $('#promiseBar');
    bar.hidden = false;""", """    if (!date || promise) return;
    const bar = $('#promiseBar');
    bar.hidden = false;
    if (date.kind === 'movie') { bar.querySelector('span').textContent = `${date.p.name}님과 영화 보는 중 · 스크린 앞에서 Space로 창을 열어요`; return; }
    const left = Math.max(0, date.until - performance.now());
    if (left < 10000 && !date.warned) { date.warned = true; say(date.p, '곧 가 봐야 해요… 영화관 갈래요?', 3000); toast('산책이 10초 남았어요. 영화관에 들어가면 같이 영화를 봐요'); }""")

open(p, 'w').write(s)
print('ok')
