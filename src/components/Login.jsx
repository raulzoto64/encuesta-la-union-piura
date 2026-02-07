import React, { useState, useEffect, useCallback } from 'react';
import {
  Box, Container, Paper, Typography, TextField, Button, IconButton,
  InputAdornment, Stack, Tab, Tabs, Avatar, Alert, CircularProgress
} from '@mui/material';
import { Eye, EyeOff, LogIn, UserPlus, Mail, Lock, User, Fingerprint, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

// ID de cliente de Google (Asegúrate de que coincida con tu consola de Google Cloud)
const GOOGLE_CLIENT_ID = "134528061719-oca70e77692qms8b03sgm9v4oopqe4kp.apps.googleusercontent.com";

const jwtDecode = (token) => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(window.atob(base64));
  } catch (e) { return {}; }
};

const AuthPage = () => {
  const navigate = useNavigate();
  const [tabValue, setTabValue] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isEmailVerified, setIsEmailVerified] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    lastName: '',
    email: '',
    password: '',
  });

  // Manejador del login/registro con Google
  const handleCredentialResponse = useCallback((response) => {
    try {
      const user = jwtDecode(response.credential);
      if (user.email) {
        setFormData(prev => ({
          ...prev,
          email: user.email,
          name: user.given_name || '',
          lastName: user.family_name || '',
        }));
        setIsEmailVerified(true);
        setErrorMsg('');
      }
    } catch (err) {
      setErrorMsg("Error al obtener datos de Google");
    }
  }, []);

  // Inicializar el botón de Google solo en la pestaña de registro
  useEffect(() => {
    if (window.google && tabValue === 1 && !isEmailVerified) {
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: handleCredentialResponse,
      });
      window.google.accounts.id.renderButton(
        document.getElementById("google-btn-container"),
        { theme: "outline", size: "large", width: "320", text: "continue_with" }
      );
    }
  }, [tabValue, isEmailVerified, handleCredentialResponse]);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
    setErrorMsg('');
    setIsEmailVerified(false);
    setFormData({ name: '', lastName: '', email: '', password: '' });
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    try {
      let userData;
      if (tabValue === 1) {
        const { data, error } = await supabase
          .from('usuarios')
          .insert([{ 
            nombre: formData.name, 
            apellido: formData.lastName, 
            email: formData.email, 
            password: formData.password,
            rol_id: 3 
          }])
          .select().single();
        if (error) throw error;
        userData = data;
      } else {
        const { data, error } = await supabase
          .from('usuarios')
          .select('*')
          .eq('email', formData.email)
          .eq('password', formData.password)
          .single();
        if (error || !data) throw new Error("Credenciales incorrectas");
        userData = data;
      }

      // 1. Guardar
      localStorage.setItem('user', JSON.stringify(userData));

      // 2. Avisar a App.js
      window.dispatchEvent(new Event('authChange'));

      // 3. NAVEGACIÓN CRÍTICA: 
      // Si el componente DistrictComments sigue saliendo en blanco,
      // la forma infalible es usar window.location.origin
      setTimeout(() => {
        window.location.href = '/'; 
      }, 100);

    } catch (error) {
      setErrorMsg(error.message);
    } finally {
      setLoading(false);
    }
  };

  const textFieldStyle = {
    '& .MuiInput-underline:after': { borderBottomColor: '#1a237e' },
    '& .MuiInputLabel-root.Mui-focused': { color: '#1a237e' },
  };

  return (
    <Box sx={{ minHeight: 'calc(100vh - 80px)', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: '#f8fafc', py: 4 }}>
      <Container maxWidth="xs">
        <Paper elevation={0} sx={{ borderRadius: 4, border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', overflow: 'hidden' }}>
          <Tabs value={tabValue} onChange={handleTabChange} variant="fullWidth" sx={{ borderBottom: '1px solid #e2e8f0' }}>
            <Tab icon={<LogIn size={18} />} label="Entrar" sx={{ fontWeight: 700 }} />
            <Tab icon={<UserPlus size={18} />} label="Registro" sx={{ fontWeight: 700 }} />
          </Tabs>

          <Box sx={{ p: 4 }}>
            {errorMsg && <Alert severity="error" sx={{ mb: 2 }}>{errorMsg}</Alert>}
            
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 3 }}>
              <Avatar sx={{ bgcolor: isEmailVerified ? '#e8f5e9' : '#eff6ff', color: isEmailVerified ? '#2e7d32' : '#1a237e', width: 60, height: 60, mb: 1.5 }}>
                {isEmailVerified ? <CheckCircle2 size={32} /> : <Fingerprint size={32} />}
              </Avatar>
              <Typography variant="h5" sx={{ fontWeight: 800, color: '#1a237e' }}>
                {tabValue === 0 ? '¡Hola!' : (isEmailVerified ? 'Correo Confirmado' : 'Crea tu cuenta')}
              </Typography>
            </Box>

            <form onSubmit={handleSubmit}>
              <Stack spacing={3}>
                {/* PASO 1 EN REGISTRO: VALIDAR CORREO */}
                {tabValue === 1 && !isEmailVerified && (
                  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                    <Typography variant="body2" color="textSecondary" textAlign="center">
                      Para registrarte, primero valida tu correo de Google:
                    </Typography>
                    <div id="google-btn-container"></div>
                  </Box>
                )}

                {/* PASO 2 EN REGISTRO: LLENAR DATOS RESTANTES */}
                {tabValue === 1 && isEmailVerified && (
                  <>
                    <Alert severity="success" sx={{ fontSize: '0.8rem' }}>
                      Validado: <b>{formData.email}</b>
                    </Alert>
                    <TextField fullWidth label="Nombre" name="name" variant="standard" required value={formData.name} onChange={handleInputChange} sx={textFieldStyle} InputProps={{ startAdornment: <InputAdornment position="start"><User size={20} color="#94a3b8" /></InputAdornment> }} />
                    <TextField fullWidth label="Apellido" name="lastName" variant="standard" required value={formData.lastName} onChange={handleInputChange} sx={textFieldStyle} InputProps={{ startAdornment: <InputAdornment position="start"><User size={20} color="#94a3b8" /></InputAdornment> }} />
                  </>
                )}

                {/* LOGIN NORMAL: CORREO MANUAL */}
                {tabValue === 0 && (
                  <TextField fullWidth label="Email" name="email" type="email" variant="standard" required onChange={handleInputChange} sx={textFieldStyle} InputProps={{ startAdornment: <InputAdornment position="start"><Mail size={20} color="#94a3b8" /></InputAdornment> }} />
                )}

                {/* CONTRASEÑA: SE MUESTRA EN LOGIN O TRAS VALIDAR CORREO EN REGISTRO */}
                {(tabValue === 0 || isEmailVerified) && (
                  <TextField 
                    fullWidth label="Contraseña" name="password" variant="standard" required 
                    type={showPassword ? 'text' : 'password'}
                    onChange={handleInputChange}
                    sx={textFieldStyle} 
                    InputProps={{ 
                      startAdornment: <InputAdornment position="start"><Lock size={20} color="#94a3b8" /></InputAdornment>,
                      endAdornment: (
                        <IconButton onClick={() => setShowPassword(!showPassword)} size="small">
                          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </IconButton>
                      )
                    }} 
                  />
                )}

                <Button 
                  type="submit" 
                  fullWidth 
                  variant="contained" 
                  disabled={loading || (tabValue === 1 && !isEmailVerified)} 
                  sx={{ py: 1.5, mt: 2, borderRadius: 2, fontWeight: 800, bgcolor: isEmailVerified ? '#2e7d32' : '#1a237e' }}
                >
                  {loading ? <CircularProgress size={24} color="inherit" /> : (tabValue === 0 ? 'Ingresar' : 'Finalizar Registro')}
                </Button>
                
                {isEmailVerified && tabValue === 1 && (
                   <Button variant="text" size="small" onClick={() => setIsEmailVerified(false)} sx={{ color: '#64748b', textTransform: 'none' }}>
                    Usar otro correo
                  </Button>
                )}
              </Stack>
            </form>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
};

export default AuthPage;