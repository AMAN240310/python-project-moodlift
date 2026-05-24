import { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from '../../components/Sidebar.jsx';
import Topbar from '../../components/Topbar.jsx';
import EmotionDetector from './EmotionDetector.jsx';
import AiChat from './AiChat.jsx';
import AiInterview from './AiInterview.jsx';
import SessionHistory from './SessionHistory.jsx';
import Settings from './Settings.jsx';

export default function DashboardShell() {
  const [collapsed, setCollapsed] = useState(false);
  // Shared state from EmotionDetector passed up via callbacks
  const [socketState, setSocketState] = useState({ connected: false, pythonReady: false, sessionActive: false, fps: 0 });

  return (
    <div style={S.shell}>
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(c => !c)} />
      <div style={S.content}>
        <Topbar {...socketState} />
        <main style={S.main}>
          <Routes>
            <Route index element={<Navigate to="emotion" replace />} />
            <Route path="emotion"   element={<EmotionDetector onStateChange={setSocketState} />} />
            <Route path="chat"      element={<AiChat />} />
            <Route path="interview" element={<AiInterview />} />
            <Route path="history"   element={<SessionHistory />} />
            <Route path="settings"  element={<Settings />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

const S = {
  shell: {
    display: 'flex', height: '100vh', overflow: 'hidden',
    background: '#020817',
    fontFamily: "'JetBrains Mono','Courier New',monospace",
    color: '#e2e8f0',
  },
  content: { flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 },
  main: { flex: 1, overflow: 'auto', position: 'relative' },
};
