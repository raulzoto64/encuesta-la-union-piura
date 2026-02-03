import React from 'react';
import { Box, Container, Typography, IconButton } from '@mui/material';
import { ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const AdminBanner = ({ title, subtitle }) => {
  const navigate = useNavigate();

  return (
    <Box 
      sx={{ 
        background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)',
        color: 'white',
        pt: { xs: 8, md: 10 },
        pb: { xs: 12, md: 15 },
        position: 'relative',
        overflow: 'hidden',
        borderRadius: '0 0 50px 50px',
        textAlign: 'center'
      }}
    >
      <Container maxWidth="md">
        <IconButton 
          onClick={() => navigate('/')}
          sx={{ 
            position: 'absolute', 
            top: 20, 
            left: 20, 
            color: 'white', 
            bgcolor: 'rgba(255,255,255,0.1)',
            '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' }
          }}
        >
          <ChevronLeft />
        </IconButton>
        
        <Typography variant="h3" sx={{ fontWeight: 900, mb: 2, letterSpacing: -1 }}>
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="h6" sx={{ opacity: 0.8, fontWeight: 400, maxWidth: 600, mx: 'auto' }}>
            {subtitle}
          </Typography>
        )}
      </Container>
    </Box>
  );
};

export default AdminBanner;