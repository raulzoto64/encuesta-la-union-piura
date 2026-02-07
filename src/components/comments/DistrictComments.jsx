import React, { useEffect, useState, useCallback } from "react";
import {
  Container,
  Box,
  Grid,
  CircularProgress,
  Fade,
  Stack,
  Typography,
  Alert,
} from "@mui/material";
import { supabase } from "../../lib/supabase";
import OpinionsBanner from "./OpinionsBanner";
import PostCard from "./post/PostCard";
import CommentsFilter from "./CommentsFilter";
import AddCommentBox from "./AddCommentBox";

const DistrictComments = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);
  const [filterZona, setFilterZona] = useState("all");
  const [filterCandidato, setFilterCandidato] = useState("all");
  const [zonas, setZonas] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [totalGlobal, setTotalGlobal] = useState(0);

  const currentUser = JSON.parse(localStorage.getItem("user") || "null");

  // --- FUNCIÓN PARA ACTUALIZAR SOLO EL CONTEO DEL BANNER ---
  const refreshTotalCount = async () => {
    try {
      const { count, error } = await supabase
        .from("posts")
        .select("*", { count: "exact", head: true });
      
      if (!error) {
        setTotalGlobal(count || 0);
      }
    } catch (err) {
      console.error("Error actualizando conteo:", err);
    }
  };

  // --- MANEJAR ELIMINACIÓN (Actualización inmediata) ---
  const handlePostDeleted = async (deletedId) => {
    // 1. Eliminación visual instantánea del feed
    setPosts((prev) => prev.filter((p) => p.id !== deletedId));
    
    // 2. Actualización instantánea del banner (restar 1 manualmente)
    setTotalGlobal((prev) => Math.max(0, prev - 1));

    // 3. Opcional: Re-validar con la DB para asegurar precisión
    await refreshTotalCount();
  };

  // --- MANEJAR NUEVA PUBLICACIÓN (Actualización inmediata) ---
  const handlePostCreated = async () => {
    // Recargamos los posts para que aparezca el nuevo
    await fetchPosts();
    // Actualizamos el banner para que sume 1
    await refreshTotalCount();
  };

  const fetchMetadata = async () => {
    try {
      const { data: locs } = await supabase
        .from("locations")
        .select("id, zona_nombre")
        .order("zona_nombre");
      const { data: cands } = await supabase
        .from("candidates")
        .select("id, name")
        .order("name");
      
      if (locs) setZonas(locs);
      if (cands) setCandidates(cands);

      // Carga inicial del total
      await refreshTotalCount();
    } catch (error) {
      console.error("Error en metadata:", error);
    }
  };

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);

    try {
      let query = supabase
        .from("posts")
        .select(`
          id,
          usuario_id,
          created_at,
          nombre_autor,
          contenido,
          pdf_url,
          imagen_url,
          sentimiento,
          location_id,
          candidate_id,
          locations(zona_nombre),
          candidates(name)
        `)
        .order("created_at", { ascending: false });

      if (filterZona !== "all") query = query.eq("location_id", filterZona);
      if (filterCandidato !== "all") query = query.eq("candidate_id", filterCandidato);

      const { data, error } = await query;

      if (error) throw error;
      setPosts(data || []);
      
    } catch (error) {
      setErrorMsg("Error al cargar los datos.");
    } finally {
      setLoading(false);
    }
  }, [filterZona, filterCandidato]);

  useEffect(() => {
    fetchMetadata();
  }, []);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  return (
    <Box sx={{ pb: 4, bgcolor: "#f0f2f5", minHeight: "100vh" }}>
      {/* El Banner recibe el estado totalGlobal que se actualiza en handlePostDeleted */}
      <OpinionsBanner totalComments={totalGlobal} />
      
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        {errorMsg && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {errorMsg}
          </Alert>
        )}

        <Grid container spacing={3}>
          <Grid item xs={12} md={3.6} sx={{width: {xs: "100%", md: "38%"}}}>
            <Box sx={{ position: "sticky", top: "100px" }}>
              <CommentsFilter
                filterZona={filterZona}
                setFilterZona={setFilterZona}
                filterCandidato={filterCandidato}
                setFilterCandidato={setFilterCandidato}
                zonas={zonas}
                candidates={candidates}
                totalResults={posts.length}
              />
            </Box>
          </Grid>

          <Grid item xs={12} md={8.4} sx={{width: {xs: "100%", md: "59%"}}}>
            <AddCommentBox
              onPostCreated={handlePostCreated} // Usamos la función que actualiza todo
              zonas={zonas}
              candidates={candidates}
            />

            {loading ? (
              <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}>
                <CircularProgress thickness={5} />
              </Box>
            ) : (
              <Stack spacing={2} sx={{ mt: 2 }}>
                {posts.length === 0 ? (
                  <Typography variant="body1" color="text.secondary" textAlign="center" sx={{ py: 4 }}>
                    No hay publicaciones con estos filtros.
                  </Typography>
                ) : (
                  posts.map((post) => (
                    <Fade in={true} key={post.id}>
                      <Box>
                        <PostCard
                          post={post}
                          currentUser={currentUser}
                          onPostUpdate={fetchPosts}
                          onPostDelete={handlePostDeleted} // Esta es la clave para el borrado reactivo
                          zonas={zonas}
                          candidates={candidates}
                        />
                      </Box>
                    </Fade>
                  ))
                )}
              </Stack>
            )}
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default DistrictComments;