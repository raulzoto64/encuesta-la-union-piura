import React, { useState } from 'react';
import { Box, Stack, Avatar, Typography, TextField, IconButton, Collapse, Tooltip } from '@mui/material';
import { Send, Trash2 } from 'lucide-react';
import { supabase } from '../../../lib/supabase';

const CommentItem = ({ comment, allComments, onCommentAdded, currentUser, postId }) => {
  const [showReply, setShowReply] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [loading, setLoading] = useState(false);

  // Filtramos las respuestas de este comentario específico
  const replies = allComments.filter(c => c.parent_id === comment.id);

  // Verificamos si el usuario actual es el autor de este comentario
  const isAuthor = currentUser?.id === comment.usuario_id;

  const handleReply = async () => {
    if (!replyText.trim()) return;
    if (!currentUser) {
      alert("Debes iniciar sesión para comentar.");
      return;
    }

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
      onCommentAdded(); // Refrescar la lista en el padre
    } catch (err) {
      console.error("Error al responder:", err);
      alert("No se pudo enviar la respuesta.");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteComment = async () => {
    if (!window.confirm("¿Eliminar este comentario?")) return;

    try {
      const { error } = await supabase
        .from('post_comments')
        .delete()
        .eq('id', comment.id)
        .eq('usuario_id', currentUser.id); // Seguridad extra

      if (error) throw error;
      onCommentAdded(); // Refrescar lista
    } catch (err) {
      console.error("Error al borrar comentario:", err);
      alert("No tienes permiso o hubo un error.");
    }
  };

  return (
    <Box sx={{ mt: 2, ml: comment.parent_id ? 4 : 0 }}>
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

            {/* Botón de eliminar (solo autor) */}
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
              onClick={() => setShowReply(!showReply)}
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
                color="primary"
                sx={{ bgcolor: '#1a237e', color: 'white', '&:hover': { bgcolor: '#0d1440' }, width: 40, height: 40 }}
              >
                <Send size={18} />
              </IconButton>
            </Stack>
          </Collapse>

          {/* Renderizado recursivo para respuestas (hijos) */}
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