import React, { useEffect, useRef, useState } from 'react';
import { PreciseStopwatch } from '../utils/timer';
import { formatMilliseconds } from '../utils/formatters';

interface StopwatchCardProps {
  onSaveTime?: (timeMs: number, formatted: string) => void;
  unit?: 'ms' | 'cm' | 'm';
}

export const StopwatchCard: React.FC<StopwatchCardProps> = ({ onSaveTime, unit = 'ms' }) => {
  const [displayTime, setDisplayTime] = useState<number>(0);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [laps, setLaps] = useState<number[]>([]);
  const stopwatchRef = useRef<PreciseStopwatch | null>(null);

  useEffect(() => {
    stopwatchRef.current = new PreciseStopwatch((elapsed) => {
      setDisplayTime(elapsed);
    });

    return () => {
      if (stopwatchRef.current) {
        stopwatchRef.current.pause();
      }
    };
  }, []);

  const handleStart = () => {
    if (stopwatchRef.current) {
      stopwatchRef.current.start();
      setIsRunning(true);
    }
  };

  const handlePause = () => {
    if (stopwatchRef.current) {
      stopwatchRef.current.pause();
      setIsRunning(false);
    }
  };

  const handleReset = () => {
    if (stopwatchRef.current) {
      stopwatchRef.current.reset();
      setDisplayTime(0);
      setIsRunning(false);
      setLaps([]);
    }
  };

  const handleLap = () => {
    if (stopwatchRef.current) {
      const current = stopwatchRef.current.getElapsed();
      setLaps((prev) => [current, ...prev]);
    }
  };

  const handleSave = () => {
    if (unit === 'ms') {
      const timeMs = stopwatchRef.current ? stopwatchRef.current.getElapsed() : displayTime;
      const formatted = formatMilliseconds(timeMs);
      if (onSaveTime) {
        onSaveTime(timeMs, formatted);
      }
    }
  };

  return (
    <div className="bg-slate-900 text-white rounded-2xl shadow-xl p-6 sm:p-8 flex flex-col items-center border border-slate-800">
      <div className="w-full flex justify-between items-center mb-6">
        <span className="text-xs uppercase tracking-widest text-emerald-400 font-bold bg-emerald-950 px-3 py-1 rounded-full border border-emerald-800">
          {unit === 'ms' ? '⏱️ Cronómetro de Alta Precisión' : '📏 Medición de Campo'}
        </span>
        <span className="text-xs text-slate-400 font-mono">performance.now()</span>
      </div>

      <div className="my-8 text-center">
        <div className="font-mono text-6xl sm:text-7xl font-extrabold tracking-wider text-emerald-400 drop-shadow-[0_0_15px_rgba(16,185,129,0.3)]">
          {formatMilliseconds(displayTime)}
        </div>
        <p className="text-xs text-slate-400 mt-2">minutos : segundos . centésimas</p>
      </div>

      <div className="flex flex-wrap gap-3 justify-center mb-6 w-full max-w-md">
        {!isRunning ? (
          <button
            onClick={handleStart}
            className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold py-3 px-6 rounded-xl transition-all shadow-lg active:scale-95"
          >
            ▶️ Iniciar
          </button>
        ) : (
          <button
            onClick={handlePause}
            className="flex-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-3 px-6 rounded-xl transition-all shadow-lg active:scale-95"
          >
            ⏸️ Pausar
          </button>
        )}

        <button
          onClick={handleLap}
          disabled={!isRunning}
          className="bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-white font-semibold py-3 px-4 rounded-xl transition-all"
        >
          🚩 Vuelta
        </button>

        <button
          onClick={handleReset}
          className="bg-rose-900/60 hover:bg-rose-900 text-rose-200 font-semibold py-3 px-4 rounded-xl transition-all border border-rose-800/50"
        >
          🔄 Reiniciar
        </button>
      </div>

      {onSaveTime && unit === 'ms' && (
        <button
          onClick={handleSave}
          className="w-full max-w-md bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-black py-3.5 px-6 rounded-xl transition-all shadow-md active:scale-95 mb-4"
        >
          💾 Registrar este Tiempo al Alumno Seleccionado
        </button>
      )}

      {laps.length > 0 && (
        <div className="w-full max-w-md mt-4 border-t border-slate-800 pt-4">
          <p className="text-xs font-semibold text-slate-400 mb-2">Historial de Vueltas / Parciales:</p>
          <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1">
            {laps.map((lapTime, idx) => (
              <div key={idx} className="flex justify-between items-center bg-slate-800/60 px-3 py-1.5 rounded-lg font-mono text-xs">
                <span className="text-slate-400">Vuelta {laps.length - idx}</span>
                <span className="text-emerald-300 font-bold">{formatMilliseconds(lapTime)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
