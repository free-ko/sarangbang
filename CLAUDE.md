# 사랑방

팀원끼리 2D 마을을 돌아다니며 사랑 고민을 익명으로 나누는 웹 서비스.

## 기준 문서
- `docs/PRD.md`: 기능·정책·DB·RPC·개발 순서(T1~T24)의 단일 기준. 개발은 `11. 개발 순서`를 위에서부터 진행한다.
- `docs/연습버전/sarangbang-play.html`: 동작·숫자의 기준(브라우저로 바로 열 수 있음). PRD와 다르면 PRD `0. 결정 사항`이 우선.
- `docs/디자인/`: 디자인 캔버스 원본.
- `docs/패치스크립트/`: 연습 버전 제작에 쓴 참고 스크립트. 실행하지 않는다.

## 구조 규칙 (PRD 9. 기술 구조)
- Next.js App Router + TypeScript, 기능별 폴더는 `src/features/<기능>/`, 공용은 `src/shared/`.
- 모든 데이터 읽기·쓰기는 Supabase RPC로만 한다. 테이블은 RLS를 켜고 직접 접근 정책을 두지 않는다.
- `author_id`·이메일·사용자 id는 클라이언트로 내려보내지 않는다.
- SQL은 `supabase/migrations/`에서 관리한다.
- 마을 화면은 rAF 루프에서 `ref`로 `transform`을 직접 바꾸고, 프레임마다 React 상태를 바꾸지 않는다.

## 명령
- `pnpm dev` / `pnpm build` / `pnpm lint`
