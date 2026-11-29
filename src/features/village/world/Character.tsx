import type { CSSProperties, Ref } from "react";
import { CharacterSvg } from "@/shared/character";
import { CHAR_SIZE } from "@/entities/scene";

const DEFAULT_SIZE_LEVEL = 2;
const CHARACTER_HEIGHT_RATIO = 72 / 64;

interface ICharacterProps {
  name: string;
  level: number;
  color: string;
  isMe?: boolean;
  hasEars?: boolean;
  ref?: Ref<HTMLDivElement>;
}

// [주의]: 게임 루프와 효과 코드가 .bubble · .flip 요소를 클래스명으로 찾아요. 구조나 클래스명을 바꾸면 말풍선과 좌우 방향 전환이 동작하지 않아요.
export function Character({ name, level, color, isMe = false, hasEars = true, ref }: ICharacterProps) {
  const width = CHAR_SIZE[level] ?? CHAR_SIZE[DEFAULT_SIZE_LEVEL];
  const height = Math.round(width * CHARACTER_HEIGHT_RATIO);

  return (
    <div ref={ref} className="ent" style={{ "--h": `${height}px` } as CSSProperties}>
      <div className="bubble" hidden />
      <div className="sprite">
        <div className="flip">
          <CharacterSvg level={level} color={color} width={width} hasEars={hasEars} />
        </div>
      </div>
      <div className={`tag${isMe ? " me" : ""}`}>{isMe ? `${name} (나)` : name}</div>
    </div>
  );
}
