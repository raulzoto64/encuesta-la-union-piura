import React, { useState, useEffect } from 'react';
import { Box, Button, Container, Skeleton, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { supabase } from '../../lib/supabase';

import HeroBanner from './HeroBanner';
import CandidateCard from './CandidateCard';

const HomePage = () => {
  const navigate = useNavigate();
  const [candidates, setCandidates] = useState([]);
  const [stats, setStats] = useState({ totalVotes: 0, participation: 'Cargando...' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        setLoading(true);
        
        // 1. Ejecución en paralelo con manejo de errores individuales
        const [candRes, officialVotesRes, guestVotesRes] = await Promise.all([
          supabase.from('candidates').select('*'),
          supabase.from('responses').select('candidate_id'),
          supabase.from('responses_guests').select('candidate_id')
        ]);

        // Si falla la tabla principal de candidatos, lanzamos error
        if (candRes.error) throw candRes.error;

        // 2. Combinar votos asegurando que sean arrays (evita errores si data es null)
        const allVotes = [
          ...(officialVotesRes.data || []),
          ...(guestVotesRes.data || [])
        ];

        // 3. Mapear candidatos y contar votos
        const rawCandidates = candRes.data || [];
        const votesByCandidate = rawCandidates.map(c => {
          const count = allVotes.filter(v => String(v.candidate_id) === String(c.id)).length;
          return {
            ...c,
            votes: count
          };
        });

        // 4. Calcular ranking y estrellas (Evitando división por cero)
        const maxVotes = Math.max(...votesByCandidate.map(c => c.votes), 0);
        
        const ranked = votesByCandidate.map(c => ({
          ...c,
          // Si no hay votos, las estrellas son 0 por defecto
          stars: maxVotes > 0 ? (c.votes / maxVotes) * 5 : 0
        })).sort((a, b) => b.votes - a.votes);

        setCandidates(ranked);
        setStats({
          totalVotes: allVotes.length,
          participation: allVotes.length > 0 ? 'Encuesta activa' : 'Sin votos registrados' 
        });

      } catch (error) {
        console.error("Error en fetchHomeData:", error.message);
        // Fallback para que la UI no se rompa
        setStats({ totalVotes: 0, participation: 'Error al cargar datos' });
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
  }, []);

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f1f5f9', py: { xs: 2, md: 4 } }}>
      <Container maxWidth="lg">
        
        {/* Banner de estadísticas */}
        <HeroBanner 
          totalVotes={stats.totalVotes} 
          participation={stats.participation} 
        />

        {/* Sección de Candidatos */}
        <Box sx={{ 
          bgcolor: '#fff', 
          borderRadius: 6, 
          p: { xs: 2, md: 6 }, 
          boxShadow: '0 20px 25px -5px rgba(0,0,0,0.05)', 
          mb: 3 
        }}>
          <Typography variant="h5" sx={{ fontWeight: 900, mb: 4, color: '#0f172a', px: 1 }}>
            Candidatos Oficiales
          </Typography>
          
          <Box sx={{ 
            display: 'flex', 
            flexWrap: 'wrap', 
            gap: { xs: 1.5, md: 3 },
            justifyContent: 'center' 
          }}>
            {loading ? (
              // Esqueleto de carga
              [1, 2, 3, 4].map(i => (
                <Skeleton 
                  key={i} 
                  variant="rectangular" 
                  height={320} 
                  sx={{ 
                    borderRadius: 4, 
                    width: { xs: 'calc(50% - 12px)', md: 'calc(25% - 24px)' },
                    minWidth: { xs: '150px', md: '200px' }
                  }} 
                />
              ))
            ) : candidates.length > 0 ? (
              candidates.map(candidate => (
                <Box 
                  key={candidate.id} 
                  sx={{ width: { xs: 'calc(50% - 12px)', md: 'calc(25% - 24px)' } }}
                >
                  <CandidateCard {...candidate} />
                </Box>
              ))
            ) : (
              <Typography color="textSecondary">No se encontraron candidatos.</Typography>
            )}
          </Box>
        </Box>

        {/* Botón de Acción Inferior */}
        <Box sx={{ 
          bgcolor: '#fff', 
          borderRadius: 6, 
          p: { xs: 5, md: 8 }, 
          textAlign: 'center', 
          boxShadow: '0 20px 25px -5px rgba(0,0,0,0.05)', 
          border: '2px dashed #e2e8f0' 
        }}>
          <Button
            onClick={() => navigate('/encuesta')}
            variant="contained"
            endIcon={<ArrowRight />}
            sx={{
              px: { xs: 4, md: 10 }, 
              py: 2.5, 
              borderRadius: 4,
              backgroundColor: '#1e1b4b', 
              fontWeight: 900, 
              fontSize: '1.1rem', 
              textTransform: 'none',
              '&:hover': { backgroundColor: '#312e81' }
            }}
          >
            Participar en la Encuesta
          </Button>
        </Box>

      </Container>
    </Box>
  );
};

export default HomePage;