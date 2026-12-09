import {
  ensureFirestore,
  isApprovedCollegeEmail,
  toPublicSellerProfile,
} from '../services/marketplaceService.js';

export async function getMyProfile(req, res, next) {
  try {
    const db = ensureFirestore();
    const userRef = db.collection('users').doc(req.user.uid);
    const snap = await userRef.get();

    if (!snap.exists) {
      const verified = isApprovedCollegeEmail(req.user.email);
      const initialProfile = {
        id: req.user.uid,
        name: req.user.email.split('@')[0] || 'Mathura Student',
        email: req.user.email,
        college: 'Mathura Area Student',
        course: 'Student Member',
        locality: 'Krishna Nagar, Mathura',
        verificationStatus: verified ? 'verified' : 'pending_review',
        verificationMethod: verified ? 'College Domain Verified' : 'Awaiting Moderator Approval',
        role: 'student',
        createdAt: new Date().toISOString(),
      };
      await userRef.set(initialProfile);
      return res.json({ user: initialProfile });
    }

    return res.json({ user: { id: snap.id, ...snap.data() } });
  } catch (err) {
    return next(err);
  }
}

export async function upsertMyProfile(req, res, next) {
  try {
    const db = ensureFirestore();
    const { name, college, course, locality, idNote } = req.body;

    if (!name || !String(name).trim() || !college || !String(college).trim()) {
      return res.status(400).json({ message: 'Full name and college name are required.' });
    }

    const verified = isApprovedCollegeEmail(req.user.email);
    const profile = {
      id: req.user.uid,
      name: String(name).trim(),
      email: req.user.email,
      college: String(college).trim(),
      course: String(course || 'Student Member').trim(),
      locality: String(locality || 'Krishna Nagar, Mathura').trim(),
      verificationStatus: verified ? 'verified' : 'pending_review',
      verificationMethod: verified
        ? 'College Domain Verified'
        : idNote && String(idNote).trim()
        ? 'ID Submitted (' + String(idNote).trim() + ')'
        : 'Awaiting Moderator Approval',
      role: 'student',
      updatedAt: new Date().toISOString(),
    };

    await db.collection('users').doc(req.user.uid).set(profile, { merge: true });
    return res.status(201).json({ user: profile });
  } catch (err) {
    return next(err);
  }
}

export async function getPublicSellerProfile(req, res, next) {
  try {
    const db = ensureFirestore();
    const userSnap = await db.collection('users').doc(req.params.id).get();
    if (!userSnap.exists) {
      return res.status(404).json({ message: 'Student profile not found.' });
    }

    const listingsSnap = await db
      .collection('listings')
      .where('sellerId', '==', req.params.id)
      .get();

    const listings = listingsSnap.docs.map((d) => ({ id: d.id, ...d.data() }));

    return res.json({
      seller: toPublicSellerProfile({ id: userSnap.id, ...userSnap.data() }),
      listings,
    });
  } catch (err) {
    return next(err);
  }
}