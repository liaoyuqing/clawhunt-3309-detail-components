import { Navigate, Route, Routes } from 'react-router-dom';
import DetailDemo from './pages/demo/DetailDemo';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/demo/detail" replace />} />
      <Route path="/demo/detail" element={<DetailDemo />} />
      <Route path="*" element={<Navigate to="/demo/detail" replace />} />
    </Routes>
  );
}
