require('dotenv').config();               // carga .env
const express = require('express');
const cors    = require('cors');
const path    = require('path');
const fs      = require('fs');

const uploadController = require('./controllers/uploadController');
const chatController   = require('./controllers/chatController');

const app = express();
const PORT = process.env.PORT || 3001;

// Middlewares
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/data',    express.static(path.join(__dirname, 'data')));

// Login (sin cambios)
app.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ success: false, error: 'Usuario y contraseña son requeridos.' });
  }
  const usersPath = path.join(__dirname, 'data', 'users.json');
  if (!fs.existsSync(usersPath)) {
    return res.status(500).json({ success: false, error: 'Archivo de usuarios no encontrado.' });
  }
  const users = JSON.parse(fs.readFileSync(usersPath, 'utf8'));
  const user = users.find(u => u.username === username && u.password === password);
  if (user) {
    return res.json({ success: true, message: 'Autenticación exitosa' });
  } else {
    return res.status(401).json({ success: false, error: 'Usuario o contraseña incorrectos.' });
  }
});

// Rutas de la aplicación
app.post('/upload',  uploadController.uploadFile);
app.get ('/data/:filename', uploadController.getData);
app.get ('/buscar', uploadController.searchByDate);

// 🌐 Nuevo endpoint de chat
app.post('/chat',    chatController.chat);

app.listen(PORT, () => {
  console.log(`Servidor backend corriendo en http://localhost:${PORT}`);
});