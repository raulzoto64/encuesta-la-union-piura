import React, { useState } from 'react';
import { Box, Stack, Avatar, Typography, TextField, IconButton, Collapse, Tooltip } from '@mui/material';
import { Send, Trash2 } from 'lucide-react';
import { supabase } from '../../../lib/supabase';

const CommentItem = ({ comment, allComments, onCommentAdded, currentUser, postId }) => {
  const [showReply, setShowReply] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [loading, setLoading] = useState(false);

  const replies = allComments.filter(c => c.parent_id === comment.id);
  const isAuthor = currentUser?.id === comment.usuario_id;

  // Función para manejar la apertura del panel de respuesta con el @mención
  const handleOpenReply = () => {
    setShowReply(!showReply);
    if (!showReply) {
      // Al abrir, sugerimos la mención del autor al que se le responde
      setReplyText(`@${comment.nombre_autor} `);
    } else {
      setReplyText('');
    }
  };

  const handleReply = async () => {
    if (!replyText.trim() || replyText.trim() === `@${comment.nombre_autor}`) return;
    if (!currentUser) return alert("Inicia sesión para responder");

    setLoading(true);
    try {
      const { error } = await supabase.from('post_comments').insert([{
        post_id: postId,
        usuario_id: currentUser.id,
        parent_id: comment.id,
        nombre_autor: `${currentUser.nombre} ${currentUser.apellido}`,
        contenido: replyText // Aquí ya viaja el @Nombre
      }]);

      if (error) throw error;
      
      setReplyText('');
      setShowReply(false);
      onCommentAdded(); 
    } catch (err) {
      console.error(err);
      alert("No se pudo enviar la respuesta");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("¿Eliminar comentario?")) return;
    try {
      await supabase.from('post_comments').delete().eq('id', comment.id).eq('usuario_id', currentUser.id);
      onCommentAdded();
    } catch (err) { console.error(err); }
  };

  return (
    <Box sx={{ mt: 2, ml: comment.parent_id ? 4 : 0 }}>
      <Stack direction="row" spacing={1.5} alignItems="flex-start">
        <Avatar sx={{ width: 32, height: 32, bgcolor: '#1a237e', fontSize: '0.8rem' }}>
          {comment.nombre_autor?.[0]}
        </Avatar>
        
        <Box sx={{ flex: 1 }}>
          <Box sx={{ position: 'relative', display: 'inline-block', maxWidth: '100%' }}>
            <Box sx={{ bgcolor: '#f0f2f5', p: 1.5, borderRadius: '18px', pr: isAuthor ? 5 : 2 }}>
              <Typography variant="subtitle2" fontWeight={800} sx={{ fontSize: '0.85rem' }}>
                {comment.nombre_autor}
              </Typography>
              
              {/* Renderizado de la mención con estilo diferente (opcional) */}
              <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>
                {comment.contenido.startsWith('@') ? (
                  <>
                    <Box component="span" sx={{ color: '#1a237e', fontWeight: 700 }}>
                      {comment.contenido.split(' ')[0]}
                    </Box>
                    {comment.contenido.substring(comment.contenido.indexOf(' '))}
                  </>
                ) : comment.contenido}
              </Typography>
            </Box>

            {isAuthor && (
              <IconButton size="small" onClick={handleDelete} sx={{ position: 'absolute', right: 5, top: '50%', transform: 'translateY(-50%)', color: 'text.secondary' }}>
                <Trash2 size={14} />
              </IconButton>
            )}
          </Box>
          
          <Stack direction="row" spacing={2} sx={{ mt: 0.5, ml: 1 }}>
            <Typography 
              variant="caption" 
              fontWeight={700} 
              sx={{ cursor: 'pointer', color: '#65676b' }}
              onClick={handleOpenReply} // <--- CAMBIADO AQUÍ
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
              />
              <IconButton 
                onClick={handleReply} 
                disabled={loading || !replyText.trim()} 
                sx={{ bgcolor: '#1a237e', color: 'white', '&:hover': { bgcolor: '#0d1440' } }}
              >
                <Send size={18} />
              </IconButton>
            </Stack>
          </Collapse>

          {replies.length > 0 && (
            <Box sx={{ borderLeft: '2px solid #e2e8f0', ml: 0.5 }}>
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