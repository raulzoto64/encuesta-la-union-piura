import React, { useEffect, useState } from 'react';
import { Box, Typography, Stack, Container, Divider } from '@mui/material';
import { MessageSquare, Lightbulb, Users, MessageCircle, BarChart3 } from 'lucide-react';
import { supabase } from '../../lib/supabase';

const OpinionsBanner = ({ totalPosts: postsFromProps, totalComments: commentsFromProps }) => {
  const [stats, setStats] = useState({
    posts: 0,
    comments: 0,
    totalGuardado: 0
  });

  useEffect(() => {
    if (postsFromProps !== undefined && commentsFromProps !== undefined) {
      setStats({
        posts: postsFromProps,
        comments: commentsFromProps,
        totalGuardado: (postsFromProps || 0) + (commentsFromProps || 0)
      });
    } else {
      fetchAllStats();
    }
  }, [postsFromProps, commentsFromProps]);

  useEffect(() => {
    const channel = supabase
      .channel('banner-realtime-stats')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'posts' }, () => fetchAllStats())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'post_comments' }, () => fetchAllStats())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchAllStats = async () => {
    const [resPosts, resComments] = await Promise.all([
      supabase.from('posts').select('*', { count: 'exact', head: true }),
      supabase.from('post_comments').select('*', { count: 'exact', head: true })
    ]);

    const pCount = resPosts.count || 0;
    const cCount = resComments.count || 0;

    setStats({
      posts: pCount,
      comments: cCount,
      totalGuardado: pCount + cCount
    });
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 6 }}>
      <Box
        sx={{
          background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)',
          borderRadius: { xs: '30px', md: '40px' },
          p: { xs: 4, md: 7 },
          position: 'relative',
          overflow: 'hidden',
          boxShadow: '0 25px 50px -12px rgba(0,0,0,0.3)',
        }}
      >
        <Box sx={{ position: 'absolute', top: -100, left: -100, width: 300, height: 300, borderRadius: '50%', background: 'rgba(56, 189, 248, 0.05)', zIndex: 0 }} />
        <Box sx={{ position: 'absolute', bottom: -50, right: -50, width: 200, height: 200, borderRadius: '50%', background: 'rgba(56, 189, 248, 0.08)', zIndex: 0 }} />

        <Stack spacing={4} sx={{ position: 'relative', zIndex: 1 }}>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Users size={20} color="#38bdf8" />
            <Typography variant="overline" sx={{ color: '#38bdf8', fontWeight: 800, letterSpacing: '0.15em' }}>
              La Voz de nuestra Comunidad
            </Typography>
          </Stack>

          <Box>
            <Typography
              sx={{
                color: '#fff',
                fontWeight: 900,
                fontSize: { xs: '2.4rem', md: '4rem' },
                lineHeight: 1,
                letterSpacing: '-0.03em',
                mb: 2
              }}
            >
              {stats.totalGuardado} Opiniones Guardadas
            </Typography>
            
            <Typography
              sx={{
                color: 'rgba(255,255,255,0.85)',
                fontSize: { xs: '1.1rem', md: '1.3rem' },
                maxWidth: '850px',
                lineHeight: 1.6,
                fontWeight: 400
              }}
            >
              Cada necesidad y propuesta enviada fortalece nuestra unión. 
              <strong> El pueblo y los líderes municipales están atentos</strong> a este mapa de realidades para priorizar las soluciones que tu zona merece. 
              ¡Tu aporte es el motor del cambio!
            </Typography>
          </Box>

          <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)' }} />

          <Stack 
            direction={{ xs: 'column', sm: 'row' }} 
            spacing={2} 
            sx={{ alignItems: 'center' }}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                bgcolor: 'rgba(255,255,255,0.07)',
                color: '#fff',
                px: 3,
                py: 2,
                borderRadius: '20px',
                border: '1px solid rgba(255,255,255,0.1)',
                width: { xs: '100%', sm: 'auto' }
              }}
            >
              <MessageSquare size={18} color="#38bdf8" />
              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                <strong>{stats.posts}</strong> Situaciones reportadas
              </Typography>
            </Box>

            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                bgcolor: 'rgba(255,255,255,0.07)',
                color: '#fff',
                px: 3,
                py: 2,
                borderRadius: '20px',
                border: '1px solid rgba(255,255,255,0.1)',
                width: { xs: '100%', sm: 'auto' }
              }}
            >
              <MessageCircle size={18} color="#38bdf8" />
              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                <strong>{stats.comments}</strong> Voces en diálogo
              </Typography>
            </Box>

            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                bgcolor: 'rgba(56, 189, 248, 0.15)',
                color: '#38bdf8',
                px: 3,
                py: 2,
                borderRadius: '20px',
                border: '1px solid rgba(56, 189, 248, 0.3)',
                width: { xs: '100%', sm: 'auto' }
              }}
            >
              <Lightbulb size={18} className="animate-pulse" />
              <Typography fontWeight={700} variant="body2">
                Construyendo el futuro
              </Typography>
            </Box>
          </Stack>
        </Stack>
      </Box>
    </Container>
  );
};

export default OpinionsBanner;