import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { Box } from '@mui/material';
import CssBaseline from '@mui/material/CssBaseline';

// Importación de componentes
import HomePage from './components/home/Home';
import Survey from './components/survey/Survey';
import Results from './components/results/Results';
import PollingStations from './components/PollingStations';
import CandidateManager from './components/candidate/CandidateManager';
import DistrictComments from './components/comments/DistrictComments';
import Navbar from './components/Navbar'; // Este ahora solo se verá en PC
import MobileNavbar from './components/MobileNavbar'; // El nuevo para celular
import AuthPage from './components/Login';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#1a237e' },
    secondary: { main: '#3b82f6' },
    background: { default: '#f8fafc' },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h4: { fontWeight: 900 },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Box 
          sx={{ 
            display: 'flex', 
            flexDirection: 'column', 
            minHeight: '100vh',
            width: '100%',
          }}
        >
          {/* Menú Superior (Solo PC) */}
          <Navbar />
          
          <Box 
            component="main" 
            sx={{ 
              flexGrow: 1, 
              width: '100%',
              maxWidth: '100%',
              // En móvil, el contenido empieza desde arriba (top: 0)
              // porque ocultamos el Navbar superior celeste.
            }}
          >
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/encuesta" element={<Survey />} />
              <Route path="/resultados" element={<Results />} />
              <Route path="/lugares" element={<PollingStations />} />
              <Route path="/candidatos" element={<CandidateManager />} />
              <Route path="/comentarios-distrito" element={<DistrictComments />} />
              <Route path="/login" element={<AuthPage />} />
            </Routes>
          </Box>

          {/* Menú Inferior (Solo Celular) */}
          <MobileNavbar />
        </Box>
      </Router>
    </ThemeProvider>
  );
}

export default App;