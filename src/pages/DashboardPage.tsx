import React, { useEffect, useState } from 'react';
import { Navbar } from '../components/Navbar';
import { studentsService } from '../services/studentsService';
import { attemptsService } from '../services/attemptsService';
import { Student, SportEvent, Attempt, RankingRow } from '../types';
import { Link } from 'react-router-dom';

export const DashboardPage: React.FC = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [events, setEvents] = useState<SportEvent[]>([]);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string>('');
  const [rankings, setRankings] = useState<RankingRow[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (selectedEventId) {
      attemptsService.getRankings(selectedEventId).then(setRankings);
    } else if (events.length > 0) {
      setSelectedEventId(events[0].id);
    }
  }, [selectedEventId, events]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [fetchedStudents, fetchedEvents, fetchedAttempts] = await Promise.all([
        studentsService.getStudents(),
        attemptsService.getEvents(),
        attemptsService.getAttempts(),
      ]);
      setStudents(fetchedStudents);
      setEvents(fetchedEvents);
      setAttempts(fetchedAttempts);
      if (fetchedEvents.length > 0) {
        setSelectedEventId(fetchedEvents[0].id);
      }
    } catch (err) {
      console.error('Error loading dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const totalStudents = students.length;
  const totalEvents = events.length;
  const totalAttempts = attempts.length;

  const studentsByGrade = students.reduce((acc, student) => {
    const grade = student.grade || 'Sin Curso';
    acc[grade] = (acc[grade] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const attemptsByEvent = events.map((event) => {
    const count = attempts.filter((a) => a.event_id === event.id || a.event?.id === event.id).length;
    return { event, count };
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center space-x-3">
            <span>📊</span>
            <span>Dashboard General</span>
          </h1>
          <p className="text-slate-400 mt-1">
            Resumen estadístico de alumnos, disciplinas deportivas e intentos registrados en el sistema.
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500"></div>
          </div>
        ) : (
          <>
            {/* Tarjetas de Resumen */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-400 uppercase tracking-wider">Total de Alumnos</p>
                  <p className="text-4xl font-extrabold text-emerald-400 mt-2">{totalStudents}</p>
                </div>
                <div className="bg-emerald-500/10 p-4 rounded-xl text-emerald-400 text-3xl">
                  🎓
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-400 uppercase tracking-wider">Total de Pruebas</p>
                  <p className="text-4xl font-extrabold text-cyan-400 mt-2">{totalEvents}</p>
                </div>
                <div className="bg-cyan-500/10 p-4 rounded-xl text-cyan-400 text-3xl">
                  🏅
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-400 uppercase tracking-wider">Intentos Registrados</p>
                  <p className="text-4xl font-extrabold text-amber-400 mt-2">{totalAttempts}</p>
                </div>
                <div className="bg-amber-500/10 p-4 rounded-xl text-amber-400 text-3xl">
                  ⏱️
                </div>
              </div>
            </div>

            {/* Grid de Secciones */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
              {/* Alumnos por Curso */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg">
                <h2 className="text-xl font-bold text-white mb-4 flex items-center space-x-2">
                  <span>🏫</span>
                  <span>Distribución de Alumnos por Curso</span>
                </h2>
                {Object.keys(studentsByGrade).length === 0 ? (
                  <p className="text-slate-400 text-sm py-4">No hay alumnos registrados.</p>
                ) : (
                  <div className="space-y-3">
                    {Object.entries(studentsByGrade).map(([grade, count]) => {
                      const percentage = totalStudents > 0 ? Math.round((count / totalStudents) * 100) : 0;
                      return (
                        <div key={grade} className="bg-slate-800/50 p-3 rounded-xl">
                          <div className="flex justify-between text-sm font-semibold mb-1">
                            <span className="text-slate-200">{grade}</span>
                            <span className="text-emerald-400">{count} alumnos ({percentage}%)</span>
                          </div>
                          <div className="w-full bg-slate-700 h-2 rounded-full overflow-hidden">
                            <div
                              className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                              style={{ width: `${percentage}%` }}
                            ></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Intentos por Disciplina */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg">
                <h2 className="text-xl font-bold text-white mb-4 flex items-center space-x-2">
                  <span>📈</span>
                  <span>Intentos por Disciplina</span>
                </h2>
                {attemptsByEvent.length === 0 ? (
                  <p className="text-slate-400 text-sm py-4">No hay disciplinas registradas.</p>
                ) : (
                  <div className="space-y-3">
                    {attemptsByEvent.map(({ event, count }) => {
                      const maxAttempts = Math.max(...attemptsByEvent.map((e) => e.count), 1);
                      const percentage = Math.round((count / maxAttempts) * 100);
                      return (
                        <div key={event.id} className="bg-slate-800/50 p-3 rounded-xl">
                          <div className="flex justify-between text-sm font-semibold mb-1">
                            <span className="text-slate-200">{event.name}</span>
                            <span className="text-cyan-400">{count} intentos</span>
                          </div>
                          <div className="w-full bg-slate-700 h-2 rounded-full overflow-hidden">
                            <div
                              className="bg-cyan-500 h-full rounded-full transition-all duration-500"
                              style={{ width: `${percentage}%` }}
                            ></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Ranking / Resumen Visual por Disciplina */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                <div>
                  <h2 className="text-xl font-bold text-white flex items-center space-x-2">
                    <span>🏆</span>
                    <span>Ranking y Podio por Disciplina</span>
                  </h2>
                  <p className="text-sm text-slate-400">Selecciona una disciplina para ver el ranking actual.</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {events.map((ev) => (
                    <button
                      key={ev.id}
                      onClick={() => setSelectedEventId(ev.id)}
                      className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
                        selectedEventId === ev.id
                          ? 'bg-emerald-600 text-white shadow-md'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {ev.name}
                    </button>
                  ))}
                </div>
              </div>

              {rankings.length === 0 ? (
                <div className="text-center py-12 bg-slate-800/30 rounded-xl border border-slate-800">
                  <p className="text-slate-400 text-base">No hay marcas registradas para esta disciplina.</p>
                  <Link
                    to="/admin/cronometro"
                    className="inline-block mt-4 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-colors"
                  >
                    Registrar en Cronómetro ⏱️
                  </Link>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 text-xs uppercase tracking-wider">
                        <th className="py-3 px-4 font-semibold">Puesto</th>
                        <th className="py-3 px-4 font-semibold">Alumno</th>
                        <th className="py-3 px-4 font-semibold">Curso</th>
                        <th className="py-3 px-4 font-semibold">Mejor Marca</th>
                        <th className="py-3 px-4 font-semibold">Intentos</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 text-sm">
                      {rankings.slice(0, 5).map((row) => (
                        <tr key={row.student_id} className="hover:bg-slate-800/50 transition-colors">
                          <td className="py-3 px-4 font-mono font-bold">
                            {row.rank === 1 ? '🥇 1' : row.rank === 2 ? '🥈 2' : row.rank === 3 ? '🥉 3' : `#${row.rank}`}
                          </td>
                          <td className="py-3 px-4 font-medium text-white">{row.student_name}</td>
                          <td className="py-3 px-4 text-slate-300">
                            <span className="px-2.5 py-1 bg-slate-800 rounded-full text-xs font-semibold text-slate-300 border border-slate-700">
                              {row.grade}
                            </span>
                          </td>
                          <td className="py-3 px-4 font-mono font-bold text-emerald-400">{row.formatted_value}</td>
                          <td className="py-3 px-4 text-slate-400">{row.attempts_count}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {rankings.length > 5 && (
                    <div className="mt-4 text-center">
                      <Link
                        to="/ranking"
                        className="text-emerald-400 hover:text-emerald-300 text-sm font-semibold transition-colors"
                      >
                        Ver ranking completo ({rankings.length} alumnos) →
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
};
