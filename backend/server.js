
const morgan = require('morgan');
const fs = require('fs');
const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config();

const userRoutes = require('./routes/userRoutes');
const employeeRoutes = require('./routes/employeeRoutes');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const app = express();

const logPath = path.join(__dirname, 'logs');

if (!fs.existsSync(logPath)) {
    fs.mkdirSync(logPath);
}

const logStream = fs.createWriteStream(
    path.join(logPath, 'app.log'),
    { flags: 'a' }
);

app.use(morgan('combined', { stream: logStream }));


app.use(express.json());

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(require('cors')({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const loginLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 5,
    message: {
        message: 'Too many requests. Try again later.'
    }
});

app.use('/api/v1/user', loginLimiter);

app.use('/api/v1/user', userRoutes);
app.use('/api/v1/emp', employeeRoutes);

app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'ok'
    });
});

app.use((req, res) => {
    res.status(404).json({
        message: 'Route not found'
    });
});

app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400) {
        return res.status(400).json({
            message: 'Invalid JSON'
        });
    }

    res.status(err.status || 500).json({ message: err.status ? err.message : 'Server error' });
});

mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log('MongoDB connected');
    })
    .catch((err) => {
        console.log(err);
    });

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
