const jwt = require('jsonwebtoken');

const auth = (req, res, next) => {
    const token = req.headers.authorization;

    if (!token || !token.startsWith('Bearer ')) {
        return res.status(401).json({
            message: 'No token'
        });
    }

    try {
        const decoded = jwt.verify(
            token.split(' ')[1],
            process.env.JWT_SECRET
        );

        req.userId = decoded.userId;
        next();
    } catch (error) {
        res.status(401).json({
            message: 'Invalid token'
        });
    }
};

module.exports = auth;
