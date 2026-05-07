import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'el_maestro_progress_v2';

export type Level = 'Principiante' | 'Intermedio' | 'Avanzado';

interface StyleRecord {
  times_viewed: number;
  pattern_player_plays: number;
  days_active: string[];   // ISO date strings, may contain duplicates
  pitch_scores: number[];  // 0–100 per session
}

type ProgressData = Record<string, StyleRecord>; // key: `${instrument}-${style}`

export interface StyleSummary {
  key: string;
  instrument: string;
  style: string;
  level: Level;
  timesViewed: number;
  plays: number;
  daysActive: number;         // unique days count
  pitchAvg: number | null;
}

export interface Summary {
  summaries: StyleSummary[];
  streak: number;
}

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

function pitchAverage(scores: number[]): number | null {
  if (scores.length === 0) return null;
  return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
}

function deriveLevel(record: StyleRecord): Level {
  const avg = pitchAverage(record.pitch_scores);
  if (avg !== null && avg > 85 && record.pitch_scores.length >= 3) return 'Avanzado';
  if (record.times_viewed >= 3 || (avg !== null && avg > 60)) return 'Intermedio';
  return 'Principiante';
}

function computeStreak(allDays: string[]): number {
  if (allDays.length === 0) return 0;
  const unique = [...new Set(allDays)].sort().reverse();
  const today = todayISO();
  if (unique[0] !== today) return 0;
  let streak = 1;
  for (let i = 1; i < unique.length; i++) {
    const diff = Math.round(
      (new Date(unique[i - 1]).getTime() - new Date(unique[i]).getTime()) / 86400000,
    );
    if (diff === 1) streak++;
    else break;
  }
  return streak;
}

async function load(): Promise<ProgressData> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  return raw ? (JSON.parse(raw) as ProgressData) : {};
}

async function save(data: ProgressData): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function emptyRecord(): StyleRecord {
  return { times_viewed: 0, pattern_player_plays: 0, days_active: [], pitch_scores: [] };
}

export function useAIProgress() {
  const [data, setData] = useState<ProgressData>({});

  useEffect(() => {
    load().then(setData).catch(console.warn);
  }, []);

  const recordView = useCallback((instrument: string, style: string) => {
    setData((prev) => {
      const key = `${instrument}-${style}`;
      const rec = prev[key] ?? emptyRecord();
      const updated: StyleRecord = {
        ...rec,
        times_viewed: rec.times_viewed + 1,
        days_active: [...rec.days_active, todayISO()],
      };
      const next = { ...prev, [key]: updated };
      save(next).catch(console.warn);
      return next;
    });
  }, []);

  const recordPlay = useCallback((instrument: string, style: string) => {
    setData((prev) => {
      const key = `${instrument}-${style}`;
      const rec = prev[key] ?? emptyRecord();
      const updated: StyleRecord = {
        ...rec,
        pattern_player_plays: rec.pattern_player_plays + 1,
        days_active: [...rec.days_active, todayISO()],
      };
      const next = { ...prev, [key]: updated };
      save(next).catch(console.warn);
      return next;
    });
  }, []);

  const recordPitchScore = useCallback((instrument: string, style: string, score: number) => {
    setData((prev) => {
      const key = `${instrument}-${style}`;
      const rec = prev[key] ?? emptyRecord();
      const updated: StyleRecord = {
        ...rec,
        pitch_scores: [...rec.pitch_scores, score],
        days_active: [...rec.days_active, todayISO()],
      };
      const next = { ...prev, [key]: updated };
      save(next).catch(console.warn);
      return next;
    });
  }, []);

  const getLevel = useCallback(
    (instrument: string, style: string): Level => {
      const rec = data[`${instrument}-${style}`];
      return rec ? deriveLevel(rec) : 'Principiante';
    },
    [data],
  );

  const getSummary = useCallback((): Summary => {
    const summaries: StyleSummary[] = Object.entries(data)
      .filter(([, rec]) => rec.times_viewed > 0)
      .map(([key, rec]) => {
        const [instrument, ...styleParts] = key.split('-');
        const style = styleParts.join('-');
        return {
          key,
          instrument,
          style,
          level: deriveLevel(rec),
          timesViewed: rec.times_viewed,
          plays: rec.pattern_player_plays,
          daysActive: new Set(rec.days_active).size,
          pitchAvg: pitchAverage(rec.pitch_scores),
        };
      });

    const allDays = Object.values(data).flatMap((r) => r.days_active);
    const streak = computeStreak(allDays);

    return { summaries, streak };
  }, [data]);

  return { recordView, recordPlay, recordPitchScore, getLevel, getSummary };
}
