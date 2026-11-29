import type { Ref } from "react";
import { CharacterSvg } from "@/shared/character";
import { CHAR_SIZE } from "@/entities/scene";

interface ICharacterProps {
  name: string;
  level: number;
  color: string;
  me?: boolean;
  ears?: boolean;
  /** 게임 루프가 transform · z-index · 걷기 상태를 직접 바꿀 수 있게 루트 요소를 넘겨요 */
  ref?: Ref<HTMLDivElement>;
}

/**
 * 캐릭터 한 명. 위치는 React 상태가 아니라 게임 루프가 style.transform으로 바꿔요 (PRD 9. 기술 구조).
 * 구조는 연습 버전 makeEnt()와 같아요: .bubble · .sprite > .flip > svg · .tag
 */
export function Character({ name, level, color, me = false, ears = true, ref }: ICharacterProps) {
  const width = CHAR_SIZE[level] ?? CHAR_SIZE[2];
  const height = Math.round((width * 72) / 64);

  return (
    <div ref={ref} className="ent" style={{ "--h": `${height}px` } as React.CSSProperties}>
      <div className="bubble" hidden />
      <div className="sprite">
        <div className="flip">
          <CharacterSvg level={level} color={color} width={width} ears={ears} />
        </div>
      </div>
      <div className={`tag${me ? " me" : ""}`}>{me ? `${name} (나)` : name}</div>
    </div>
  );
}
