const db = require("../config/db");
const path = require("path");

exports.sendMessage = async (req, res) => {
  const { chatId } = req.params;
  const { sender_id, content, type = "text" } = req.body;
  let fileUrl =   null;

  try {
    if (req.file) {
      fileUrl = `/uploads/${req.file.filename}`;
    }

    const result = await db.query(
      "INSERT INTO messages (chat_id, sender_id, content, type, file_url) VALUES ($1, $2, $3, $4, $5) RETURNING *",
      [chatId, sender_id, content, type, fileUrl]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send("Erro ao enviar mensagem");
  }
};

exports.getHistory = async (req, res) => {
  const { chatId } = req.params;

  try {
    const result = await db.query(
      `SELECT m.*, u.name AS sender_name
       FROM messages m
       JOIN users u ON m.sender_id = u.id
       WHERE chat_id = $1
       ORDER BY m.created_at ASC`,
      [chatId]
    );

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).send("Erro ao buscar histórico");
  }
};
