import { Stack, Avatar, Typography, Fade } from "@mui/material";
import { CheckCircle2 } from "lucide-react";

const SuccessView = () => (
  <Fade in={true}>
    <Stack alignItems="center" spacing={3} sx={{ py: 4 }}>
      <Avatar sx={{ bgcolor: "#dcfce7", width: 80, height: 80 }}>
        <CheckCircle2 size={40} color="#16a34a" />
      </Avatar>
      <Typography variant="h5" fontWeight={900} textAlign="center">
        ¡Voto Procesado con Éxito!
      </Typography>
      <Typography color="text.secondary" textAlign="center">
        Redirigiendo al inicio...
      </Typography>
    </Stack>
  </Fade>
);