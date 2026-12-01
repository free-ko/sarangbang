export type TBingoStatus = "setup" | "playing" | "done";
export type TBingoWinner = "me" | "partner" | "both";

export interface IBingoRoom {
  id: string;
  code: string;
  status: TBingoStatus;
  is_host: boolean;
  items: string[];
  my_nickname: string;
  partner_nickname: string | null;
  my_layout: number[] | null;
  is_my_locked: boolean;
  is_partner_locked: boolean;
  partner_layout: number[] | null;
  checked: number[];
  my_lines: number;
  partner_lines: number | null;
  winner: TBingoWinner | null;
  my_wish: string | null;
  partner_wish: string | null;
}

export interface IBingoRoomSummary {
  id: string;
  code: string;
  status: TBingoStatus;
  is_host: boolean;
  partner_nickname: string | null;
  winner: TBingoWinner | null;
}
