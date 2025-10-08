const XLSX = require('xlsx');
const path = require('path');

// Mapa de nombres de columnas conocidos → nombre estandarizado
const COLUMN_MAPPING = {
  // Fecha
  'fecha': 'Fecha',
  'fecha transacción': 'Fecha Transacción',

  // Estación
  'estación': 'Estación',
  'estación de servicio': 'Estación de Servicio',

  // Comuna
  'comuna': 'Comuna',

  // Volumen / Litros
  'volumen': 'Volumen',
  'litros': 'Litros',

  // Precio
  'precio': 'Precio',

  // Monto
  'monto': 'Monto',

  // Patente
  'patente': 'Patente',

  // Tarjeta
  'tarjeta': 'Tarjeta',

  // Odómetro
  'odómetro': 'Odómetro (Kms.)',
  'odometro': 'Odometro',

  // Código / Vehículo
  'n° vehículo': 'N° Vehículo',

  // Movimiento
  'movimiento': 'Movimiento',

  // Departamento
  'departamento': 'Departamento',

  // Región
  'región': 'Región',

  // Hora
  'hora transacción': 'Hora Transacción',

  // Guía de despacho
  'guía de despacho': 'Guía Despacho',

  // Rut
  'rut': 'Rut',
  'rut chofer': 'Rut Chofer',
  'rut atendedor': 'Rut Atendedor',

  // Rendimiento
  'rendimiento (kms. por litro)': 'Rendimiento (Kms. por Litro)',
  'rendimiento ($ por km.)': 'Rendimiento ($ por Km.)',

  // Nickname
  'versión': 'Versión',
  'nickname': 'Nickname'
};

exports.processExcel = async (filePath) => {
  const fileName = path.basename(filePath);
  const workbook = XLSX.readFile(filePath);
  const sheetNames = workbook.SheetNames;
  const allData = [];

  sheetNames.forEach(sheetName => {
    const sheet = workbook.Sheets[sheetName];
    const sheetData = XLSX.utils.sheet_to_json(sheet, { header: 1 });

    if (sheetData.length < 2) return;

    // Buscar la fila de headers (la que tenga varias palabras clave)
    const headersRow = sheetData.find(row => 
      row.some(cell => typeof cell === 'string' && cell.toLowerCase().includes('patente')) &&
      row.some(cell => typeof cell === 'string' && (cell.toLowerCase().includes('fecha') || cell.toLowerCase().includes('fecha transacción')))
    );

    if (!headersRow) return;

    const headerIndex = sheetData.indexOf(headersRow);
    const headers = headersRow.map(h => (h || '').toString().trim().toLowerCase());
    const bodyRows = sheetData.slice(headerIndex + 1);

    // Construir el mapeo real de columnas
    const realHeaders = headers.map(h => COLUMN_MAPPING[h] || h);

    bodyRows.forEach(row => {
      const obj = {};
      realHeaders.forEach((standardName, idx) => {
        if (standardName && row[idx] !== undefined) {
          obj[standardName] = row[idx];
        }
      });

      if (Object.keys(obj).length > 0) {
        allData.push(obj);
      }
    });
  });

  return allData;
};