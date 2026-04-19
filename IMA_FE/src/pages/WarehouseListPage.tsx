import WarehouseIcon from "@mui/icons-material/Warehouse";
import {
  Alert,
  Box,
  Card,
  CardActionArea,
  CircularProgress,
  Container,
  Grid,
  Typography,
} from "@mui/material";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchWarehouses } from "../api";
import type { Warehouse } from "../types";

export function WarehouseListPage() {
  const navigate = useNavigate();
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchWarehouses()
      .then((res) => {
       setWarehouses(res.data);
      })
      .catch((e: unknown) => {
          setError(
            e instanceof Error
              ? e.message
              : "No se pudieron cargar los almacenes",
          );
      })
      .finally(() => {
        setLoading(false);
      });

  }, []);

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 600 }}>
        Almacenes
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Elige un almacén para ver sus productos.
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
          <CircularProgress />
        </Box>
      ) : (
        <Grid container spacing={2}>
          {warehouses.map((w) => (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={w.name}>
              <Card variant="outlined" sx={{ height: "100%" }}>
                <CardActionArea
                  onClick={() =>
                    navigate(`/warehouse/${encodeURIComponent(w.name)}`)
                  }
                  sx={{ p: 2, minHeight: 120, alignItems: "stretch" }}
                >
                  <Box sx={{ display: "flex", alignItems: "flex-start", gap: 2 }}>
                    <WarehouseIcon color="primary" sx={{ fontSize: 40, mt: 0.5 }} />
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="h6" component="div" noWrap>
                        {w.name}
                      </Typography>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{
                          mt: 0.5,
                          display: "-webkit-box",
                          WebkitLineClamp: 3,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                        }}
                      >
                        {w.description || "—"}
                      </Typography>
                    </Box>
                  </Box>
                </CardActionArea>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
}
