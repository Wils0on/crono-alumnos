import { Student, SportEvent, Attempt, UserProfile } from '../types';

export const mockStudents: Student[] = [
  {
    id: 's-1',
    rut_or_dni: '21.456.789-K',
    first_name: 'Sofía',
    last_name: 'González Pérez',
    grade: '3° Medio A',
    gender: 'F',
    active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 's-2',
    rut_or_dni: '21.123.456-3',
    first_name: 'Matías',
    last_name: 'Silva Rojas',
    grade: '3° Medio A',
    gender: 'M',
    active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 's-3',
    rut_or_dni: '22.789.012-1',
    first_name: 'Valentina',
    last_name: 'Muñoz Soto',
    grade: '2° Medio B',
    gender: 'F',
    active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 's-4',
    rut_or_dni: '20.987.654-8',
    first_name: 'Lucas',
    last_name: 'Herrera Díaz',
    grade: '4° Medio C',
    gender: 'M',
    active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 's-5',
    rut_or_dni: '22.333.444-5',
    first_name: 'Isidora',
    last_name: 'Contreras Valenzuela',
    grade: '1° Medio A',
    gender: 'F',
    active: true,
    created_at: new Date().toISOString(),
  },
];

export const mockEvents: SportEvent[] = [
  {
    id: 'e-1',
    name: '100m Planos',
    category: 'sprint',
    unit: 'ms',
    higher_is_better: false, // Menor tiempo es mejor
    created_at: new Date().toISOString(),
  },
  {
    id: 'e-2',
    name: 'Salto de Longitud',
    category: 'jump',
    unit: 'cm',
    higher_is_better: true, // Mayor distancia es mejor
    created_at: new Date().toISOString(),
  },
  {
    id: 'e-3',
    name: 'Lanzamiento de Balón Medicinal',
    category: 'throw',
    unit: 'cm',
    higher_is_better: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 'e-4',
    name: 'Test de Cooper (12 min)',
    category: 'endurance',
    unit: 'm',
    higher_is_better: true,
    created_at: new Date().toISOString(),
  },
];

export const mockAttempts: Attempt[] = [
  {
    id: 'a-1',
    student_id: 's-1',
    event_id: 'e-1',
    raw_value: 12450, // 12.45 s
    formatted_value: '00:12.45',
    date: new Date(Date.now() - 86400000 * 2).toISOString(),
    notes: 'Clasificatorias regionales',
  },
  {
    id: 'a-2',
    student_id: 's-2',
    event_id: 'e-1',
    raw_value: 11800, // 11.80 s
    formatted_value: '00:11.80',
    date: new Date(Date.now() - 86400000 * 2).toISOString(),
    notes: 'Excelente salida',
  },
  {
    id: 'a-3',
    student_id: 's-1',
    event_id: 'e-2',
    raw_value: 485, // 4.85 m -> 485 cm
    formatted_value: '4.85 m',
    date: new Date(Date.now() - 86400000).toISOString(),
    notes: 'Primer intento válido',
  },
  {
    id: 'a-4',
    student_id: 's-3',
    event_id: 'e-2',
    raw_value: 510, // 5.10 m
    formatted_value: '5.10 m',
    date: new Date(Date.now() - 86400000).toISOString(),
    notes: 'Récord personal',
  },
  {
    id: 'a-5',
    student_id: 's-4',
    event_id: 'e-4',
    raw_value: 2850, // 2850 metros en Cooper
    formatted_value: '2850 m',
    date: new Date().toISOString(),
    notes: 'Muy buen fondo',
  },
];

export const mockUserProfile: UserProfile = {
  id: 'usr-admin-demo',
  email: 'profesor@cronoalumnos.cl',
  name: 'Prof. Carlos Ramírez',
  role: 'admin',
  created_at: new Date().toISOString(),
};
