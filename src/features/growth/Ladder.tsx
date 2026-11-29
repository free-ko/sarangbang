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
        <div key={level.lv} className={`rung${level.lv === current ? " now" : ""}${level.lv > current ? " locked" : ""}`}>
          <CharacterSvg level={level.lv} color={color} width={30 + level.lv * 6} />
          <b>Lv.{level.lv}</b>
          <span>{level.name}</span>
          <span className="small">사랑 {level.need}개</span>
        </div>
      ))}
    </div>
  );
}
