/**
 * AWS S3 Configuration
 * Setup for file storage and retrieval
 */

import AWS from 'aws-sdk';
import dotenv from 'dotenv';

dotenv.config();

// Configure AWS SDK
AWS.config.update({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION || 'us-east-1'
});

// Create S3 instance
export const s3 = new AWS.S3();

// S3 bucket name
export const BUCKET_NAME = process.env.AWS_S3_BUCKET || 'morphix-cdr-files';

/**
 * Upload file to S3
 */
export const uploadToS3 = async (
  fileBuffer: Buffer,
  fileName: string,
  contentType: string
): Promise<string> => {
  const params = {
    Bucket: BUCKET_NAME,
    Key: fileName,
    Body: fileBuffer,
    ContentType: contentType,
    ServerSideEncryption: 'AES256' // Enable encryption at rest
  };

  try {
    const result = await s3.upload(params).promise();
    return result.Location;
  } catch (error) {
    console.error('S3 upload error:', error);
    throw new Error('Failed to upload file to S3');
  }
};

/**
 * Download file from S3
 */
export const downloadFromS3 = async (fileName: string): Promise<Buffer> => {
  const params = {
    Bucket: BUCKET_NAME,
    Key: fileName
  };

  try {
    const result = await s3.getObject(params).promise();
    return result.Body as Buffer;
  } catch (error) {
    console.error('S3 download error:', error);
    throw new Error('Failed to download file from S3');
  }
};

/**
 * Delete file from S3
 */
export const deleteFromS3 = async (fileName: string): Promise<void> => {
  const params = {
    Bucket: BUCKET_NAME,
    Key: fileName
  };

  try {
    await s3.deleteObject(params).promise();
  } catch (error) {
    console.error('S3 delete error:', error);
    throw new Error('Failed to delete file from S3');
  }
};

/**
 * Generate presigned URL for temporary access
 */
export const getPresignedUrl = (fileName: string, expiresIn: number = 3600): string => {
  const params = {
    Bucket: BUCKET_NAME,
    Key: fileName,
    Expires: expiresIn
  };

  return s3.getSignedUrl('getObject', params);
};
