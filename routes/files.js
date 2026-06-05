const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { exec } = require('child_process');
const db = require('../db/database');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

const uploadDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// VULN-010: Небезопасная загрузка файлов — нет проверки типа и расширения
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // VULN-010: Path traversal — используем оригинальное имя без санитизации
    cb(null, file.originalname);
  }
});

const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

router.get('/files', requireAuth, (req, res) => {
  const files = db.prepare('SELECT * FROM files WHERE user_id = ? ORDER BY uploaded_at DESC')
    .all(req.user.id);
  res.render('files', { title: 'Файловый архив', user: req.user, files });
});

router.post('/files/upload', requireAuth, upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Файл не выбран' });
  }

  db.prepare('INSERT INTO files (user_id, filename, original_name, size) VALUES (?, ?, ?, ?)')
    .run(req.user.id, req.file.filename, req.file.originalname, req.file.size);

  res.json({
    success: true,
    message: 'Файл загружен',
    file: {
      name: req.file.originalname,
      path: `/uploads/${req.file.filename}`
    }
  });
});

// VULN-011: Command Injection — пользовательский ввод в shell-команду
router.post('/files/scan', requireAuth, (req, res) => {
  const { filename } = req.body;
  const filePath = path.join(uploadDir, filename);

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: 'Файл не найден' });
  }

  // Опасно: filename попадает в shell
  const command = process.platform === 'win32'
    ? `powershell -Command "(Get-Item '${filePath}').Length"`
    : `file '${filePath}'`;

  exec(command, (error, stdout, stderr) => {
    res.json({
      success: !error,
      output: stdout || stderr,
      scanned: filename
    });
  });
});

router.get('/uploads/:filename', (req, res) => {
  const filePath = path.join(uploadDir, req.params.filename);
  if (fs.existsSync(filePath)) {
    res.sendFile(filePath);
  } else {
    res.status(404).send('Файл не найден');
  }
});

module.exports = router;
