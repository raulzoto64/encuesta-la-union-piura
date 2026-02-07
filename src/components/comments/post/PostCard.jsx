import React, { useState, useEffect } from "react";
import {
  Paper,
  Stack,
  Avatar,
  Box,
  Typography,
  Button,
  Divider,
  TextField,
  IconButton,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Modal,
  Select,
  FormControl,
  InputLabel,
  CircularProgress,
  Collapse,
} from "@mui/material";
import {
  Heart,
  MessageCircle,
  MoreVertical,
  Trash2,
  Edit3,
  X,
  Image as ImageIcon,
  Send,
  FileText, // Icono importado para el PDF
} from "lucide-react";
import { supabase } from "../../../lib/supabase";
import CommentItem from "./CommentItem";

const SENTIMIENTOS = [
  { value: "Optimista", emoji: "😊" },
  { value: "Preocupado", emoji: "😟" },
  { value: "Indiferente", emoji: "😐" },
  { value: "Esperanzado", emoji: "✨" },
  { value: "Molesto", emoji: "😠" },
];

const PostCard = ({
  post,
  currentUser,
  onPostUpdate,
  onPostDelete,
  zonas = [],
  candidates = [],
}) => {
  const [likes, setLikes] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [commentsCount, setCommentsCount] = useState(0);
  const [saving, setSaving] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [openEdit, setOpenEdit] = useState(false);
  const [loading, setLoading] = useState(false);

  const [showComments, setShowComments] = useState(false);
  const [allComments, setAllComments] = useState([]);
  const [newCommentText, setNewCommentText] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);

  const [editContent, setEditContent] = useState("");
  const [editSentimiento, setEditSentimiento] = useState("");
  const [editZona, setEditZona] = useState("");
  const [editCandidato, setEditCandidato] = useState("");
  const [editImageUrl, setEditImageUrl] = useState("");

  const CLOUD_NAME = "dbk8vyqbj";
  const PRESET = "candidatos_preset";

  const isAuthor = currentUser?.id === post.usuario_id;

  useEffect(() => {
    fetchPostData();
  }, [post.id]);

  useEffect(() => {
    if (showComments) {
      fetchComments();
    }
  }, [showComments]);

  const fetchPostData = async () => {
    const { count: likesCount } = await supabase
      .from("post_likes")
      .select("*", { count: "exact", head: true })
      .eq("post_id", post.id);
    setLikes(likesCount || 0);

    const { count: cCount } = await supabase
      .from("post_comments")
      .select("*", { count: "exact", head: true })
      .eq("post_id", post.id);
    setCommentsCount(cCount || 0);

    if (currentUser) {
      const { data: likeData } = await supabase
        .from("post_likes")
        .select("*")
        .eq("post_id", post.id)
        .eq("usuario_id", currentUser.id)
        .single();
      setIsLiked(!!likeData);
    }
  };

  const fetchComments = async () => {
    const { data, error } = await supabase
      .from("post_comments")
      .select("*")
      .eq("post_id", post.id)
      .order("created_at", { ascending: true });

    if (!error) setAllComments(data);
  };

  const handleLike = async () => {
    if (!currentUser) return alert("Debes iniciar sesión para dar me gusta.");
    try {
      if (isLiked) {
        await supabase
          .from("post_likes")
          .delete()
          .eq("post_id", post.id)
          .eq("usuario_id", currentUser.id);
        setLikes((prev) => prev - 1);
      } else {
        await supabase
          .from("post_likes")
          .insert([{ post_id: post.id, usuario_id: currentUser.id }]);
        setLikes((prev) => prev + 1);
      }
      setIsLiked(!isLiked);
    } catch (err) {
      console.error("Error like:", err);
    }
  };

  const handleAddComment = async () => {
    if (!newCommentText.trim() || !currentUser) return;
    setSubmittingComment(true);
    try {
      const { error } = await supabase.from("post_comments").insert([
        {
          post_id: post.id,
          usuario_id: currentUser.id,
          nombre_autor: `${currentUser.nombre} ${currentUser.apellido}`,
          contenido: newCommentText,
        },
      ]);
      if (error) throw error;
      setNewCommentText("");
      fetchComments();
      setCommentsCount((prev) => prev + 1);
    } catch (err) {
      console.error(err);
      alert("No se pudo publicar");
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleOpenEdit = () => {
    setEditContent(post.contenido);
    setEditSentimiento(post.sentimiento || "Optimista");
    setEditZona(post.location_id || "");
    setEditCandidato(post.candidate_id || "");
    setEditImageUrl(post.imagen_url || "");
    setOpenEdit(true);
    setAnchorEl(null);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setLoading(true);

    const isPdf = file.type === "application/pdf";
    const resourceType = isPdf ? "raw" : "image";

    const data = new FormData();
    data.append("file", file);
    data.append("upload_preset", PRESET);

    try {
      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/${resourceType}/upload`,
        { method: "POST", body: data },
      );
      const result = await res.json();

      if (isPdf) {
        setEditPdfUrl(result.secure_url);
      } else {
        setEditImageUrl(result.secure_url);
      }
    } catch (err) {
      console.error("Error upload:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveEdit = async () => {
    setSaving(true);
    try {
      const payload = {
        contenido: editContent,
        sentimiento: editSentimiento,
        location_id: editZona || null,
        candidate_id: editCandidato || null,
        imagen_url: editImageUrl,
      };
      const { data, error } = await supabase
        .from("posts")
        .update(payload)
        .eq("id", post.id)
        .select();
      if (error) throw error;
      onPostUpdate();
      setOpenEdit(false);
    } catch (err) {
      console.error("Catch update:", err);
      alert("Error al guardar");
    } finally {
      setSaving(false);
    }
  };

  const handleDeletePost = async () => {
    if (!window.confirm("¿Estás seguro?")) {
      setAnchorEl(null);
      return;
    }
    try {
      const { data, error } = await supabase
        .from("posts")
        .delete()
        .eq("id", post.id)
        .eq("usuario_id", currentUser.id)
        .select();
      if (error) throw error;
      if (data && data.length > 0) onPostDelete(post.id);
    } catch (err) {
      console.error("Error delete:", err);
    } finally {
      setAnchorEl(null);
    }
  };

  const handleViewPdf = (url) => {
    if (!url) return;

    // Abrimos la URL original directamente.
    // Cloudinary, por defecto, sirve los PDFs para visualización.
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <>
      <Paper
        elevation={0}
        sx={{
          p: 2,
          mb: 2,
          borderRadius: "15px",
          border: "1px solid #e2e8f0",
          bgcolor: "white",
        }}
      >
        <Stack
          direction="row"
          spacing={2}
          sx={{ mb: 2 }}
          alignItems="center"
          justifyContent="space-between"
        >
          <Stack direction="row" spacing={2} alignItems="center">
            <Avatar sx={{ bgcolor: "#1a237e" }}>
              {post.nombre_autor?.[0]}
            </Avatar>
            <Box>
              <Typography fontWeight={700}>
                {post.nombre_autor}
                {post.sentimiento && (
                  <Typography
                    component="span"
                    variant="body2"
                    color="text.secondary"
                    sx={{ ml: 1, fontWeight: 400 }}
                  >
                    se siente {post.sentimiento}
                  </Typography>
                )}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {new Date(post.created_at).toLocaleDateString()} en{" "}
                {post.locations?.zona_nombre || "General"}
              </Typography>
            </Box>
          </Stack>

          {isAuthor && (
            <>
              <IconButton
                onClick={(e) => setAnchorEl(e.currentTarget)}
                size="small"
              >
                <MoreVertical size={20} />
              </IconButton>
              <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={() => setAnchorEl(null)}
              >
                <MenuItem onClick={handleOpenEdit}>
                  <ListItemIcon>
                    <Edit3 size={18} />
                  </ListItemIcon>
                  <ListItemText>Editar</ListItemText>
                </MenuItem>
                <MenuItem
                  onClick={handleDeletePost}
                  sx={{ color: "error.main" }}
                >
                  <ListItemIcon>
                    <Trash2 size={18} color="red" />
                  </ListItemIcon>
                  <ListItemText>Eliminar</ListItemText>
                </MenuItem>
              </Menu>
            </>
          )}
        </Stack>

        <Typography variant="body1" sx={{ mb: 2, whiteSpace: "pre-line" }}>
          {post.contenido}
        </Typography>

        {post.imagen_url && (
          <Box
            sx={{
              borderRadius: 2,
              overflow: "hidden",
              mb: 2,
              border: "1px solid #f0f2f5",
            }}
          >
            <img
              src={post.imagen_url}
              alt="Post"
              style={{ width: "100%", display: "block" }}
            />
          </Box>
        )}

        <Divider />
        <Stack direction="row" spacing={1} sx={{ py: 0.5 }}>
          <Button
            fullWidth
            onClick={handleLike}
            sx={{
              color: isLiked ? "#f43f5e" : "#65676b",
              textTransform: "none",
            }}
            startIcon={
              <Heart
                fill={isLiked ? "#f43f5e" : "none"}
                color={isLiked ? "#f43f5e" : "#65676b"}
              />
            }
          >
            {likes} Likes
          </Button>

          <Button
            fullWidth
            onClick={() => setShowComments(!showComments)}
            sx={{ color: "#65676b", textTransform: "none" }}
            startIcon={<MessageCircle color="#65676b" />}
          >
            {commentsCount} Comentarios
          </Button>

          {/* BOTÓN PDF: Solo visualización */}
          {post.pdf_url && (
            <Button
              fullWidth
              onClick={() => handleViewPdf(post.pdf_url)}  
              sx={{
                color: "#d32f2f",
                textTransform: "none",
                "&:hover": { bgcolor: "rgba(211, 47, 47, 0.04)" },
              }}
              startIcon={<FileText color="#d32f2f" />}
            >
              Ver PDF
            </Button>
          )}
        </Stack>

        <Collapse in={showComments}>
          <Box sx={{ mt: 2, pt: 2, borderTop: "1px solid #eee" }}>
            <Stack direction="row" spacing={1} sx={{ mb: 3 }}>
              <TextField
                fullWidth
                size="small"
                placeholder="Escribe un comentario..."
                value={newCommentText}
                onChange={(e) => setNewCommentText(e.target.value)}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "20px",
                    bgcolor: "#f0f2f5",
                  },
                }}
              />
              <IconButton
                onClick={handleAddComment}
                disabled={submittingComment || !newCommentText.trim()}
                sx={{
                  bgcolor: "#1a237e",
                  color: "white",
                  "&:hover": { bgcolor: "#0d1440" },
                }}
              >
                {submittingComment ? (
                  <CircularProgress size={20} color="inherit" />
                ) : (
                  <Send size={18} />
                )}
              </IconButton>
            </Stack>

            {allComments
              .filter((c) => !c.parent_id)
              .map((comment) => (
                <CommentItem
                  key={comment.id}
                  comment={comment}
                  allComments={allComments}
                  onCommentAdded={fetchComments}
                  currentUser={currentUser}
                  postId={post.id}
                />
              ))}
          </Box>
        </Collapse>
      </Paper>

      {/* MODAL DE EDICIÓN - SIN CAMBIOS SOLICITADOS */}
      <Modal open={openEdit} onClose={() => !loading && setOpenEdit(false)}>
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: { xs: "95%", sm: 550 },
            bgcolor: "white",
            borderRadius: 3,
            boxShadow: 24,
            p: 0,
            overflow: "hidden",
          }}
        >
          <Box
            sx={{
              p: 2,
              display: "flex",
              alignItems: "center",
              borderBottom: "1px solid #eee",
            }}
          >
            <Typography
              variant="h6"
              fontWeight={700}
              sx={{ flex: 1, textAlign: "center" }}
            >
              Editar publicación
            </Typography>
            <IconButton
              onClick={() => setOpenEdit(false)}
              disabled={loading}
              size="small"
            >
              <X />
            </IconButton>
          </Box>
          <Box sx={{ p: 2, maxHeight: "80vh", overflowY: "auto" }}>
            <Stack
              direction="row"
              spacing={2}
              alignItems="center"
              sx={{ mb: 2 }}
            >
              <Avatar sx={{ bgcolor: "#1a237e" }}>
                {post.nombre_autor?.[0]}
              </Avatar>
              <Box>
                <Typography fontWeight={600}>{post.nombre_autor}</Typography>
                <Select
                  size="small"
                  value={editSentimiento}
                  onChange={(e) => setEditSentimiento(e.target.value)}
                  sx={{
                    height: 25,
                    fontSize: "0.75rem",
                    borderRadius: 2,
                    mt: 0.5,
                    bgcolor: "#f0f2f5",
                  }}
                >
                  {SENTIMIENTOS.map((s) => (
                    <MenuItem key={s.value} value={s.value}>
                      {s.emoji} Me siente {s.value}
                    </MenuItem>
                  ))}
                </Select>
              </Box>
            </Stack>
            <TextField
              fullWidth
              multiline
              rows={4}
              variant="standard"
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              InputProps={{
                disableUnderline: true,
                sx: { fontSize: "1.1rem" },
              }}
              placeholder="¿Qué estás pensando?"
            />
            {editImageUrl && (
              <Box
                sx={{
                  position: "relative",
                  mt: 2,
                  borderRadius: 2,
                  overflow: "hidden",
                  border: "1px solid #ddd",
                }}
              >
                <img
                  src={editImageUrl}
                  alt="preview"
                  style={{ width: "100%", display: "block" }}
                />
                <IconButton
                  onClick={() => setEditImageUrl("")}
                  sx={{
                    position: "absolute",
                    top: 8,
                    right: 8,
                    bgcolor: "rgba(0,0,0,0.6)",
                    color: "white",
                    "&:hover": { bgcolor: "black" },
                  }}
                >
                  <X size={18} />
                </IconButton>
              </Box>
            )}
            <Stack direction="row" spacing={2} sx={{ mt: 3, mb: 2 }}>
              <FormControl fullWidth size="small">
                <InputLabel>Zona</InputLabel>
                <Select
                  label="Zona"
                  value={editZona}
                  onChange={(e) => setEditZona(e.target.value)}
                >
                  <MenuItem value="">
                    <em>Ninguna</em>
                  </MenuItem>
                  {zonas.map((z) => (
                    <MenuItem key={z.id} value={z.id}>
                      {z.zona_nombre}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl fullWidth size="small">
                <InputLabel>Candidato</InputLabel>
                <Select
                  label="Candidato"
                  value={editCandidato}
                  onChange={(e) => setEditCandidato(e.target.value)}
                >
                  <MenuItem value="">
                    <em>Ninguno</em>
                  </MenuItem>
                  {candidates.map((c) => (
                    <MenuItem key={c.id} value={c.id}>
                      {c.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Stack>
            <Paper
              variant="outlined"
              sx={{
                p: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                borderRadius: 2,
                mb: 2,
              }}
            >
              <Typography variant="body2" fontWeight={600}>
                Actualizar imagen
              </Typography>
              <IconButton
                component="label"
                sx={{ color: "#45bd62" }}
                disabled={loading}
              >
                <input
                  hidden
                  accept="image/*"
                  type="file"
                  onChange={handleFileUpload}
                />
                <ImageIcon />
              </IconButton>
            </Paper>
            <Button
              fullWidth
              variant="contained"
              disabled={loading || !editContent.trim()}
              onClick={handleSaveEdit}
              sx={{
                py: 1.2,
                borderRadius: 2,
                bgcolor: "#1a237e",
                fontWeight: 700,
                textTransform: "none",
                mb: 1,
              }}
            >
              {loading || saving ? (
                <CircularProgress size={24} color="inherit" />
              ) : (
                "Guardar Cambios"
              )}
            </Button>
          </Box>
        </Box>
      </Modal>
    </>
  );
};

export default PostCard;
