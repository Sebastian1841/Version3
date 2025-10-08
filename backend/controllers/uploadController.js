const multer = require('multer');
const path = require('path');
const fs = require('fs');
const excelProcessor = require('../services/excelProcessor');

// Convierte número Excel a fecha dd-MM-YYYY
const excelDateToJSDate = (serial) => {
  const excelEpoch = new Date(1899, 11, 30);
  const days = Math.floor(serial);
  const date = new Date(excelEpoch.getTime() + days * 86400 * 1000);
  const day = ('0' + date.getDate()).slice(-2);
  const month = ('0' + (date.getMonth() + 1)).slice(-2);
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
};

// Convierte número Excel a hora HH:mm:ss
const excelTimeToJSTime = (serial) => {
  const totalSeconds = Math.round(serial * 24 * 60 * 60);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${String(hours).padStart(2,'0')}:${String(minutes).padStart(2,'0')}:${String(seconds).padStart(2,'0')}`;
};

// Normaliza nombres de campo
const normalizarKeys = (obj) => {
  const keysMap = {
    'odómetro (kms.)': 'Odómetro (Kms.)',
    'tipo de tarjeta': 'Tipo de Tarjeta',
    'producto': 'Producto',
    'tipo de vehículo': 'Tipo de Vehículo',
    'tarjeta': 'Tarjeta',
    'fecha transacción': 'Fecha Transacción',
    'hora transacción': 'Hora Transacción',
    'rendimiento': 'Rendimiento',
    'guía despacho': 'Guía Despacho'
  };
  const nuevo = {};
  for (const key in obj) {
    const normalized = keysMap[key.toLowerCase()] || key;
    nuevo[normalized] = obj[key];
  }
  return nuevo;
};

// Comunas → regiones
const comunasRegiones = require('../utils/comunasRegionesChile.json');
const obtenerRegionDesdeComuna = (comuna) => {
  if (!comuna) return '';
  const nombre = comuna.toLowerCase().trim();
  const entrada = comunasRegiones.find(c => c.comuna.toLowerCase() === nombre);
  return entrada ? entrada.region : '';
};

// Helper para crear una “firma” canónica de un objeto (claves ordenadas)
function canonicalString(obj) {
  const keys = Object.keys(obj).sort();
  const sorted = {};
  for (const k of keys) sorted[k] = obj[k];
  return JSON.stringify(sorted);
}

// Multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename:    (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`)
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (path.extname(file.originalname) !== '.xlsx') {
      return cb(new Error('Solo archivos .xlsx permitidos'));
    }
    cb(null, true);
  }
}).array('files', 10);

// POST /upload
exports.uploadFile = (req, res) => {
  upload(req, res, async (err) => {
    if (err) return res.status(400).json({ error: err.message });
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'No se subieron archivos.' });
    }

    const username = req.body.username;
    if (!username) {
      return res.status(400).json({ error: 'Se requiere username.' });
    }

    const userDbPath = path.join('data', `${username}db.json`);
    // Cargo DB existente o creo nueva
    let database = fs.existsSync(userDbPath)
      ? JSON.parse(fs.readFileSync(userDbPath, 'utf8'))
      : [];

    // Preparo un Set de firmas ya en DB
    const existingSet = new Set(database.map(r => canonicalString(r)));

    try {
      for (const file of req.files) {
        const jsonData = await excelProcessor.processExcel(file.path);
        const nombreArchivo = file.originalname.toLowerCase();
        const isMovimiento = nombreArchivo.includes('shell') || nombreArchivo.includes('movimiento');
        const origen   = isMovimiento ? 'TSE_Movimiento'      : 'Consumos_por_Patente';
        const proveedor= isMovimiento ? 'SHELL'               : 'COPEC';

        const transformed = jsonData.map(item => {
          const clean = { ...item };
          if (clean['Patente']) {
            clean['Patente'] = clean['Patente'].replace(/-/g, '');
          }
          if (isMovimiento && clean['Fecha']) {
            clean['Fecha'] = typeof clean['Fecha'] === 'number'
              ? excelDateToJSDate(clean['Fecha'])
              : clean['Fecha'].includes('/')
                ? (() => {
                    const [d,m,y] = clean['Fecha'].split('/');
                    return `${d.padStart(2,'0')}-${m.padStart(2,'0')}-${y}`;
                  })()
                : clean['Fecha'];
          }
          if (!isMovimiento) {
            if (clean['Fecha Transacción'] && !isNaN(clean['Fecha Transacción'])) {
              clean['Fecha Transacción'] = excelDateToJSDate(clean['Fecha Transacción']);
            }
            if (clean['Hora Transacción'] && !isNaN(clean['Hora Transacción'])) {
              clean['Hora Transacción'] = excelTimeToJSTime(clean['Hora Transacción']);
            }
          }
          if (!clean['Región'] && clean['Comuna']) {
            clean['Región'] = obtenerRegionDesdeComuna(clean['Comuna']);
          }
          return normalizarKeys({ origen, proveedor, ...clean });
        });

        // Filtrar solo los que no estén ya
        const uniqueNew = [];
        for (const row of transformed) {
          const sig = canonicalString(row);
          if (!existingSet.has(sig)) {
            existingSet.add(sig);
            uniqueNew.push(row);
          }
        }

        // Agrego solo los nuevos
        database.push(...uniqueNew);
      }

      // Guardar
      fs.writeFileSync(userDbPath, JSON.stringify(database, null, 2), 'utf8');
      res.status(200).json({
        message: `Datos guardados en ${username}db.json. Registros añadidos: ${database.length}`
      });
    } catch (error) {
      console.error('Error procesando archivos:', error);
      res.status(500).json({ error: error.message });
    }
  });
};

// GET /data/:filename
exports.getData = (req, res) => {
  const filename = req.params.filename;
  const filepath = path.join('data', filename);
  if (!fs.existsSync(filepath)) {
    return res.status(404).json({ error: 'Archivo no encontrado' });
  }
  res.status(200).json(JSON.parse(fs.readFileSync(filepath, 'utf8')));
};

// GET /buscar?username=&desde=&hasta=
exports.searchByDate = (req, res) => {
  const { username, desde, hasta } = req.query;
  if (!username) {
    return res.status(400).json({ error: 'Se requiere username.' });
  }
  const userDbPath = path.join('data', `${username}db.json`);
  if (!fs.existsSync(userDbPath)) {
    return res.status(404).json({ error: 'Base de datos de usuario no encontrada.' });
  }
  const all = JSON.parse(fs.readFileSync(userDbPath, 'utf8'));

  try {
    const d0 = new Date(desde.split('-').reverse().join('-'));
    const d1 = new Date(hasta.split('-').reverse().join('-'));
    const out = all.filter(item => {
      const f = item['Fecha Transacción'] || item['Fecha'];
      const dt = new Date(f.split('-').reverse().join('-'));
      return dt >= d0 && dt <= d1;
    });
    res.status(200).json(out);
  } catch (error) {
    console.error('Error en búsqueda:', error);
    res.status(500).json({ error: 'Error procesando la búsqueda' });
  }
};