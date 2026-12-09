import { ensureFirestore } from '../services/marketplaceService.js';

export async function getFavorites(req, res, next) {
  try {
    const db = ensureFirestore();
    const snap = await db.collection('favorites').doc(req.user.uid).get();
    const listingIds = snap.exists ? snap.data().listingIds || [] : [];
    return res.json({ favorites: listingIds });
  } catch (err) {
    return next(err);
  }
}

export async function toggleFavorite(req, res, next) {
  try {
    const db = ensureFirestore();
    const { listingId } = req.body;
    if (!listingId) return res.status(400).json({ message: 'listingId is required.' });

    const ref = db.collection('favorites').doc(req.user.uid);
    const snap = await ref.get();
    const current = snap.exists ? snap.data().listingIds || [] : [];
    const exists = current.includes(listingId);
    const updated = exists ? current.filter((id) => id !== listingId) : [...current, listingId];

    await ref.set({ listingIds: updated, updatedAtMs: Date.now() }, { merge: true });
    return res.json({ favorites: updated, saved: !exists });
  } catch (err) {
    return next(err);
  }
}

export async function createEnquiry(req, res, next) {
  try {
    const db = ensureFirestore();
    const { listingId, offeredPrice, meetupSpot = '', note = '' } = req.body;
    if (!listingId) return res.status(400).json({ message: 'listingId is required.' });

    const listingSnap = await db.collection('listings').doc(listingId).get();
    if (!listingSnap.exists) return res.status(404).json({ message: 'Listing not found.' });
    const listing = listingSnap.data();
    if (listing.sellerId === req.user.uid) return res.status(400).json({ message: 'You cannot send an enquiry on your own listing.' });

    const buyerSnap = await db.collection('users').doc(req.user.uid).get();
    const buyerName = buyerSnap.exists ? buyerSnap.data().name : req.user.email.split('@')[0];

    const enquiry = {
      listingId,
      listingTitle: listing.title,
      sellerId: listing.sellerId,
      buyerId: req.user.uid,
      buyerName,
      offeredPrice: offeredPrice ? Number(offeredPrice) : Number(listing.price),
      meetupSpot: String(meetupSpot).trim(),
      note: String(note).trim(),
      status: 'pending',
      createdAtMs: Date.now(),
    };

    const ref = await db.collection('enquiries').add(enquiry);
    return res.status(201).json({ enquiry: { id: ref.id, ...enquiry } });
  } catch (err) {
    return next(err);
  }
}

export async function getMyEnquiries(req, res, next) {
  try {
    const db = ensureFirestore();
    const [buyerSnap, sellerSnap] = await Promise.all([
      db.collection('enquiries').where('buyerId', '==', req.user.uid).get(),
      db.collection('enquiries').where('sellerId', '==', req.user.uid).get(),
    ]);

    const sent = buyerSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
    const received = sellerSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
    return res.json({ sent, received });
  } catch (err) {
    return next(err);
  }
}

export async function respondToEnquiry(req, res, next) {
  try {
    const db = ensureFirestore();
    const { status } = req.body;
    if (!['accepted', 'rejected'].includes(status)) return res.status(400).json({ message: 'Status must be accepted or rejected.' });

    const ref = db.collection('enquiries').doc(req.params.id);
    const snap = await ref.get();
    if (!snap.exists) return res.status(404).json({ message: 'Enquiry not found.' });
    if (snap.data().sellerId !== req.user.uid) return res.status(403).json({ message: 'Only the seller can respond to this enquiry.' });

    await ref.update({ status, updatedAtMs: Date.now() });
    if (status === 'accepted' && snap.data().listingId) {
      await db.collection('listings').doc(snap.data().listingId).update({ status: 'pending', updatedAtMs: Date.now() }).catch(() => {});
    }
    return res.json({ id: snap.id, status });
  } catch (err) {
    return next(err);
  }
}