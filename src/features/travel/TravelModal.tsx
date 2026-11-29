"use client";

import { Modal } from "@/shared/ui";
import { SCENE_NAME, TRAVEL, type TSceneId } from "@/entities/scene";

const PROMISE_SCENE: TSceneId = "cafe";

const MapIcon = () => (
  <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#2B2A33" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z" fill="#D6F0E4" />
    <path d="M9 4v14M15 6v14" />
  </svg>
);

interface ITravelModalProps {
  scene: TSceneId;
  hasPromise: boolean;
  counts?: Partial<Record<TSceneId, number>>;
  onGo: (scene: TSceneId) => void;
  onClose: () => void;
}

export function TravelModal({ scene, hasPromise, counts = {}, onGo, onClose }: ITravelModalProps) {
  return (
    <Modal title="어디로 갈까요?" sub={`지금은 ${SCENE_NAME[scene]}에 있어요`} icon={<MapIcon />} onClose={onClose}>
      <div className="travel">
        {TRAVEL.map((destination) => {
          const isHere = destination.id === scene;
          const peopleCount = counts[destination.id] ?? 0;
          const isPromisePlace = !isHere && hasPromise && destination.id === PROMISE_SCENE;
          return (
            <button key={destination.id} type="button" className="travel-card" style={{ background: destination.bg }} disabled={isHere} onClick={() => onGo(destination.id)}>
              <b>{SCENE_NAME[destination.id]}</b>
              <span style={{ fontWeight: 700, color: peopleCount > 0 ? "var(--rose-dark)" : "var(--ink-soft)" }}>
                {peopleCount > 0 ? `● 지금 ${peopleCount}명` : "○ 아무도 없어요"}
              </span>
              <span>{destination.desc}</span>
              {isHere && <span className="lvtag">지금 여기</span>}
              {isPromisePlace && (
                <span className="lvtag" style={{ background: "var(--rose)" }}>
                  약속 장소
                </span>
              )}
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
