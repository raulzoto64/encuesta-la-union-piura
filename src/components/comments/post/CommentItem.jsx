import React, { useState } from 'react';
import { 
  Box, 
  Stack, 
  Avatar, 
  Typography, 
  TextField, 
  IconButton, 
  Collapse, 
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button
} from '@mui/material';
import { Send, Trash2, LogIn } from 'lucide-react';
import { supabase } from '../../../lib/supabase';
import { useNavigate } from 'react-router-dom';

const CommentItem = ({ comment, allComments, onCommentAdded, currentUser, postId }) => {
  const navigate = useNavigate();
  const [showReply, setShowReply] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [loading, setLoading] = useState(false);
  const [openAuthModal, setOpenAuthModal] = useState(false);

  // Filtramos las respuestas de este comentario específico
  const replies = allComments.filter(c => c.parent_id === comment.id);

  // Verificamos si el usuario actual es el autor
  const isAuthor = currentUser?.id === comment.usuario_id;

  // --- GUARDIÁN DE AUTENTICACIÓN ---
  const requireAuth = (action) => {
    if (!currentUser) {
      setOpenAuthModal(true);
      return;
    }
    action();
  };

  const handleReply = () => {
    requireAuth(async () => {
      if (!replyText.trim()) return;

      setLoading(true);
      try {
        const { error } = await supabase.from('post_comments').insert([{
          post_id: postId,
          usuario_id: currentUser.id,
          parent_id: comment.id,
          nombre_autor: `${currentUser.nombre} ${currentUser.apellido}`,
          contenido: replyText
        }]);

        if (error) throw error;
        
        setReplyText('');
        setShowReply(false);
        onCommentAdded(); 
      } catch (err) {
        console.error("Error al responder:", err);
        alert("No se pudo enviar la respuesta.");
      } finally {
        setLoading(false);
      }
    });
  };

  const handleDeleteComment = async () => {
    if (!window.confirm("¿Eliminar este comentario?")) return;

    try {
      const { error } = await supabase
        .from('post_comments')
        .delete()
        .eq('id', comment.id)
        .eq('usuario_id', currentUser.id);

      if (error) throw error;
      onCommentAdded(); 
    } catch (err) {
      console.error("Error al borrar comentario:", err);
      alert("No tienes permiso o hubo un error.");
    }
  };

  return (
    <Box sx={{ mt: 2, ml: comment.parent_id ? 4 : 0 }}>
      {/* MODAL DE AUTENTICACIÓN LOCAL */}
      <Dialog 
        open={openAuthModal} 
        onClose={() => setOpenAuthModal(false)}
        PaperProps={{ sx: { borderRadius: '20px', p: 1 } }}
      >
        <DialogTitle sx={{ textAlign: 'center', fontWeight: 800 }}>
          ¡Únete a la conversación!
        </DialogTitle>
        <DialogContent>
          <Typography textAlign="center" color="text.secondary">
            Para responder a este comentario y participar en el debate, necesitas iniciar sesión.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ justifyContent: 'center', pb: 3 }}>
          <Button onClick={() => setOpenAuthModal(false)} color="inherit">Cerrar</Button>
          <Button 
            variant="contained" 
            onClick={() => navigate('/login')}
            startIcon={<LogIn size={18} />}
            sx={{ bgcolor: '#1a237e', borderRadius: '20px', px: 3, textTransform: 'none' }}
          >
            Iniciar Sesión
          </Button>
        </DialogActions>
      </Dialog>

      <Stack direction="row" spacing={1.5} alignItems="flex-start">
        <Avatar sx={{ width: 32, height: 32, bgcolor: '#1a237e', fontSize: '0.8rem' }}>
          {comment.nombre_autor ? comment.nombre_autor[0] : "?"}
        </Avatar>
        
        <Box sx={{ flex: 1 }}>
          <Box sx={{ position: 'relative', display: 'inline-block', maxWidth: '100%' }}>
            <Box sx={{ bgcolor: '#f0f2f5', p: 1.5, borderRadius: '18px', pr: isAuthor ? 5 : 2 }}>
              <Typography variant="subtitle2" fontWeight={800} sx={{ fontSize: '0.85rem' }}>
                {comment.nombre_autor}
              </Typography>
              <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>
                {comment.contenido}
              </Typography>
            </Box>

            {isAuthor && (
              <Tooltip title="Eliminar comentario">
                <IconButton 
                  size="small" 
                  onClick={handleDeleteComment}
                  sx={{ 
                    position: 'absolute', 
                    right: 5, 
                    top: '50%', 
                    transform: 'translateY(-50%)',
                    color: 'text.secondary',
                    '&:hover': { color: '#d32f2f' }
                  }}
                >
                  <Trash2 size={14} />
                </IconButton>
              </Tooltip>
            )}
          </Box>
          
          <Stack direction="row" spacing={2} sx={{ mt: 0.5, ml: 1 }}>
            <Typography 
              variant="caption" 
              fontWeight={700} 
              sx={{ cursor: 'pointer', color: '#65676b', '&:hover': { textDecoration: 'underline' } }}
              onClick={() => requireAuth(() => setShowReply(!showReply))}
            >
              Responder
            </Typography>
            <Typography variant="caption" color="text.secondary">
               {new Date(comment.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </Typography>
          </Stack>

          <Collapse in={showReply}>
            <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
              <TextField 
                fullWidth 
                size="small" 
                autoFocus
                placeholder="Escribe una respuesta..."
                value={replyText} 
                onChange={(e) => setReplyText(e.target.value)}
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: '20px', bgcolor: 'white' } }}
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleReply();
                  }
                }}
              />
              <IconButton 
                onClick={handleReply} 
                disabled={loading || !replyText.trim()} 
                sx={{ bgcolor: '#1a237e', color: 'white', '&:hover': { bgcolor: '#0d1440' }, width: 36, height: 36 }}
              >
                <Send size={16} />
              </IconButton>
            </Stack>
          </Collapse>

          {/* Renderizado recursivo para respuestas */}
          {replies.length > 0 && (
            <Box sx={{ mt: 1 }}>
              {replies.map(reply => (
                <CommentItem 
                  key={reply.id} 
                  comment={reply} 
                  allComments={allComments} 
                  onCommentAdded={onCommentAdded} 
                  currentUser={currentUser}
                  postId={postId}
                />
              ))}
            </Box>
          )}
        </Box>
      </Stack>
    </Box>
  );
};

export default CommentItem;