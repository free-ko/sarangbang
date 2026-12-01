"use client";

import { Modal } from "@/shared/ui";
import { Ladder, getLevelInfo } from "@/features/growth";

interface INpcModalProps {
  love: number;
  color: string;
  onEditProfile: () => void;
  onWriteOwnerLetter: () => void;
  hasNewOwnerReply: boolean;
  onClose: () => void;
}

export function NpcModal({ love, color, onEditProfile, onWriteOwnerLetter, hasNewOwnerReply, onClose }: INpcModalProps) {
  const currentLevel = getLevelInfo(love);
  return (
    <Modal title="사랑방 주인" sub="사랑방에 온 걸 환영해요" onClose={onClose}>
      <p style={{ margin: 0, lineHeight: 1.7 }}>
        여기서는 누구나 이름 없이 사랑 고민을 나눠요. 고민을 털어놓거나 다른 사람 고민에 답해 주면, 마음이 전해진 만큼 캐릭터가 <b>사랑</b>을 먹고 자라요.
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 8, fontSize: 14 }}>
        <div className="reply" style={{ background: "var(--white)" }}>
          우체통에 편지 보내기 <b style={{ color: "var(--rose-dark)" }}>+3</b>
        </div>
        <div className="reply" style={{ background: "var(--rose-soft)" }}>
          고민에 답장 쓰기 <b style={{ color: "var(--rose-dark)" }}>+5</b>
        </div>
        <div className="reply" style={{ background: "var(--lemon)" }}>
          내 고민이 공감 받기 <b style={{ color: "var(--rose-dark)" }}>+1</b>
        </div>
        <div className="reply" style={{ background: "var(--sky)" }}>
          퀘스트 깨기 <b style={{ color: "var(--rose-dark)" }}>보너스</b>
        </div>
      </div>
      <div className="field">
        <div className="flabel">
          자라는 단계 · 지금 Lv.{currentLevel.level} {currentLevel.name}
        </div>
        <Ladder current={currentLevel.level} color={color} />
      </div>
      <button type="button" className="reply npc-letter" onClick={onWriteOwnerLetter}>
        <span>
          ✉️ <b>주인장에게 편지 남기기</b>
          {hasNewOwnerReply && <span className="npc-letter-badge">새 답장</span>}
        </span>
        <span className="small">바라는 점이나 고마운 마음을 사랑방 주인에게만 전해요</span>
      </button>
      <div className="actions">
        <button type="button" className="btn" onClick={onEditProfile}>
          닉네임 · 옷 색 바꾸기
        </button>
        <button type="button" className="btn primary" onClick={onClose}>
          알겠어요
        </button>
      </div>
    </Modal>
  );
}
