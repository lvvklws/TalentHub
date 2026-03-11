const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Убедимся, что папка uploads существует
const uploadDir = 'uploads';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
  console.log('Папка uploads создана');
}

// Базовая конфигурация storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir); 
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    // Сохраняем оригинальное расширение файла
    const ext = path.extname(file.originalname);
    cb(null, uniqueSuffix + ext);
  }
});

// Фильтр только для изображений
const imageFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp|svg/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb(new Error('Только изображения разрешены! (jpeg, jpg, png, gif, webp, svg)'));
  }
};

// Фильтр для любых файлов (для релизов)
const anyFileFilter = (req, file, cb) => {
  // Разрешаем любые файлы до 100MB
  cb(null, true);
};

// Создаем разные middleware
const upload = {
  // Для изображений (аватарки, иконки проектов, обложки)
  images: multer({ 
    storage: storage,
    fileFilter: imageFilter,
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB лимит
  }),
  
  // Для любых файлов (релизы)
  releases: multer({ 
    storage: storage,
    fileFilter: anyFileFilter,
    limits: { fileSize: 100 * 1024 * 1024 } // 100MB лимит
  }),
  
  // Для вложений в посты (изображения + документы)
  attachments: multer({ 
    storage: storage,
    fileFilter: anyFileFilter,
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB лимит
  })
};

module.exports = upload;