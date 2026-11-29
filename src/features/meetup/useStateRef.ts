import { useCallback, useRef, useState } from "react";

export function useStateRef<T>(initialValue: T) {
  const [value, setValue] = useState<T>(initialValue);
  const valueRef = useRef<T>(value);
  // [주의]: ref를 state보다 먼저 바꿔야 같은 프레임 안의 콜백이 새 값을 읽어요.
  const update = useCallback((nextValue: T) => {
    valueRef.current = nextValue;
    setValue(nextValue);
  }, []);
  return [value, valueRef, update] as const;
}
