import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { NewsPage } from './pages/NewsPage';
import { AcledDashboard } from './AcledDashboard';
import { DistrictsDashboard } from './DistrictsDashboard';
import { HydrologyDashboard } from './HydrologyDashboard';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/news" element={<NewsPage />} />
        <Route path="/dashboard" element={<AcledDashboard />} />
        <Route path="/districts" element={<DistrictsDashboard />} />
        <Route path="/hydrology" element={<HydrologyDashboard />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
