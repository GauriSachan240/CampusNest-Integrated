import { Router } from 'express';
import multer from 'multer';
import { requireAuth } from '../middleware/authMiddleware.js';
import { getMyProfile, upsertMyProfile, getPublicSellerProfile } from '../controllers/userController.js';
import { getAllListings, getListingById, createListing, updateListing, updateListingStatus, deleteListing, reportListing } from '../controllers/listingController.js';
import { getFavorites, toggleFavorite, createEnquiry, getMyEnquiries, respondToEnquiry } from '../controllers/engagementController.js';
import { uploadBufferToCloudinary } from '../services/marketplaceService.js';

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

router.get('/auth/me', requireAuth, getMyProfile);
router.post('/auth/profile', requireAuth, upsertMyProfile);

router.get('/users/me', requireAuth, getMyProfile);
router.post('/users/profile', requireAuth, upsertMyProfile);
router.get('/users/:id', getPublicSellerProfile);

router.get('/listings', getAllListings);
router.get('/listings/:id', getListingById);
router.post('/listings', requireAuth, createListing);
router.put('/listings/:id', requireAuth, updateListing);
router.patch('/listings/:id/status', requireAuth, updateListingStatus);
router.delete('/listings/:id', requireAuth, deleteListing);
router.post('/listings/:id/report', requireAuth, reportListing);

router.post('/upload', requireAuth, upload.single('image'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No image file provided.' });
    const uploaded = await uploadBufferToCloudinary(req.file);
    return res.status(201).json(uploaded);
  } catch (err) {
    return next(err);
  }
});

router.get('/favorites', requireAuth, getFavorites);
router.post('/favorites/toggle', requireAuth, toggleFavorite);

router.get('/enquiries', requireAuth, getMyEnquiries);
router.post('/enquiries', requireAuth, createEnquiry);
router.patch('/enquiries/:id/respond', requireAuth, respondToEnquiry);

export default router;