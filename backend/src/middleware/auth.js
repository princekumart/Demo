const jwt = require('jsonwebtoken');

function auth(req, res, next){
  const header = req.header('Authorization');
  if(!header) return res.status(401).json({message:'Missing auth token'});
  const token = header.replace('Bearer ', '');
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret_here');
    req.user = payload;
    next();
  } catch(err){
    return res.status(401).json({message:'Invalid token'});
  }
}

module.exports = auth;
