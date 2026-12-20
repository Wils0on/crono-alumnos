import React from 'react';
import { RankingRow } from '../types';

interface RankingTableProps {
  rankings: RankingRow[];
  loading?: boolean;
}

export const RankingTable: React.FC<RankingTableProps> = ({ rankings, loading = false }) => {
  if (loading) {
    return (
      <div className="py-12 text-center text-slate-500">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-emerald-600 mb-2"></div>
        <p>Cargando posiciones...</p>
      </div>
    );
  }

  if (rankings.length === 0) {
    return (
      <div className="bg-slate-50 rounded-xl p-8 text-center text-slate-500 border border-slate-200">
        <p className="text-lg font-medium">No hay marcas registradas para esta prueba o filtro.</p>
        <p className="text-sm text-slate-400 mt-1">Selecciona otra disciplina o registra nuevos intentos en el cronómetro.</p>
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto shadow-sm rounded-xl border border-slate-200 bg-white">
      <table className="w-full min-w-[560px] divide-y divide-slate-200">
        <thead className="bg-slate-50 text-slate-700 text-xs uppercase font-semibold">
          <tr>
            <th scope="col" className="px-3 sm:px-6 py-3.5 text-center w-16 sm:w-20">Puesto</th>
            <th scope="col" className="px-3 sm:px-6 py-3.5 text-left">Alumno / Atleta</th>
            <th scope="col" className="px-3 sm:px-6 py-3.5 text-center">Curso</th>
            <th scope="col" className="px-3 sm:px-6 py-3.5 text-center hidden sm:table-cell">Género</th>
            <th scope="col" className="px-3 sm:px-6 py-3.5 text-right font-bold">Mejor Marca</th>
            <th scope="col" className="px-3 sm:px-6 py-3.5 text-center hidden md:table-cell">Intentos</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 text-sm">
          {rankings.map((row) => {
            const isPodium = row.rank <= 3;
            const rankBadgeColor =
              row.rank === 1
                ? 'bg-amber-100 text-amber-800 border border-amber-300'
                : row.rank === 2
                ? 'bg-slate-200 text-slate-800 border border-slate-300'
                : row.rank === 3
                ? 'bg-amber-700/10 text-amber-900 border border-amber-800/30'
                : 'bg-slate-100 text-slate-600';

            return (
              <tr key={row.student_id} className={`hover:bg-slate-50/80 transition-colors ${isPodium ? 'bg-slate-50/50 font-medium' : ''}`}>
                <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-center">
                  <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full font-bold text-xs ${rankBadgeColor}`}>
                    {row.rank === 1 ? '🥇 1' : row.rank === 2 ? '🥈 2' : row.rank === 3 ? '🥉 3' : row.rank}
                  </span>
                </td>
                <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-slate-900 font-semibold">
                  {row.student_name}
                </td>
                <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-center text-slate-600">
                  <span className="px-2.5 py-1 bg-slate-100 rounded-md text-xs font-medium">
                    {row.grade}
                  </span>
                </td>
                <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-center text-slate-500 text-xs hidden sm:table-cell">
                  {row.gender}
                </td>
                <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-right font-mono font-bold text-emerald-700 text-sm sm:text-base">
                  {row.formatted_value}
                </td>
                <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-center text-slate-500 hidden md:table-cell">
                  {row.attempts_count}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};