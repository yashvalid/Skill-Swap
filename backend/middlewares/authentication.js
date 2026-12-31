const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../model/user.model');
const redisClient = require('../services/redis.service');

const tokenRevocationKey = (token) => {
    const hash = crypto.createHash('sha256').update(token).digest('hex');
    return `jwt:revoked:${hash}`;
};

const extractToken = (req) => {
    const authHeader = req.headers?.authorization;
    const bearer = typeof authHeader === 'string' && authHeader.startsWith('Bearer ')
        ? authHeader.slice(7).trim()
        : null;
    return req.cookies?.token || bearer || null;
};

const revokeJwtToken = async (token) => {
    if (!token) return false;
    try {
        const decoded = jwt.decode(token);
        const nowSeconds = Math.floor(Date.now() / 1000);
        const ttl = decoded?.exp ? Math.max(1, decoded.exp - nowSeconds) : 7 * 24 * 3600;
        await redisClient.setEx(tokenRevocationKey(token), ttl, '1');
        return true;
    } catch {
        return false;
    }
};

const verifyJwtToken = async (token) => {
    if (!token) return null;
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const revoked = await redisClient.exists(tokenRevocationKey(token));
    if (revoked) return null;
    const user = await User.findById(decoded._id);
    if (!user) return null;
    return { decoded, user };
};

module.exports.extractToken = extractToken;
module.exports.revokeJwtToken = revokeJwtToken;
module.exports.verifyJwtToken = verifyJwtToken;

module.exports.authUser = async (req, res, next) => {
    try {
        const result = await verifyJwtToken(extractToken(req));
        if (!result)
            return res.status(401).json({ message: "Unauthorized" });
        req.user = result.decoded;
        next();
    } catch {
        return res.status(401).json({ message: "Unauthorized" });
    }
};

module.exports.optionalAuth = async (req, res, next) => {
    try {
        const result = await verifyJwtToken(extractToken(req));
        if (result) {
            req.user = result.decoded;
        }
    } catch {
        // Continue unauthenticated for optional endpoints
    }
    next();
};
