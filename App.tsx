import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import Dashboard from './pages/Dashboard';
import Stock from './pages/Stock';
import Reports from './pages/Reports';

const App: React.FC = () => {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/production" element={<Reports />} />
          <Route path="/stock" element={<Stock />} />
          {/* Redirect legacy /reports to /production if accessed directly */}
          <Route path="/reports" element={<Navigate to="/production" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </Router>
  );
};

export default App;