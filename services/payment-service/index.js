const express = require('express');
const app = express();
app.use(express.json());

const PORT = 3001;

// Simulación de pagos almacenados en memoria
const payments = [
  { id: 'PAY-001', amount: 50000, currency: 'COP', status: 'completed', from: 'user_123', to: 'merchant_456', createdAt: '2026-05-26T10:00:00Z' },
  { id: 'PAY-002', amount: 120000, currency: 'COP', status: 'pending',   from: 'user_789', to: 'merchant_456', createdAt: '2026-05-26T11:30:00Z' },
];

// GET / — listar pagos (Kong recorta /api/v1/payments → /)
app.get('/', (req, res) => {
  console.log('[payment-service] GET /payments');
  res.json({
    service: 'payment-service',
    version: 'v1',
    data: payments,
    total: payments.length,
  });
});

// GET /:id — detalle de un pago
app.get('/:id', (req, res) => {
  const payment = payments.find(p => p.id === req.params.id);
  if (!payment) {
    return res.status(404).json({ error: 'Pago no encontrado', id: req.params.id });
  }
  res.json({ service: 'payment-service', data: payment });
});

// POST / — crear un nuevo pago
app.post('/', (req, res) => {
  const { amount, currency = 'COP', from, to } = req.body;

  if (!amount || !from || !to) {
    return res.status(400).json({ error: 'Campos requeridos: amount, from, to' });
  }

  const newPayment = {
    id: `PAY-${String(payments.length + 1).padStart(3, '0')}`,
    amount,
    currency,
    status: 'pending',
    from,
    to,
    createdAt: new Date().toISOString(),
  };

  payments.push(newPayment);
  console.log(`[payment-service] Nuevo pago creado: ${newPayment.id}`);

  res.status(201).json({
    service: 'payment-service',
    message: 'Pago creado exitosamente',
    data: newPayment,
  });
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'payment-service', port: PORT });
});

app.listen(PORT, () => {
  console.log(`[payment-service] Corriendo en puerto ${PORT}`);
});
