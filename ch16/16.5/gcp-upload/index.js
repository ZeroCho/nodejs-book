const { Storage } = require('@google-cloud/storage');
const { pipeline } = require('node:stream/promises');
const storage = new Storage();
const sharp = require('sharp');

exports.resizeAndUpload = async (data, context) => {
  const { bucket, name } = data;
  if (name.startsWith('thumb/')) return;
  const ext = name.split('.').at(-1);
  const requiredFormat = ext === 'jpg' ? 'jpeg' : ext; // sharp에서는 jpg 대신 jpeg사용합니다
  console.log('name', name, 'ext', ext);

  const file = storage.bucket(bucket).file(name);
  const readStream = file.createReadStream();

  const thumbnailName = `thumb/${name.replace(/^original\//, '')}`;
  const newFile = storage.bucket(bucket).file(thumbnailName);
  const writeStream = newFile.createWriteStream();

  await pipeline(readStream, sharp().resize(200, 200, { fit: 'inside' }).toFormat(requiredFormat), writeStream);
  return thumbnailName;
};
