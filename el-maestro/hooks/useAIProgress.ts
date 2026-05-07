import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'el_maestro_progress_v1';
const STREAK_KEY = 'el_maestro_streak_v1';

export type Level = 'Principiante' | 'Intermedio' | 'Avanzado';

export interface StyleRecord {
  instrument: string;
  style: string;
  viewCount: number;
  playCount: number;
  pitchSessions: number;
  avgPitchAccuracy: number; // 0–100
  lastSeenDate: string;     // ISO date string
}

interface StreakData {
  lastActiveDate: string;
  currentStreak: number;
}

export interface ProgressState {
  records: Record<string, StyleRecord>; // key: `${instrument}-${style}`
  streak: number;
  totalDaysActive: number;
}

function deriveLevel(record: StyleRecord): Level {
  if (
    record.pitchSessions >= 3 &&
    record.avgPitchAccuracy > 85 &&
    record.viewCount >= 3
  ) return 'Avanzado';
  if (
    (record.pitchSessions >= 1 && record.avgPitchAccuracy > 60) ||
    record.viewCount >= 3
  ) return 'Intermedio';
  return 'Principiante';
}

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

async function loadState(): Promise<ProgressState> {
  const [raw, streakRaw] = await Promise.all([
    AsyncStorage.getItem(STORAGE_KEY),
    AsyncStorage.getItem(STREAK_KEY),
  ]);
  const records: Record<string, StyleRecord> = raw ? JSON.parse(raw) : {};
  const streakData: StreakData = streakRaw
    ? JSON.parse(streakRaw)
    : { lastActiveDate: '', currentStreak: 0 };

  const today = todayISO();
  let { currentStreak, lastActiveDate } = streakData;
  const dayDiff =
    lastActiveDate
      ? Math.round(
          (new Date(today).getTime() - new Date(lastActiveDate).getTime()) /
            86400000,
        )
      : 999;

  if (dayDiff === 0) {
    // same day — no change
  } else if (dayDiff === 1) {
    currentStreak += 1;
    await AsyncStorage.setItem(
      STREAK_KEY,
      JSON.stringify({ lastActiveDate: today, currentStreak }),
    );
  } else {
    currentStreak = 1;
    await AsyncStorage.setItem(
      STREAK_KEY,
      JSON.stringify({ lastActiveDate: today, currentStreak }),
    );
  }

  const totalDaysActive = Object.values(records).reduce((acc, r) => {
    // count unique dates across all records (approximation via viewCount)
    return acc + (r.viewCount > 0 ? 1 : 0);
  }, 0);

  return { records, streak: currentStreak, totalDaysActive };
}

async function saveRecords(records: Record<string, StyleRecord>): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

export function useAIProgress() {
  const [state, setState] = useState<ProgressState>({
    records: {},
    streak: 0,
    totalDaysActive: 0,
  });

  useEffect(() => {
    loadState().then(setState).catch(console.warn);
  }, []);

  const recordView = useCallback(
    async (instrument: string, style: string) => {
      setState((prev) => {
        const key = `${instrument}-${style}`;
        const existing: StyleRecord = prev.records[key] ?? {
          instrument,
          style,
          viewCount: 0,
          playCount: 0,
          pitchSessions: 0,
          avgPitchAccuracy: 0,
          lastSeenDate: '',
        };
        const updated: StyleRecord = {
          ...existing,
          viewCount: existing.viewCount + 1,
          lastSeenDate: todayISO(),
        };
        const records = { ...prev.records, [key]: updated };
        saveRecords(records).catch(console.warn);
        return { ...prev, records };
      });
    },
    [],
  );

  const recordPlay = useCallback(
    async (instrument: string, style: string) => {
      setState((prev) => {
        const key = `${instrument}-${style}`;
        const existing: StyleRecord = prev.records[key] ?? {
          instrument,
          style,
          viewCount: 0,
          playCount: 0,
          pitchSessions: 0,
          avgPitchAccuracy: 0,
          lastSeenDate: '',
        };
        const updated: StyleRecord = {
          ...existing,
          playCount: existing.playCount + 1,
          lastSeenDate: todayISO(),
        };
        const records = { ...prev.records, [key]: updated };
        saveRecords(records).catch(console.warn);
        return { ...prev, records };
      });
    },
    [],
  );

  const recordPitchScore = useCallback(
    async (instrument: string, style: string, accuracy: number) => {
      setState((prev) => {
        const key = `${instrument}-${style}`;
        const existing: StyleRecord = prev.records[key] ?? {
          instrument,
          style,
          viewCount: 0,
          playCount: 0,
          pitchSessions: 0,
          avgPitchAccuracy: 0,
          lastSeenDate: '',
        };
        const totalScore =
          existing.avgPitchAccuracy * existing.pitchSessions + accuracy;
        const newSessions = existing.pitchSessions + 1;
        const updated: StyleRecord = {
          ...existing,
          pitchSessions: newSessions,
          avgPitchAccuracy: Math.round(totalScore / newSessions),
          lastSeenDate: todayISO(),
        };
        const records = { ...prev.records, [key]: updated };
        saveRecords(records).catch(console.warn);
        return { ...prev, records };
      });
    },
    [],
  );

  const getLevel = useCallback(
    (instrument: string, style: string): Level => {
      const key = `${instrument}-${style}`;
      const record = state.records[key];
      if (!record) return 'Principiante';
      return deriveLevel(record);
    },
    [state.records],
  );

  const getRecord = useCallback(
    (instrument: string, style: string): StyleRecord | null => {
      return state.records[`${instrument}-${style}`] ?? null;
    },
    [state.records],
  );

  return {
    state,
    recordView,
    recordPlay,
    recordPitchScore,
    getLevel,
    getRecord,
  };
}
