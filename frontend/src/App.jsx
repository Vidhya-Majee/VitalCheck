import { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import SplashScreen from './components/SplashScreen';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Landing from './pages/Landing';
import Signup from './pages/Signup';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import HealthForm from './pages/HealthForm';
import HeartForm from './pages/HeartForm';
import Result from './pages/Result';
import History from './pages/History';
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
      <Route path="/dashboard" element={<ProtectedRoute><Layout><Dashboard /></Layout></ProtectedRoute>} />
      <Route path="/check" element={<ProtectedRoute><Layout><HealthForm /></Layout></ProtectedRoute>} />
      <Route path="/check-heart" element={<ProtectedRoute><Layout><HeartForm /></Layout></ProtectedRoute>} />
      <Route path="/result" element={<ProtectedRoute><Layout><Result /></Layout></ProtectedRoute>} />
      <Route path="/history" element={<ProtectedRoute><Layout><History /></Layout></ProtectedRoute>} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;