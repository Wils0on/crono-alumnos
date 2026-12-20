import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { SportEvent, Student, Attempt } from '../types';
import { attemptsService } from '../services/attemptsService';
import { studentsService } from '../services/studentsService';
import { StopwatchCard } from '../components/StopwatchCard';
import { formatMilliseconds } from '../utils/formatters';

export const CronometroPage: React.FC = () => {
  const [events, setEvents] = useState<SportEvent[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string>('');
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [manualInput, setManualInput] = useState<string>('');
  const [notes, setNotes] = useState<string>('');

  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [recentAttempts, setRecentAttempts] = useState<Attempt[]>([]);

  useEffect(() => {
    Promise.all([
      attemptsService.getEvents(),
      studentsService.getStudents(),
    ])
      .then(([evs, stus]) => {
        setEvents(evs);
        setStudents(stus);
        if (evs.length > 0) setSelectedEventId(evs[0].id);
        if (stus.length > 0) setSelectedStudentId(stus[0].id);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
        setErrorMessage('Error al cargar datos iniciales.');
      });
  }, []);

  const currentEvent = events.find((e) => e.id === selectedEventId);
  const selectedStudent = students.find((s) => s.id === selectedStudentId);

  const filteredStudents = students.filter((s: any) => {
    const q = searchQuery.toLowerCase();
    const fullName = `${s.first_name || ''} ${s.last_name || ''}`.toLowerCase();
    const doc = (s.rut_or_dni || s.ci || '').toLowerCase();
    const grade = (s.grade || '').toLowerCase();
    return fullName.includes(q) || doc.includes(q) || grade.includes(q);
  });

  const handleSaveAttempt = async (rawValue: number, formattedValue: string, customNotes?: string) => {
    if (!selectedEventId || !selectedStudentId) {
      setErrorMessage('Por favor seleccione una prueba y un alumno.');
      setSuccessMessage(null);
      return;
    }

    if (isNaN(rawValue) || rawValue < 0) {
      setErrorMessage('El valor de la marca no es válido.');
      setSuccessMessage(null);
      return;
    }

    setSaving(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const newAttempt = await attemptsService.recordAttempt({
        student_id: selectedStudentId,
        event_id: selectedEventId,
        raw_value: rawValue,
        formatted_value: formattedValue,
        notes: customNotes !== undefined ? customNotes : notes,
      });

      const studentObj = students.find((s) => s.id === selectedStudentId);
      const eventObj = events.find((e) => e.id === selectedEventId);
      const studentName = studentObj ? `${studentObj.first_name} ${studentObj.last_name}` : 'Alumno';
      const eventName = eventObj ? eventObj.name : 'Prueba';

      setSuccessMessage(`¡Marca registrada con éxito! ${studentName} en ${eventName}: ${formattedValue}`);
      setRecentAttempts((prev) => [newAttempt, ...prev]);
      setManualInput('');
      setNotes('');
    } catch (err: any) {
      setErrorMessage(err?.message || 'Error al guardar el intento.');
    } finally {
      setSaving(false);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentEvent) return;

    let rawVal = parseFloat(manualInput);
    if (isNaN(rawVal)) {
      setErrorMessage('Por favor ingrese un número válido.');
      return;
    }

    let formatted = '';
    if (currentEvent.unit === 'ms') {
      if (manualInput.includes('.') || rawVal < 300) {
        rawVal = Math.round(rawVal * 1000);
      }
      formatted = formatMilliseconds(rawVal);
    } else if (currentEvent.unit === 'cm') {
      formatted = `${rawVal.toFixed(2)} m`;
    } else {
      formatted = `${rawVal.toLocaleString('es-CL')} m`;
    }

    handleSaveAttempt(rawVal, formatted);
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-600"></div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
              <span>⏱️</span> Panel de Cronometraje y Registro
            </h1>
            <p className="text-slate-600 mt-1">
              Selecciona una disciplina y un alumno para registrar tiempos con precisión o ingresar marcas manuales.
            </p>
          </div>
          <Link
            to="/ranking"
            className="inline-flex items-center justify-center bg-slate-800 hover:bg-slate-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors shadow-sm"
          >
            🏆 Ver Rankings
          </Link>
        </div>

        {successMessage && (
          <div className="mb-6 bg-emerald-50 border-l-4 border-emerald-500 p-4 rounded-xl shadow-sm flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <span className="text-emerald-600 text-xl">✅</span>
              <p className="text-emerald-800 font-medium text-sm">{successMessage}</p>
            </div>
            <button onClick={() => setSuccessMessage(null)} className="text-emerald-700 hover:text-emerald-900 font-bold text-sm">
              ✕
            </button>
          </div>
        )}

        {errorMessage && (
          <div className="mb-6 bg-rose-50 border-l-4 border-rose-500 p-4 rounded-xl shadow-sm flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <span className="text-rose-600 text-xl">⚠️</span>
              <p className="text-rose-800 font-medium text-sm">{errorMessage}</p>
            </div>
            <button onClick={() => setErrorMessage(null)} className="text-rose-700 hover:text-rose-900 font-bold text-sm">
              ✕
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Columna Izquierda: Selección de Prueba y Alumno */}
          <div className="space-y-6">
            {/* Selector de Prueba */}
            <div className="bg-white rounded-2xl shadow-md p-6 border border-slate-200">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                1. Seleccionar Disciplina / Prueba
              </label>
              <select
                value={selectedEventId}
                onChange={(e) => setSelectedEventId(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-3 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {events.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.name} ({ev.unit === 'ms' ? 'Cronometrado' : 'Medición de Campo'})
                  </option>
                ))}
              </select>
              {currentEvent && (
                <div className="mt-3 text-xs text-slate-500 flex items-center justify-between bg-slate-100 px-3 py-2 rounded-lg">
                  <span>Categoría: <strong className="text-slate-700 capitalize">{currentEvent.category}</strong></span>
                  <span>Criterio: <strong className="text-slate-700">{currentEvent.higher_is_better ? 'Mayor es mejor' : 'Menor es mejor'}</strong></span>
                </div>
              )}
            </div>

            {/* Selector de Alumno */}
            <div className="bg-white rounded-2xl shadow-md p-6 border border-slate-200 flex flex-col h-[420px]">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                2. Seleccionar Alumno ({filteredStudents.length})
              </label>
              <input
                type="text"
                placeholder="Buscar por nombre, apellido o CI..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-800 mb-3 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                {filteredStudents.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-8">No se encontraron alumnos.</p>
                ) : (
                  filteredStudents.map((st: any) => {
                    const isSelected = st.id === selectedStudentId;
                    return (
                      <div
                        key={st.id}
                        onClick={() => setSelectedStudentId(st.id)}
                        className={`cursor-pointer p-3 rounded-xl border transition-all flex items-center justify-between ${
                          isSelected
                            ? 'bg-emerald-50 border-emerald-500 shadow-sm'
                            : 'bg-white border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <div>
                          <p className={`text-sm font-bold ${isSelected ? 'text-emerald-900' : 'text-slate-800'}`}>
                            {st.last_name}, {st.first_name}
                          </p>
                          <p className="text-xs text-slate-500 font-mono">
                            {st.grade} • {st.rut_or_dni || st.ci || 'Sin CI'}
                          </p>
                        </div>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${isSelected ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-700'}`}>
                          {st.gender}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Columna Derecha / Central: Cronómetro o Ingreso Manual */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-slate-800 text-white rounded-2xl p-4 sm:p-6 shadow-md flex items-center justify-between flex-wrap gap-3">
              <div>
                <span className="text-xs text-emerald-400 font-mono uppercase tracking-wider">Alumno Activo:</span>
                <h3 className="text-lg font-extrabold text-white">
                  {selectedStudent ? `${selectedStudent.first_name} ${selectedStudent.last_name} (${selectedStudent.grade})` : 'Ningún alumno seleccionado'}
                </h3>
              </div>
              <div>
                <span className="text-xs text-slate-400 font-mono uppercase tracking-wider">Prueba Actual:</span>
                <h3 className="text-lg font-extrabold text-emerald-300">
                  {currentEvent ? currentEvent.name : 'Ninguna prueba'}
                </h3>
              </div>
            </div>

            {/* Si la unidad es 'ms', mostramos el componente StopwatchCard */}
            {currentEvent?.unit === 'ms' ? (
              <StopwatchCard
                unit="ms"
                onSaveTime={(timeMs, formatted) => handleSaveAttempt(timeMs, formatted)}
              />
            ) : (
              <div className="bg-slate-900 text-white rounded-2xl shadow-xl p-6 sm:p-8 border border-slate-800 text-center py-12">
                <span className="text-4xl mb-3 block">📏</span>
                <h3 className="text-xl font-bold mb-2">Prueba de Medición de Campo</h3>
                <p className="text-sm text-slate-400 max-w-md mx-auto mb-6">
                  Esta disciplina mide distancia ({currentEvent?.unit === 'cm' ? 'Centímetros / Metros' : 'Metros'}). Utilice el formulario de ingreso manual a continuación.
                </p>
              </div>
            )}

            {/* Formulario de Ingreso Manual / Notas adicionales */}
            <div className="bg-white rounded-2xl shadow-md p-6 border border-slate-200">
              <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
                <span>✍️</span> Ingreso Manual de Marca y Observaciones
              </h3>
              <form onSubmit={handleManualSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                      Valor de la Marca ({currentEvent?.unit === 'ms' ? 'Segundos o Milisegundos' : currentEvent?.unit === 'cm' ? 'Centímetros' : 'Metros'})
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        step="any"
                        placeholder={currentEvent?.unit === 'ms' ? 'Ej. 12.45 o 12450' : currentEvent?.unit === 'cm' ? 'Ej. 485' : 'Ej. 2850'}
                        value={manualInput}
                        onChange={(e) => setManualInput(e.target.value)}
                        className="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-800 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                      <button
                        type="submit"
                        disabled={saving || !manualInput}
                        className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold px-5 py-2 rounded-xl text-sm transition-all shadow-sm"
                      >
                        {saving ? 'Guardando...' : 'Guardar Manual'}
                      </button>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1">
                      {currentEvent?.unit === 'ms'
                        ? 'Ingrese segundos con decimales (ej. 11.85) o milisegundos directos (ej. 11850).'
                        : currentEvent?.unit === 'cm'
                        ? 'Ingrese la distancia total en centímetros (ej. 510 cm para 5.10 metros).'
                        : 'Ingrese los metros totales recorridos (ej. 2850 m).'}
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                      Notas u Observaciones (Opcional)
                    </label>
                    <input
                      type="text"
                      placeholder="Ej. Viento en contra, intento válido..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>
              </form>
            </div>

            {/* Intentos Recientes en esta Sesión */}
            {recentAttempts.length > 0 && (
              <div className="bg-white rounded-2xl shadow-md p-6 border border-slate-200">
                <h3 className="text-base font-bold text-slate-900 mb-3 flex items-center justify-between">
                  <span>📋 Intentos Registrados en esta Sesión</span>
                  <span className="text-xs font-mono bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full">
                    {recentAttempts.length} guardados
                  </span>
                </h3>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {recentAttempts.map((att) => {
                    const st = students.find((s) => s.id === att.student_id);
                    const ev = events.find((e) => e.id === att.event_id);
                    return (
                      <div key={att.id} className="flex items-center justify-between bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-xl text-sm">
                        <div>
                          <span className="font-bold text-slate-800">
                            {st ? `${st.last_name}, ${st.first_name}` : 'Alumno'}
                          </span>
                          <span className="text-slate-500 text-xs ml-2">({ev?.name})</span>
                          {att.notes && <p className="text-xs text-slate-400 italic">{att.notes}</p>}
                        </div>
                        <div className="text-right">
                          <span className="font-mono font-bold text-emerald-700 text-base">{att.formatted_value}</span>
                          <span className="block text-[10px] text-slate-400">
                            {new Date(att.date).toLocaleTimeString()}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};