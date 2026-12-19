import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { RankingPage } from './pages/RankingPage';
import { DashboardPage } from './pages/DashboardPage';
import { CronometroPage } from './pages/CronometroPage';
import { LoginPage } from './pages/LoginPage';
import { ImportarExcelPage } from './pages/ImportarExcelPage';
import { ProtectedRoute } from './components/ProtectedRoute';
import './App.css';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Rutas públicas */}
        <Route path="/" element={<RankingPage />} />
        <Route path="/ranking" element={<RankingPage />} />
        <Route path="/login" element={<LoginPage />} />

        {/* Rutas protegidas (requieren sesión) */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/cronometro"
          element={
            <ProtectedRoute>
              <CronometroPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/importar"
          element={
            <ProtectedRoute>
              <ImportarExcelPage />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<RankingPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;