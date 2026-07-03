// Script para crear (o actualizar) el usuario de acceso al sistema.
// Uso: node src/scripts/crearUsuario.js usuario contraseña "Nombre visible"

require('dotenv').config();
const bcrypt = require('bcryptjs');
const pool = require('../db/pool');

async function main() {
  const [, , username, password, nombre] = process.argv;

  if (!username || !password) {
    console.log('Uso: node src/scripts/crearUsuario.js <usuario> <contraseña> ["Nombre"]');
    process.exit(1);
  }

  const hash = await bcrypt.hash(password, 10);

  await pool.query(
    `INSERT INTO usuarios (username, password_hash, nombre)
     VALUES ($1, $2, $3)
     ON CONFLICT (username) DO UPDATE SET password_hash = $2, nombre = $3`,
    [username, hash, nombre || username]
  );

  console.log(`Usuario "${username}" creado/actualizado correctamente.`);
  await pool.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
