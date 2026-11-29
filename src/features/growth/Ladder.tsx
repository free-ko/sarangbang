import { CharacterSvg } from "@/shared/character";
import { LEVELS } from "./levels";

interface ILadderProps {
  current: number;
  color: string;
}

export function Ladder({ current, color }: ILadderProps) {
  return (
    <div className="ladder">
      {LEVELS.map((level) => (
        <div key={level.level} className={`rung${level.level === current ? " now" : ""}${level.level > current ? " locked" : ""}`}>
          <CharacterSvg level={level.level} color={color} width={30 + level.level * 6} />
          <b>Lv.{level.level}</b>
          <span>{level.name}</span>
          <span className="small">사랑 {level.requiredLove}개</span>
        </div>
      ))}
    </div>
  );
}
