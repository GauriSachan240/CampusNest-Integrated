import { ensureFirestore } from '../services/marketplaceService.js';
import { firebaseReady, db } from '../config/firebase.js';

export async function getAllListings(req, res, next) {
  try {
    if (!firebaseReady || !db) {
      return res.json({ listings: [], note: 'Firestore not configured yet.' });
    }

    const { q = '', category = 'all', college = 'All Colleges', locality = 'All Localities', condition = 'All', maxPrice = '' } = req.query;
    const snap = await db.collection('listings').orderBy('createdAtMs', 'desc').limit(120).get();
    let items = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

    if (category && category !== 'all') items = items.filter((i) => i.category === category);
    if (college && college !== 'All Colleges') items = items.filter((i) => i.college === college);
    if (locality && locality !== 'All Localities') items = items.filter((i) => i.locality === locality);
    if (condition && condition !== 'All') items = items.filter((i) => i.condition === condition);
    if (maxPrice && !Number.isNaN(Number(maxPrice))) items = items.filter((i) => Number(i.price) <= Number(maxPrice));
    if (q && String(q).trim()) {
      const term = String(q).toLowerCase().trim();
      items = items.filter((i) =>
        (i.title || '').toLowerCase().includes(term) ||
        (i.description || '').toLowerCase().includes(term) ||
        (i.college || '').toLowerCase().includes(term) ||
        (i.locality || '').toLowerCase().includes(term)
      );
    }

    return res.json({ listings: items });
  } catch (err) {
    return next(err);
  }
}

export async function getListingById(req, res, next) {
  try {
    const firestore = ensureFirestore();
    const snap = await firestore.collection('listings').doc(req.params.id).get();
    if (!snap.exists) return res.status(404).json({ message: 'Listing not found.' });
    return res.json({ listing: { id: snap.id, ...snap.data() } });
  } catch (err) {
    return next(err);
  }
}

export async function createListing(req, res, next) {
  try {
    const firestore = ensureFirestore();
    const { title, price, originalPrice, category, condition, college, locality, meetupSpot, description, images } = req.body;
    if (!title || !String(title).trim() || !price || Number(price) <= 0 || !college || !description) {
      return res.status(400).json({ message: 'Title, valid price, college, and description are required.' });
    }

    const userSnap = await firestore.collection('users').doc(req.user.uid).get();
    const userData = userSnap.exists ? userSnap.data() : {};

    const newListing = {
      title: String(title).trim(),
      price: Number(price),
      originalPrice: originalPrice ? Number(originalPrice) : null,
      category: String(category || 'Other Student Essentials'),
      condition: String(condition || 'Good'),
      college: String(college).trim(),
      locality: String(locality || 'Mathura'),
      meetupSpot: String(meetupSpot || '').trim(),
      description: String(description).trim(),
      images: Array.isArray(images) ? images : [],
      sellerId: req.user.uid,
      sellerName: userData.name || req.user.email.split('@')[0],
      sellerVerificationStatus: userData.verificationStatus || 'pending_review',
      status: 'available',
      isSample: false,
      createdAt: 'Just now',
      createdAtMs: Date.now(),
    };

    const ref = await firestore.collection('listings').add(newListing);
    return res.status(201).json({ listing: { id: ref.id, ...newListing } });
  } catch (err) {
    return next(err);
  }
}

export async function updateListing(req, res, next) {
  try {
    const firestore = ensureFirestore();
    const ref = firestore.collection('listings').doc(req.params.id);
    const snap = await ref.get();
    if (!snap.exists) return res.status(404).json({ message: 'Listing not found.' });
    if (snap.data().sellerId !== req.user.uid) return res.status(403).json({ message: 'You can only edit your own listings.' });

    const allowedFields = ['title', 'price', 'originalPrice', 'category', 'condition', 'college', 'locality', 'meetupSpot', 'description', 'images', 'status'];
    const updates = { updatedAtMs: Date.now() };
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) updates[key] = key === 'price' ? Number(req.body[key]) : req.body[key];
    }

    await ref.update(updates);
    const updatedSnap = await ref.get();
    return res.json({ listing: { id: updatedSnap.id, ...updatedSnap.data() } });
  } catch (err) {
    return next(err);
  }
}

export async function updateListingStatus(req, res, next) {
  try {
    const firestore = ensureFirestore();
    const { status } = req.body;
    if (!['available', 'pending', 'sold'].includes(status)) {
      return res.status(400).json({ message: 'Status must be available, pending, or sold.' });
    }

    const ref = firestore.collection('listings').doc(req.params.id);
    const snap = await ref.get();
    if (!snap.exists) return res.status(404).json({ message: 'Listing not found.' });
    if (snap.data().sellerId !== req.user.uid) return res.status(403).json({ message: 'Only the seller can update this listing status.' });

    await ref.update({ status, updatedAtMs: Date.now() });
    return res.json({ id: snap.id, status });
  } catch (err) {
    return next(err);
  }
}

export async function deleteListing(req, res, next) {
  try {
    const firestore = ensureFirestore();
    const ref = firestore.collection('listings').doc(req.params.id);
    const snap = await ref.get();
    if (!snap.exists) return res.status(404).json({ message: 'Listing not found.' });
    if (snap.data().sellerId !== req.user.uid) return res.status(403).json({ message: 'Only the seller can delete this listing.' });

    await ref.delete();
    return res.json({ deleted: true, id: req.params.id });
  } catch (err) {
    return next(err);
  }
}

export async function reportListing(req, res, next) {
  try {
    const firestore = ensureFirestore();
    const { reason, details = '' } = req.body;
    if (!reason || !String(reason).trim()) return res.status(400).json({ message: 'Please provide a reason for reporting.' });

    const listingSnap = await firestore.collection('listings').doc(req.params.id).get();
    if (!listingSnap.exists) return res.status(404).json({ message: 'Listing not found.' });

    const report = {
      listingId: req.params.id,
      listingTitle: listingSnap.data().title || '',
      reporterId: req.user.uid,
      reason: String(reason).trim(),
      details: String(details).trim(),
      status: 'open',
      createdAtMs: Date.now(),
    };

    const ref = await firestore.collection('reports').add(report);
    return res.status(201).json({ report: { id: ref.id, ...report } });
  } catch (err) {
    return next(err);
  }
}