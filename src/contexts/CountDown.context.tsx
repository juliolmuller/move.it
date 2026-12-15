import { createContext, type ReactNode, useEffect, useRef, useState } from 'react';

import { useChallengeContext } from '~/hooks';

export interface CountDownContextInterface {
  isActive: boolean;
  isOver: boolean;
  resetCountDown: () => void;
  startCountDown: () => void;
  time: number;
}

export interface CountDownProviderProps {
  children: ReactNode;
}

const POMODORO_CYCLE_SECONDS = Number(process.env.NEXT_PUBLIC_POMODORO_CYCLE_SECONDS);

export const CountDownContext = createContext({} as CountDownContextInterface);

export function CountDownProvider({ children }: CountDownProviderProps): ReactNode {
  const { launchChallenge } = useChallengeContext();

  const [isOver, setIsOver] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const [time, setTime] = useState(POMODORO_CYCLE_SECONDS);

  // Keep the latest callback without restarting the timer when it changes identity
  const launchChallengeRef = useRef(launchChallenge);

  useEffect(() => {
    launchChallengeRef.current = launchChallenge;
  }, [launchChallenge]);

  function startCountDown(): void {
    setIsActive(true);
  }

  function resetCountDown(): void {
    setTime(POMODORO_CYCLE_SECONDS);
    setIsActive(false);
    setIsOver(false);
  }

  useEffect(() => {
    if (!isActive) {
      return;
    }

    if (time > 0) {
      const countDownTimeout = setTimeout(() => {
        setTime(time - 1);
      }, 1000);

      return () => clearTimeout(countDownTimeout);
    }

    launchChallengeRef.current();
    setIsActive(false);
    setIsOver(true);
  }, [isActive, time]);

  return (
    <CountDownContext.Provider
      value={{
        isActive,
        isOver,
        time,
        startCountDown,
        resetCountDown,
      }}
    >
      {children}
    </CountDownContext.Provider>
  );
}
