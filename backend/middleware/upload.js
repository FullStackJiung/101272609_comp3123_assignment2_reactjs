const multer = require('multer');
const fs = require('fs');
const path = require('path');
const { randomUUID } = require('crypto');
const folder = path.join(__dirname, '../uploads');
fs.mkdirSync(folder, { recursive: true });
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 2 * 1024 * 1024 } }).single('profile_picture');
function picture(req, res, next) {
    upload(req, res, err => {
        if (err) return res.status(400).json({ message: 'Invalid upload or file exceeds 2 MB' });
        if (req.file) {
            const b = req.file.buffer;
            let ext;
            if (req.file.mimetype === 'image/jpeg' && b[0] === 255 && b[1] === 216 && b[2] === 255) ext = 'jpg';
            if (req.file.mimetype === 'image/png' && b.subarray(0,8).toString('hex') === '89504e470d0a1a0a') ext = 'png';
            if (req.file.mimetype === 'image/webp' && b.toString('ascii',0,4) === 'RIFF' && b.toString('ascii',8,12) === 'WEBP') ext = 'webp';
            if (!ext) return res.status(400).json({ message: 'Only JPEG, PNG and WebP images are allowed' });
            req.file.safeName = randomUUID() + '.' + ext;
        }
        next();
    });
}
function savePicture(file) {
    if (!file) return undefined;
    fs.writeFileSync(path.join(folder, file.safeName), file.buffer);
    return '/uploads/' + file.safeName;
}
function removePicture(url) {
    if (url) fs.rmSync(path.join(folder, path.basename(url)), { force: true });
}
module.exports = { picture, savePicture, removePicture };
