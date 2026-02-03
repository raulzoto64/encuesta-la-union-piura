import { Stack, Typography, Box, Button, TextField, RadioGroup, FormControlLabel, Radio, Avatar } from "@mui/material";
import { ChevronLeft } from "lucide-react";

const StepVote = ({ voter, setVoter, candidates, onBack, onSubmit, loading }) => (
  <Stack spacing={3}>
    <Button 
      startIcon={<ChevronLeft size={18} />} 
      onClick={onBack} 
      sx={{ alignSelf: 'flex-start', color: '#64748b', fontWeight: 700 }}
    >
      Volver
    </Button>
    
    <Typography variant="h5" fontWeight={900} color="#1e1b4b">Tu Candidato</Typography>
    
    <RadioGroup
      value={voter.candidateId}
      onChange={(e) => setVoter({ ...voter, candidateId: e.target.value })}
    >
      <Stack spacing={2}>
        {candidates.map((c) => (
          <Box 
            key={c.id}
            sx={{
              border: '2px solid',
              borderColor: voter.candidateId === c.id ? '#38bdf8' : '#e2e8f0',
              borderRadius: '16px',
              p: 1.5,
              transition: '0.2s',
              bgcolor: voter.candidateId === c.id ? 'rgba(56, 189, 248, 0.04)' : 'transparent'
            }}
          >
            <FormControlLabel
              value={c.id}
              control={<Radio sx={{ display: 'none' }} />}
              label={
                <Stack direction="row" alignItems="center" spacing={2}>
                  <Avatar src={c.photo_url} sx={{ width: 50, height: 50, border: '1px solid #e2e8f0' }} />
                  <Typography fontWeight={700}>{c.name}</Typography>
                </Stack>
              }
              sx={{ width: '100%', m: 0 }}
            />
          </Box>
        ))}
      </Stack>
    </RadioGroup>

    <Typography variant="subtitle1" fontWeight={800} color="#1e1b4b" sx={{ mt: 2 }}>
      ¿Qué problemática debe priorizar?
    </Typography>
    <TextField
      fullWidth
      multiline
      rows={3}
      placeholder="Escribe tu comentario u opinión aquí..."
      value={voter.comment}
      onChange={(e) => setVoter({ ...voter, comment: e.target.value })}
      sx={{ "& .MuiOutlinedInput-root": { borderRadius: "12px" }}}
    />

    <Button
      fullWidth variant="contained"
      disabled={!voter.candidateId || loading}
      onClick={onSubmit}
      sx={{ py: 2, borderRadius: "12px", bgcolor: "#1e1b4b", fontWeight: 800 }}
    >
      {loading ? "Procesando..." : "Confirmar mi Voto"}
    </Button>
  </Stack>
);