import { initDatabase, seedDatabase } from './db.js';

initDatabase();

const wasSeeded = seedDatabase();

if (wasSeeded) {
  console.log('Base de datos JSON inicializada con datos de ejemplo.');
} else {
  console.log('La base de datos ya tiene datos. No se insertaron duplicados.');
}
