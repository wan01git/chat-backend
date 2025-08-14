function isAgent(req, res, next) {
  if (req.user.role !== "agent") {
    return res
      .status(403)
      .json({ error: "Acesso permitido apenas para agentes" });
  }
  next();
}

module.exports = isAgent;
