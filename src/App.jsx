import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { Box, CircularProgress } from '@mui/material';
import CssBaseline from '@mui/material/CssBaseline';

import Home from './components/Home/Home';
import Survey from './components/survey/Survey';
import Results from './components/results/Results';
import PollingStations from './components/PollingStations';
import CandidateManager from './components/candidate/CandidateManager';
import DistrictComments from './components/comments/DistrictComments';
import Navbar from './components/Navbar'; 
import MobileNavbar from './components/MobileNavbar'; 
import AuthPage from './components/Login';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#1a237e' },
    secondary: { main: '#3b82f6' },
    background: { default: '#f8fafc' },
  },
});

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // Para evitar el flash en blanco

  const checkAuth = () => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    } else {
      setUser(null);
    }
    setLoading(false);
  };

  useEffect(() => {
    checkAuth();
    window.addEventListener('authChange', checkAuth);
    window.addEventListener('storage', checkAuth); 
    return () => {
      window.removeEventListener('authChange', checkAuth);
      window.removeEventListener('storage', checkAuth);
    };
  }, []);

  if (loading) return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
      <CircularProgress />
    </Box>
  );

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', width: '100%' }}>
          <Navbar user={user} />
          <Box component="main" sx={{ flexGrow: 1, width: '100%' }}>
            <Routes>
              {/* Pasamos key={user?.id} para forzar al componente a reiniciarse cuando el user cambie */}
              <Route path="/" element={<DistrictComments user={user} key={user ? user.id : 'guest'} />} />
              <Route path="/encuesta" element={<Survey user={user} />} />
              <Route path="/resultados" element={<Results user={user} />} />
              <Route path="/lugares" element={<PollingStations user={user} />} />
              <Route path="/candidatos" element={<CandidateManager user={user} />} />
              <Route path="/inicio" element={<Home user={user} />} />
              <Route path="/login" element={<AuthPage />} />
            </Routes>
          </Box>
          <MobileNavbar user={user} />
        </Box>
      </Router>
    </ThemeProvider>
  );
}

export default App;