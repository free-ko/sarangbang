import { CharacterSvg } from "@/shared/character/CharacterSvg";
import { LEVELS } from "./levels";

/** 자라는 단계 5칸 */
export function Ladder({ current, color }: { current: number; color: string }) {
  return (
    <div className="ladder">
      {LEVELS.map((l) => (
        <div key={l.lv} className={`rung${l.lv === current ? " now" : ""}${l.lv > current ? " locked" : ""}`}>
          <CharacterSvg level={l.lv} color={color} width={30 + l.lv * 6} />
          <b>Lv.{l.lv}</b>
          <span>{l.name}</span>
          <span className="small">사랑 {l.need}개</span>
        </div>
      ))}
    </div>
  );
}
