"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { Modal } from "@/shared/ui";
import { useLatestRef } from "@/shared/hooks";
import { loadFortune, readFortune, saveFortune, getTodayKey, WEATHERS, type TLuckyPlace, type ISavedFortune, type TWeatherId } from "./fortune";

const MIN_BIRTH_DATE = "1930-01-01";

const CrystalBallIcon = () => (
  <svg className="a-grow" width="46" height="46" viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="11" r="8" fill="#CFE3FA" stroke="#2B2A33" strokeWidth="1.8" />
    <rect x="7" y="18" width="10" height="4" rx="1.5" fill="#9A6B45" stroke="#2B2A33" strokeWidth="1.5" />
    <circle cx="9.5" cy="8.5" r="2" fill="#FFFFFF" />
  </svg>
);

interface IFortuneModalProps {
  suggested?: TWeatherId | null;
  onSeen: (summary: string) => void;
  onGoLucky: (place: TLuckyPlace) => void;
  onClose: () => void;
}

export function FortuneModal({ suggested = null, onSeen, onGoLucky, onClose }: IFortuneModalProps) {
  const today = getTodayKey();
  const [saved, setSaved] = useState<ISavedFortune | null>(() => loadFortune());
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [birth, setBirth] = useState<string>(saved?.birth ?? "");
  const [weather, setWeather] = useState<TWeatherId | null>(saved?.date === today ? saved.weather : suggested);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const birthRef = useRef<HTMLInputElement>(null);
  const hasNotifiedSeenRef = useRef<boolean>(false);
  const onSeenRef = useLatestRef(onSeen);

  const isTodayResultReady = !isEditing && saved !== null && saved.date === today;
  const result = isTodayResultReady ? readFortune({ birth: saved.birth, weatherId: saved.weather, day: saved.date }) : null;

  const handleBirthChange = (event: ChangeEvent<HTMLInputElement>) => {
    setBirth(event.target.value);
  };

  const handleWeatherPick = (weatherId: TWeatherId) => {
    setWeather(weatherId);
    setErrorMessage("");
  };

  const handleFortuneSubmit = () => {
    if (!birth || birth < MIN_BIRTH_DATE || birth > today) {
      setErrorMessage("생년월일을 골라 주세요.");
      birthRef.current?.focus();
      return;
    }
    if (!weather) {
      setErrorMessage("오늘 날씨를 하나 골라 주세요.");
      return;
    }
    const todayFortune = { birth, weather, date: today };
    saveFortune(todayFortune);
    setSaved(todayFortune);
    setIsEditing(false);
  };

  const handleReenterClick = () => {
    setIsEditing(true);
    setWeather(suggested);
  };

  useEffect(
    function notifyFirstResultSeen() {
      if (!result || hasNotifiedSeenRef.current) return;
      hasNotifiedSeenRef.current = true;
      onSeenRef.current(`오늘의 사랑 지수는 ${result.score}점, 행운의 장소는 ${result.place[1]}`);
    },
    [result, onSeenRef],
  );

  if (!result) {
    return (
      <Modal title="사랑 점집" sub="생년월일과 오늘 날씨로 사랑 운세를 봐 드려요" icon={<CrystalBallIcon />} onClose={onClose}>
        <div className="field">
          <label className="flabel" htmlFor="birth">
            생년월일
          </label>
          <input ref={birthRef} type="date" id="birth" min={MIN_BIRTH_DATE} max={today} value={birth} onChange={handleBirthChange} />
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
            {WEATHERS.map((weatherOption) => (
              <button
                key={weatherOption.id}
                type="button"
                className={`chip${weatherOption.id === weather ? " on" : ""}`}
                aria-pressed={weatherOption.id === weather}
                onClick={() => handleWeatherPick(weatherOption.id)}
              >
                {weatherOption.id}
              </button>
            ))}
          </div>
        </div>
        {errorMessage && <p className="err">{errorMessage}</p>}
        <div className="actions">
          <button type="button" className="btn primary" onClick={handleFortuneSubmit}>
            운세 보기
          </button>
        </div>
      </Modal>
    );
  }

  const [luckyColorCode, luckyColorName] = result.color;
  const [luckyPlaceId, luckyPlaceName] = result.place;

  return (
    <Modal title="오늘의 사랑 운세" sub={`${result.star} · ${result.tti}띠 · 오늘 날씨 ${result.weather.id}`} icon={<CrystalBallIcon />} onClose={onClose}>
      <div className="fortune-top">
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2, minWidth: 110 }}>
          <span className="small">사랑 지수</span>
          <span className="score">{result.score}</span>
          <span className="small">100점 만점</span>
        </div>
        <div style={{ flex: 1, minWidth: 200, display: "flex", flexDirection: "column", gap: 8 }}>
          <div className="bar" style={{ height: 16 }}>
            <div style={{ width: `${result.score}%` }} />
          </div>
          <p style={{ margin: 0, fontSize: 16, lineHeight: 1.6 }}>{result.message}</p>
          <p className="small" style={{ margin: 0 }}>
            {result.weather.line}
          </p>
        </div>
      </div>
      <div className="lucky">
        <div>
          <span className="k">행운의 색</span>
          <span className="v">
            <span style={{ width: 18, height: 18, borderRadius: "50%", background: luckyColorCode, border: "2px solid var(--ink)" }} />
            {luckyColorName}
          </span>
        </div>
        <div>
          <span className="k">행운의 물건</span>
          <span className="v">{result.item}</span>
        </div>
        <div>
          <span className="k">행운의 장소</span>
          <span className="v">{luckyPlaceName}</span>
        </div>
      </div>
      <p className="small" style={{ margin: 0 }}>
        재미로 보는 운세예요. 띠는 양력 생일 기준이에요. 내일 다시 오면 새 운세를 볼 수 있어요.
      </p>
      <div className="actions">
        <button type="button" className="btn" onClick={handleReenterClick}>
          다시 입력하기
        </button>
        <button type="button" className="btn primary" onClick={() => onGoLucky(luckyPlaceId)}>
          행운의 장소로 가기
        </button>
      </div>
    </Modal>
  );
}
