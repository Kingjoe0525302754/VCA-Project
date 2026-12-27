import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MeetingProvider } from './context/MeetingProvider';
import { HomePage } from './pages/HomePage';
import { JoinMeetingPage } from './pages/JoinMeetingPage';
import { MeetingLeftPage } from './pages/MeetingLeftPage';
import { MeetingRoomPage } from './pages/MeetingRoomPage';
import { PreJoinPage } from './pages/PreJoinPage';

export function App() {
  return (
    <MeetingProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/join" element={<JoinMeetingPage />} />
          <Route path="/meeting/:meetingId/setup" element={<PreJoinPage />} />
          <Route path="/meeting/:meetingId" element={<MeetingRoomPage />} />
          <Route path="/meeting/:meetingId/left" element={<MeetingLeftPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </MeetingProvider>
  );
}

export default App;
