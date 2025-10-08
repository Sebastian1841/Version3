// backend/controllers/ollamaClient.js
const fetch = require('node-fetch');
const pool = require('../db');

const OLLAMA_URL = process.env.OLLAMA_URL || 'http://host.docker.internal:11434/api/generate';

/**
 * Detectar patente en el texto (formato chileno)
 */
function extractPatente(texto) {
  const match = texto.toUpperCase().match(/\b([A-Z]{2,4}\d{2,4})\b/);
  return match ? match[1] : null;
}

/**
 * Resumir datos de la patente desde cualquier tabla de admindb1
 */
async function summarizeData(patente, tableName = 'tabla_consumos') {
  if (!patente) return null;

  try {
    const [rows] = await pool.query(`SELECT * FROM \`${tableName}\` WHERE patente = ?`, [patente]);
    if (!rows || rows.length === 0) return null;

    const totalMonto = rows.reduce((acc, r) => acc + Number(r.monto || r.Monto || 0), 0);
    const totalVolumen = rows.reduce((acc, r) => acc + Number(r.volumen || r.Volumen || 0), 0);

    const rendimientoKey = Object.keys(rows[0]).find(k => k.toLowerCase().includes("rendimiento"));
    const avgRendimiento = rendimientoKey
      ? (rows.reduce((acc, r) => acc + Number(r[rendimientoKey] || 0), 0) / rows.length).toFixed(2)
      : "N/D";

    const transacciones = rows.map(r => {
      const fecha = r.fecha_transaccion || r["Fecha Transacción"] || r.Fecha || "N/D";
      const hora = r.hora_transaccion || r["Hora Transacción"] || "";
      const producto = r.producto || r.Producto || "N/D";
      const monto = r.monto || r.Monto || 0;
      const volumen = r.volumen || r.Volumen || 0;
      return `- Fecha: ${fecha}${hora ? ", Hora: " + hora : ""}, Producto: ${producto}, Monto: $${monto}, Volumen: ${volumen} L`;
    }).join('\n');

    return { totalMonto, totalVolumen, avgRendimiento, transacciones };
  } catch (err) {
    console.error(`Error consultando DB (${tableName}):`, err);
    return null;
  }
}

/**
 * Función principal: responde consultas de patentes o mensajes libres
 */
async function askOllamaWithData(prompt, tableName = 'tabla_consumos') {
  const patente = extractPatente(prompt);
  let finalPrompt = "";

  if (patente) {
    // Si hay patente, buscar datos en DB
    const summary = await summarizeData(patente, tableName);
    if (!summary) {
      finalPrompt = `
No se encontró información para la patente ${patente} en la tabla ${tableName}.
Usuario preguntó:
${prompt}
Responde de manera clara y natural.
Bot:
`;
    } else {
      finalPrompt = `
Estos son los datos reales del vehículo ${patente} en la tabla ${tableName}:

Transacciones:
${summary.transacciones}

Totales y promedio:
- Monto total: ${summary.totalMonto}
- Volumen total: ${summary.totalVolumen}
- Rendimiento promedio (Kms/Litro): ${summary.avgRendimiento}

Usuario preguntó:
${prompt}

⚠️ Instrucciones para el bot:
- Responde solo usando los datos proporcionados.
- Mantén la misma estructura de bullets y saltos de línea.
- No inventes información.
Bot:
`;
    }
  } else {
    // Mensaje libre: usar prompt tal cual
    finalPrompt = `
Usuario preguntó:
${prompt}

⚠️ Instrucciones para el bot:
- Responde de manera natural y coherente.
- No inventes información.
Bot:
`;
  }

  try {
    const response = await fetch(OLLAMA_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'llama3:latest',
        prompt: finalPrompt,
        stream: false,
        max_tokens: 500
      })
    });

    const data = await response.json();
    if (data.choices && data.choices.length > 0) {
      return data.choices[0].text.replace(/\\n/g, '\n').trim();
    }
    return 'No hay respuesta del modelo.';
  } catch (err) {
    console.error('Error consultando LLaMA:', err);
    return 'Error al generar respuesta del modelo.';
  }
}

module.exports = { askOllamaWithData };
