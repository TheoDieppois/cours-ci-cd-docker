require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");
const { validerTitre } = require("./src/utils");

const app = express();
const port = process.env.PORT || 3000;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

app.use(cors());
app.use(express.json());

async function initDB() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS tasks (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        done BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log("Table tasks prete");
  } finally {
    client.release();
  }
}

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

// GET all tasks
app.get("/tasks", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM tasks ORDER BY created_at DESC");
    res.json(result.rows);
  } catch (err) {
    console.error("Erreur GET /tasks:", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

// POST create task
app.post("/tasks", async (req, res) => {
  const { title } = req.body;

  if (!validerTitre(title)) {
    return res.status(400).json({ error: "Titre invalide" });
  }

  try {
    const result = await pool.query(
      "INSERT INTO tasks (title) VALUES ($1) RETURNING *",
      [title.trim()]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("Erreur POST /tasks:", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

// PUT update task
app.put("/tasks/:id", async (req, res) => {
  const { id } = req.params;
  const { title, done } = req.body;

  if (!validerTitre(title)) {
    return res.status(400).json({ error: "Titre invalide" });
  }

  try {
    const result = await pool.query(
      "UPDATE tasks SET title = $1, done = $2 WHERE id = $3 RETURNING *",
      [title.trim(), Boolean(done), id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Tache non trouvee" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("Erreur PUT /tasks/:id:", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

// DELETE task
app.delete("/tasks/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      "DELETE FROM tasks WHERE id = $1 RETURNING *",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Tache non trouvee" });
    }

    res.json({ message: "Tache supprimee" });
  } catch (err) {
    console.error("Erreur DELETE /tasks/:id:", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

initDB().then(() => {
  app.listen(port, () => {
    console.log(`Serveur demarre sur le port ${port}`);
  });
});
