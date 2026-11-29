"use client";

import { useState, type ReactNode } from "react";
import { Modal } from "@/shared/ui";
import { CharacterSvg } from "@/shared/character";

const TOUR_STORAGE_KEY = "sarangbang:tour";
const TOUR_DONE_VALUE = "1";
const CHARACTER_LEVELS = [1, 2, 3, 4, 5];

export function tourDone() {
  try {
    return window.localStorage.getItem(TOUR_STORAGE_KEY) === TOUR_DONE_VALUE;
  } catch {
    return true;
  }
}

function markTourDone() {
  try {
    window.localStorage.setItem(TOUR_STORAGE_KEY, TOUR_DONE_VALUE);
  } catch {
    // [정책]: 저장하지 못하면 다음 접속에 안내를 한 번 더 보여 줘요.
  }
}

interface ITourStep { title: string; body: ReactNode; art: ReactNode }

interface ITourModalProps {
  color: string;
  onClose: () => void;
}

export function TourModal({ color, onClose }: ITourModalProps) {
  const [stepIndex, setStepIndex] = useState<number>(0);
  const steps: ITourStep[] = [
    {
      title: "사랑방에 온 걸 환영해요!",
      art: <CharacterSvg level={1} color={color} width={70} />,
      body: "여기서는 무작위 닉네임으로만 보여요. 실명도 이메일도 보이지 않으니 편하게 마음을 꺼내 보세요.",
    },
    {
      title: "고민은 편지로 나눠요",
      art: <span style={{ fontSize: 44 }}>💌</span>,
      body: (
        <>
          <b>우체통(1)</b>에 고민 편지를 넣고, <b>바닷가(2)</b>에서 유리병을 주워 다른 사람 고민에 답장해요. <b>게시판(3)</b>에서 골라 읽을 수도 있어요.
        </>
      ),
    },
    {
      title: "사랑을 먹고 자라요",
      art: (
        <span style={{ display: "flex", gap: 4, alignItems: "flex-end" }}>
          {CHARACTER_LEVELS.map((level) => (
            <CharacterSvg key={level} level={level} color={color} width={24 + level * 6} />
          ))}
        </span>
      ),
      body: "편지 · 답장 · 공감 · 퀘스트 · 출석으로 사랑을 모으면 알에서 지킴이까지 캐릭터가 진화해요. 매일 들르면 출석 보너스도 있어요.",
    },
    {
      title: "가고 싶은 곳으로 바로 가요",
      art: <span style={{ fontSize: 44 }}>🗺️</span>,
      body: (
        <>
          <b>이동(7)</b>을 누르면 번화가(가운데 소원 트리) · 카페(DJ 음악) · 영화관(유튜브 같이 보기)으로 바로 가요. 사람이 몇 명 있는지도 보여요.
        </>
      ),
    },
    {
      title: "사람과 가까워지기",
      art: <span style={{ fontSize: 44 }}>💞</span>,
      body: (
        <>
          다른 사람 옆에서 <b>Space</b>를 누르면 고백 · 카페 약속 · 같이 산책 · 같이 음악 듣기를 신청할 수 있어요. 불편한 사람은 같은 창에서 <b>안 보기</b>나 <b>신고</b>를 할 수 있어요.
        </>
      ),
    },
    {
      title: "조작은 이렇게 해요",
      art: <span style={{ fontSize: 44 }}>⌨️</span>,
      body: "방향키로 걷고, 장소 앞에서 Space, 채팅은 Enter예요. 휴대폰에서는 아래 버튼을 눌러요. 오른쪽 메뉴의 도움말에서 이 안내를 다시 볼 수 있어요.",
    },
  ];
  const currentStep = steps[stepIndex];
  const isLastStep = stepIndex === steps.length - 1;

  const handleClose = () => {
    markTourDone();
    onClose();
  };

  const handleNextClick = () => {
    if (isLastStep) {
      handleClose();
      return;
    }
    setStepIndex(stepIndex + 1);
  };

  return (
    <Modal title="사랑방 둘러보기" sub={`사랑방 주인의 안내 ${stepIndex + 1} / ${steps.length}`} onClose={handleClose}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, textAlign: "center", padding: "8px 0" }}>
        <div style={{ minHeight: 80, display: "flex", alignItems: "flex-end" }}>{currentStep.art}</div>
        <h3 style={{ margin: 0, fontFamily: "var(--display)", fontWeight: 400, fontSize: 22 }}>{currentStep.title}</h3>
        <p style={{ margin: 0, lineHeight: 1.7, maxWidth: 440 }}>{currentStep.body}</p>
        <div style={{ display: "flex", gap: 6 }} aria-hidden="true">
          {steps.map((_, index) => (
            <span key={index} style={{ width: 8, height: 8, borderRadius: "50%", background: index === stepIndex ? "var(--rose)" : "#D5D2DA" }} />
          ))}
        </div>
      </div>
      <div className="actions">
        {stepIndex > 0 ? (
          <button type="button" className="btn" onClick={() => setStepIndex(stepIndex - 1)}>
            이전
          </button>
        ) : (
          <button type="button" className="btn" onClick={handleClose}>
            건너뛰기
          </button>
        )}
        <button type="button" className="btn primary" onClick={handleNextClick}>
          {isLastStep ? "시작하기" : "다음"}
        </button>
      </div>
    </Modal>
  );
}
