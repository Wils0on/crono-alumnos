import { supabase, isSupabaseConfigured } from './supabaseClient';
import { Student } from '../types';
import { mockStudents } from '../data/mockData';

const LOCAL_STORAGE_STUDENTS_KEY = 'crono_students_list';

export const studentsService = {
  async getStudents(): Promise<Student[]> {
    if (!isSupabaseConfigured || !supabase) {
      const stored = localStorage.getItem(LOCAL_STORAGE_STUDENTS_KEY);
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch {
          return mockStudents;
        }
      }
      localStorage.setItem(LOCAL_STORAGE_STUDENTS_KEY, JSON.stringify(mockStudents));
      return mockStudents;
    }

    try {
      const { data, error } = await supabase
        .from('students')
        .select('*')
        .eq('active', true)
        .order('last_name', { ascending: true });

      if (error) throw error;
      return data || [];
    } catch {
      return mockStudents;
    }
  },

  async addStudent(studentData: Omit<Student, 'id' | 'created_at'>): Promise<Student> {
    const newStudent: Student = {
      ...studentData,
      id: 's-' + Date.now(),
      created_at: new Date().toISOString(),
    };

    if (!isSupabaseConfigured || !supabase) {
      const current = await this.getStudents();
      const updated = [newStudent, ...current];
      localStorage.setItem(LOCAL_STORAGE_STUDENTS_KEY, JSON.stringify(updated));
      return newStudent;
    }

    const { data, error } = await supabase
      .from('students')
      .insert([studentData])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async importBulk(students: Omit<Student, 'id'>[]): Promise<number> {
    if (!isSupabaseConfigured || !supabase) {
      const current = await this.getStudents();
      const newItems: Student[] = students.map((s, idx) => ({
        ...s,
        id: 's-bulk-' + Date.now() + '-' + idx,
        created_at: new Date().toISOString(),
      }));
      const updated = [...newItems, ...current];
      localStorage.setItem(LOCAL_STORAGE_STUDENTS_KEY, JSON.stringify(updated));
      return students.length;
    }

    const { error, count } = await supabase
      .from('students')
      .upsert(students, { onConflict: 'rut_or_dni', count: 'exact' });

    if (error) throw error;
    return count || students.length;
  }
};
