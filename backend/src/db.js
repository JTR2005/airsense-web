import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const databaseDir = path.join(__dirname, '..', 'database');
const defaultPath = path.join(databaseDir, 'airsense.json');
const dbPath = process.env.DB_PATH || defaultPath;

const initialData = {
  users: [],
  airQualityRecords: [],
  recommendations: [],
  plants: [],
  recyclingGuides: [],
  ecoActions: [],
  counters: {
    users: 1,
    airQualityRecords: 1,
    recommendations: 1,
    plants: 1,
    recyclingGuides: 1,
    ecoActions: 1
  }
};

function ensureDatabaseFile() {
  if (!fs.existsSync(databaseDir)) {
    fs.mkdirSync(databaseDir, { recursive: true });
  }

  if (!fs.existsSync(dbPath)) {
    fs.writeFileSync(dbPath, JSON.stringify(initialData, null, 2), 'utf-8');
  }
}

function readDatabase() {
  ensureDatabaseFile();
  const rawData = fs.readFileSync(dbPath, 'utf-8');
  return JSON.parse(rawData);
}

function writeDatabase(data) {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2), 'utf-8');
}

function now() {
  return new Date().toISOString();
}

export function initDatabase() {
  ensureDatabaseFile();
}

export function resetDatabase() {
  writeDatabase(structuredClone(initialData));
}

export function seedDatabase() {
  const data = readDatabase();

  if (data.recommendations.length > 0) {
    return false;
  }

  addRecommendation(0, 50, 'Aire limpio', 'Buen momento para ventilar tu hogar y realizar actividad física al aire libre.', 'wind');
  addRecommendation(51, 100, 'Aire regular', 'Evita ejercicio intenso prolongado y ventila con precaución.', 'alert');
  addRecommendation(101, 150, 'Atención a grupos sensibles', 'Niños, adultos mayores y personas asmáticas deberían reducir exposición exterior.', 'heart');
  addRecommendation(151, 500, 'Alerta ambiental', 'Mantente en interiores, usa mascarilla si sales y cierra ventanas expuestas.', 'shield');

  addPlant('Sansevieria', 'Ayuda a mejorar el aire interior y requiere poco mantenimiento.', 'Fácil', 'Luz indirecta', 'Cada 10 a 14 días');
  addPlant('Pothos', 'Planta resistente que aporta frescura visual al espacio.', 'Fácil', 'Media sombra', 'Cada 7 días');
  addPlant('Palma Areca', 'Aumenta la humedad ambiental y decora espacios interiores.', 'Media', 'Luz brillante indirecta', 'Cada 5 a 7 días');
  addPlant('Lirio de paz', 'Ideal para interiores, con floración decorativa.', 'Media', 'Sombra parcial', 'Cada 5 días');

  addRecyclingGuide('Plástico', 'Botellas, envases y tapas limpias.', ['Lava el envase', 'Sécalo', 'Aplástalo si es posible', 'Deposítalo en contenedor amarillo'], 'recycle');
  addRecyclingGuide('Papel y cartón', 'Hojas, cajas y bolsas de papel sin grasa.', ['Retira restos de comida', 'Dobla el cartón', 'Evita papeles mojados', 'Deposítalo en punto limpio'], 'file');
  addRecyclingGuide('Vidrio', 'Botellas y frascos sin tapa.', ['Retira tapas', 'Enjuaga el vidrio', 'No mezcles con cerámica', 'Deposítalo en contenedor verde'], 'bottle');
  addRecyclingGuide('Orgánico', 'Cáscaras, restos vegetales y residuos compostables.', ['Separa restos vegetales', 'Evita carnes y aceites', 'Usa compostera', 'Revuelve semanalmente'], 'leaf');

  return true;
}

function getNextId(data, collectionName) {
  const id = data.counters[collectionName];
  data.counters[collectionName] += 1;
  return id;
}

export function addAirQualityRecord(record) {
  const data = readDatabase();
  const newRecord = {
    id: getNextId(data, 'airQualityRecords'),
    city: record.city,
    aqi: record.aqi,
    status: record.status,
    main_pollutant: record.mainPollutant,
    temperature: record.temperature,
    humidity: record.humidity,
    source: record.source || 'simulated',
    created_at: now()
  };
  data.airQualityRecords.push(newRecord);
  writeDatabase(data);
  return newRecord;
}

export function getRecommendationsByAqi(aqi) {
  const data = readDatabase();
  return data.recommendations
    .filter((item) => aqi >= item.min_aqi && aqi <= item.max_aqi)
    .sort((a, b) => a.id - b.id)
    .map(({ id, title, message, icon }) => ({ id, title, message, icon }));
}

export function getPlants() {
  const data = readDatabase();
  return [...data.plants].sort((a, b) => a.id - b.id);
}

export function getRecyclingGuides() {
  const data = readDatabase();
  return [...data.recyclingGuides].sort((a, b) => a.id - b.id);
}

export function createUser({ name, email, city }) {
  const data = readDatabase();
  const normalizedEmail = email?.trim() || null;

  if (normalizedEmail && data.users.some((user) => user.email === normalizedEmail)) {
    throw new Error('EMAIL_EXISTS');
  }

  const user = {
    id: getNextId(data, 'users'),
    name: name.trim(),
    email: normalizedEmail,
    city: city.trim(),
    created_at: now()
  };

  data.users.push(user);
  writeDatabase(data);
  return user;
}

export function getUserById(id) {
  const data = readDatabase();
  return data.users.find((user) => user.id === Number(id)) || null;
}

export function createEcoAction({ userId, action, category, points, co2Saved }) {
  const data = readDatabase();
  const user = data.users.find((item) => item.id === Number(userId));
  if (!user) {
    return null;
  }

  const ecoAction = {
    id: getNextId(data, 'ecoActions'),
    user_id: Number(userId),
    action: action.trim(),
    category: category.trim(),
    points: Number(points),
    co2_saved: Number(co2Saved),
    created_at: now()
  };

  data.ecoActions.push(ecoAction);
  writeDatabase(data);
  return ecoAction;
}

export function getUserProgress(userId) {
  const data = readDatabase();
  const user = data.users.find((item) => item.id === Number(userId));
  if (!user) {
    return null;
  }

  const userActions = data.ecoActions
    .filter((item) => item.user_id === Number(userId))
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

  const stats = userActions.reduce(
    (acc, item) => ({
      total_actions: acc.total_actions + 1,
      total_points: acc.total_points + Number(item.points),
      total_co2_saved: acc.total_co2_saved + Number(item.co2_saved)
    }),
    { total_actions: 0, total_points: 0, total_co2_saved: 0 }
  );

  return {
    user: {
      id: user.id,
      name: user.name,
      city: user.city,
      created_at: user.created_at
    },
    stats,
    actions: userActions.slice(0, 10)
  };
}

export function getAirQualityRecords() {
  const data = readDatabase();
  return [...data.airQualityRecords]
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 20);
}

function addRecommendation(minAqi, maxAqi, title, message, icon) {
  const data = readDatabase();
  data.recommendations.push({
    id: getNextId(data, 'recommendations'),
    min_aqi: minAqi,
    max_aqi: maxAqi,
    title,
    message,
    icon
  });
  writeDatabase(data);
}

function addPlant(name, benefit, careLevel, light, waterFrequency) {
  const data = readDatabase();
  data.plants.push({
    id: getNextId(data, 'plants'),
    name,
    benefit,
    care_level: careLevel,
    light,
    water_frequency: waterFrequency
  });
  writeDatabase(data);
}

function addRecyclingGuide(material, description, steps, icon) {
  const data = readDatabase();
  data.recyclingGuides.push({
    id: getNextId(data, 'recyclingGuides'),
    material,
    description,
    steps,
    icon
  });
  writeDatabase(data);
}
