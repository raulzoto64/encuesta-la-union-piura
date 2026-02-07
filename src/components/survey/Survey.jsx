import React, { useState, useEffect, useCallback } from "react";
import {
  Container, Typography, Box, TextField, FormControl, Button,
  Stack, LinearProgress, Avatar, Card, CircularProgress,
  InputLabel, Select, MenuItem, RadioGroup, Radio, Fade, Divider, IconButton, Chip
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, ChevronLeft, Image as ImageIcon, MapPin, User as UserIcon, X } from "lucide-react";
import { supabase } from "../../lib/supabase";
import SurveyHeader from "./SurveyHeader";

const CLOUD_NAME = "dbk8vyqbj";
const PRESET = "candidatos_preset";

// --- FUNCIÓN DE OPTIMIZACIÓN DE IMAGEN ---
const processImage = (file) => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const MAX_WIDTH = 1080;
        let width = img.width;
        let height = img.height;

        if (width > MAX_WIDTH) {
          height *= MAX_WIDTH / width;
          width = MAX_WIDTH;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        
        canvas.toBlob((blob) => {
          resolve(blob);
        }, "image/jpeg", 0.8);
      };
    };
  });
};

// --- SUB-COMPONENTES (Identidad, Voto, Social) ---
const StepIdentity = ({ voter, setVoter, locations, onNext, loading }) => (
  <Stack spacing={3}>
    <Typography variant="h5" fontWeight={900} color="#1e1b4b">Identificación</Typography>
    <TextField
      fullWidth label="Nombres" variant="standard"
      value={voter.firstName}
      onChange={(e) => setVoter({ ...voter, firstName: e.target.value })}
    />
    <TextField
      fullWidth label="Apellidos" variant="standard"
      value={voter.lastName}
      onChange={(e) => setVoter({ ...voter, lastName: e.target.value })}
    />
    <FormControl fullWidth variant="standard">
      <InputLabel>Zona / Caserío / Centro Poblado</InputLabel>
      <Select
        value={voter.locationId}
        onChange={(e) => setVoter({ ...voter, locationId: e.target.value })}
      >
        {locations.map((l) => (
          <MenuItem key={l.id} value={l.id}>{l.zona_nombre}</MenuItem>
        ))}
      </Select>
    </FormControl>
    <Button
      fullWidth variant="contained"
      disabled={!voter.firstName || !voter.lastName || !voter.locationId || loading}
      onClick={onNext}
      sx={{ mt: 2, py: 2, borderRadius: "12px", bgcolor: "#1e1b4b", fontWeight: 800 }}
    >
      {loading ? "Guardando..." : "Siguiente Paso"}
    </Button>
  </Stack>
);

const StepVote = ({ voter, setVoter, candidates, onBack, onNext, loading }) => (
  <Stack spacing={3}>
    <Button startIcon={<ChevronLeft size={18} />} onClick={onBack} sx={{ alignSelf: 'flex-start', color: '#64748b', fontWeight: 700 }}>
      Volver
    </Button>
    <Typography variant="h5" fontWeight={900} color="#1e1b4b">Tu Candidato</Typography>
    <RadioGroup value={voter.candidateId} onChange={(e) => setVoter({ ...voter, candidateId: e.target.value })}>
      <Stack spacing={2}>
        {candidates.map((c) => (
          <Box 
            key={c.id}
            onClick={() => setVoter({ ...voter, candidateId: c.id })}
            sx={{
              cursor: 'pointer', border: '2px solid',
              borderColor: voter.candidateId === c.id ? '#38bdf8' : '#e2e8f0',
              borderRadius: '16px', p: 1.5,
              bgcolor: voter.candidateId === c.id ? 'rgba(56, 189, 248, 0.04)' : 'transparent'
            }}
          >
            <Stack direction="row" alignItems="center" spacing={2}>
              <Radio checked={voter.candidateId === c.id} color="primary" />
              <Avatar src={c.photo_url} sx={{ width: 45, height: 45, border: '1px solid #e2e8f0' }} />
              <Typography fontWeight={700} sx={{ flexGrow: 1 }}>{c.name}</Typography>
            </Stack>
          </Box>
        ))}
      </Stack>
    </RadioGroup>
    <Button fullWidth variant="contained" disabled={!voter.candidateId || loading} onClick={onNext}
      sx={{ py: 2, borderRadius: "12px", bgcolor: "#1e1b4b", fontWeight: 800 }}>
      {loading ? "Registrando..." : "Continuar a Opinión"}
    </Button>
  </Stack>
);

const StepSocialPost = ({ voter, setVoter, locations, candidates, onBack, onSubmit, loading }) => {
  const [isUploading, setIsUploading] = useState(false);
  const selectedLocation = locations.find(l => l.id === voter.locationId)?.zona_nombre;
  const selectedCandidate = candidates.find(c => c.id === voter.candidateId)?.name;

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setIsUploading(true);

    try {
      const optimizedBlob = await processImage(file);
      const data = new FormData();
      data.append("file", optimizedBlob);
      data.append("upload_preset", PRESET);

      const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, { 
        method: "POST", body: data 
      });
      const result = await res.json();
      setVoter(prev => ({ ...prev, imageUrl: result.secure_url }));
    } catch (err) {
      alert("Error al procesar la imagen");
    } finally { setIsUploading(false); }
  };

  return (
    <Stack spacing={3}>
      <Button startIcon={<ChevronLeft size={18} />} onClick={onBack} sx={{ alignSelf: 'flex-start', color: '#64748b', fontWeight: 700 }}>
        Cambiar Voto
      </Button>
      
      <Box sx={{ p: 2, border: '1px solid #e2e8f0', borderRadius: '20px', bgcolor: '#fff' }}>
        <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 1 }}>
          <Avatar sx={{ bgcolor: '#1e1b4b' }}>{voter.firstName ? voter.firstName[0] : "V"}</Avatar>
          <Box>
            <Typography fontWeight={700} sx={{ lineHeight: 1 }}>{voter.firstName} {voter.lastName}</Typography>
            <Stack direction="row" spacing={0.5} sx={{ mt: 0.5 }}>
                <Chip icon={<MapPin size={10}/>} label={selectedLocation} size="small" sx={{ height: 18, fontSize: '0.6rem' }} />
                <Chip icon={<UserIcon size={10}/>} label={selectedCandidate} size="small" color="primary" variant="outlined" sx={{ height: 18, fontSize: '0.6rem' }} />
            </Stack>
          </Box>
        </Stack>

        <TextField
          fullWidth multiline rows={3}
          placeholder="¿Qué debería priorizar el candidato en tu zona?"
          variant="standard"
          value={voter.comment}
          onChange={(e) => setVoter({ ...voter, comment: e.target.value })}
          InputProps={{ disableUnderline: true, sx: { fontSize: '1rem', mt: 1 } }}
        />

        {voter.imageUrl && (
          <Box sx={{ mt: 2, position: 'relative' }}>
            <img src={voter.imageUrl} style={{ width: '100%', borderRadius: 12, maxHeight: 250, objectFit: 'cover' }} alt="Optimized" />
            <IconButton size="small" onClick={() => setVoter(prev => ({ ...prev, imageUrl: '' }))}
              sx={{ position: 'absolute', top: 8, right: 8, bgcolor: 'rgba(0,0,0,0.6)', color: '#fff', '&:hover': {bgcolor: 'black'} }}>
              <X size={16}/>
            </IconButton>
          </Box>
        )}

        <Divider sx={{ my: 2 }} />

        <Stack direction="row" spacing={1}>
          <Button component="label" fullWidth startIcon={isUploading ? <CircularProgress size={20} /> : <ImageIcon size={20} color="#45bd62" />}
            sx={{ borderRadius: '10px', textTransform: 'none', color: '#65676b', bgcolor: '#f0f2f5' }}>
            {isUploading ? "Optimizando..." : "Subir Foto"}
            <input hidden accept="image/*" type="file" onChange={handleFileUpload} />
          </Button>
          <Select fullWidth size="small" displayEmpty value={voter.feeling || ""}
            onChange={(e) => setVoter(prev => ({ ...prev, feeling: e.target.value }))}
            sx={{ borderRadius: '10px', bgcolor: '#f0f2f5', height: '40px' }}
            renderValue={(selected) => selected || "Sentimiento"}>
            <MenuItem value="Optimista 🌟">Optimista 🌟</MenuItem>
            <MenuItem value="Esperanzado 🗳️">Esperanzado 🗳️</MenuItem>
            <MenuItem value="Preocupado 😟">Preocupado 😟</MenuItem>
          </Select>
        </Stack>
      </Box>

      <Button fullWidth variant="contained" disabled={loading || isUploading} onClick={onSubmit}
        sx={{ py: 2, borderRadius: "12px", bgcolor: "#0f172a", fontWeight: 800 }}>
        {loading ? "Guardando todo..." : "Finalizar y Ver Muro"}
      </Button>
    </Stack>
  );
};

// --- COMPONENTE PRINCIPAL ---
const Survey = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [initialFetch, setInitialFetch] = useState(true);
  const [success, setSuccess] = useState(false);
  const [data, setData] = useState({ candidates: [], locations: [], coords: { lat: null, lng: null } });
  
  const [voter, setVoter] = useState({ 
    firstName: "", lastName: "", locationId: "", candidateId: "", 
    comment: "", imageUrl: "", feeling: "" 
  });

  useEffect(() => {
    (async () => {
      const [c, l] = await Promise.all([
        supabase.from("candidates").select("*").order("name"),
        supabase.from("locations").select("*").order("zona_nombre"),
      ]);
      setData({ candidates: c.data || [], locations: l.data || [], coords: { lat: null, lng: null } });
      setInitialFetch(false);
      navigator.geolocation.getCurrentPosition(
        (p) => setData(prev => ({ ...prev, coords: { lat: p.coords.latitude, lng: p.coords.longitude } })),
        null, { enableHighAccuracy: true }
      );
    })();
  }, []);

  const handleSaveProgress = async (nextStep) => {
    setLoading(true);
    try {
      const full = `${voter.firstName} ${voter.lastName}`.trim().toUpperCase();
      const userStr = localStorage.getItem("user");
      const user = userStr ? JSON.parse(userStr) : {};
      const targetTable = user.id ? "responses" : "responses_guests";

      // 1. Guardar/Actualizar Voto Estadístico
      const payloadVote = {
        nombre_votante: full,
        candidate_id: voter.candidateId,
        location_id: voter.locationId,
        latitude: data.coords.lat,
        longitude: data.coords.lng,
        imagen_url: voter.imageUrl || null // También lo guardamos aquí como respaldo
      };
      if (user.id) payloadVote.registrador_id = user.id;
      
      const { error: voteError } = await supabase
        .from(targetTable)
        .upsert(payloadVote, { onConflict: 'nombre_votante' });

      if (voteError) throw voteError;

      // 2. Guardar Publicación Social (Solo al final)
      if (nextStep === "FINAL") {
        const { error: postError } = await supabase.from('posts').insert([{
          usuario_id: user.id || null,
          nombre_autor: full,
          contenido: voter.comment || "Voto registrado exitosamente.",
          imagen_url: voter.imageUrl || null,
          sentimiento: voter.feeling || "🗳️",
          location_id: voter.locationId,
          candidate_id: voter.candidateId
        }]);

        if (postError) throw postError;

        setSuccess(true);
        setTimeout(() => navigate("/comentarios-distrito"), 2000); 
      } else {
        setStep(nextStep);
      }
    } catch (err) {
      console.error("Error en registro:", err);
      alert("Error al guardar: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  if (initialFetch) return (
    <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh" }}>
      <CircularProgress size={50} sx={{ color: "#1e1b4b" }} />
    </Box>
  );

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#f1f5f9", pb: 8 }}>
      <SurveyHeader />
      <Container maxWidth="sm" sx={{ mt: -5, position: "relative", zIndex: 10 }}>
        <Card sx={{ p: { xs: 2, md: 4 }, borderRadius: "24px", border: "1px solid #e2e8f0" }}>
          {!success && (
            <Box sx={{ mb: 4 }}>
              <LinearProgress variant="determinate" value={(step / 3) * 100} sx={{ height: 8, borderRadius: 4, mb: 2 }} />
              <Typography variant="caption" fontWeight={800} color="text.secondary">PASO {step} DE 3</Typography>
            </Box>
          )}

          {success ? (
            <Fade in={true}>
              <Stack alignItems="center" spacing={3} sx={{ py: 4 }}>
                <Avatar sx={{ bgcolor: "#dcfce7", width: 80, height: 80 }}><CheckCircle2 size={40} color="#16a34a" /></Avatar>
                <Typography variant="h5" fontWeight={900}>¡Completado!</Typography>
                <Typography color="text.secondary">Tu voto y comentario han sido publicados.</Typography>
              </Stack>
            </Fade>
          ) : (
            <>
              {step === 1 && <StepIdentity voter={voter} setVoter={setVoter} locations={data.locations} loading={loading} onNext={() => handleSaveProgress(2)} />}
              {step === 2 && <StepVote voter={voter} setVoter={setVoter} candidates={data.candidates} loading={loading} onBack={() => setStep(1)} onNext={() => handleSaveProgress(3)} />}
              {step === 3 && <StepSocialPost voter={voter} setVoter={setVoter} locations={data.locations} candidates={data.candidates} loading={loading} onBack={() => setStep(2)} onSubmit={() => handleSaveProgress("FINAL")} />}
            </>
          )}
        </Card>
      </Container>
    </Box>
  );
};

export default Survey;