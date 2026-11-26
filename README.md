# 사랑방

팀원끼리 여는 사랑방 모임용 2D 마을 웹. 기획과 개발 순서는 [`docs/PRD.md`](docs/PRD.md)를 봐요.

## 시작하기

```bash
pnpm install
cp .env.example .env.local   # Supabase URL · publishable key 입력
pnpm dev
```

http://localhost:3000 에서 "Supabase 연결됨"이 보이면 T1 완료예요.

## 기술

Next.js(App Router) · TypeScript · Tailwind CSS · Supabase(Postgres, Auth, Realtime) · Vercel
