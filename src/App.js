import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import UserTracking from './UserTracking';
import AdminPanel from './AdminPanel';

function App() {
  return (
    <Router>
      <Routes>
        {/* หน้าแรก (/) ให้เป็นหน้าค้นหาของประชาชน */}
        <Route path="/" element={<UserTracking />} />
        
        {/* หน้าแอดมิน (/admin) ให้เป็นหน้าจัดการของเจ้าหน้าที่ */}
        <Route path="/admin" element={<AdminPanel />} />
      </Routes>
    </Router>
  );
}

export default App;