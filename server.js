const express = require("express");
const http = require("http");
const cors = require("cors");
const socketIo = require("socket.io");
const { Server } = require("socket.io");

const app = express();
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));

app.use("/auth", require("./routes/authRoutes"));
app.use("/status", (req, res) =>
  res.json({
    service: "API ChatOnline",
    status: "ok",
    versao: "v0.0.1",
  })
);
app.use("/chat", require("./routes/chatRoutes"));

// Criar servidor HTTP
const server = http.createServer(app);

// Criar servidor WebSocket
const io = new Server(server, {
  cors: {
    origin: "*", // permitir todas origens (ajuste conforme segurança)
    methods: ["GET", "POST"],
  },
});

// Evento de conexão
io.on("connection", (socket) => {
  console.log("Novo cliente conectado:", socket.id);

  // Recebe mensagem do cliente
  socket.on("sendMessage", (message) => {
    console.log("Mensagem recebida:", message);

    // Emite a mensagem para todos os clientes
    io.emit("receiveMessage", message);
  });

  // Quando desconectar
  socket.on("disconnect", () => {
    console.log("Cliente desconectou:", socket.id);
  });
});

// API teste
app.get("/", (req, res) => {
  res.send("Servidor rodando com WebSocket!");
});

// Iniciar servidor
server.listen(3000, () => {
  console.log("Servidor rodando na porta 3000");
});
