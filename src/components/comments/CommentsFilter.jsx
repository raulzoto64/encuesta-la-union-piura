import React from "react";
import { 
  Paper, Typography, Stack, Box, Divider, 
  FormControl, Select, MenuItem 
} from "@mui/material";

const CommentsFilter = ({ 
  filterZona, 
  setFilterZona, 
  filterCandidato, 
  setFilterCandidato, 
  zonas, 
  candidates, 
  totalResults 
}) => {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 3,
        borderRadius: "20px",
        border: "1px solid #e2e8f0",
        position: { md: "sticky" },
        top: 24,
        bgcolor: "white",
      }}
    >
      <Typography variant="h6" fontWeight={900} color="#1e1b4b" mb={3}>
        Filtrar Búsqueda
      </Typography>

      <Stack spacing={3}>
        {/* SECTOR / LUGAR */}
        <Box>
          <Typography 
            variant="caption" 
            fontWeight={800} 
            color="#94a3b8" 
            sx={{ textTransform: "uppercase", mb: 1, display: "block" }}
          >
            Sectores / Lugares
          </Typography>
          <FormControl fullWidth size="small">
            <Select 
              value={filterZona} 
              onChange={(e) => setFilterZona(e.target.value)} 
              sx={{ borderRadius: "12px" }}
            >
              <MenuItem value="all">Todo el Distrito</MenuItem>
              {zonas.map((z) => (
                <MenuItem key={z.id} value={z.id}>{z.zona_nombre}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>

        <Divider />

        {/* CANDIDATOS */}
        <Box>
          <Typography 
            variant="caption" 
            fontWeight={800} 
            color="#94a3b8" 
            sx={{ textTransform: "uppercase", mb: 1, display: "block" }}
          >
            Candidatos
          </Typography>
          <FormControl fullWidth size="small">
            <Select 
              value={filterCandidato} 
              onChange={(e) => setFilterCandidato(e.target.value)} 
              sx={{ borderRadius: "12px" }}
            >
              <MenuItem value="all">Todos los Candidatos</MenuItem>
              {candidates.map((c) => (
                <MenuItem key={c.id} value={c.id}>{c.name} {c.last_name}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>

        {/* CONTADOR DE RESULTADOS */}
        <Box sx={{ mt: 2, pt: 2, textAlign: "center", bgcolor: "#f8fafc", borderRadius: "15px", py: 2 }}>
          <Typography variant="h4" fontWeight={900} color="#1e1b4b">
            {totalResults}
          </Typography>
          <Typography variant="caption" color="textSecondary" fontWeight={700}>
            RESULTADOS
          </Typography>
        </Box>
      </Stack>
    </Paper>
  );
};

export default CommentsFilter;