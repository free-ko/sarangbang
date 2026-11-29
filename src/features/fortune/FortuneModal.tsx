"use client";

import { useEffect, useRef, useState } from "react";
import { Modal } from "@/shared/ui";
import { loadFortune, readFortune, saveFortune, todayStr, WEATHERS, type TLuckyPlace, type ISavedFortune, type TWeatherId } from "./fortune";

const Ball = () => (
  <svg className="a-grow" width="46" height="46" viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="11" r="8" fill="#CFE3FA" stroke="#2B2A33" strokeWidth="1.8" />
    <rect x="7" y="18" width="10" height="4" rx="1.5" fill="#9A6B45" stroke="#2B2A33" strokeWidth="1.5" />
    <circle cx="9.5" cy="8.5" r="2" fill="#FFFFFF" />
  </svg>
);

interface IFortuneModalProps {
  /** 날씨 API로 받은 오늘 날씨. 고르기 전에 미리 골라 두고, 바꿀 수 있어요 (D-08) */
  suggested?: TWeatherId | null;
  /** 오늘 처음 결과를 봤을 때 (퀘스트 · 채팅 알림) */
  onSeen: (summary: string) => void;
  onGoLucky: (place: TLuckyPlace) => void;
  onClose: () => void;
}

/** 사랑 점집 (US-15). 생년월일은 서버로 보내지 않아요 (R-06) */
export function FortuneModal({ suggested = null, onSeen, onGoLucky, onClose }: IFortuneModalProps) {
  const [saved, setSaved] = useState<ISavedFortune | null>(() => loadFortune());
  const today = todayStr();
  const [edit, setEdit] = useState(false);
  const ready = !edit && saved && saved.date === today;

  const [birth, setBirth] = useState(saved?.birth ?? "");
  const [weather, setWeather] = useState<TWeatherId | null>(saved?.date === today ? saved.weather : suggested);
  const [err, setErr] = useState("");
  const birthRef = useRef<HTMLInputElement>(null);

  const result = ready ? readFortune(saved.birth, saved.weather, saved.date) : null;
  const seenRef = useRef(false);
  const onSeenRef = useRef(onSeen);
  useEffect(() => {
    onSeenRef.current = onSeen;
  });
  useEffect(() => {
    if (result && !seenRef.current) {
      seenRef.current = true;
      onSeenRef.current(`오늘의 사랑 지수는 ${result.score}점, 행운의 장소는 ${result.place[1]}`);
    }
  }, [result]);

  if (!result) {
    const submit = () => {
      if (!birth || birth < "1930-01-01" || birth > today) {
        setErr("생년월일을 골라 주세요.");
        birthRef.current?.focus();
        return;
      }
      if (!weather) {
        setErr("오늘 날씨를 하나 골라 주세요.");
        return;
      }
      const f = { birth, weather, date: today };
      saveFortune(f);
      setSaved(f);
      setEdit(false);
    };
    return (
      <Modal title="사랑 점집" sub="생년월일과 오늘 날씨로 사랑 운세를 봐 드려요" icon={<Ball />} onClose={onClose}>
        <div className="field">
          <label className="flabel" htmlFor="birth">
            생년월일
          </label>
          <input ref={birthRef} type="date" id="birth" min="1930-01-01" max={today} value={birth} onChange={(e) => setBirth(e.target.value)} />
          <p className="small" style={{ margin: 0 }}>
            이 브라우저에만 저장되고 다른 사람에게 보이지 않아요.
          </p>
        </div>
        <div className="field">
          <div className="flabel">창밖을 보면 오늘 날씨는 어떤가요?</div>
          {suggested && (
            <p className="small" style={{ margin: 0 }}>
              서울 날씨({suggested})로 미리 골라 뒀어요. 지금 있는 곳 날씨가 다르면 바꿔 주세요.
            </p>
          )}
          <div className="chips">
            {WEATHERS.map((w) => (
              <button
                key={w.id}
                type="button"
                className={`chip${w.id === weather ? " on" : ""}`}
                aria-pressed={w.id === weather}
                onClick={() => {
                  setWeather(w.id);
                  setErr("");
                }}
              >
                {w.id}
              </button>
            ))}
          </div>
        </div>
        {err && <p className="err">{err}</p>}
        <div className="actions">
          <button type="button" className="btn primary" onClick={submit}>
            운세 보기
          </button>
        </div>
      </Modal>
    );
  }

  const r = result;
  return (
    <Modal title="오늘의 사랑 운세" sub={`${r.star} · ${r.tti}띠 · 오늘 날씨 ${r.weather.id}`} icon={<Ball />} onClose={onClose}>
      <div className="fortune-top">
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2, minWidth: 110 }}>
          <span className="small">사랑 지수</span>
          <span className="score">{r.score}</span>
          <span className="small">100점 만점</span>
        </div>
        <div style={{ flex: 1, minWidth: 200, display: "flex", flexDirection: "column", gap: 8 }}>
          <div className="bar" style={{ height: 16 }}>
            <div style={{ width: `${r.score}%` }} />
          </div>
          <p style={{ margin: 0, fontSize: 16, lineHeight: 1.6 }}>{r.msg}</p>
          <p className="small" style={{ margin: 0 }}>
            {r.weather.line}
          </p>
        </div>
      </div>
      <div className="lucky">
        <div>
          <span className="k">행운의 색</span>
          <span className="v">
            <span style={{ width: 18, height: 18, borderRadius: "50%", background: r.color[0], border: "2px solid var(--ink)" }} />
            {r.color[1]}
          </span>
        </div>
        <div>
          <span className="k">행운의 물건</span>
          <span className="v">{r.item}</span>
        </div>
        <div>
          <span className="k">행운의 장소</span>
          <span className="v">{r.place[1]}</span>
        </div>
      </div>
      <p className="small" style={{ margin: 0 }}>
        재미로 보는 운세예요. 띠는 양력 생일 기준이에요. 내일 다시 오면 새 운세를 볼 수 있어요.
      </p>
      <div className="actions">
        <button
          type="button"
          className="btn"
          onClick={() => {
            setEdit(true);
            setWeather(suggested);
          }}
        >
          다시 입력하기
        </button>
        <button type="button" className="btn primary" onClick={() => onGoLucky(r.place[0])}>
          행운의 장소로 가기
        </button>
      </div>
    </Modal>
  );
}
