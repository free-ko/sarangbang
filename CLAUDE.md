# 사랑방

팀원끼리 2D 마을을 돌아다니며 사랑 고민을 익명으로 나누는 웹 서비스.

## 기준 문서
- `docs/PRD.md`: 기능·정책·DB·RPC·개발 순서(T1~T24)의 단일 기준. 개발은 `11. 개발 순서`를 위에서부터 진행한다.
- `docs/연습버전/sarangbang-play.html`: 동작·숫자의 기준(브라우저로 바로 열 수 있음). PRD와 다르면 PRD `0. 결정 사항`이 우선.
- `docs/디자인/`: 디자인 캔버스 원본.
- `docs/패치스크립트/`: 연습 버전 제작에 쓴 참고 스크립트. 실행하지 않는다.

## 구조 규칙 (PRD 9. 기술 구조)
- Next.js App Router + TypeScript. 계층은 아래 방향으로만 import한다(위 계층이 아래를 쓴다).
  - `src/app/`: 라우트. `page.tsx`는 얇게 두고 화면은 기능 모듈에서 가져온다.
  - `src/features/<기능>/`: 기능 모듈. 다른 기능은 `@/features/<기능>` 배럴로만 가져온다. 마을 화면은 `features/village/{world,hud,realtime}`.
  - `src/entities/scene/`: 장면·장소·좌표·충돌처럼 여러 기능이 같이 쓰는 도메인 값.
  - `src/shared/`: 화면·도메인과 무관한 공용(`supabase`, `realtime`, `hooks`, `ui`, `sound`, `character`, `time`, `notify`).
- 배럴(`index.ts`): 하위 폴더 index는 폴더 안 파일을 모두 내보내고, 모듈 루트 index는 밖에서 쓰는 것만 내보낸다. 서버 전용(`shared/supabase/server.ts`·`proxy.ts`)은 배럴에 넣지 않는다. 같은 모듈 안은 상대 경로로 import한다.
- 코딩 컨벤션은 팀 문서(`ai-hub-master/plugins/frontend/skills/web-conventions`, `code-hygiene`)를 따른다. 요점: `I`/`T` 접두, 줄임말 금지, 인자 3개 이상은 객체(`max-params: 2`), 기명 `useEffect`, 훅은 `{ data, state, actions }` 반환, 주석은 `[정책]:`·`[백엔드]:`·`[라이브러리]:`·`[주의]:` 머리말만.
- 마을 화면의 최신 값을 콜백에서 읽을 때는 `useLatestRef`(`@/shared/hooks`)를 쓴다.
- 모든 데이터 읽기·쓰기는 Supabase RPC로만 한다. 테이블은 RLS를 켜고 직접 접근 정책을 두지 않는다.
- `author_id`·이메일·사용자 id는 클라이언트로 내려보내지 않는다.
- SQL은 `supabase/migrations/`에서 관리한다.
- 마을 화면은 rAF 루프에서 `ref`로 `transform`을 직접 바꾸고, 프레임마다 React 상태를 바꾸지 않는다.

## 명령
- `pnpm dev` / `pnpm build` / `pnpm lint`
