const express = require('express');
const app = express();
app.use(express.json());

const PORT = 3003;

const accounts = [
  { id: 'ACC-001', owner: 'user_123', balance: 1500000, currency: 'COP', type: 'wallet', status: 'active' },
  { id: 'ACC-002', owner: 'user_789', balance: 320000,  currency: 'COP', type: 'wallet', status: 'active' },
];

// GET / — listar cuentas (Kong recorta /api/v1/accounts → /)
app.get('/', (req, res) => {
  console.log('[account-service] GET /accounts');
  res.json({ service: 'account-service', data: accounts });
});

// GET /:id — detalle de cuenta
app.get('/:id', (req, res) => {
  const account = accounts.find(a => a.id === req.params.id);
  if (!account) return res.status(404).json({ error: 'Cuenta no encontrada' });
  res.json({ service: 'account-service', data: account });
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'account-service', port: PORT });
});

app.listen(PORT, () => {
  console.log(`[account-service] Corriendo en puerto ${PORT}`);
});
