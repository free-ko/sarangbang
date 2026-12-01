import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BingoPreview, type TBingoPreviewStage } from "@/features/bingo";
import { Toaster } from "@/shared/ui";

const STAGES: TBingoPreviewStage[] = ["setup", "waiting", "playing", "done"];

interface IBingoStageProps {
  searchParams: PageProps<"/dev/bingo">["searchParams"];
}

async function BingoStage({ searchParams }: IBingoStageProps) {
  const { stage } = await searchParams;
  const previewStage = STAGES.find((option) => option === stage) ?? "setup";
  return <BingoPreview stage={previewStage} />;
}

export default function DevBingoPage({ searchParams }: PageProps<"/dev/bingo">) {
  // [정책]: 개발 서버에서만 여는 빙고 화면 미리보기라 배포 빌드에서는 404를 보여 줘요.
  if (process.env.NODE_ENV !== "development") notFound();
  return (
    <main style={{ padding: 16 }}>
      <Suspense>
        <BingoStage searchParams={searchParams} />
      </Suspense>
      <Toaster />
    </main>
  );
}
