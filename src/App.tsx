import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { CommandsPage } from './pages/CommandsPage';
import { CompletionPage } from './pages/CompletionPage';
import { DashboardPage } from './pages/DashboardPage';
import { LandingPage } from './pages/LandingPage';
import { Mission01Page } from './pages/Mission01Page';
import { Mission02Page } from './pages/Mission02Page';
import { Mission03Page } from './pages/Mission03Page';
import { Mission04Page } from './pages/Mission04Page';
import { Mission05Page } from './pages/Mission05Page';
import { Mission06Page } from './pages/Mission06Page';
import { Mission07Page } from './pages/Mission07Page';
import { Mission08Page } from './pages/Mission08Page';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/commands" element={<CommandsPage />} />
        <Route path="/completed" element={<CompletionPage />} />
        <Route path="/play/mission-01" element={<Mission01Page />} />
        <Route path="/play/mission-02" element={<Mission02Page />} />
        <Route path="/play/mission-03" element={<Mission03Page />} />
        <Route path="/play/mission-04" element={<Mission04Page />} />
        <Route path="/play/mission-05" element={<Mission05Page />} />
        <Route path="/play/mission-06" element={<Mission06Page />} />
        <Route path="/play/mission-07" element={<Mission07Page />} />
        <Route path="/play/mission-08" element={<Mission08Page />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
