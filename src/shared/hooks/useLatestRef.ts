import { useEffect, useRef } from "react";

export function useLatestRef<T>(value: T) {
  const latestRef = useRef<T>(value);

  useEffect(function syncLatestValue() {
    latestRef.current = value;
  });

  return latestRef;
}
