import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import SearchIcon from "@mui/icons-material/Search";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputAdornment,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  fetchProductInventoryAllWarehouses,
  fetchProductsForWarehouse,
} from "../api";
import type { Product, ProductInventoryRow } from "../types";
import { parseCurrency } from "../utils/numbers";

const ROWS_PER_PAGE_OPTIONS = [10, 25, 50, 100] as const;

function optNum(n: number | undefined | null): string {
  if (n == null || Number.isNaN(n)) return "—";
  return String(n);
}

const SHORTFALL_WARNING_BG = "#fff9c4";

function matchesSearch(row: Product, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const haystack = [
    row.code,
    row.description,
    row.category,
    row.units,
    String(row.price ?? ""),
  ]
    .join(" ")
    .toLowerCase();
  return haystack.includes(q);
}

function ProductInventoryDialogContent({
  productCode,
}: {
  productCode: string;
}) {
  const [rows, setRows] = useState<ProductInventoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchProductInventoryAllWarehouses(productCode)
      .then((data) => {
        if (!cancelled) {
          setRows([...data]);
        }
      })
      .catch((e: unknown) => {
        if (!cancelled) {
          setError(
            e instanceof Error ? e.message : "No se pudo cargar el inventario",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [productCode]);

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
        <CircularProgress size={32} />
      </Box>
    );
  }
  if (error) {
    return (
      <Alert severity="error" sx={{ mt: 1 }}>
        {error}
      </Alert>
    );
  }
  return (
    <Table size="small" sx={{ mt: 1 }}>
      <TableHead>
        <TableRow>
          <TableCell>Almacén</TableCell>
          <TableCell align="right">Inventario</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {rows.map((r) => (
          <TableRow key={r.warehouse}>
            <TableCell>{r.warehouse}</TableCell>
            <TableCell align="right">{optNum(r.inventory)}</TableCell>
          </TableRow>
        ))}
        {rows.length === 0 && (
          <TableRow>
            <TableCell colSpan={2} align="center">
              No hay filas de inventario.
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
}

function ProductInventoryDialog({
  productCode,
  productLabel,
  open,
  onClose,
}: {
  productCode: string | null;
  productLabel: string;
  open: boolean;
  onClose: () => void;
}) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Inventario — {productLabel}</DialogTitle>
      <DialogContent>
        {open && productCode ? (
          <ProductInventoryDialogContent
            key={productCode}
            productCode={productCode}
          />
        ) : null}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cerrar</Button>
      </DialogActions>
    </Dialog>
  );
}

function ProductsDataSection({
  warehouseName,
  searchQuery,
  sort,
  page,
  setPage,
  rowsPerPage,
  setRowsPerPage,
}: {
  warehouseName: string;
  searchQuery: string;
  sort?: 'code' | 'price' | 'inventory' | 'shortfall';
  page: number;
  setPage: (p: number) => void;
  rowsPerPage: number;
  setRowsPerPage: (n: number) => void;
}) {
  const [rows, setRows] = useState<Product[]>([]);
  const [lastSync, setLastSync] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [inventoryModal, setInventoryModal] = useState<{
    code: string;
    title: string;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchProductsForWarehouse(warehouseName, { details: true, sort })
      .then((res) => {
        if (!cancelled) {
          setRows([]);
          setRows([...res.data]);
          setLastSync(new Date(res.lastSync).toLocaleTimeString());
        }
      })
      .catch((e: unknown) => {
        if (!cancelled) {
          setError(
            e instanceof Error
              ? e.message
              : "No se pudieron cargar los productos",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [warehouseName, sort]);

  const filteredRows = useMemo(() => {
    const filtered = rows.filter((row) => matchesSearch(row, searchQuery));
    return [...filtered];
  }, [rows, searchQuery]);

  const paginated = useMemo(() => {
    const start = page * rowsPerPage;
    return filteredRows.slice(start, start + rowsPerPage);
  }, [filteredRows, page, rowsPerPage]);

  const maxPage = Math.max(0, Math.ceil(filteredRows.length / rowsPerPage) - 1);

  useEffect(() => {
    if (page > maxPage) setPage(maxPage);
  }, [page, maxPage, setPage]);

  return (
    <>
      <ProductInventoryDialog
        open={inventoryModal !== null}
        productCode={inventoryModal?.code ?? null}
        productLabel={inventoryModal?.title ?? ""}
        onClose={() => setInventoryModal(null)}
      />

      {lastSync && (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Última sincronización: {lastSync}
        </Typography>
      )}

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
        <Paper variant="outlined" sx={{ width: "100%", overflow: "hidden" }}>
          <TableContainer sx={{ maxHeight: "min(70vh, 720px)" }}>
            <Table stickyHeader size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Código</TableCell>
                  <TableCell>Descripción</TableCell>
                  <TableCell>Categoría</TableCell>
                  <TableCell align="right">Unidad</TableCell>
                  <TableCell align="right">Precio</TableCell>
                  <TableCell align="right">Existencia</TableCell>
                  <TableCell align="right">Mín.</TableCell>
                  <TableCell align="right">Máx.</TableCell>
                  <TableCell align="right">PR</TableCell>
                  <TableCell align="right">Diferencia</TableCell>
                  <TableCell align="right">Todos los almacenes</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paginated.map((row) => {
                  const shortfallNeg =
                    row.shortfall != null &&
                    row.shortfall < 0;
                  return (
                    <TableRow
                      key={row.code + row.price}
                      hover
                      sx={
                        shortfallNeg
                          ? {
                              backgroundColor: SHORTFALL_WARNING_BG,
                              "&:hover": {
                                backgroundColor: "#fff59d",
                              },
                            }
                          : undefined
                      }
                    >
                      <TableCell sx={{ fontFamily: "monospace" }}>
                        {row.code}
                      </TableCell>
                      <TableCell>{row.description}</TableCell>
                      <TableCell>{row.category}</TableCell>
                      <TableCell align="right">{row.units}</TableCell>
                      <TableCell align="right">
                        {parseCurrency(row.price)}
                      </TableCell>
                      <TableCell align="right">
                        {optNum(row.inventory)}
                      </TableCell>
                      <TableCell align="right">{optNum(row.min)}</TableCell>
                      <TableCell align="right">{optNum(row.max)}</TableCell>
                      <TableCell align="right">{optNum(row.pr)}</TableCell>
                      <TableCell align="right">
                        {optNum(row.shortfall)}
                      </TableCell>
                      <TableCell align="right">
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() =>
                            setInventoryModal({
                              code: row.code,
                              title: row.description
                                ? `${row.code} — ${row.description}`
                                : row.code,
                            })
                          }
                        >
                          Ver detalle
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
                {filteredRows.length === 0 && !error && (
                  <TableRow>
                    <TableCell colSpan={11} align="center">
                      {rows.length === 0
                        ? "No hay productos para este almacén."
                        : "Ningún producto coincide con la búsqueda."}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            component="div"
            labelRowsPerPage="Filas por página:"
            labelDisplayedRows={({ from, to, count }) =>
              `${from}–${to} de ${count !== -1 ? count : `más de ${to}`}`
            }
            rowsPerPageOptions={ROWS_PER_PAGE_OPTIONS}
            count={filteredRows.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={(_, newPage) => setPage(newPage)}
            onRowsPerPageChange={(e) => {
              setRowsPerPage(parseInt(e.target.value, 10));
              setPage(0);
            }}
            getItemAriaLabel={(type) => {
              if (type === "first") return "Primera página";
              if (type === "last") return "Última página";
              if (type === "next") return "Página siguiente";
              return "Página anterior";
            }}
          />
        </Paper>
      )}
    </>
  );
}

function WarehouseProductsContent({
  warehouseName,
}: {
  warehouseName: string;
}) {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [sort, setSort] = useState<'code' | 'price' | 'inventory' | 'shortfall'>('code');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(50);

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate("/")}
        sx={{ mb: 2 }}
      >
        Volver a almacenes
      </Button>

      <Typography
        variant="h4"
        component="h1"
        gutterBottom
        sx={{ fontWeight: 600 }}
      >
        {warehouseName}
      </Typography>

      <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
        <Stack
          sx={{
            flexDirection: { xs: "column", md: "row" },
            gap: 2,
            alignItems: { xs: "stretch", md: "center" },
          }}
        >
          <FormControl size="small" sx={{ minWidth: 160, flexShrink: 0 }}>
            <Select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value as typeof sort);
                setPage(0);
              }}
            >
              <MenuItem value="code">Ordenar por: Codigo</MenuItem>
              <MenuItem value="price">Ordenar por: Precio</MenuItem>
              <MenuItem value="inventory">Ordenar por: Inventario</MenuItem>
              <MenuItem value="shortfall">Ordenar por: Déficit</MenuItem>
            </Select>
          </FormControl>
          <TextField
            placeholder="Buscar por código, descripción, categoría…"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(0);
            }}
            fullWidth
            size="small"
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon color="action" fontSize="small" />
                  </InputAdornment>
                ),
              },
            }}
          />
        </Stack>

      </Paper>

      <ProductsDataSection
        key={`${warehouseName}`}
        warehouseName={warehouseName}
        searchQuery={searchQuery}
        sort={sort}
        page={page}
        setPage={setPage}
        rowsPerPage={rowsPerPage}
        setRowsPerPage={setRowsPerPage}
      />
    </Container>
  );
}

export function WarehouseProductsPage() {
  const { warehouseName: warehouseNameParam } = useParams<{
    warehouseName: string;
  }>();

  const warehouseName = useMemo(() => {
    if (!warehouseNameParam) return "";
    try {
      return decodeURIComponent(warehouseNameParam);
    } catch {
      return warehouseNameParam;
    }
  }, [warehouseNameParam]);

  if (!warehouseNameParam) {
    return (
      <Container sx={{ py: 4 }}>
        <Alert severity="warning">Falta el almacén.</Alert>
      </Container>
    );
  }

  return (
    <WarehouseProductsContent
      key={warehouseNameParam}
      warehouseName={warehouseName}
    />
  );
}
