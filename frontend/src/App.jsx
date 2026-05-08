import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import DashboardHome from './pages/DashboardHome';
import UploadClassify from './pages/UploadClassify';
import LiveMonitoring from './pages/LiveMonitoring';
import DatasetGallery from './pages/DatasetGallery';
import Settings from './pages/Settings';
import Models from './pages/Models';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardHome />} />
        <Route path="upload" element={<UploadClassify />} />
        <Route path="live" element={<LiveMonitoring />} />
        <Route path="gallery" element={<DatasetGallery />} />
        <Route path="models" element={<Models />} />
        <Route path="settings" element={<Settings />} />
      </Route>
    </Routes>
  );
}

export default App;
