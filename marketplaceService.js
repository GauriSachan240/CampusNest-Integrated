import { db, firebaseReady } from '../config/firebase.js';
import { cloudinary, cloudinaryReady } from '../config/cloudinary.js';

const APPROVED_COLLEGE_DOMAINS = [
  '.ac.in',
  '.edu.in',
  '.edu',
  'gla.ac.in',
  'sanskriti.edu.in',
];

export function isApprovedCollegeEmail(email = '') {
  const normalized = String(email).toLowerCase().trim();
  return APPROVED_COLLEGE_DOMAINS.some((domain) => normalized.endsWith(domain));
}

export function ensureFirestore() {
  if (!firebaseReady || !db) {
    const err = new Error('Cloud Firestore is not configured on the backend server.');
    err.status = 503;
    throw err;
  }
  return db;
}

export function toPublicSellerProfile(userDoc) {
  return {
    id: userDoc.id,
    name: userDoc.name || 'Mathura Student',
    college: userDoc.college || 'Mathura Local College',
    course: userDoc.course || 'Student Member',
    locality: userDoc.locality || 'Mathura',
    verificationStatus: userDoc.verificationStatus || 'pending_review',
    verificationMethod: userDoc.verificationMethod || 'Student Member',
    createdAt: userDoc.createdAt || null,
  };
}

export async function uploadBufferToCloudinary(file) {
  if (!cloudinaryReady) {
    const err = new Error('Cloudinary is not configured on the backend server.');
    err.status = 503;
    throw err;
  }
  const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
  if (!allowedMimeTypes.includes(file.mimetype)) {
    const err = new Error('Only JPG, PNG, and WebP images are allowed.');
    err.status = 400;
    throw err;
  }

  const dataUri = 'data:' + file.mimetype + ';base64,' + file.buffer.toString('base64');
  const result = await cloudinary.uploader.upload(dataUri, {
    folder: 'campusnest_listings',
    resource_type: 'image',
  });

  return {
    imageUrl: result.secure_url,
    publicId: result.public_id,
  };
}