import { v2 as cloudinary } from 'cloudinary';

const PLACEHOLDER = 'https://placehold.co/400x250?text=CNIC';

// file ka memory buffer Cloudinary ko bhejta hai aur uska URL wapas deta hai
export function uploadImage(buffer, folder) {
  return new Promise((resolve, reject) => {
    if (!process.env.CLOUDINARY_CLOUD_NAME) {
      console.warn('Cloudinary is not configured, using a placeholder image');
      return resolve(PLACEHOLDER);
    }
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });
    const stream = cloudinary.uploader.upload_stream({ folder, resource_type: 'image' }, (err, result) =>
      err ? reject(err) : resolve(result.secure_url)
    );
    stream.end(buffer);
  });
}