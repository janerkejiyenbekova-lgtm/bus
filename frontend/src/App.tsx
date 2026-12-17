import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { BusPage } from './pages/BusPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PlannerPage } from './pages/PlannerPage';
import { RoutePage } from './pages/RoutePage';
import { RoutesPage } from './pages/RoutesPage';
import { StopPage } from './pages/StopPage';
import { StopsPage } from './pages/StopsPage';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<StopsPage />} />
          <Route path="stops/:stopId" element={<StopPage />} />
          <Route path="routes" element={<RoutesPage />} />
          <Route path="routes/:routeId" element={<RoutePage />} />
          <Route path="buses/:busId" element={<BusPage />} />
          <Route path="planner" element={<PlannerPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
