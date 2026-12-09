import React, { useState, useEffect, useMemo } from 'react';
import {
  Search, PlusCircle, Heart, ShieldCheck, MapPin, BookOpen,
  Laptop, Sofa, Shirt, Sparkles, ArrowRight, X,
  CheckCircle2, ChevronLeft, Tag, MessageCircle,
  GraduationCap, Calculator, PenTool, Dumbbell, Upload, Loader2,
  LogOut, Trash2, Leaf, AlertTriangle, Send, UserCheck, Eye
} from 'lucide-react';

const getEnv = (key) => {
  try {
    if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env[key]) return import.meta.env[key];
  } catch {}
  return '';
};

const CONFIG = {
  apiBaseUrl: getEnv('VITE_API_BASE_URL').replace(/\/$/, ''),
  firebaseApiKey: getEnv('VITE_FIREBASE_API_KEY'),
  cloudinaryCloudName: getEnv('VITE_CLOUDINARY_CLOUD_NAME'),
  cloudinaryUploadPreset: getEnv('VITE_CLOUDINARY_UPLOAD_PRESET'),
};

const SUGGESTED_COLLEGES = [
  'GLA University, Mathura',
  'Sanskriti University, Chhata',
  'BSA College, Mathura',
  'Rajiv Academy for Technology & Mgmt',
  'Hindustan College of Science & Tech',
  'GL Bajaj Group of Institutions, Mathura',
  'KD Dental College & Hospital',
  'Raja Balwant Singh Engineering Technical Campus',
];

const MATHURA_LOCALITIES = [
  'All Localities',
  'Chaumuhan & NH-19',
  'Vrindavan / Chhatikara',
  'Krishna Nagar, Mathura',
  'Dampier Nagar, Mathura',
  'Bhuteshwar & Station Road',
  'Chhata',
  'Goberdhan Road',
  'Farah & NH-19 South',
  'Other Nearby Area',
];

const CATEGORIES = [
  { id: 'all', label: 'All Essentials', icon: Sparkles },
  { id: 'Books & Study Materials', label: 'Books & Study Materials', icon: BookOpen },
  { id: 'Electronics & Gadgets', label: 'Electronics & Gadgets', icon: Laptop },
  { id: 'Calculators', label: 'Calculators', icon: Calculator },
  { id: 'Stationery', label: 'Stationery', icon: PenTool },
  { id: 'Hostel Essentials', label: 'Hostel Essentials', icon: Sofa },
  { id: 'Clothing & Accessories', label: 'Clothing & Accessories', icon: Shirt },
  { id: 'Sports Equipment', label: 'Sports Equipment', icon: Dumbbell },
  { id: 'Other Student Essentials', label: 'Other Student Essentials', icon: Tag },
];

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=900&q=80';

const SAMPLE_LISTINGS = [
  { id: 'sample_1', title: 'Casio fx-991EX ClassWiz Scientific Calculator (Original)', price: 750, originalPrice: 1295, category: 'Calculators', condition: 'Like New', college: 'GLA University, Mathura', locality: 'Chaumuhan & NH-19', meetupSpot: 'Chaumuhan Gate Tea Point', description: 'Used for 2 semesters. All buttons crisp, solar & battery working 100%, comes with original slide cover.', images: ['https://images.unsplash.com/photo-1587145820266-a5951ee6f620?auto=format&fit=crop&w=900&q=80'], sellerId: 'demo_1', sellerName: 'Aarav Sharma', status: 'available', isSample: true },
  { id: 'sample_2', title: 'Data Structures & Algorithms in C++ + Gate Notes', price: 420, originalPrice: 890, category: 'Books & Study Materials', condition: 'Good', college: 'Sanskriti University, Chhata', locality: 'Chhata', meetupSpot: 'Chhata Highway Bus Stand', description: 'Clean textbook with zero torn pages plus handwritten DSA & OS revision notes.', images: ['https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=900&q=80'], sellerId: 'demo_2', sellerName: 'Priya Verma', status: 'available', isSample: true },
  { id: 'sample_3', title: 'Foldable Wooden Study Table & Rechargeable LED Lamp', price: 650, originalPrice: 1250, category: 'Hostel Essentials', condition: 'Like New', college: 'BSA College, Mathura', locality: 'Krishna Nagar, Mathura', meetupSpot: 'Krishna Nagar Main Market', description: 'Sturdy foldable bed study table with cup holder + 3-mode touch desk lamp.', images: ['https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=900&q=80'], sellerId: 'demo_3', sellerName: 'Rohan Agarwal', status: 'available', isSample: true },
  { id: 'sample_4', title: 'Mini Engineering Drafter + A2 Drawing Board Set', price: 550, originalPrice: 1100, category: 'Stationery', condition: 'Good', college: 'Hindustan College of Science & Tech', locality: 'Farah & NH-19 South', meetupSpot: 'Farah Main Crossing', description: 'Complete first-year Engineering Graphics kit with scale alignment intact.', images: ['https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?auto=format&fit=crop&w=900&q=80'], sellerId: 'demo_4', sellerName: 'Kunal Singh', status: 'pending', isSample: true },
  { id: 'sample_5', title: 'Logitech M331 Silent Wireless Mouse + Cooling Pad', price: 700, originalPrice: 1450, category: 'Electronics & Gadgets', condition: 'Like New', college: 'Rajiv Academy for Technology & Mgmt', locality: 'Vrindavan / Chhatikara', meetupSpot: 'Chhatikara Crossing Cafe', description: 'Silent click wireless mouse with USB receiver and dual-fan USB laptop stand.', images: ['https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=900&q=80'], sellerId: 'demo_5', sellerName: 'Sneha Tiwari', status: 'available', isSample: true },
  { id: 'sample_6', title: 'Yonex Carbonex Badminton Racket + Shuttle Tube', price: 800, originalPrice: 1599, category: 'Sports Equipment', condition: 'Good', college: 'GL Bajaj Group of Institutions, Mathura', locality: 'Dampier Nagar, Mathura', meetupSpot: 'Dampier Nagar Park Gate', description: 'Freshly strung racket with new grip and full cover.', images: ['https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=900&q=80'], sellerId: 'demo_6', sellerName: 'Devansh Yadav', status: 'available', isSample: true }
];

const INITIAL_NEEDS = [
  { id: 'n1', title: 'Looking for B.Tech 2nd Year Engineering Mathematics-III Book', budget: 350, college: 'GLA University, Mathura', locality: 'Chaumuhan & NH-19', studentName: 'Ananya Mishra', postedAt: '3h ago' },
  { id: 'n2', title: 'Need Scientific Calculator (fx-991ES or fx-991EX) before exams', budget: 700, college: 'BSA College, Mathura', locality: 'Krishna Nagar, Mathura', studentName: 'Harsh Vardhan', postedAt: '6h ago' },
  { id: 'n3', title: 'Searching for Electric Kettle (1.5L) for hostel room', budget: 500, college: 'Sanskriti University, Chhata', locality: 'Chhata', studentName: 'Ritika Chauhan', postedAt: '1d ago' }
];

async function firebaseSignUp(email, password) {
  const res = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=' + CONFIG.firebaseApiKey, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password, returnSecureToken: true }) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || 'Signup failed');
  return data;
}

async function firebaseSignIn(email, password) {
  const res = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=' + CONFIG.firebaseApiKey, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password, returnSecureToken: true }) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || 'Login failed');
  return data;
}

async function apiFetch(path, options = {}, token = '') {
  if (!CONFIG.apiBaseUrl) throw new Error('Backend URL not configured');
  const headers = { ...(options.headers || {}) };
  if (!(options.body instanceof FormData)) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = 'Bearer ' + token;
  const res = await fetch(CONFIG.apiBaseUrl + path, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'API error (' + res.status + ')');
  return data;
}

async function uploadProductImage(file, token) {
  if (CONFIG.cloudinaryCloudName && CONFIG.cloudinaryUploadPreset) {
    const fd = new FormData(); fd.append('file', file); fd.append('upload_preset', CONFIG.cloudinaryUploadPreset);
    const res = await fetch('https://api.cloudinary.com/v1_1/' + CONFIG.cloudinaryCloudName + '/image/upload', { method: 'POST', body: fd });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || 'Cloudinary upload failed');
    return data.secure_url;
  }
  if (CONFIG.apiBaseUrl && token) {
    const fd = new FormData(); fd.append('image', file);
    const data = await apiFetch('/api/upload', { method: 'POST', body: fd }, token);
    return data.imageUrl;
  }
  return new Promise((resolve, reject) => { const r = new FileReader(); r.onload = () => resolve(r.result); r.onerror = () => reject(new Error('Image read failed')); r.readAsDataURL(file); });
}

const BrandLogo = ({ onClick }) => (
  <button type="button" onClick={onClick} className="inline-flex items-center gap-3 text-left group cursor-pointer">
    <div className="h-11 w-11 rounded-2xl bg-[#FFF9ED] border-2 border-[#075B42] flex items-center justify-center p-1 shrink-0">
      <svg viewBox="0 0 64 64" fill="none" className="w-full h-full">
        <path d="M16 24H44L47 52H19L16 24Z" fill="#FFF9ED" stroke="#202A27" strokeWidth="2.8" />
        <path d="M16 24L12 28L15 51L19 52L16 24Z" fill="#075B42" stroke="#202A27" strokeWidth="2.5" />
        <path d="M31 8L11 16.5L31 24.5L51 16.5L31 8Z" fill="#202A27" stroke="#202A27" strokeWidth="2.4" />
        <circle cx="27" cy="36" r="2.6" fill="#202A27" />
        <path d="M35.5 36C36.5 34.5 38.5 34.5 39.5 36" stroke="#202A27" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M29.5 41.5C30.5 44.2 35.5 44.2 36.5 41.5Z" fill="#F28C28" stroke="#202A27" strokeWidth="1.8" />
      </svg>
    </div>
    <div className="flex flex-col leading-none">
      <span className="text-lg font-extrabold text-[#202A27]">Campus<span className="text-[#075B42]">Nest</span></span>
      <span className="text-[10px] font-bold text-[#202A27]/75 mt-0.5">Your Campus. Your Community.</span>
    </div>
  </button>
);

const StatusPill = ({ status }) => {
  if (status === 'sold') return <span className="px-2.5 py-1 rounded-lg text-[11px] font-extrabold bg-[#202A27] text-[#F5C84C] uppercase">Sold</span>;
  if (status === 'pending') return <span className="px-2.5 py-1 rounded-lg text-[11px] font-extrabold bg-[#F5C84C] text-[#202A27] uppercase">Pending</span>;
  return <span className="px-2.5 py-1 rounded-lg text-[11px] font-extrabold bg-[#075B42] text-white uppercase">Available</span>;
};

export default function App() {
  const [route, setRoute] = useState({ page: 'home', params: {} });
  const [token, setToken] = useState(() => localStorage.getItem('cn_token') || '');
  const [currentUser, setCurrentUser] = useState(() => { try { return JSON.parse(localStorage.getItem('cn_user') || 'null'); } catch { return null; } });
  const [listings, setListings] = useState(() => { try { const s = JSON.parse(localStorage.getItem('cn_listings_cache') || 'null'); return Array.isArray(s) && s.length ? s : SAMPLE_LISTINGS; } catch { return SAMPLE_LISTINGS; } });
  const [studentNeeds, setStudentNeeds] = useState(INITIAL_NEEDS);
  const [wishlist, setWishlist] = useState(() => { try { return JSON.parse(localStorage.getItem('cn_wishlist') || '[]'); } catch { return []; } });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedCollege, setSelectedCollege] = useState('All Colleges');
  const [selectedLocality, setSelectedLocality] = useState('All Localities');
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [toast, setToast] = useState('');
  const notify = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3500); };

  useEffect(() => {
    if (!CONFIG.apiBaseUrl) return;
    apiFetch('/api/listings').then((d) => { if (Array.isArray(d.listings) && d.listings.length) setListings(d.listings); }).catch(() => {});
  }, []);

  useEffect(() => {
    try { localStorage.setItem('cn_token', token); localStorage.setItem('cn_user', JSON.stringify(currentUser)); localStorage.setItem('cn_listings_cache', JSON.stringify(listings)); localStorage.setItem('cn_wishlist', JSON.stringify(wishlist)); } catch {}
  }, [token, currentUser, listings, wishlist]);

  const filteredListings = useMemo(() => listings.filter((i) => {
    if (selectedCategory !== 'all' && i.category !== selectedCategory) return false;
    if (selectedCollege !== 'All Colleges' && i.college !== selectedCollege) return false;
    if (selectedLocality !== 'All Localities' && i.locality !== selectedLocality) return false;
    if (searchQuery.trim() && !(i.title || '').toLowerCase().includes(searchQuery.toLowerCase()) && !(i.description || '').toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  }), [listings, selectedCategory, selectedCollege, selectedLocality, searchQuery]);

  const toggleWishlist = (id, e) => { if (e) e.stopPropagation(); setWishlist((p) => p.includes(id) ? p.filter((x) => x !== id) : [...p, id]); notify('Wishlist updated'); };

  const handleStatus = async (id, st) => {
    if (CONFIG.apiBaseUrl && token && !String(id).startsWith('sample_')) { try { await apiFetch('/api/listings/' + id + '/status', { method: 'PATCH', body: JSON.stringify({ status: st }) }, token); } catch (e) { notify(e.message); return; } }
    setListings((p) => p.map((l) => l.id === id ? { ...l, status: st } : l));
    notify('Status updated to ' + st.toUpperCase());
  };

  const activeListing = listings.find((l) => l.id === route.params?.listingId) || listings[0];

  return (
    <div className="min-h-screen bg-[#FFF9ED] text-[#202A27] flex flex-col">
      <header className="sticky top-0 z-40 bg-white/95 border-b border-[#DCEBDD]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-18 flex items-center justify-between gap-3">
          <BrandLogo onClick={() => setRoute({ page: 'home', params: {} })} />
          <div className="hidden md:flex flex-1 max-w-md relative">
            <Search className="w-4 h-4 text-[#202A27]/50 absolute left-3.5 top-3" />
            <input value={searchQuery} onChange={(e) => { setSearchQuery(e.target.value); if (route.page !== 'browse') setRoute({ page: 'browse', params: {} }); }} placeholder="Search books, calculators, hostel gear..." className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#FFF9ED] border border-[#DCEBDD] text-sm" />
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setRoute({ page: 'browse', params: {} })} className="px-3 py-2 rounded-xl text-sm font-bold hover:bg-[#FFF9ED]">Explore</button>
            <button type="button" onClick={() => currentUser ? setRoute({ page: 'sell', params: {} }) : setAuthOpen(true)} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#075B42] text-white text-sm font-bold"><PlusCircle className="w-4 h-4 text-[#F5C84C]" /> Sell Item</button>
            {currentUser ? (
              <button type="button" onClick={() => { setCurrentUser(null); setToken(''); notify('Signed out'); }} className="px-3 py-2 rounded-xl border border-[#DCEBDD] text-xs font-extrabold inline-flex items-center gap-1"><LogOut className="w-3.5 h-3.5" /> {currentUser.name.split(' ')[0]}</button>
            ) : (
              <button type="button" onClick={() => setAuthOpen(true)} className="px-4 py-2 rounded-xl bg-[#F5C84C] text-[#202A27] text-xs font-extrabold">Sign In</button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        {route.page === 'home' && (
          <div className="space-y-12">
            <section className="rounded-3xl bg-gradient-to-br from-[#FFF9ED] via-white to-[#DCEBDD]/60 border border-[#DCEBDD] p-8 sm:p-12">
              <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#075B42] text-[#FFF9ED] text-xs font-bold mb-4"><MapPin className="w-3.5 h-3.5 text-[#F5C84C]" /> Mathura & Nearby Areas • Buy • Sell • Connect</span>
              <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight">Your Campus. <span className="text-[#075B42]">Your Community.</span></h1>
              <p className="text-base text-[#202A27]/80 max-w-xl mt-4">Buy, sell, and reuse textbooks, calculators, electronics, and hostel essentials across colleges in Mathura.</p>
              <div className="flex flex-wrap gap-3 mt-6">
                <button type="button" onClick={() => setRoute({ page: 'browse', params: {} })} className="px-6 py-3.5 rounded-xl bg-[#075B42] text-white font-extrabold text-sm">Explore Marketplace</button>
                <button type="button" onClick={() => currentUser ? setRoute({ page: 'sell', params: {} }) : setAuthOpen(true)} className="px-6 py-3.5 rounded-xl bg-[#F5C84C] text-[#202A27] font-extrabold text-sm">Sell an Item</button>
              </div>
            </section>

            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-2xl font-extrabold">Nearby Student Finds</h2>
                <div className="flex flex-wrap gap-2">
                  <select value={selectedCollege} onChange={(e) => setSelectedCollege(e.target.value)} className="px-3 py-2 rounded-xl bg-white border border-[#DCEBDD] text-xs font-bold"><option value="All Colleges">All Mathura Colleges</option>{SUGGESTED_COLLEGES.map((c) => <option key={c} value={c}>{c}</option>)}</select>
                  <select value={selectedLocality} onChange={(e) => setSelectedLocality(e.target.value)} className="px-3 py-2 rounded-xl bg-white border border-[#DCEBDD] text-xs font-bold">{MATHURA_LOCALITIES.map((l) => <option key={l} value={l}>{l}</option>)}</select>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredListings.map((item) => (
                  <article key={item.id} onClick={() => setRoute({ page: 'detail', params: { listingId: item.id } })} className="bg-white rounded-2xl border border-[#DCEBDD] hover:border-[#075B42] overflow-hidden cursor-pointer flex flex-col justify-between">
                    <div>
                      <div className="relative aspect-[4/3] bg-[#DCEBDD]/30">
                        <img src={(item.images && item.images[0]) || FALLBACK_IMAGE} alt={item.title} className="w-full h-full object-cover" />
                        <div className="absolute top-3 left-3 flex gap-1.5"><StatusPill status={item.status} /><span className="px-2.5 py-1 rounded-lg text-[10px] font-extrabold bg-white/95">{item.condition}</span></div>
                        <button type="button" onClick={(e) => toggleWishlist(item.id, e)} className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/95 flex items-center justify-center"><Heart className={'w-4 h-4 ' + (wishlist.includes(item.id) ? 'fill-[#F28C28] text-[#F28C28]' : 'text-[#202A27]')} /></button>
                      </div>
                      <div className="p-4 space-y-1">
                        <p className="text-xl font-extrabold text-[#075B42]">₹{Number(item.price).toLocaleString('en-IN')}</p>
                        <h3 className="font-bold text-sm line-clamp-2">{item.title}</h3>
                        <p className="text-xs text-[#202A27]/75">{item.college} • {item.locality}</p>
                      </div>
                    </div>
                    <div className="px-4 py-3 bg-[#FFF9ED] border-t border-[#DCEBDD] flex justify-between text-xs font-extrabold text-[#075B42]"><span>{item.sellerName}</span><span>View Details →</span></div>
                  </article>
                ))}
              </div>
            </section>

            <section className="rounded-3xl bg-[#075B42] text-[#FFF9ED] p-8 flex flex-col md:flex-row items-center justify-between gap-6">
              <div><span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#064B38] text-[#F5C84C] text-xs font-extrabold mb-2"><Leaf className="w-3.5 h-3.5" /> Give It a Second Life</span><h2 className="text-2xl font-extrabold">One Student's Extra Can Be Another Student's Essential.</h2></div>
              <button type="button" onClick={() => currentUser ? setRoute({ page: 'sell', params: {} }) : setAuthOpen(true)} className="px-6 py-3 rounded-xl bg-[#F5C84C] text-[#202A27] font-extrabold text-sm shrink-0">List Unused Gear</button>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-extrabold">Student Request Board</h2>
              <div className="grid md:grid-cols-3 gap-4">
                {studentNeeds.map((n) => (<div key={n.id} className="bg-white rounded-2xl border border-[#DCEBDD] p-5 space-y-2"><span className="px-2.5 py-0.5 rounded-md bg-[#FFF9ED] border border-[#DCEBDD] text-xs font-extrabold text-[#075B42]">Budget: ₹{n.budget}</span><h3 className="font-extrabold text-sm">{n.title}</h3><p className="text-xs text-[#202A27]/70">{n.studentName} • {n.college}</p></div>))}
              </div>
            </section>
          </div>
        )}

        {route.page === 'browse' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-extrabold">Explore CampusNest ({filteredListings.length})</h1>
            <div className="flex gap-2 overflow-x-auto pb-2">{CATEGORIES.map((c) => <button key={c.id} type="button" onClick={() => setSelectedCategory(c.id)} className={'px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap ' + (selectedCategory === c.id ? 'bg-[#075B42] text-white' : 'bg-white border border-[#DCEBDD]')}>{c.label}</button>)}</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredListings.map((item) => (<article key={item.id} onClick={() => setRoute({ page: 'detail', params: { listingId: item.id } })} className="bg-white rounded-2xl border border-[#DCEBDD] overflow-hidden cursor-pointer"><img src={(item.images && item.images[0]) || FALLBACK_IMAGE} alt={item.title} className="w-full aspect-[4/3] object-cover" /><div className="p-4 space-y-1"><StatusPill status={item.status} /><p className="text-xl font-extrabold text-[#075B42] pt-1">₹{Number(item.price).toLocaleString('en-IN')}</p><h3 className="font-bold text-sm">{item.title}</h3><p className="text-xs text-[#202A27]/70">{item.college} • {item.locality}</p></div></article>))}
            </div>
          </div>
        )}

        {route.page === 'detail' && activeListing && (
          <div className="max-w-3xl mx-auto bg-white rounded-3xl border border-[#DCEBDD] p-6 sm:p-8 space-y-5">
            <button type="button" onClick={() => setRoute({ page: 'browse', params: {} })} className="text-sm font-extrabold text-[#075B42] inline-flex items-center gap-1"><ChevronLeft className="w-4 h-4" /> Back to Marketplace</button>
            <img src={(activeListing.images && activeListing.images[0]) || FALLBACK_IMAGE} alt={activeListing.title} className="w-full max-h-96 object-cover rounded-2xl" />
            <div className="flex flex-wrap items-center justify-between gap-2"><StatusPill status={activeListing.status} />{currentUser && currentUser.id === activeListing.sellerId && <div className="flex gap-1.5">{['available', 'pending', 'sold'].map((st) => <button key={st} type="button" onClick={() => handleStatus(activeListing.id, st)} className={'px-3 py-1 rounded-lg text-xs font-extrabold uppercase ' + (activeListing.status === st ? 'bg-[#075B42] text-white' : 'bg-[#FFF9ED] border border-[#DCEBDD]')}>Mark {st}</button>)}</div>}</div>
            <h1 className="text-2xl font-extrabold">{activeListing.title}</h1>
            <p className="text-3xl font-extrabold text-[#075B42]">₹{Number(activeListing.price).toLocaleString('en-IN')}</p>
            <p className="text-xs font-bold text-[#202A27]/75">{activeListing.college} • {activeListing.locality}</p>
            <p className="text-sm text-[#202A27]/85">{activeListing.description}</p>
          </div>
        )}

        {route.page === 'sell' && <SellForm token={token} currentUser={currentUser} onCreated={(created) => { setListings((p) => [created, ...p]); notify('Listing published!'); setRoute({ page: 'detail', params: { listingId: created.id } }); }} />}
      </main>

      <footer className="bg-white border-t border-[#DCEBDD] py-8 mt-12 text-center text-xs font-bold text-[#202A27]/70">CampusNest • Mathura &amp; Nearby Areas • Made for Students. Powered by Community.</footer>

      {authOpen && <AuthModal mode={authMode} setMode={setAuthMode} onClose={() => setAuthOpen(false)} onSuccess={(u, t) => { setCurrentUser(u); setToken(t); setAuthOpen(false); notify('Welcome, ' + u.name); }} />}
      {toast && <div className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-2xl bg-[#202A27] text-white text-sm font-semibold shadow-xl border-2 border-[#075B42]">{toast}</div>}
    </div>
  );
}

function SellForm({ token, currentUser, onCreated }) {
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('Books & Study Materials');
  const [condition, setCondition] = useState('Like New');
  const [college, setCollege] = useState(SUGGESTED_COLLEGES[0]);
  const [customCollege, setCustomCollege] = useState('');
  const [locality, setLocality] = useState('Krishna Nagar, Mathura');
  const [description, setDescription] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    const finalCollege = college === 'Other' ? customCollege.trim() : college;
    if (!title.trim() || !price || !finalCollege || !description.trim()) { setError('Please fill all required fields.'); return; }
    try {
      setSubmitting(true); setError('');
      const imageUrl = imageFile ? await uploadProductImage(imageFile, token) : FALLBACK_IMAGE;
      if (CONFIG.apiBaseUrl && token) {
        const res = await apiFetch('/api/listings', { method: 'POST', body: JSON.stringify({ title: title.trim(), price: Number(price), category, condition, college: finalCollege, locality, description: description.trim(), images: [imageUrl] }) }, token);
        onCreated(res.listing); return;
      }
      onCreated({ id: 'lst_' + Date.now(), title: title.trim(), price: Number(price), category, condition, college: finalCollege, locality, description: description.trim(), images: [imageUrl], sellerId: currentUser?.id || 'local', sellerName: currentUser?.name || 'Mathura Student', status: 'available' });
    } catch (err) { setError(err.message); } finally { setSubmitting(false); }
  };

  return (
    <form onSubmit={submit} className="max-w-2xl mx-auto bg-white rounded-3xl border border-[#DCEBDD] p-6 sm:p-8 space-y-4">
      <h1 className="text-2xl font-extrabold">List an Item on CampusNest</h1>
      {error && <p className="p-3 rounded-xl bg-red-50 text-red-700 text-xs font-bold">{error}</p>}
      <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Product Name *" className="w-full px-4 py-3 rounded-xl bg-[#FFF9ED] border border-[#DCEBDD] text-sm" />
      <div className="grid sm:grid-cols-2 gap-4">
        <input required type="number" min="1" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Price (₹ INR) *" className="w-full px-4 py-3 rounded-xl bg-[#FFF9ED] border border-[#DCEBDD] text-sm" />
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full px-4 py-3 rounded-xl bg-[#FFF9ED] border border-[#DCEBDD] text-sm">{CATEGORIES.filter((c) => c.id !== 'all').map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <select value={college} onChange={(e) => setCollege(e.target.value)} className="w-full px-4 py-3 rounded-xl bg-[#FFF9ED] border border-[#DCEBDD] text-xs font-bold">{SUGGESTED_COLLEGES.map((c) => <option key={c} value={c}>{c}</option>)}<option value="Other">Other (Enter College Name)</option></select>
        <select value={locality} onChange={(e) => setLocality(e.target.value)} className="w-full px-4 py-3 rounded-xl bg-[#FFF9ED] border border-[#DCEBDD] text-xs font-bold">{MATHURA_LOCALITIES.filter((l) => l !== 'All Localities').map((l) => <option key={l} value={l}>{l}</option>)}</select>
      </div>
      {college === 'Other' && <input required value={customCollege} onChange={(e) => setCustomCollege(e.target.value)} placeholder="Enter college name *" className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#075B42] text-xs font-bold" />}
      <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F5C84C] text-[#202A27] text-xs font-extrabold cursor-pointer"><Upload className="w-4 h-4" /><span>{imageFile ? imageFile.name : 'Upload Product Photo'}</span><input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} className="hidden" /></label>
      <textarea required rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description *" className="w-full px-4 py-3 rounded-xl bg-[#FFF9ED] border border-[#DCEBDD] text-sm" />
      <button type="submit" disabled={submitting} className="w-full py-3.5 rounded-xl bg-[#075B42] text-white font-extrabold text-sm">{submitting ? 'Publishing...' : 'Publish Listing'}</button>
    </form>
  );
}

function AuthModal({ mode, setMode, onClose, onSuccess }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [college, setCollege] = useState(SUGGESTED_COLLEGES[0]);
  const [locality, setLocality] = useState('Krishna Nagar, Mathura');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true); setError('');
      if (CONFIG.firebaseApiKey && CONFIG.apiBaseUrl) {
        if (mode === 'login') { const a = await firebaseSignIn(email, password); const m = await apiFetch('/api/users/me', {}, a.idToken); onSuccess(m.user, a.idToken); return; }
        const a = await firebaseSignUp(email, password); const p = await apiFetch('/api/users/profile', { method: 'POST', body: JSON.stringify({ name, email, college, locality }) }, a.idToken); onSuccess(p.user, a.idToken); return;
      }
      onSuccess({ id: 'u_' + Date.now(), name: name.trim() || email.split('@')[0], email, college, locality }, '');
    } catch (err) { setError(err.message); } finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#202A27]/60 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl border-2 border-[#075B42] max-w-md w-full p-6 space-y-4 relative">
        <button type="button" onClick={onClose} className="absolute top-4 right-4 p-1.5 rounded-xl hover:bg-[#FFF9ED]"><X className="w-5 h-5" /></button>
        <h2 className="text-xl font-extrabold">{mode === 'login' ? 'Sign In to CampusNest' : 'Create Student Account'}</h2>
        {error && <p className="p-2.5 rounded-xl bg-red-50 text-red-700 text-xs font-bold">{error}</p>}
        <form onSubmit={submit} className="space-y-3">
          {mode === 'signup' && <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name *" className="w-full px-4 py-2.5 rounded-xl bg-[#FFF9ED] border border-[#DCEBDD] text-sm" />}
          <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email Address *" className="w-full px-4 py-2.5 rounded-xl bg-[#FFF9ED] border border-[#DCEBDD] text-sm" />
          <input required type="password" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password (min 6 chars) *" className="w-full px-4 py-2.5 rounded-xl bg-[#FFF9ED] border border-[#DCEBDD] text-sm" />
          {mode === 'signup' && (<><select value={college} onChange={(e) => setCollege(e.target.value)} className="w-full px-3 py-2.5 rounded-xl bg-[#FFF9ED] border border-[#DCEBDD] text-xs font-bold">{SUGGESTED_COLLEGES.map((c) => <option key={c} value={c}>{c}</option>)}</select><select value={locality} onChange={(e) => setLocality(e.target.value)} className="w-full px-3 py-2.5 rounded-xl bg-[#FFF9ED] border border-[#DCEBDD] text-xs font-bold">{MATHURA_LOCALITIES.filter((l) => l !== 'All Localities').map((l) => <option key={l} value={l}>{l}</option>)}</select></>)}
          <button type="submit" disabled={loading} className="w-full py-3 rounded-xl bg-[#075B42] text-white font-extrabold text-sm">{loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}</button>
        </form>
        <button type="button" onClick={() => setMode(mode === 'login' ? 'signup' : 'login')} className="text-xs font-extrabold text-[#075B42] hover:underline">{mode === 'login' ? 'New student? Create an account' : 'Already registered? Sign in'}</button>
      </div>
    </div>
  );
}