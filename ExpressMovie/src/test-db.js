import { pool } from "./db.js";

async function testConnection() {
  try {
    const result = await pool.query("SELECT NOW()");
    console.log("PostgreSQL connecté !");
    console.log("Horodatage :", result.rows[0].now);
  } catch (err) {
    console.error("Erreur de connexion PostgreSQL :", err.message);
  } finally {
    pool.end();
  }
}

testConnection();
