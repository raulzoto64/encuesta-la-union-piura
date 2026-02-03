import { Stack, Typography, TextField, FormControl, InputLabel, Select, MenuItem, Button } from "@mui/material";

const StepIdentity = ({ voter, setVoter, locations, onNext }) => (
  <Stack spacing={3}>
    <Typography variant="h5" fontWeight={900} color="#1e1b4b">Identificación</Typography>
    <TextField
      fullWidth label="Nombres" variant="standard"
      value={voter.firstName}
      onChange={(e) => setVoter({ ...voter, firstName: e.target.value })}
    />
    <TextField
      fullWidth label="Apellidos" variant="standard"
      value={voter.lastName}
      onChange={(e) => setVoter({ ...voter, lastName: e.target.value })}
    />
    <FormControl fullWidth variant="standard">
      <InputLabel>Tu Localidad / Zona</InputLabel>
      <Select
        value={voter.locationId}
        onChange={(e) => setVoter({ ...voter, locationId: e.target.value })}
      >
        {locations.map((l) => (
          <MenuItem key={l.id} value={l.id}>{l.zona_nombre}</MenuItem>
        ))}
      </Select>
    </FormControl>
    <Button
      fullWidth variant="contained"
      disabled={!voter.firstName || !voter.lastName || !voter.locationId}
      onClick={onNext}
      sx={{ py: 2, borderRadius: "12px", bgcolor: "#1e1b4b", fontWeight: 800 }}
    >
      Siguiente Paso
    </Button>
  </Stack>
);