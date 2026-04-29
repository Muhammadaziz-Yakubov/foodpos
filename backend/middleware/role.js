const role = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Avtorizatsiya xatosi' });
    }
    
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        message: 'Sizda bu amalni bajarish uchun ruxsat yo\'q' 
      });
    }
    next();
  };
};

module.exports = role;
