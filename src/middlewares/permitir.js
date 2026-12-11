const permitir = (...roles) => (req, res, next) => {
  if (!req.usuario) {
    return res.status(401).json({ error: "Token requerido" });
  }
  const rol = String(req.usuario.rol).toUpperCase();
  const permitidos = roles.map((r) => String(r).toUpperCase());
  if (!permitidos.includes(rol)) {
    return res.status(403).json({ error: "No tienes permiso" });
  }
  next();
};

export default permitir;
