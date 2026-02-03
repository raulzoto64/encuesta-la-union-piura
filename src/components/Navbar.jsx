import React, { useState, useEffect } from 'react';
import { 
  AppBar, Toolbar, Typography, Button, Box, IconButton, Drawer, 
  List, ListItem, ListItemButton, ListItemIcon, ListItemText,
  Container, Divider 
} from '@mui/material';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Users, BarChart3, MapPin, FileText, Menu as MenuIcon, 
  X, LogIn, LogOut, UserPlus, MessageSquare // Añadido MessageSquare para comentarios
} from 'lucide-react';

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const loggedUser = localStorage.getItem('user');
    setUser(loggedUser ? JSON.parse(loggedUser) : null);
  }, [location]);

  const handleLogout = () => {
    localStorage.removeItem('user');
    setUser(null);
    navigate('/login');
    if (mobileOpen) setMobileOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  // --- LÓGICA DE MENÚ DINÁMICO ---
  const navItems = [
    { label: 'Inicio', path: '/', icon: <FileText size={20} /> },
    { label: 'Encuesta', path: '/encuesta', icon: <Users size={20} /> },
    { label: 'Resultados', path: '/resultados', icon: <BarChart3 size={20} /> },
  ];

  // 1. Mostrar "Candidatos" SOLO si es Administrador (rol_id === 1)
  if (user && user.rol_id === 1) {
    navItems.push({ label: 'Candidatos', path: '/candidatos', icon: <UserPlus size={20} /> });
  }

  // 2. Mostrar "Lugares" si NO es rol_id 3
  if (user && user.rol_id !== 3) {
    navItems.push({ label: 'Lugares', path: '/lugares', icon: <MapPin size={20} /> });
  }

  // 3. NUEVO: Mostrar "Comentarios" (Visible para usuarios registrados)
  if (user) {
    navItems.push({ 
      label: 'Comentarios', 
      path: '/comentarios-distrito', 
      icon: <MessageSquare size={20} /> 
    });
  }

  const handleDrawerToggle = () => setMobileOpen(!mobileOpen);

  const drawer = (
    <Box sx={{ width: 280, pt: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', px: 2, mb: 2 }}>
        <Typography variant="h6" sx={{ fontWeight: 800, color: '#1a237e' }}>Menú</Typography>
        <IconButton onClick={handleDrawerToggle}><X /></IconButton>
      </Box>
      <List sx={{ px: 1 }}>
        {navItems.map((item) => (
          <ListItem key={item.label} disablePadding sx={{ mb: 0.5 }}>
            <ListItemButton 
              component={Link} to={item.path} onClick={handleDrawerToggle}
              sx={{ 
                borderRadius: 3,
                bgcolor: isActive(item.path) ? '#1a237e10' : 'transparent',
                color: isActive(item.path) ? '#1a237e' : '#475569',
              }}
            >
              <ListItemIcon sx={{ color: 'inherit', minWidth: 40 }}>{item.icon}</ListItemIcon>
              <ListItemText primary={item.label} primaryTypographyProps={{ fontWeight: isActive(item.path) ? 800 : 500 }} />
            </ListItemButton>
          </ListItem>
        ))}
        
        <Divider sx={{ my: 2, mx: 2 }} />
        
        <ListItem disablePadding sx={{ px: 1 }}>
          {user ? (
            <Button fullWidth onClick={handleLogout} variant="contained" color="error" startIcon={<LogOut size={20} />} sx={{ borderRadius: 3, py: 1.5, fontWeight: 700 }}>
              Cerrar Sesión
            </Button>
          ) : (
            <Button fullWidth component={Link} to="/login" onClick={handleDrawerToggle} variant="contained" startIcon={<LogIn size={20} />} sx={{ borderRadius: 3, py: 1.5, fontWeight: 700, bgcolor: '#1a237e' }}>
              Iniciar Sesión
            </Button>
          )}
        </ListItem>
      </List>
    </Box>
  );

  return (
    <AppBar position="sticky" elevation={0} sx={{ bgcolor: 'white', borderBottom: '1px solid #e2e8f0', color: '#1e293b' }}>
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ justifyContent: 'space-between', height: { xs: 64, md: 80 } }}>
          
          <Typography variant="h6" component={Link} to="/" sx={{ fontWeight: 900, color: '#1a237e', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box sx={{ bgcolor: '#1a237e', p: 0.8, borderRadius: 2, display: 'flex' }}>
              <BarChart3 size={22} color="white" />
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', lineHeight: 1 }}>
              <Typography variant="span" sx={{ fontSize: '1.1rem', fontWeight: 900 }}>LA UNIÓN</Typography>
              <Typography variant="span" sx={{ fontSize: '0.7rem', fontWeight: 600, color: '#64748b', letterSpacing: 1 }}>SISTEMA ELECTORAL</Typography>
            </Box>
          </Typography>

          <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 0.5 }}>
            {navItems.map((item) => (
              <Button key={item.label} component={Link} to={item.path} startIcon={item.icon}
                sx={{
                  color: isActive(item.path) ? '#1a237e' : '#64748b',
                  fontWeight: isActive(item.path) ? 800 : 500,
                  textTransform: 'none', px: 2, borderRadius: 2,
                  bgcolor: isActive(item.path) ? '#f0f2f5' : 'transparent',
                  '&:hover': { bgcolor: '#f1f5f9' },
                }}
              >
                {item.label}
              </Button>
            ))}

            {user ? (
              <IconButton onClick={handleLogout} sx={{ ml: 1, bgcolor: '#fef2f2', color: '#ef4444', borderRadius: 2 }}>
                <LogOut size={20} />
              </IconButton>
            ) : (
              <Button component={Link} to="/login" variant="contained" sx={{ ml: 2, borderRadius: 2, textTransform: 'none', fontWeight: 700, bgcolor: '#1a237e' }}>
                Acceder
              </Button>
            )}
          </Box>

          <IconButton onClick={handleDrawerToggle} sx={{ display: { md: 'none' }, color: '#1a237e', bgcolor: '#f0f2f5', borderRadius: 2 }}>
            <MenuIcon size={24} />
          </IconButton>
        </Toolbar>
      </Container>

      <Drawer anchor="right" open={mobileOpen} onClose={handleDrawerToggle} PaperProps={{ sx: { width: 280, borderRadius: '24px 0 0 24px' } }}>
        {drawer}
      </Drawer>
    </AppBar>
  );
};

export default Navbar;