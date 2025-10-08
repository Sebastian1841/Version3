const fs = require('fs');
const path = require('path');

exports.login = (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ success: false, message: 'Usuario y contraseña requeridos.' });
  }

  const usersPath = path.join(__dirname, '../data/users.json');
  const users = JSON.parse(fs.readFileSync(usersPath, 'utf8'));
  const user = users.find(u => u.username === username && u.password === password);

  if (user) {
    // Aquí podrías firmar un JWT si quisieras
    return res.json({ success: true });
  } else {
    return res.status(401).json({ success: false, message: 'Credenciales inválidas.' });
  }
};