"use client";

import { useState, type ChangeEvent, type KeyboardEvent } from "react";
import { HeartIcon, Modal } from "@/shared/ui";
import { SPOTS, type TSpotId } from "@/entities/scene";
import { CONFESS_COMMON, CONFESS_SUBWAY, OUTINGS, type TOutingKind } from "./lines";

type TConfessLineGroup = [label: string, lines: string[]];

const SUBWAY_LINE_GROUP: TConfessLineGroup = ["지하철에서", CONFESS_SUBWAY];
const COMMON_LINE_GROUP: TConfessLineGroup = ["언제든", CONFESS_COMMON];
const OWN_LINE_MAX_LENGTH = 30;
const REPORT_REASON_MAX_LENGTH = 100;

interface IConfessModalProps {
  name: string;
  isInSubway: boolean;
  promiseWith: string | null;
  outingWith: string | null;
  onConfess: (line: string) => void;
  onPromise: (spot: TSpotId) => void;
  onOuting: (kind: TOutingKind) => void;
  onMusic: () => void;
  onMute: () => void;
  onReport: (reason: string) => void;
  onClose: () => void;
}

export function ConfessModal({ name, isInSubway, promiseWith, outingWith, onConfess, onPromise, onOuting, onMusic, onMute, onReport, onClose }: IConfessModalProps) {
  const [ownLine, setOwnLine] = useState<string>("");
  const [isReporting, setIsReporting] = useState<boolean>(false);
  const [reportReason, setReportReason] = useState<string>("");
  const [hasEmptyLineError, setHasEmptyLineError] = useState<boolean>(false);
  const confessLineGroups = isInSubway ? [SUBWAY_LINE_GROUP, COMMON_LINE_GROUP] : [COMMON_LINE_GROUP, SUBWAY_LINE_GROUP];

  const handleOwnLineSend = () => {
    const trimmedLine = ownLine.trim();
    if (!trimmedLine) {
      setHasEmptyLineError(true);
      return;
    }
    onConfess(trimmedLine);
  };

  const handleOwnLineChange = (event: ChangeEvent<HTMLInputElement>) => {
    setOwnLine(event.target.value);
    setHasEmptyLineError(false);
  };

  const handleOwnLineKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
    event.preventDefault();
    handleOwnLineSend();
  };

  return (
    <Modal title="고백하기" sub={`${name}님에게 마음을 전해요`} icon={<HeartIcon size={40} className="a-beat" />} onClose={onClose}>
      <div className="reward" style={{ flexDirection: "column", alignItems: "stretch", gap: 10, background: "var(--lemon)" }}>
        <span>
          <b>카페 약속 잡기</b> · 둘만 이야기할 수 있는 조용한 자리로 불러요. 상대가 수락하면 2분 안에 만나야 해요.
        </span>
        <div className="chips">
          {(Object.keys(SPOTS) as TSpotId[]).map((spotId) => (
            <button key={spotId} type="button" className="chip line" disabled={!!promiseWith} onClick={() => onPromise(spotId)}>
              {SPOTS[spotId].name}로 와 주세요
            </button>
          ))}
        </div>
        {promiseWith && <span className="small">이미 {promiseWith}님과 약속이 있어요</span>}
      </div>
      <div className="field">
        <div className="flabel">같이 가자고 하기</div>
        <div className="chips">
          {(Object.keys(OUTINGS) as TOutingKind[]).map((outingKind) => (
            <button key={outingKind} type="button" className="chip line" disabled={!!outingWith} onClick={() => onOuting(outingKind)}>
              {OUTINGS[outingKind].ask}
            </button>
          ))}
          <button type="button" className="chip line" onClick={onMusic}>
            카페에서 음악 같이 들을래요?
          </button>
        </div>
        {outingWith && <span className="small">지금은 {outingWith}님과 함께 있어요</span>}
      </div>
      {confessLineGroups.map(([groupLabel, lines]) => (
        <div key={groupLabel} className="field">
          <div className="flabel">{groupLabel}</div>
          <div className="chips">
            {lines.map((line) => (
              <button key={line} type="button" className="chip line" onClick={() => onConfess(line)}>
                {line}
              </button>
            ))}
          </div>
        </div>
      ))}
      <div className="field">
        <label className="flabel" htmlFor="ownLine">
          직접 쓰기
        </label>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <input
            id="ownLine"
            className="fb-input"
            style={{ flex: 1, minWidth: 180 }}
            type="text"
            maxLength={OWN_LINE_MAX_LENGTH}
            autoComplete="off"
            placeholder="30자 안에서 마음을 적어요"
            value={ownLine}
            onChange={handleOwnLineChange}
            onKeyDown={handleOwnLineKeyDown}
          />
          <button type="button" className="btn primary" onClick={handleOwnLineSend}>
            전하기
          </button>
        </div>
        {hasEmptyLineError && <p className="err">한 글자 이상 적어 주세요.</p>}
      </div>
      <div className="field" style={{ borderTop: "2px dashed #D5D2DA", paddingTop: 12 }}>
        <div className="row-between" style={{ gap: 8, flexWrap: "wrap" }}>
          <span className="small">불편한 사람이면 내 화면에서 가리거나 신고할 수 있어요.</span>
          <span style={{ display: "flex", gap: 8 }}>
            <button type="button" className="btn small" onClick={onMute}>
              이 사람 안 보기
            </button>
            <button type="button" className="btn small" onClick={() => setIsReporting((previousIsReporting) => !previousIsReporting)}>
              신고하기
            </button>
          </span>
        </div>
        {isReporting && (
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <input
              className="fb-input"
              style={{ flex: 1, minWidth: 180 }}
              maxLength={REPORT_REASON_MAX_LENGTH}
              placeholder="어떤 점이 불편했는지 적어 주세요 (선택, 100자)"
              value={reportReason}
              onChange={(event) => setReportReason(event.target.value)}
            />
            <button type="button" className="btn small primary" onClick={() => onReport(reportReason.trim())}>
              신고 보내기
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
}
