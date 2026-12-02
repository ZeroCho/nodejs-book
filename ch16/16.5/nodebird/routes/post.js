const express = require('express');
const multer = require('multer');
const fs = require('fs');
const { Storage } = require('@google-cloud/storage');

const { afterUploadImage, uploadPost } = require('../controllers/post');
const { isLoggedIn } = require('../middlewares');

const router = express.Router();

try {
  fs.readdirSync('uploads');
} catch (error) {
  console.error('uploads 폴더가 없어 uploads 폴더를 생성합니다.');
  fs.mkdirSync('uploads');
}

const storage = new Storage({
    projectId: 'node-deploy-358509',
    keyFilename: 'node-deploy-358509-a2917cd5849c.json',
});
const bucket = storage.bucket('nodebird3');
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

async function saveImage(req, res, next) {
  if (!req.file) return res.sendStatus(400);
  const filename = `original/${Date.now()}_${req.file.originalname}`;
  const file = bucket.file(filename);
  try {
    await file.save(req.file.buffer, { contentType: req.file.mimetype });
    req.file.filename = filename;
    req.file.path = file.publicUrl();
    req.file.thumbnailUrl = bucket.file(filename.replace(/^original\//, 'thumb/')).publicUrl();
    next();
  } catch (error) {
    next(error);
  }
}

// POST /post/img
router.post('/img', isLoggedIn, upload.single('img'), saveImage, afterUploadImage);

// POST /post
const upload2 = multer();
router.post('/', isLoggedIn, upload2.none(), uploadPost);

module.exports = router;
