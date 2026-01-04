import { Experience, ClarifiedConcern, Consultation } from '@/types';

const STORAGE_KEYS = {
  EXPERIENCES: 'sodan_experiences',
  CONCERN_SESSIONS: 'sodan_concern_sessions',
  CONSULTATIONS: 'sodan_consultations',
} as const;

// 体験談の取得
export function getExperiences(): Experience[] {
  if (typeof window === 'undefined') return [];

  try {
    const data = localStorage.getItem(STORAGE_KEYS.EXPERIENCES);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Failed to get experiences:', error);
    return [];
  }
}

// 体験談の保存
export function saveExperiences(experiences: Experience[]): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem(STORAGE_KEYS.EXPERIENCES, JSON.stringify(experiences));
  } catch (error) {
    console.error('Failed to save experiences:', error);
  }
}

// 悩み相談セッションの取得
export function getConcernSessions(): ClarifiedConcern[] {
  if (typeof window === 'undefined') return [];

  try {
    const data = localStorage.getItem(STORAGE_KEYS.CONCERN_SESSIONS);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Failed to get concern sessions:', error);
    return [];
  }
}

// 悩み相談セッションの保存
export function saveConcernSession(session: ClarifiedConcern): void {
  if (typeof window === 'undefined') return;

  try {
    const sessions = getConcernSessions();
    const existingIndex = sessions.findIndex(s => s.id === session.id);

    if (existingIndex >= 0) {
      sessions[existingIndex] = session;
    } else {
      sessions.push(session);
    }

    localStorage.setItem(STORAGE_KEYS.CONCERN_SESSIONS, JSON.stringify(sessions));
  } catch (error) {
    console.error('Failed to save concern session:', error);
  }
}

// AI相談履歴の取得
export function getConsultations(): Consultation[] {
  if (typeof window === 'undefined') return [];

  try {
    const data = localStorage.getItem(STORAGE_KEYS.CONSULTATIONS);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Failed to get consultations:', error);
    return [];
  }
}

// AI相談履歴の保存
export function saveConsultation(consultation: Consultation): void {
  if (typeof window === 'undefined') return;

  try {
    const consultations = getConsultations();
    const existingIndex = consultations.findIndex(c => c.id === consultation.id);

    if (existingIndex >= 0) {
      consultations[existingIndex] = consultation;
    } else {
      consultations.push(consultation);
    }

    localStorage.setItem(STORAGE_KEYS.CONSULTATIONS, JSON.stringify(consultations));
  } catch (error) {
    console.error('Failed to save consultation:', error);
  }
}
