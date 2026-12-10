import jwt from 'jsonwebtoken';

export function authenticate(req, res, next) {
  const header = req.headers.authorization; // "Bearer <token>"
  const token = header?.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: 'Missing token' });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: Number(payload.sub), role: payload.role };
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
}

export function requireAuthor(req, res, next) {
  if (req.user?.role !== 'AUTHOR') {
    return res.status(403).json({ error: 'Authors only' });
  }
  next();
}

export function optionalAuthenticate(req, res, next) {
  const header = req.headers.authorization;
  const token = header?.startsWith('Bearer ') ? header.slice(7) : null;

  if (token) {
    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      req.user = { id: Number(payload.sub), role: payload.role };
    } catch {
      // bad or expired token on a public route: treat as anonymous
    }
  }
  next();
}