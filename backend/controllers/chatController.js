// backend/controllers/chatController.js
const { askOllamaWithData } = require('./ollamaClient');

const sessions = {};
const MAX_HISTORY = 20;

exports.chat = async (req, res) => {
  try {
    const { prompt, sessionId, tableName } = req.body;
    if (!prompt || !sessionId)
      return res.status(400).json({ error: 'Se requiere prompt y sessionId.' });

    if (!sessions[sessionId]) sessions[sessionId] = [];

    // Guardar mensaje del usuario
    sessions[sessionId].push({ from: 'user', text: prompt });

    // Construir prompt con historial limitado
    const historyPrompt = sessions[sessionId]
      .slice(-MAX_HISTORY)
      .map(msg => `${msg.from === 'user' ? 'Usuario' : 'Bot'}: ${msg.text}`)
      .join('\n');

    // Llamar al modelo
    const reply = await askOllamaWithData(`${historyPrompt}\nUsuario: ${prompt}\nBot:`, tableName);

    // Guardar respuesta del bot
    sessions[sessionId].push({ from: 'bot', text: reply });

    return res.json({ reply });
  } catch (err) {
    console.error('Error en chatController:', err);
    return res.status(500).json({ error: 'Error al procesar la consulta.' });
  }
};
