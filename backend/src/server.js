import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import {
  initDatabase,
  seedDatabase,
  addAirQualityRecord,
  getRecommendationsByAqi,
  getPlants,
  getRecyclingGuides,
  createUser,
  getUserById,
  createEcoAction,
  getUserProgress,
  getAirQualityRecords
} from './db.js';
import { getAirQuality } from './airQualityService.js';

dotenv.config();
initDatabase();
seedDatabase();

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontedPath = path.join(__dirname, '../../frontend');
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(frontedPath));

function validateText(value, field, min = 2) {
  if (!value || typeof value !== 'string' || value.trim().length < min) {
    return `${field} debe tener mínimo ${min} caracteres.`;
  }
  return null;
}

app.get('/api/health', (req, res) => {
  res.json({ ok: true, project: 'AirSense API', version: '1.1.0', database: 'JSON local' });
});

app.get('/api/air/:city', async (req, res) => {
  try {
    const data = await getAirQuality(req.params.city);
    addAirQualityRecord(data);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'No se pudo obtener la calidad del aire.' });
  }
});

app.get('/api/recommendations/:aqi', (req, res) => {
  const aqi = Number(req.params.aqi);
  if (Number.isNaN(aqi)) return res.status(400).json({ error: 'AQI inválido.' });
  res.json(getRecommendationsByAqi(aqi));
});

app.get('/api/plants', (req, res) => {
  res.json(getPlants());
});

app.get('/api/recycling', (req, res) => {
  res.json(getRecyclingGuides());
});

app.post('/api/users', (req, res) => {
  const { name, email, city = 'Santiago' } = req.body;
  const nameError = validateText(name, 'Nombre');
  const cityError = validateText(city, 'Ciudad');
  if (nameError || cityError) return res.status(400).json({ error: nameError || cityError });

  try {
    const user = createUser({ name, email, city });
    res.status(201).json(user);
  } catch (error) {
    res.status(409).json({ error: 'No se pudo crear el usuario. Quizás el correo ya existe.' });
  }
});

app.post('/api/actions', (req, res) => {
  const { userId, action, category, points = 10, co2Saved = 0 } = req.body;
  if (!userId || Number.isNaN(Number(userId))) return res.status(400).json({ error: 'userId inválido.' });

  const actionError = validateText(action, 'Acción', 3);
  const categoryError = validateText(category, 'Categoría', 3);
  if (actionError || categoryError) return res.status(400).json({ error: actionError || categoryError });

  const user = getUserById(userId);
  if (!user) return res.status(404).json({ error: 'Usuario no encontrado.' });

  const newAction = createEcoAction({ userId, action, category, points, co2Saved });
  res.status(201).json(newAction);
});

app.get('/api/users/:id/progress', (req, res) => {
  const progress = getUserProgress(req.params.id);
  if (!progress) return res.status(404).json({ error: 'Usuario no encontrado.' });
  res.json(progress);
});

app.get('/api/records', (req, res) => {
  res.json(getAirQualityRecords());
});

app.get("/", (req, res) => {
  res.sendFile(path.join(frontedPath, 'index.html'));
});

app.use("/api", (req, res) => {
  res.status(404).json({ error: 'Ruta de API no encontrada.' });
});

app.use((req, res) => {
  res.sendFile(path.join(frontedPath, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`AirSense API corriendo en http://localhost:${PORT}`);
});
