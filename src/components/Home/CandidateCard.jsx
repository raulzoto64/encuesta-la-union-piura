import React from 'react';
import { Typography, Card, CardContent, Box, Rating, Avatar } from '@mui/material';

const CandidateCard = ({ name, party, photo_url, votes, stars }) => {
  // LOG PARA VERIFICAR DATOS
  console.log(`Candidato: ${name} | Imagen: ${photo_url ? 'OK' : 'VACÍA'}`);

  return (
    <Box sx={{ 
      // Ajustamos el ancho para que en escritorio ocupe el 25% real del contenedor
      width: { 
        xs: 'calc(50% - 12px)', // 2 columnas en móvil
        sm: 'calc(33.33% - 20px)', // 3 columnas en tablet
        md: 'calc(25% - 24px)'  // 4 columnas en PC
      }, 
      display: 'flex',
      flexDirection: 'column',
      minWidth: { xs: '140px', md: '200px' }, // Evita que se colapse demasiado
      mb: 3
    }}>
      <Card elevation={0} sx={{ 
        borderRadius: 4, 
        border: '1px solid #f1f5f9',
        bgcolor: '#f8fafc',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        width: '100%', 
        transition: 'all 0.3s ease',
        '&:hover': { 
          transform: 'translateY(-8px)',
          boxShadow: '0 12px 25px -10px rgba(0,0,0,0.1)',
          borderColor: '#3b82f6'
        }
      }}>
        {/* IMAGEN */}
        <Box sx={{ p: 1.5 }}>
          <Box sx={{ 
            width: '100%', 
            aspectRatio: '1/1', 
            borderRadius: 3,
            overflow: 'hidden',
            bgcolor: '#e2e8f0', // Color de fondo si la imagen no carga
          }}>
            <Avatar 
              src={photo_url} 
              variant="square"
              sx={{ 
                width: '100%', 
                height: '100%',
                objectFit: 'cover',
                '& img': { objectFit: 'cover' } 
              }}
            >
              {!photo_url && name?.charAt(0)}
            </Avatar>
          </Box>
        </Box>
        
        {/* CONTENIDO */}
        <CardContent sx={{ 
          pt: 0, 
          pb: 2, 
          px: 2, 
          textAlign: 'center', 
          flexGrow: 1, 
          display: 'flex', 
          flexDirection: 'column'
        }}>
          <Typography sx={{ 
            fontWeight: 900, 
            color: '#1e293b', 
            fontSize: { xs: '0.85rem', md: '1rem' }, 
            lineHeight: 1.2,
            mb: 0.5,
            minHeight: '2.4em',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden'
          }}>
            {name || "Sin Nombre"}
          </Typography>
          
          <Rating value={stars || 0} readOnly size="small" precision={0.5} sx={{ mb: 2, mx: 'auto' }} />

          <Box sx={{ mt: 'auto', pt: 1.5, borderTop: '1px solid #e2e8f0' }}>
            <Typography sx={{ fontWeight: 800, fontSize: '0.8rem', color: '#0f172a' }}>
              {Number(votes).toLocaleString()} VOTOS
            </Typography>
            <Typography variant="caption" sx={{ color: '#3b82f6', fontWeight: 700, textTransform: 'uppercase' }}>
              {party || 'Independiente'}
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default CandidateCard;