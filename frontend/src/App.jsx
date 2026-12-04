import { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import SplashScreen from './components/SplashScreen';
import ProtectedRoute from './components/ProtectedRoute';
import Landing from './pages/Landing';
import Signup from './pages/Signup';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import HealthForm from './pages/HealthForm';
import HeartForm from './pages/HeartForm';
import StrokeForm from './pages/StrokeForm';
import Result from './pages/Result';
import History from './pages/History';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';

function App() {
  const [showSplash, setShowSplash] = useState(
    () => !sessionStorage.getItem('vitalcheck_splash_seen')
  );

  const handleSplashFinish = () => {
    sessionStorage.setItem('vitalcheck_splash_seen', '1');
    setShowSplash(false);
  };

  if (showSplash) {
    return <SplashScreen onFinish={handleSplashFinish} />;
  }

  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/login" element={<Login />} />
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/check" element={<ProtectedRoute><HealthForm /></ProtectedRoute>} />
      <Route path="/check-heart" element={<ProtectedRoute><HeartForm /></ProtectedRoute>} />
      <Route path="/check-stroke" element={<ProtectedRoute><StrokeForm /></ProtectedRoute>} />
      <Route path="/result" element={<ProtectedRoute><Result /></ProtectedRoute>} />
      <Route path="/history" element={<ProtectedRoute><History /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;