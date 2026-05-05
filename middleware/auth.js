const jwt = require("jsonwebtoken");

module.exports = (req, res, next) => {
  const token = req.cookies.token;

  if (!token) return res.redirect("/");

  try {
    const data = jwt.verify(token, "MYSECRETKEY123");
    req.userID = data.userID;
    next();
  } catch (err) {
    return res.redirect("/");
  }
};
