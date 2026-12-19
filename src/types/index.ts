export type Gender = 'M' | 'F' | 'Other';
export type EventCategory = 'sprint' | 'jump' | 'endurance' | 'throw';
export type UnitType = 'ms' | 'cm' | 'm';
export type UserRole = 'admin' | 'teacher' | 'viewer';

export interface Student {
  id: string;
  rut_or_dni: string;
  first_name: string;
  last_name: string;
  grade: string;
  gender: Gender;
  active: boolean;
  created_at?: string;
}

export interface SportEvent {
  id: string;
  name: string;
  category: EventCategory;
  unit: UnitType;
  higher_is_better: boolean;
  created_at?: string;
}

export interface Attempt {
  id: string;
  student_id: string;
  event_id: string;
  raw_value: number; // milisegundos para tiempos o centímetros para distancias
  formatted_value: string;
  date: string;
  notes?: string;
  student?: Student;
  event?: SportEvent;
}

export interface RankingRow {
  rank: number;
  student_id: string;
  student_name: string;
  grade: string;
  gender: Gender;
  best_value: number;
  formatted_value: string;
  attempts_count: number;
  last_attempt_date: string;
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  created_at?: string;
}
