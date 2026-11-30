"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { LoginPromptModal } from "./LoginPromptModal";

interface ISessionContext {
  isGuest: boolean;
  requestLogin: (feature: string) => void;
}

const SessionContext = createContext<ISessionContext>({ isGuest: false, requestLogin: () => {} });

interface ISessionProviderProps {
  isGuest: boolean;
  children: ReactNode;
}

export function SessionProvider({ isGuest, children }: ISessionProviderProps) {
  const [promptFeature, setPromptFeature] = useState<string | null>(null);

  return (
    <SessionContext.Provider value={{ isGuest, requestLogin: setPromptFeature }}>
      {children}
      {promptFeature && <LoginPromptModal feature={promptFeature} onClose={() => setPromptFeature(null)} />}
    </SessionContext.Provider>
  );
}

export function useSession() {
  return useContext(SessionContext);
}
