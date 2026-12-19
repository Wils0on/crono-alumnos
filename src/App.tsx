import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { RankingPage } from './pages/RankingPage';
import { DashboardPage } from './pages/DashboardPage';
import { CronometroPage } from './pages/CronometroPage';
import { LoginPage } from './pages/LoginPage';
import { ImportarExcelPage } from './pages/ImportarExcelPage';
import './App.css';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<RankingPage />} />
        <Route path="/ranking" element={<RankingPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/admin/cronometro" element={<CronometroPage />} />
        <Route path="/admin/importar" element={<ImportarExcelPage />} />
        <Route path="*" element={<RankingPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
