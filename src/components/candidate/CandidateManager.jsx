import React, { useState, useEffect } from 'react';
import { 
  Box, Container, Typography, TextField, Button, 
  Stack, Avatar, CircularProgress, Alert, IconButton, Card, Snackbar, Fade
} from '@mui/material';
import { Camera, User, Trash2, CheckCircle2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import AdminBanner from './AdminBanner'; // Ajusta la ruta según tu carpeta

const CandidateManager = () => {
  const [loading, setLoading] = useState({ upload: false, action: false });
  const [msg, setMsg] = useState({ text: '', type: 'success', open: false });
  const [candidates, setCandidates] = useState([]);
  
  const [formData, setFormData] = useState({ 
    name: '', 
    last_name: '', 
    party: '', 
    photo_url: '' 
  });

  const CLOUD_NAME = "dbk8vyqbj";
  const PRESET = "candidatos_preset";

  useEffect(() => { 
    fetchCandidates(); 
  }, []);

  const fetchCandidates = async () => {
    try {
      const { data, error } = await supabase
        .from('candidates')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setCandidates(data || []);
    } catch (err) {
      showAlert("No se pudo cargar la lista", "error");
    }
  };

  const showAlert = (text, type = 'success') => {
    setMsg({ text, type, open: true });
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setLoading(prev => ({ ...prev, upload: true }));
    const data = new FormData();
    data.append("file", file);
    data.append("upload_preset", PRESET);

    try {
      const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, { 
        method: "POST", 
        body: data 
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error?.message || "Error en Cloudinary");

      setFormData(prev => ({ ...prev, photo_url: result.secure_url }));
      showAlert("Imagen lista para el registro", "success");
    } catch (err) {
      showAlert("Error al subir imagen", 'error');
    } finally {
      setLoading(prev => ({ ...prev, upload: false }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.photo_url) return showAlert("Es obligatorio subir una foto", "error");

    setLoading(prev => ({ ...prev, action: true }));
    try {
      const { error } = await supabase.from('candidates').insert([formData]);
      if (error) throw error;

      showAlert("¡Candidato registrado exitosamente!", "success");
      setFormData({ name: '', last_name: '', party: '', photo_url: '' });
      fetchCandidates();
    } catch (err) {
      showAlert(`Error: ${err.message}`, 'error');
    } finally {
      setLoading(prev => ({ ...prev, action: false }));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("¿Eliminar este candidato definitivamente?")) return;

    try {
      const { error } = await supabase.from('candidates').delete().eq('id', id);
      if (error) throw error;
      showAlert("Registro eliminado", "success");
      fetchCandidates();
    } catch (err) {
      showAlert("Error al eliminar", "error");
    }
  };

  return (
    <Box sx={{ bgcolor: '#f1f5f9', minHeight: '100vh', pb: 10 }}>
      
      <AdminBanner 
        title="Panel de Candidatos" 
        subtitle="Configura y administra los perfiles oficiales que participarán en la contienda electoral." 
      />

      <Container maxWidth="sm" sx={{ mt: -8, position: 'relative', zIndex: 10 }}>
        <Stack spacing={4}>
          
          {/* Tarjeta de Registro */}
          <Card 
            elevation={0}
            sx={{ p: 4, borderRadius: 8, boxShadow: '0 25px 50px -12px rgba(0,0,0,0.15)', border: '1px solid rgba(255,255,255,0.8)' }}
          >
            <form onSubmit={handleSubmit}>
              <Stack spacing={4} alignItems="center">
                <Box sx={{ position: 'relative' }}>
                  <Avatar 
                    src={formData.photo_url} 
                    sx={{ width: 140, height: 140, border: '6px solid #fff', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', bgcolor: '#f8fafc' }}
                  >
                    {!formData.photo_url && <User size={70} color="#cbd5e1" />}
                  </Avatar>
                  <IconButton 
                    component="label" 
                    sx={{ position: 'absolute', bottom: 5, right: 5, bgcolor: '#38bdf8', color: 'white', '&:hover': { bgcolor: '#0ea5e9' }, width: 45, height: 45 }}
                  >
                    <input hidden accept="image/*" type="file" onChange={handleFileUpload} />
                    {loading.upload ? <CircularProgress size={24} color="inherit" /> : <Camera size={24} />}
                  </IconButton>
                </Box>

                <Stack spacing={2.5} sx={{ width: '100%' }}>
                  <TextField 
                    fullWidth label="Nombres" variant="filled" 
                    value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} 
                    required sx={{ '& .MuiFilledInput-root': { bgcolor: '#f8fafc', borderRadius: 3 } }}
                  />
                  <TextField 
                    fullWidth label="Apellidos" variant="filled" 
                    value={formData.last_name} onChange={e => setFormData({...formData, last_name: e.target.value})} 
                    required sx={{ '& .MuiFilledInput-root': { bgcolor: '#f8fafc', borderRadius: 3 } }}
                  />
                  <TextField 
                    fullWidth label="Partido Político" variant="filled" 
                    value={formData.party} onChange={e => setFormData({...formData, party: e.target.value})} 
                    required sx={{ '& .MuiFilledInput-root': { bgcolor: '#f8fafc', borderRadius: 3 } }}
                  />
                  
                  <Button 
                    type="submit" fullWidth variant="contained" 
                    disabled={loading.action || loading.upload}
                    sx={{ py: 2, borderRadius: 4, fontWeight: 800, fontSize: '1.1rem', textTransform: 'none', bgcolor: '#1e1b4b' }}
                  >
                    {loading.action ? <CircularProgress size={24} color="inherit" /> : 'Registrar Candidato'}
                  </Button>
                </Stack>
              </Stack>
            </form>
          </Card>

          {/* Listado de Candidatos */}
          <Box sx={{ px: { xs: 1, md: 0 } }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 900, color: '#1e293b', display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <CheckCircle2 size={24} color="#10b981" />
                Candidatos Activos
              </Typography>
              <Box sx={{ bgcolor: '#dcfce7', color: '#16a34a', px: 2, py: 0.5, borderRadius: 10, fontWeight: 800, fontSize: '0.8rem' }}>
                {candidates.length} TOTAL
              </Box>
            </Stack>

            <Stack spacing={2.5}>
              {candidates.map((cand) => (
                <Fade in key={cand.id}>
                  <Card 
                    elevation={0}
                    sx={{ 
                      p: 2.5, display: 'flex', alignItems: 'center', gap: 3, 
                      borderRadius: 6, border: '1px solid #e2e8f0',
                      '&:hover': { transform: 'translateY(-4px)', boxShadow: '0 10px 20px rgba(0,0,0,0.05)', transition: 'all 0.2s' }
                    }}
                  >
                    <Avatar src={cand.photo_url} variant="rounded" sx={{ width: 80, height: 80, borderRadius: 4 }} />
                    <Box sx={{ flexGrow: 1 }}>
                      <Typography sx={{ fontWeight: 900, fontSize: '1.2rem', color: '#1e1b4b', lineHeight: 1.2 }}>
                        {cand.name}
                      </Typography>
                      <Typography sx={{ fontWeight: 800, fontSize: '1.2rem', color: '#1e1b4b', mb: 0.5 }}>
                        {cand.last_name}
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#38bdf8', fontWeight: 800, textTransform: 'uppercase' }}>
                        {cand.party}
                      </Typography>
                    </Box>
                    <IconButton onClick={() => handleDelete(cand.id)} sx={{ color: '#f43f5e', bgcolor: '#fff1f2' }}>
                      <Trash2 size={22} />
                    </IconButton>
                  </Card>
                </Fade>
              ))}
            </Stack>
          </Box>
        </Stack>
      </Container>

      <Snackbar open={msg.open} autoHideDuration={4000} onClose={() => setMsg(prev => ({ ...prev, open: false }))}>
        <Alert severity={msg.type} variant="filled" sx={{ width: '100%', borderRadius: 4, fontWeight: 700 }}>
          {msg.text}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default CandidateManager;