import React, { useEffect, useState } from 'react';
import { 
  Box, Paper, Avatar, Typography, Button, Stack, Modal, 
  TextField, IconButton, CircularProgress, Alert, Snackbar,
  MenuItem, Select, FormControl, InputLabel
} from '@mui/material';
import { Image as ImageIcon, FileText, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';

const SENTIMIENTOS = [
  { value: 'Optimista', emoji: '😊' },
  { value: 'Preocupado', emoji: '😟' },
  { value: 'Indiferente', emoji: '😐' },
  { value: 'Esperanzado', emoji: '✨' },
  { value: 'Molesto', emoji: '😠' }
];

const AddCommentBox = ({ onPostCreated, zonas = [], candidates = [] }) => {
  const [user, setUser] = useState(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [pdfUrl, setPdfUrl] = useState(''); // Estado para el PDF
  const [sentimiento, setSentimiento] = useState('Optimista');
  const [selectedZona, setSelectedZona] = useState('');
  const [selectedCandidato, setSelectedCandidato] = useState('');
  const [alert, setAlert] = useState({ open: false, text: '', type: 'success' });
  
  const navigate = useNavigate();
  const CLOUD_NAME = "dbk8vyqbj";
  const PRESET = "candidatos_preset";

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const handleOpen = () => setOpen(true);

  const handleClose = () => {
    setOpen(false);
    setCommentText('');
    setImageUrl('');
    setPdfUrl('');
    setSentimiento('Optimista');
    setSelectedZona('');
    setSelectedCandidato('');
  };

  const handleFileUpload = async (e, type) => {
    const file = e.target.files[0];
    if (!file) return;
    
    setLoading(true);
    const data = new FormData();
    data.append("file", file);
    data.append("upload_preset", PRESET);

    try {
      // Cloudinary detecta automáticamente si es imagen o raw (pdf)
      const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/upload`, { 
        method: "POST", 
        body: data 
      });
      const result = await res.json();
      
      if (type === 'image') {
        setImageUrl(result.secure_url);
      } else {
        setPdfUrl(result.secure_url);
      }
    } catch (err) {
      setAlert({ open: true, text: 'Error al subir el archivo', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!commentText.trim()) return;

    setLoading(true);
    
    const newPost = {
      contenido: commentText,
      nombre_autor: `${user.nombre} ${user.apellido}`,
      imagen_url: imageUrl,
      pdf_url: pdfUrl, // Se guarda el link del PDF
      usuario_id: user.id,
      sentimiento: sentimiento,
      location_id: selectedZona || null,
      candidate_id: selectedCandidato || null,
      created_at: new Date()
    };

    try {
      const { data, error } = await supabase
        .from('posts')
        .insert([newPost])
        .select();

      if (error) throw error;

      setAlert({ open: true, text: '¡Publicado en el muro!', type: 'success' });
      handleClose();
      
      if (onPostCreated) onPostCreated(); 
    } catch (err) {
      setAlert({ open: true, text: err.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <Paper elevation={0} sx={{ p: 3, mb: 4, borderRadius: '15px', border: '1px solid #e2e8f0', bgcolor: '#f8fafc', textAlign: 'center' }}>
        <Typography sx={{ mb: 2, fontWeight: 600 }}>Inicia sesión para participar en el muro</Typography>
        <Button variant="contained" onClick={() => navigate('/login')} sx={{ bgcolor: '#1a237e' }}>Iniciar Sesión</Button>
      </Paper>
    );
  }

  return (
    <>
      <Paper elevation={0} sx={{ p: 2, mb: 3, borderRadius: '12px', border: '1px solid #e2e8f0', bgcolor: 'white' }}>
        <Stack direction="row" spacing={2} alignItems="center">
          <Avatar sx={{ bgcolor: '#1a237e' }}>{user.nombre?.[0]}</Avatar>
          <Box 
            onClick={handleOpen}
            sx={{ 
              flex: 1, bgcolor: '#f0f2f5', borderRadius: '20px', px: 2, py: 1.2, 
              color: '#65676b', cursor: 'pointer', '&:hover': { bgcolor: '#e4e6eb' } 
            }}
          >
            ¿Qué quieres comentar hoy, {user.nombre}?
          </Box>
        </Stack>
      </Paper>

      <Modal open={open} onClose={() => !loading && handleClose()}>
        <Box sx={{
          position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
          width: { xs: '95%', sm: 550 }, bgcolor: 'white', borderRadius: 3, boxShadow: 24, p: 0, overflow: 'hidden'
        }}>
          <Box sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #eee' }}>
            <Typography variant="h6" fontWeight={700} sx={{ flex: 1, textAlign: 'center' }}>Crear publicación</Typography>
            <IconButton onClick={handleClose} size="small" disabled={loading}><X /></IconButton>
          </Box>

          <Box sx={{ p: 2, maxHeight: '80vh', overflowY: 'auto' }}>
            <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
              <Avatar sx={{ bgcolor: '#1a237e' }}>{user.nombre?.[0]}</Avatar>
              <Box>
                <Typography fontWeight={600}>{user.nombre} {user.apellido}</Typography>
                <Select
                  size="small"
                  value={sentimiento}
                  onChange={(e) => setSentimiento(e.target.value)}
                  sx={{ height: 25, fontSize: '0.75rem', borderRadius: 2, mt: 0.5, bgcolor: '#f0f2f5' }}
                >
                  {SENTIMIENTOS.map((s) => (
                    <MenuItem key={s.value} value={s.value}>{s.emoji} Me siente {s.value}</MenuItem>
                  ))}
                </Select>
              </Box>
            </Stack>

            <TextField
              fullWidth multiline rows={3}
              placeholder={`¡Empieza a expresar tu opinión, ${user.nombre}!`}
              variant="standard"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              InputProps={{ disableUnderline: true, sx: { fontSize: '1.1rem' } }}
            />

            {/* Preview de Imagen */}
            {imageUrl && (
              <Box sx={{ position: 'relative', mt: 2, borderRadius: 2, overflow: 'hidden', border: '1px solid #ddd' }}>
                <img src={imageUrl} alt="preview" style={{ width: '100%', display: 'block' }} />
                <IconButton 
                  onClick={() => setImageUrl('')}
                  sx={{ position: 'absolute', top: 8, right: 8, bgcolor: 'rgba(0,0,0,0.6)', color: 'white' }}
                >
                  <X size={18} />
                </IconButton>
              </Box>
            )}

            {/* Preview de PDF */}
            {pdfUrl && (
              <Box sx={{ mt: 2, p: 1.5, bgcolor: '#f1f5f9', borderRadius: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', border: '1px solid #cbd5e1' }}>
                <Stack direction="row" spacing={1} alignItems="center">
                  <FileText color="#ef4444" size={20} />
                  <Typography variant="body2" noWrap sx={{ maxWidth: 200 }}>Documento PDF cargado</Typography>
                </Stack>
                <IconButton size="small" onClick={() => setPdfUrl('')}><X size={18} /></IconButton>
              </Box>
            )}

            <Stack direction="row" spacing={2} sx={{ mt: 3, mb: 2 }}>
              <FormControl fullWidth size="small">
                <InputLabel>¿De qué zona hablas?</InputLabel>
                <Select
                  label="¿De qué zona hablas?"
                  value={selectedZona}
                  onChange={(e) => setSelectedZona(e.target.value)}
                >
                  <MenuItem value=""><em>Ninguna</em></MenuItem>
                  {zonas.map(z => <MenuItem key={z.id} value={z.id}>{z.zona_nombre}</MenuItem>)}
                </Select>
              </FormControl>

              <FormControl fullWidth size="small">
                <InputLabel>Mencionar Candidato</InputLabel>
                <Select
                  label="Mencionar Candidato"
                  value={selectedCandidato}
                  onChange={(e) => setSelectedCandidato(e.target.value)}
                >
                  <MenuItem value=""><em>Ninguno</em></MenuItem>
                  {candidates.map(c => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
                </Select>
              </FormControl>
            </Stack>

            {/* Acciones de Adjuntos */}
            <Paper variant="outlined" sx={{ p: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderRadius: 2, mb: 2 }}>
              <Typography variant="body2" fontWeight={600}>Añadir a tu publicación</Typography>
              <Stack direction="row" spacing={1}>
                {/* Botón Imagen */}
                <IconButton component="label" sx={{ color: '#45bd62' }} disabled={loading}>
                  <input hidden accept="image/*" type="file" onChange={(e) => handleFileUpload(e, 'image')} />
                  <ImageIcon />
                </IconButton>
                {/* Botón PDF */}
                <IconButton component="label" sx={{ color: '#ef4444' }} disabled={loading}>
                  <input hidden accept="application/pdf" type="file" onChange={(e) => handleFileUpload(e, 'pdf')} />
                  <FileText />
                </IconButton>
              </Stack>
            </Paper>

            <Button
              fullWidth variant="contained"
              disabled={loading || !commentText.trim()}
              onClick={handleSubmit}
              sx={{ py: 1.2, borderRadius: 2, bgcolor: '#1a237e', fontWeight: 700, textTransform: 'none' }}
            >
              {loading ? <CircularProgress size={24} color="inherit" /> : 'Publicar'}
            </Button>
          </Box>
        </Box>
      </Modal>

      <Snackbar open={alert.open} autoHideDuration={4000} onClose={() => setAlert({ ...alert, open: false })}>
        <Alert severity={alert.type} variant="filled" sx={{ width: '100%' }}>{alert.text}</Alert>
      </Snackbar>
    </>
  );
};

export default AddCommentBox;