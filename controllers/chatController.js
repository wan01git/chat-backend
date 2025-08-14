const db = require("../config/db");

// Cliente inicia o chat
exports.startChat = async (req, res) => {
  const { name, email, phone, url } = req.body;

  try {
    // Cria ou pega cliente
    let user = await db.query("SELECT * FROM users WHERE email = $1", [email]);
    let clientId;
    let chat;

    if (user.rows.length === 0) {
      const result = await db.query(
        "INSERT INTO users (name, email, role) VALUES ($1, $2, $3) RETURNING id",
        [name, email, "client"]
      );
      clientId = result.rows[0].id;
    } else {
      clientId = user.rows[0].id;
    }
    const existingChat = await db.query(
      "SELECT * FROM chats WHERE client_id = $1 ",
      [clientId]
    );
    if (existingChat.rows.length === 0) {
      // Cria o chat
      chat = await db.query(
        "INSERT INTO chats (client_id, url, status) VALUES ($1, $2, $3) RETURNING *",
        [clientId, url, "pending"]
      );
    } else {
      chat = existingChat;
    }

    res.json(chat.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send("Erro ao iniciar chat");
  }
};

// Atendente aceita chat
exports.acceptChat = async (req, res) => {
  const chatId = req.params.chatId;
  const agentId = req.user.id;

  try {
    await db.query(
      "UPDATE chats SET agent_id = $1, status = $2 WHERE id = $3 AND status = $4",
      [agentId, "active", chatId, "pending"]
    );

    res.send("Chat aceito");
  } catch (err) {
    console.error(err);
    res.status(500).send("Erro ao aceitar chat");
  }
};

// Recusar chat (opcional: excluir ou manter como pending)
exports.rejectChat = async (req, res) => {
  const chatId = req.params.chatId;
  try {
    await db.query("UPDATE chats SET status = $1 WHERE id = $2", [
      "rejected",
      chatId,
    ]);
    res.send("Chat recusado");
  } catch (err) {
    console.error(err);
    res.status(500).send("Erro ao recusar chat");
  }
};

// Transferir chat
exports.transferChat = async (req, res) => {
  const chatId = req.params.chatId;
  const { newAgentId } = req.body;

  try {
    await db.query(
      "UPDATE chats SET agent_id = $1, status = $2 WHERE id = $3",
      [newAgentId, "transferred", chatId]
    );
    res.send("Chat transferido");
  } catch (err) {
    console.error(err);
    res.status(500).send("Erro ao transferir chat");
  }
};

// Convidar outro atendente
exports.inviteAgent = async (req, res) => {
  const chatId = req.params.chatId;
  const { invitedAgentId } = req.body;
  const inviterId = req.user.id;

  try {
    await db.query(
      "INSERT INTO chat_invites (chat_id, invited_agent_id, invited_by_id) VALUES ($1, $2, $3)",
      [chatId, invitedAgentId, inviterId]
    );
    res.send("Atendente convidado");
  } catch (err) {
    console.error(err);
    res.status(500).send("Erro ao convidar atendente");
  }
};

// Encerrar chat
exports.closeChat = async (req, res) => {
  const chatId = req.params.chatId;

  try {
    await db.query(
      "UPDATE chats SET status = $1, ended_at = NOW() WHERE id = $2",
      ["closed", chatId]
    );
    res.send("Chat encerrado");
  } catch (err) {
    console.error(err);
    res.status(500).send("Erro ao encerrar chat");
  }
};
exports.getChatMessages = async (req, res) => {
  const { chatId } = req.params;

  try {
    const result = await db.query(
      "SELECT * FROM messages WHERE chat_id = $1 ORDER BY created_at ASC",
      [chatId]
    );

    res.json(result.rows);
  } catch (error) {
    console.error("Erro ao buscar mensagens:", error);
    res.status(500).json({ error: "Erro ao buscar mensagens do chat" });
  }
};

exports.getPendingChats = async (req, res) => {
  try {
    const result = await db.query(
      "SELECT * FROM chats WHERE status = 'pending' ORDER BY started_at ASC"
    );

    res.json(result.rows);
  } catch (error) {
    console.error("Erro ao buscar fila de chats:", error);
    res.status(500).json({ error: "Erro ao buscar fila de chats" });
  }
};

exports.getActiveChats = async (req, res) => {
  try {
    const userId = req.user.id; // ID do agente autenticado (extraído do token)

    const { rows } = await db.query(
      `SELECT * FROM chats WHERE agent_id = $1 AND status = $2 ORDER BY started_at DESC`,
      [userId, "active"]
    );

    res.json(rows);
  } catch (err) {
    console.error("Erro ao buscar chats ativos:", err);
    res.status(500).json({ message: "Erro interno do servidor" });
  }
};
