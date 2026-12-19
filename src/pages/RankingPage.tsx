import React, { useEffect, useState } from 'react';
import { Navbar } from '../components/Navbar';
import { RankingTable } from '../components/RankingTable';
import { attemptsService } from '../services/attemptsService';
import { SportEvent, RankingRow } from '../types';

export const RankingPage: React.FC = () => {
  const [events, setEvents] = useState<SportEvent[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string>('');
  const [gradeFilter, setGradeFilter] = useState<string>('ALL');
  const [rankings, setRankings] = useState<RankingRow[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    attemptsService.getEvents().then((evs) => {
      setEvents(evs);
      if (evs.length > 0) {
        setSelectedEventId(evs[0].id);
      }
    });
  }, []);

  useEffect(() => {
    if (!selectedEventId) return;
    setLoading(true);
    attemptsService.getRankings(selectedEventId, gradeFilter === 'ALL' ? undefined : gradeFilter)
      .then((data) => {
        setRankings(data);
        setLoading(false);
      })
      .catch(() => {
        setRankings([]);
        setLoading(false);
      });
  }, [selectedEventId, gradeFilter]);

  const currentEvent = events.find((e) => e.id === selectedEventId);

  return (
    <>
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
              <span>🏆</span> Rankings y Marcas Escolares
            </h1>
            <p className="text-slate-600 mt-1">
              Consulta los mejores registros de los estudiantes en cada disciplina deportiva.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Disciplina</label>
              <select
                value={selectedEventId}
                onChange={(e) => setSelectedEventId(e.target.value)}
                className="bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm font-medium text-slate-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {events.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.name} ({ev.unit === 'ms' ? 'Tiempo' : 'Distancia'})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Curso / Grado</label>
              <select
                value={gradeFilter}
                onChange={(e) => setGradeFilter(e.target.value)}
                className="bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm font-medium text-slate-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="ALL">Todos los Cursos</option>
                <option value="1° Medio">1° Medio</option>
                <option value="2° Medio">2° Medio</option>
                <option value="3° Medio">3° Medio</option>
                <option value="4° Medio">4° Medio</option>
              </select>
            </div>
          </div>
        </div>

        {currentEvent && (
          <div className="bg-emerald-900 text-white rounded-2xl p-6 mb-6 shadow-md flex items-center justify-between flex-wrap gap-4">
            <div>
              <span className="text-xs uppercase tracking-wider bg-emerald-800 px-2.5 py-1 rounded-md font-mono text-emerald-200">
                {currentEvent.category} • {currentEvent.higher_is_better ? 'Mayor es mejor' : 'Menor es mejor'}
              </span>
              <h2 className="text-xl font-bold mt-2">{currentEvent.name}</h2>
            </div>
            <div className="text-right">
              <span className="text-xs text-emerald-300 block">Total en Ranking</span>
              <span className="text-2xl font-black">{rankings.length} alumnos</span>
            </div>
          </div>
        )}

        <RankingTable rankings={rankings} loading={loading} />
      </div>
    </>
  );
};