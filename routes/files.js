const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const db = require('../db/database');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

const uploadDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const ALLOWED_EXTENSIONS = ['.txt', '.pdf', '.png', '.jpg', '.jpeg', '.gif', '.doc', '.docx'];
const ALLOWED_MIMES = [
  'text/plain', 'application/pdf', 'image/png', 'image/jpeg',
  'image/gif', 'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
];

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, uuidv4() + ext);
  }
});

function fileFilter(req, file, cb) {
  const ext = path.extname(file.originalname).toLowerCase();
  if (!ALLOWED_EXTENSIONS.includes(ext) || !ALLOWED_MIMES.includes(file.mimetype)) {
    return cb(new Error('Недопустимый тип файла'), false);
  }
  cb(null, true);
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 2 * 1024 * 1024 }
});

function sanitizeFilename(filename) {
  return path.basename(filename).replace(/[^a-zA-Z0-9._-]/g, '');
}

router.get('/files', requireAuth, (req, res) => {
  const files = db.prepare('SELECT * FROM files WHERE user_id = ? ORDER BY uploaded_at DESC')
    .all(req.user.id);
  res.render('files', { title: 'Файловый архив', user: req.user, files });
});

router.post('/files/upload', requireAuth, upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Файл не выбран или тип не допускается' });
  }

  db.prepare('INSERT INTO files (user_id, filename, original_name, size) VALUES (?, ?, ?, ?)')
    .run(req.user.id, req.file.filename, req.file.originalname, req.file.size);

  res.json({
    success: true,
    message: 'Файл загружен',
    file: { name: req.file.originalname }
  });
});

router.post('/files/scan', requireAuth, (req, res) => {
  const filename = sanitizeFilename(req.body.filename || '');
  if (!filename) {
    return res.status(400).json({ error: 'Некорректное имя файла' });
  }

  const fileRecord = db.prepare(
    'SELECT * FROM files WHERE filename = ? AND user_id = ?'
  ).get(filename, req.user.id);

  if (!fileRecord) {
    return res.status(404).json({ error: 'Файл не найден' });
  }

  const filePath = path.join(uploadDir, filename);
  const resolvedPath = path.resolve(filePath);
  const resolvedUploadDir = path.resolve(uploadDir);

  if (!resolvedPath.startsWith(resolvedUploadDir)) {
    return res.status(403).json({ error: 'Доступ запрещён' });
  }

  try {
    const stats = fs.statSync(resolvedPath);
    res.json({
      success: true,
      output: `Файл: ${fileRecord.original_name}\nРазмер: ${stats.size} байт\nТип: ${path.extname(filename)}`,
      scanned: filename
    });
  } catch (err) {
    res.status(404).json({ error: 'Файл не найден на диске' });
  }
});

router.get('/uploads/:filename', requireAuth, (req, res) => {
  const filename = sanitizeFilename(req.params.filename);
  const fileRecord = db.prepare(
    'SELECT * FROM files WHERE filename = ? AND user_id = ?'
  ).get(filename, req.user.id);

  if (!fileRecord) {
    return res.status(403).send('Доступ запрещён');
  }

  const filePath = path.join(uploadDir, filename);
  if (fs.existsSync(filePath)) {
    res.sendFile(filePath);
  } else {
    res.status(404).send('Файл не найден');
  }
});

module.exports = router;
