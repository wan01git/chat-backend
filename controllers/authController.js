const db = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { secret } = require("../middlewares/auth");

exports.login = async (req, res) => {
  const { email, password } = req.body;
  const result = await db.query("SELECT * FROM users WHERE email = $1", [
    email,
  ]);
  const user = result.rows[0];
  if (!user) return res.status(401).send("Usuário não encontrado");

  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(401).send("Senha incorreta");

  const token = jwt.sign({ id: user.id, role: user.role }, secret);
  res.json({ token, user });
};

exports.register = async (req, res) => {
  const { name, email, password, role } = req.body;
  const hashed = await bcrypt.hash(password, 10);
  await db.query(
    "INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4)",
    [name, email, hashed, role]
  );
  res.send("Registrado");
};
