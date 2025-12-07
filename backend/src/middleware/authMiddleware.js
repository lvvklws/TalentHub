const jwt = require('jsonwebtoken');

const SECRET_KEY = process.env.JWT_SECRET || "super-secret-key";

module.exports = (req, res, next) => {
  if (req.method === "OPTIONS") {
    return next();
  }

  try {
    const token = req.headers.authorization.split(' ')[1]; 
    if (!token) {
      return res.status(403).json({ message: "Пользователь не авторизован" });
    }

    const decodedData = jwt.verify(token, SECRET_KEY);
    req.user = decodedData; 
    next();
  } catch (e) {
    console.log(e);
    return res.status(403).json({ message: "Пользователь не авторизован" });
  }
};