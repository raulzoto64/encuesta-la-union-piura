import React, { useState, useEffect } from "react";
import { 
  Card, Stack, Avatar, Box, Typography, IconButton, 
  Button, TextField, Collapse, Divider 
} from "@mui/material";
import { Heart, Reply, Send, User, MapPin, ChevronDown, ChevronUp } from "lucide-react";
import { supabase } from "../../lib/supabase";
import { useNavigate, useLocation } from "react-router-dom";

const ReplyItem = ({ reply, onReplyClick, onLikeReply }) => (
  <Box sx={{ pl: 2, borderLeft: "2px solid #e2e8f0", mt: 2, py: 1 }}>
    <Stack direction="row" spacing={1.5} alignItems="center">
      <Avatar sx={{ width: 28, height: 28, bgcolor: "#312e81", fontSize: '0.8rem' }}>
        {reply.user_name?.charAt(0) || "V"}
      </Avatar>
      <Box>
        <Typography variant="subtitle2" fontWeight={800} color="#1e1b4b">
          {reply.user_name}
        </Typography>
        <Typography variant="body2" color="#334155">{reply.reply_text}</Typography>
      </Box>
    </Stack>
    <Stack direction="row" spacing={2} sx={{ mt: 1, ml: 5 }}>
      <Button 
        size="small" 
        startIcon={<Heart size={14} />} 
        onClick={() => onLikeReply(reply.id, reply.likes)}
        sx={{ minWidth: 0, p: 0, textTransform: 'none', color: '#64748b' }}
      >
        {reply.likes || 0}
      </Button>
      <Button 
        size="small" 
        onClick={() => onReplyClick(reply.user_name)}
        sx={{ minWidth: 0, p: 0, textTransform: 'none', fontWeight: 700 }}
      >
        Responder
      </Button>
    </Stack>
  </Box>
);

const CommentCard = ({ item, isGuest }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [likes, setLikes] = useState(item.likes || 0);
  const [showReplySection, setShowReplySection] = useState(false);
  const [replies, setReplies] = useState([]);
  const [newReply, setNewReply] = useState("");
  const [currentUser, setCurrentUser] = useState(null);

  // CARGA DE USUARIO (Sincronizado con tu tabla 'usuarios')
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    console.log("🔍 [Storage] Datos crudos de usuario:", savedUser);
    
    if (savedUser) {
      try {
        const user = JSON.parse(savedUser);
        
        // Coincidimos exactamente con las columnas de tu tabla
        const nombreReal = user.nombre || "Usuario";
        const apellidoReal = user.apellido || "";
        const fullName = `${nombreReal} ${apellidoReal}`.trim();
        
        // El ID en tu tabla es un UUID (visto en imagen image_2b9d3e.png)
        const userId = user.id || null;
            
        setCurrentUser({ id: userId, name: fullName });
        console.log("✅ [UserSession] Usuario mapeado:", { id: userId, name: fullName });
      } catch (e) {
        console.error("❌ [UserSession] Error al parsear JSON:", e);
      }
    }
  }, []);

  const fetchReplies = async () => {
    console.log(`📡 [Fetch] Buscando respuestas para: ${item.nombre_votante}`);
    const { data, error } = await supabase
      .from("comment_replies")
      .select("*")
      .eq("parent_comment_id", item.nombre_votante)
      .order("created_at", { ascending: true });
    
    if (error) {
      console.error("❌ [Fetch] Error al traer respuestas:", error.message);
    } else {
      console.log(`✅ [Fetch] ${data.length} respuestas encontradas.`);
      setReplies(data);
    }
  };

  useEffect(() => { if (showReplySection) fetchReplies(); }, [showReplySection]);

  const requireAuth = (callback) => {
    if (!localStorage.getItem('user')) {
      console.warn("⚠️ [Auth] Intento de acción sin sesión activa.");
      localStorage.setItem("returnUrl", location.pathname);
      navigate("/login");
      return;
    }
    callback();
  };

  const handleLike = () => requireAuth(async () => {
    const table = isGuest ? "responses_guests" : "responses";
    const newLikes = likes + 1;
    setLikes(newLikes); 

    const { error } = await supabase
      .from(table)
      .update({ likes: newLikes })
      .eq("nombre_votante", item.nombre_votante);

    if (error) {
      console.error("❌ [Like] Error en update:", error.message);
      setLikes(likes); 
    }
  });

  const handleSendReply = () => requireAuth(async () => {
    if (!newReply.trim()) return;
    
    // Solo enviamos las columnas que SI existen en tu captura image_2c021c.png
    const replyData = {
      parent_comment_id: item.nombre_votante,
      user_name: currentUser?.name || "Vecino Anónimo", // Aquí usará el nombre de Denis
      reply_text: newReply,
      likes: 0
    };

    console.log("🚀 [Insert] Enviando datos a comment_replies:", replyData);

    const { error } = await supabase
      .from("comment_replies")
      .insert([replyData]);

    if (error) {
      console.error("❌ Error de Supabase:", error.message);
      alert(`Error: ${error.message}`);
    } else {
      console.log("✅ ¡Respuesta enviada con éxito!");
      setNewReply("");
      fetchReplies();
    }
});

  const handleLikeReply = (replyId, currentLikes) => requireAuth(async () => {
    const { error } = await supabase
      .from("comment_replies")
      .update({ likes: (currentLikes || 0) + 1 })
      .eq("id", replyId);
    if (!error) fetchReplies();
  });

  return (
    <Card 
      sx={{ 
        p: 3, 
        borderRadius: "24px", 
        border: "1px solid #e2e8f0", 
        background: "#fff", 
        // --- CAMBIOS PARA ESTIRAR AL MÁXIMO ---
        width: '100%', 
        maxWidth: 'none', // Elimina cualquier límite de ancho heredado
        flex: "1 1 auto", // Fuerza a la carta a crecer para llenar el contenedor
        boxSizing: 'border-box',
        display: 'flex', 
        flexDirection: 'column',
        // --------------------------------------
      }}
    >
      <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
        <Avatar sx={{ bgcolor: "#1e1b4b" }}>
          {item.nombre_votante?.charAt(0).toUpperCase() || <User size={20} />}
        </Avatar>
        <Box sx={{ flexGrow: 1 }}> {/* Agregamos flexGrow aquí para empujar contenido si es necesario */}
          <Typography fontWeight={800} color="#0f172a">{item.nombre_votante}</Typography>
          <Stack direction="row" spacing={0.5} alignItems="center">
            <MapPin size={12} color="#38bdf8" />
            <Typography variant="caption" color="#64748b" fontWeight={700}>
              {item.locations?.zona_nombre || "DISTRITO"}
            </Typography>
          </Stack>
        </Box>
      </Stack>

      <Typography variant="body1" sx={{ color: "#334155", mb: 2, width: '100%' }}>
        "{item.comentario}"
      </Typography>

      <Divider sx={{ my: 1.5, borderStyle: 'dashed' }} />

      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Stack direction="row" spacing={1}>
          <Button 
            startIcon={<Heart size={18} fill={likes > 0 ? "#ef4444" : "none"} color={likes > 0 ? "#ef4444" : "#64748b"} />}
            onClick={handleLike}
            sx={{ color: "#64748b", fontWeight: 700, borderRadius: '12px' }}
          >
            {likes}
          </Button>
          <Button 
            startIcon={<Reply size={18} />}
            onClick={() => setShowReplySection(!showReplySection)}
            sx={{ color: "#64748b", fontWeight: 700, borderRadius: '12px' }}
          >
            {replies.length > 0 ? `${replies.length}` : "Responder"}
          </Button>
        </Stack>
        {replies.length > 0 && (
          <IconButton onClick={() => setShowReplySection(!showReplySection)} size="small">
            {showReplySection ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </IconButton>
        )}
      </Stack>

      <Collapse in={showReplySection}>
        <Box sx={{ mt: 3, pt: 2, borderTop: "1px solid #f1f5f9" }}>
          <Stack spacing={1} sx={{ maxHeight: 300, overflowY: 'auto', mb: 2 }}>
            {replies.map((r) => (
              <ReplyItem 
                key={r.id} 
                reply={r} 
                onReplyClick={(name) => setNewReply(`@${name} `)}
                onLikeReply={handleLikeReply}
              />
            ))}
          </Stack>
          
          <Stack direction="row" spacing={1}>
            <TextField 
              fullWidth size="small" 
              placeholder={currentUser ? `Responder como ${currentUser.name}...` : "Inicia sesión..."}
              value={newReply} 
              onChange={(e) => setNewReply(e.target.value)}
              sx={{ "& .MuiOutlinedInput-root": { borderRadius: "12px", bgcolor: '#f8fafc' } }}
            />
            <IconButton 
              onClick={handleSendReply} 
              sx={{ bgcolor: "#1e1b4b", color: "white", "&:hover": { bgcolor: "#38bdf8" }, borderRadius: '12px' }}
            >
              <Send size={18} />
            </IconButton>
          </Stack>
        </Box>
      </Collapse>
    </Card>
  );
};

export default CommentCard;