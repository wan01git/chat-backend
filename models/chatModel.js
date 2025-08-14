const pool = require("../config/db");

const createChat = async (clienteId) => {
  const res = await pool.query(
    "INSERT INTO chats (cliente_id, status) VALUES ($1, $2) RETURNING *",
    [clienteId, "pendente"]
  );
  return res.rows[0];
};

const aceitarChat = async (chatId, atendenteId) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const res = await client.query(
      "SELECT * FROM chats WHERE id = $1 FOR UPDATE",
      [chatId]
    );
    const chat = res.rows[0];
    if (chat.status !== "pendente") {
      throw new Error("Chat já foi aceito.");
    }
    const updateRes = await client.query(
      "UPDATE chats SET status = $1, atendente_id = $2, data_aceite = NOW() WHERE id = $3 RETURNING *",
      ["aceito", atendenteId, chatId]
    );
    await client.query("COMMIT");
    return updateRes.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

module.exports = {
  createChat,
  aceitarChat,
};
