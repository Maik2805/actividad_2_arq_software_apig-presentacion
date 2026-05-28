const express = require('express');
const jwt = require('jsonwebtoken');
const app = express();
app.use(express.json());

const PORT = 3002;

// IMPORTANTE: Esta misma clave debe estar en kong.yml (jwt_secret)
const JWT_SECRET = 'plataformapay-secret-2026';

// Usuarios de prueba (en producción esto vendría de una BD)
const USERS = {
  'juan@plataformapay.co': { id: 'user_123', name: 'Juan Diego', role: 'customer' },
  'admin@plataformapay.co': { id: 'admin_001', name: 'Admin PlataformaPay', role: 'admin' },
};

// POST /login — genera un JWT válido para usar con el gateway
app.post('/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Se requieren email y password' });
  }

  const user = USERS[email];
  if (!user) {
    return res.status(401).json({ error: 'Credenciales inválidas' });
  }

  // En este POC cualquier password es aceptado para simplificar
  const token = jwt.sign(
    {
      sub: user.id,          // Kong usa 'sub' como consumer key por defecto
      name: user.name,
      role: user.role,
      iss: 'plataformapay-auth',
    },
    JWT_SECRET,
    { expiresIn: '1h' }
  );

  console.log(`[auth-service] Login exitoso: ${email}`);

  res.json({
    service: 'auth-service',
    message: 'Login exitoso',
    token,
    user: { id: user.id, name: user.name, role: user.role },
    tip: 'Usa este token en el header: Authorization: Bearer <token>',
  });
});

// GET /validate — valida un token (usado internamente)
app.get('/validate', (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: 'Token requerido' });

  const token = authHeader.replace('Bearer ', '');
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    res.json({ valid: true, user: decoded });
  } catch (err) {
    res.status(401).json({ valid: false, error: err.message });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'auth-service', port: PORT });
});

app.listen(PORT, () => {
  console.log(`[auth-service] Corriendo en puerto ${PORT}`);
});
