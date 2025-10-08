#!/bin/sh
echo "🚀 Iniciando Ollama server..."
# Levanta Ollama y deja el servidor corriendo en segundo plano
ollama serve &
# Espera unos segundos a que el servidor esté listo
sleep 5
echo "✅ Ollama listo, iniciando backend Node.js..."
# Luego inicia tu Node.js
node server.js
