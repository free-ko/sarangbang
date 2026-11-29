"use client";

import { Modal } from "@/shared/ui";
import { SCENE_NAME, TRAVEL, type TSceneId } from "@/entities/scene";

const MapIcon = () => (
  <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#2B2A33" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z" fill="#D6F0E4" />
    <path d="M9 4v14M15 6v14" />
  </svg>
);

interface ITravelModalProps {
  scene: TSceneId;
  /** 카페 약속이 있으면 카페 카드에 "약속 장소"를 붙여요 */
  hasPromise: boolean;
  /** 장면별 접속 인원 */
  counts?: Partial<Record<TSceneId, number>>;
  onGo: (scene: TSceneId) => void;
  onClose: () => void;
}

/** 이동 메뉴 (US-26, 단축키 7) */
export function TravelModal({ scene, hasPromise, counts = {}, onGo, onClose }: ITravelModalProps) {
  return (
    <Modal title="어디로 갈까요?" sub={`지금은 ${SCENE_NAME[scene]}에 있어요`} icon={<MapIcon />} onClose={onClose}>
      <div className="travel">
        {TRAVEL.map((t) => {
          const here = t.id === scene;
          return (
            <button key={t.id} type="button" className="travel-card" style={{ background: t.bg }} disabled={here} onClick={() => onGo(t.id)}>
              <b>{SCENE_NAME[t.id]}</b>
              <span style={{ fontWeight: 700, color: (counts[t.id] ?? 0) > 0 ? "var(--rose-dark)" : "var(--ink-soft)" }}>
                {(counts[t.id] ?? 0) > 0 ? `● 지금 ${counts[t.id]}명` : "○ 아무도 없어요"}
              </span>
              <span>{t.desc}</span>
              {here ? (
                <span className="lvtag">지금 여기</span>
              ) : hasPromise && t.id === "cafe" ? (
                <span className="lvtag" style={{ background: "var(--rose)" }}>
                  약속 장소
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
      <p className="small" style={{ margin: 0 }}>
        사랑방 마을과 번화가는 지하철로 이어져 있어요. 여기서 고르면 바로 이동해요.
      </p>
    </Modal>
  );
}
