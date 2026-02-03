import React from 'react';
import { Paper, Stack, Box, Typography } from '@mui/material';
import { Link, useLocation } from 'react-router-dom';
import { Users, BarChart3, MapPin, UserPlus, Home } from 'lucide-react';

const MobileNavbar = ({ user }) => {
  const location = useLocation();
  const isActive = (path) => location.pathname === path;

  // Lógica de botones de navegación
  const navItems = [
    { label: 'Inicio', path: '/', icon: <Home size={26} /> },
    { label: 'Encuesta', path: '/encuesta', icon: <Users size={26} /> },
    { label: 'Resultados', path: '/resultados', icon: <BarChart3 size={26} /> },
  ];

  // Filtros por rol para navegación
  if (user?.rol_id === 1) {
    navItems.push({ label: 'Candidatos', path: '/candidatos', icon: <UserPlus size={26} /> });
  }

  if (user && user.rol_id !== 3) {
    navItems.push({ label: 'Lugares', path: '/lugares', icon: <MapPin size={26} /> });
  }

  return (
    <>
      <Paper 
        elevation={0} 
        sx={{ 
          display: { xs: 'block', md: 'none' }, 
          position: 'fixed', 
          bottom: 0, left: 0, right: 0, 
          zIndex: 1200,
          borderTop: '1px solid rgba(0,0,0,0.08)',
          bgcolor: 'rgba(255, 255, 255, 0.98)', // Fondo casi sólido para que no se pierda el texto
          backdropFilter: 'blur(10px)',
          pb: 'env(safe-area-inset-bottom)',
        }}
      >
        <Stack 
          direction="row" 
          justifyContent="space-around" 
          alignItems="center" 
          sx={{ height: 65 }}
        >
          {navItems.map((item) => (
            <Box 
              key={item.label} 
              component={Link} 
              to={item.path}
              sx={{
                display: 'flex', 
                flexDirection: 'column', 
                alignItems: 'center',
                textDecoration: 'none', 
                color: isActive(item.path) ? '#1a237e' : '#94a3b8',
                flex: 1,
                gap: 0.3
              }}
            >
              <Box sx={{ color: isActive(item.path) ? '#1a237e' : 'inherit' }}>
                {item.icon}
              </Box>
              <Typography 
                sx={{ 
                  fontSize: '0.65rem', 
                  fontWeight: isActive(item.path) ? 800 : 500 
                }}
              >
                {item.label}
              </Typography>
            </Box>
          ))}
        </Stack>
      </Paper>

      {/* Espaciador para que el contenido de las páginas no quede tapado */}
      <Box sx={{ display: { xs: 'block', md: 'none' }, height: 'calc(65px + env(safe-area-inset-bottom))' }} />
    </>
  );
};

export default MobileNavbar;