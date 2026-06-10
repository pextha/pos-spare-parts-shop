const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
const crypto = require('crypto');
const config = require('../config/dotenv'); // Assuming loaded mostly, we will use mock or standard

const s3Client = new S3Client({
  region: process.env.AWS_REGION || 'us-east-1',
  // Credentials picked up from env variables by default if present
});

exports.uploadImage = async (fileBuffer, originalName, mimeType) => {
  const bucketName = process.env.AWS_S3_BUCKET_NAME || 'pos-inventory-bucket';
  const key = `products/${crypto.randomUUID()}-${originalName}`;

  const command = new PutObjectCommand({
    Bucket: bucketName,
    Key: key,
    Body: fileBuffer,
    ContentType: mimeType,
  });

  await s3Client.send(command);

  // Storage: Do not store image binary data in the database; store only the S3 URL.
  return `https://${bucketName}.s3.amazonaws.com/${key}`;
};
