import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { UserProfile } from '../types';
import { authService } from '../services/authService';

export const Navbar: React.FC = () => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    authService.getCurrentUser().then(setUser);
  }, [location.pathname]);

  const handleLogout = async () => {
    await authService.logout();
    setUser(null);
    navigate('/ranking');
  };

  return (
    <nav className="bg-slate-900 text-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-3">
            <Link to="/ranking" className="flex items-center space-x-2 text-xl font-bold tracking-wide hover:text-emerald-400 transition-colors">
              <span className="bg-emerald-500 text-slate-950 p-1 rounded-lg font-black">⚡</span>
              <span>CronoAlumnos</span>
            </Link>
          </div>

          <div className="hidden md:flex items-center space-x-6 text-sm font-medium">
            <Link
              to="/ranking"
              className={`transition-colors hover:text-emerald-400 ${
                location.pathname === '/ranking' || location.pathname === '/' ? 'text-emerald-400 border-b-2 border-emerald-400 pb-1' : 'text-slate-300'
              }`}
            >
              🏆 Rankings
            </Link>
            
            {user ? (
              <>
                <Link
                  to="/dashboard"
                  className={`transition-colors hover:text-emerald-400 ${
                    location.pathname === '/dashboard' ? 'text-emerald-400 border-b-2 border-emerald-400 pb-1' : 'text-slate-300'
                  }`}
                >
                  📊 Dashboard
                </Link>
                <Link
                  to="/admin/cronometro"
                  className={`transition-colors hover:text-emerald-400 ${
                    location.pathname === '/admin/cronometro' ? 'text-emerald-400 border-b-2 border-emerald-400 pb-1' : 'text-slate-300'
                  }`}
                >
                  ⏱️ Cronómetro
                </Link>
                <Link
                  to="/admin/importar"
                  className={`transition-colors hover:text-emerald-400 ${
                    location.pathname === '/admin/importar' ? 'text-emerald-400 border-b-2 border-emerald-400 pb-1' : 'text-slate-300'
                  }`}
                >
                  📥 Importar Excel
                </Link>
              </>
            ) : null}
          </div>

          <div className="flex items-center space-x-4">
            {user ? (
              <div className="flex items-center space-x-3">
                <div className="text-right hidden sm:block">
                  <p className="text-xs font-semibold text-white">{user.name}</p>
                  <span className="inline-block px-2 py-0.5 text-[10px] bg-emerald-900 text-emerald-300 rounded-full font-mono">
                    {user.role.toUpperCase()}
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  className="bg-rose-600 hover:bg-rose-700 text-white text-xs px-3 py-1.5 rounded-lg transition-colors font-semibold"
                >
                  Salir
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm px-4 py-2 rounded-lg font-semibold transition-colors shadow-sm"
              >
                Acceso Docente
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};
