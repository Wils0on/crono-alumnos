import { supabase, isSupabaseConfigured } from './supabaseClient';
import { Attempt, SportEvent, RankingRow } from '../types';
import { mockAttempts, mockEvents, mockStudents } from '../data/mockData';

const LOCAL_STORAGE_ATTEMPTS_KEY = 'crono_attempts_list';
const LOCAL_STORAGE_EVENTS_KEY = 'crono_events_list';
const LOCAL_STORAGE_STUDENTS_KEY = 'crono_students_list';

export const attemptsService = {
  async getEvents(): Promise<SportEvent[]> {
    if (!isSupabaseConfigured || !supabase) {
      const stored = localStorage.getItem(LOCAL_STORAGE_EVENTS_KEY);
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch {
          return mockEvents;
        }
      }
      localStorage.setItem(LOCAL_STORAGE_EVENTS_KEY, JSON.stringify(mockEvents));
      return mockEvents;
    }

    try {
      const { data, error } = await supabase.from('events').select('*').order('name');
      if (error) throw error;
      return data || mockEvents;
    } catch {
      return mockEvents;
    }
  },

  async getAttempts(): Promise<Attempt[]> {
    if (!isSupabaseConfigured || !supabase) {
      const stored = localStorage.getItem(LOCAL_STORAGE_ATTEMPTS_KEY);
      let rawAttempts = mockAttempts;
      if (stored) {
        try {
          rawAttempts = JSON.parse(stored);
        } catch {
          rawAttempts = mockAttempts;
        }
      } else {
        localStorage.setItem(LOCAL_STORAGE_ATTEMPTS_KEY, JSON.stringify(mockAttempts));
      }

      const students = JSON.parse(localStorage.getItem(LOCAL_STORAGE_STUDENTS_KEY) || 'null') || mockStudents;
      const events = JSON.parse(localStorage.getItem(LOCAL_STORAGE_EVENTS_KEY) || 'null') || mockEvents;

      return rawAttempts.map((att) => ({
        ...att,
        student: att.student || students.find((s: any) => s.id === att.student_id),
        event: att.event || events.find((e: any) => e.id === att.event_id),
      }));
    }

    try {
      const { data, error } = await supabase
        .from('attempts')
        .select('*, student:students(*), event:events(*)')
        .order('date', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch {
      return mockAttempts;
    }
  },

  async recordAttempt(attemptData: Omit<Attempt, 'id' | 'date'>): Promise<Attempt> {
    const newAttempt: Attempt = {
      ...attemptData,
      id: 'a-' + Date.now(),
      date: new Date().toISOString(),
    };

    if (!isSupabaseConfigured || !supabase) {
      const current = await this.getAttempts();
      const students = JSON.parse(localStorage.getItem(LOCAL_STORAGE_STUDENTS_KEY) || 'null') || mockStudents;
      const events = JSON.parse(localStorage.getItem(LOCAL_STORAGE_EVENTS_KEY) || 'null') || mockEvents;

      const enrichedAttempt: Attempt = {
        ...newAttempt,
        student: students.find((s: any) => s.id === newAttempt.student_id),
        event: events.find((e: any) => e.id === newAttempt.event_id),
      };

      const updated = [enrichedAttempt, ...current];
      localStorage.setItem(LOCAL_STORAGE_ATTEMPTS_KEY, JSON.stringify(updated));
      return enrichedAttempt;
    }

    const { data, error } = await supabase
      .from('attempts')
      .insert([
        {
          student_id: attemptData.student_id,
          event_id: attemptData.event_id,
          raw_value: attemptData.raw_value,
          formatted_value: attemptData.formatted_value,
          notes: attemptData.notes || '',
        },
      ])
      .select('*, student:students(*), event:events(*)')
      .single();

    if (error) throw error;
    return data;
  },

  async getRankings(eventId: string, gradeFilter?: string): Promise<RankingRow[]> {
    const attempts = await this.getAttempts();
    const events = await this.getEvents();
    const event = events.find((e) => e.id === eventId);
    if (!event) return [];

    // Filtrar por evento y opcionalmente por curso
    const filtered = attempts.filter((a) => {
      const matchesEvent = a.event_id === eventId || a.event?.id === eventId;
      if (!matchesEvent) return false;
      if (gradeFilter && gradeFilter !== 'ALL') {
        const studentGrade = a.student?.grade;
        if (studentGrade !== gradeFilter) return false;
      }
      return true;
    });

    // Agrupar por alumno para obtener su mejor marca
    const bestByStudent: { [studentId: string]: { attempt: Attempt; count: number } } = {};

    filtered.forEach((att) => {
      const sId = att.student_id;
      if (!bestByStudent[sId]) {
        bestByStudent[sId] = { attempt: att, count: 1 };
      } else {
        bestByStudent[sId].count += 1;
        const currentBest = bestByStudent[sId].attempt.raw_value;
        const isBetter = event.higher_is_better
          ? att.raw_value > currentBest
          : att.raw_value < currentBest;

        if (isBetter) {
          bestByStudent[sId].attempt = att;
        }
      }
    });

    const rows: RankingRow[] = Object.values(bestByStudent).map((item) => {
      const st = item.attempt.student;
      return {
        rank: 0,
        student_id: item.attempt.student_id,
        student_name: st ? `${st.first_name} ${st.last_name}` : 'Alumno Desconocido',
        grade: st ? st.grade : 'Sin Curso',
        gender: st ? st.gender : 'Other',
        best_value: item.attempt.raw_value,
        formatted_value: item.attempt.formatted_value,
        attempts_count: item.count,
        last_attempt_date: item.attempt.date,
      };
    });

    // Ordenar ranking (mayor o menor según la disciplina)
    rows.sort((a, b) => {
      if (event.higher_is_better) {
        return b.best_value - a.best_value;
      } else {
        return a.best_value - b.best_value;
      }
    });

    // Asignar puestos (rank)
    return rows.map((r, index) => ({ ...r, rank: index + 1 }));
  }
};
