import React from 'react';
import { Typography, Box, Chip, Container, Stack } from '@mui/material';
import { Users, Radio, Edit3 } from 'lucide-react';

const OpinionsBanner = ({ 
  totalVotes = 9, 
  status = "Activa" 
}) => {
  return (
    <Container maxWidth="lg" sx={{ pt: 2, mb: 6 }}>
      {/* CONTENEDOR CON EFECTO CRISTAL */}
      <Box
        sx={{
          borderRadius: '28px',
          overflow: 'hidden',
          boxShadow: '0 30px 60px -20px rgba(15,23,42,0.6), inset 0 1px 0 rgba(255,255,255,0.15)',
          background: 'linear-gradient(180deg, rgba(255,255,255,0.35), rgba(255,255,255,0.1))',
          backdropFilter: 'blur(12px)',
        }}
      >
        <Box
          sx={{
            px: { xs: 3, md: 8 },
            pt: { xs: 5, md: 8 },
            pb: { xs: 6, md: 7 },
            background: 'linear-gradient(135deg, #0b1025 0%, #1e1b4b 45%, #312e81 100%)',
            color: '#fff',
          }}
        >
          {/* TÍTULO ENFOCADO A LA ACCIÓN */}
          <Typography
            sx={{
              fontWeight: 900,
              fontSize: { xs: '2.4rem', md: '4rem' }, // Un poco más pequeño para dar espacio
              lineHeight: 1.05,
              letterSpacing: '-0.04em',
              mb: 2,
            }}
          >
            Registra tu opinión y {' '}
            <Box component="span" sx={{ color: '#38bdf8' }}>
              Hazte Escuchar
            </Box>
          </Typography>

          {/* SUBTÍTULO CON INSTRUCCIONES CLARAS */}
          <Typography
            sx={{
              maxWidth: 700,
              mb: 4,
              fontSize: { xs: '0.95rem', md: '1.15rem' },
              color: 'rgba(255,255,255,0.75)',
              fontWeight: 400,
              lineHeight: 1.6
            }}
          >
            Completa tus datos, selecciona tu zona y elige a tu candidato. 
            Tu comentario ayudará a priorizar las necesidades reales de nuestro distrito.
          </Typography>

          {/* CHIPS DE ESTADO */}
          <Stack
            direction="row"
            spacing={2}
            flexWrap="wrap"
            useFlexGap
          >
            <Chip
              icon={<Users size={18} color="#38bdf8" />}
              label={`${totalVotes} Opiniones registradas`} 
              sx={{
                px: 1.5,
                height: 42,
                fontWeight: 800,
                fontSize: '0.95rem',
                color: '#fff',
                borderRadius: '14px',
                bgcolor: 'rgba(255,255,255,0.12)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255,255,255,0.15)',
              }}
            />

            <Chip
              icon={<Radio size={18} color="#22c55e" />}
              label={`Encuesta: ${status}`}
              sx={{
                px: 1.5,
                height: 42,
                fontWeight: 800,
                fontSize: '0.95rem',
                color: '#22c55e',
                borderRadius: '14px',
                bgcolor: 'rgba(34,197,94,0.12)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(34,197,94,0.35)',
              }}
            />
          </Stack>
        </Box>
      </Box>
    </Container>
  );
};

export default OpinionsBanner;