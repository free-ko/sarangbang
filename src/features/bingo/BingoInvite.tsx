"use client";

import { toast } from "@/shared/ui";
import { inviteLink } from "./bingoStorage";

const SHARE_TITLE = "우리의 데이트 빙고 ♡";

interface IBingoInviteProps {
  code: string;
  partnerNickname: string | null;
}

export function BingoInvite({ code, partnerNickname }: IBingoInviteProps) {
  const link = inviteLink(code);

  const handleShare = async () => {
    const text = `사랑방에서 데이트 빙고 하자! 링크를 누르면 바로 들어와요. (초대 코드 ${code})`;
    if (navigator.share) {
      try {
        await navigator.share({ title: SHARE_TITLE, text, url: link });
        return;
      } catch {
        // [라이브러리]: 공유 창을 닫아도 오류로 와서, 그때는 아무것도 하지 않아요.
        return;
      }
    }
    try {
      await navigator.clipboard.writeText(`${text}\n${link}`);
      toast("초대 링크를 복사했어요. 메신저에 붙여 넣어 보내 주세요");
    } catch {
      toast(`초대 코드는 ${code}예요`);
    }
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      toast("초대 코드를 복사했어요");
    } catch {
      toast(`초대 코드는 ${code}예요`);
    }
  };

  return (
    <div className="bingo-invite">
      {partnerNickname ? (
        <p className="bingo-waiting-title">✅ {partnerNickname}님이 들어왔어요</p>
      ) : (
        <>
          <p className="bingo-waiting-title">상대를 초대해 주세요</p>
          <p className="small" style={{ margin: 0 }}>
            링크를 받은 사람은 누르기만 하면 이 빙고방으로 들어와요.
          </p>
        </>
      )}
      <button type="button" className="bingo-code" onClick={handleCopyCode} aria-label={`초대 코드 ${code} 복사하기`}>
        {code}
      </button>
      {!partnerNickname && (
        <button type="button" className="btn primary" onClick={handleShare}>
          💌 초대 링크 보내기
        </button>
      )}
    </div>
  );
}
