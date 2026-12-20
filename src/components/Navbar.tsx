import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { UserProfile } from '../types';
import { authService } from '../services/authService';

export const Navbar: React.FC = () => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    authService.getCurrentUser().then(setUser);
    setMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    await authService.logout();
    setUser(null);
    setMenuOpen(false);
    navigate('/ranking');
  };

  const isActive = (path: string) =>
    path === '/ranking'
      ? location.pathname === '/ranking' || location.pathname === '/'
      : location.pathname === path;

  return (
    <nav className="bg-slate-900 text-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center space-x-3">
            <Link
              to="/ranking"
              className="flex items-center space-x-2 text-lg sm:text-xl font-bold tracking-wide hover:text-emerald-400 transition-colors"
            >
              <span className="bg-emerald-500 text-slate-950 p-1 rounded-lg font-black">⚡</span>
              <span>CronoAlumnos</span>
            </Link>
          </div>

          {/* Menú escritorio */}
          <div className="hidden md:flex items-center space-x-6 text-sm font-medium">
            <Link
              to="/ranking"
              className={`transition-colors hover:text-emerald-400 ${
                isActive('/ranking') ? 'text-emerald-400 border-b-2 border-emerald-400 pb-1' : 'text-slate-300'
              }`}
            >
              🏆 Rankings
            </Link>

            {user && (
              <>
                <Link
                  to="/dashboard"
                  className={`transition-colors hover:text-emerald-400 ${
                    isActive('/dashboard') ? 'text-emerald-400 border-b-2 border-emerald-400 pb-1' : 'text-slate-300'
                  }`}
                >
                  📊 Dashboard
                </Link>
                <Link
                  to="/admin/cronometro"
                  className={`transition-colors hover:text-emerald-400 ${
                    isActive('/admin/cronometro') ? 'text-emerald-400 border-b-2 border-emerald-400 pb-1' : 'text-slate-300'
                  }`}
                >
                  ⏱️ Cronómetro
                </Link>
                <Link
                  to="/admin/importar"
                  className={`transition-colors hover:text-emerald-400 ${
                    isActive('/admin/importar') ? 'text-emerald-400 border-b-2 border-emerald-400 pb-1' : 'text-slate-300'
                  }`}
                >
                  📥 Importar Excel
                </Link>
              </>
            )}
          </div>

          {/* Acciones derecha + botón menú móvil */}
          <div className="flex items-center space-x-2 sm:space-x-4">
            {user ? (
              <div className="flex items-center space-x-2 sm:space-x-3">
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
                className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm px-3 sm:px-4 py-2 rounded-lg font-semibold transition-colors shadow-sm"
              >
                Acceso Docente
              </Link>
            )}

            {/* Botón hamburguesa solo visible en teléfono */}
            {user && (
              <button
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-label="Abrir menú"
                className="md:hidden p-2 rounded-lg text-slate-200 hover:bg-slate-800 hover:text-emerald-400 transition-colors"
              >
                {menuOpen ? (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                ) : (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Menú desplegable móvil */}
      {user && menuOpen && (
        <div className="md:hidden bg-slate-800 border-t border-slate-700 px-4 py-3 space-y-1">
          <div className="pb-2 mb-2 border-b border-slate-700 flex items-center justify-between">
            <p className="text-xs font-semibold text-white truncate">{user.name}</p>
            <span className="px-2 py-0.5 text-[10px] bg-emerald-900 text-emerald-300 rounded-full font-mono">
              {user.role.toUpperCase()}
            </span>
          </div>

          <Link
            to="/ranking"
            onClick={() => setMenuOpen(false)}
            className={`block px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              isActive('/ranking') ? 'bg-slate-900 text-emerald-400' : 'text-slate-200 hover:bg-slate-700'
            }`}
          >
            🏆 Rankings
          </Link>
          <Link
            to="/dashboard"
            onClick={() => setMenuOpen(false)}
            className={`block px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              isActive('/dashboard') ? 'bg-slate-900 text-emerald-400' : 'text-slate-200 hover:bg-slate-700'
            }`}
          >
            📊 Dashboard
          </Link>
          <Link
            to="/admin/cronometro"
            onClick={() => setMenuOpen(false)}
            className={`block px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              isActive('/admin/cronometro') ? 'bg-slate-900 text-emerald-400' : 'text-slate-200 hover:bg-slate-700'
            }`}
          >
            ⏱️ Cronómetro
          </Link>
          <Link
            to="/admin/importar"
            onClick={() => setMenuOpen(false)}
            className={`block px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              isActive('/admin/importar') ? 'bg-slate-900 text-emerald-400' : 'text-slate-200 hover:bg-slate-700'
            }`}
          >
            📥 Importar Excel
          </Link>
        </div>
      )}
    </nav>
  );
};