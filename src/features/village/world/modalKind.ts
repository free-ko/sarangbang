export type TModalKind =
  | { kind: "npc" }
  | { kind: "profile" }
  | { kind: "letter" }
  | { kind: "bottle" }
  | { kind: "board" }
  | { kind: "boardLetter"; letterId: string }
  | { kind: "inbox" }
  | { kind: "feedback" }
  | { kind: "levelUp"; level: number }
  | { kind: "jukebox" }
  | { kind: "fortune" }
  | { kind: "travel" }
  | { kind: "confess"; sid: string; name: string }
  | { kind: "reply"; sid: string; name: string; line: string }
  | { kind: "cinema" }
  | { kind: "music" }
  | { kind: "wish" }
  | { kind: "bingo" }
  | { kind: "ownerLetter" }
  | { kind: "tour" }
  | { kind: "mmenu" }
  | { kind: "mchat" }
  | { kind: "musicOffer"; sid: string; name: string; until: number }
  | null;

export interface IPeerTarget {
  sid: string;
  name: string;
}
