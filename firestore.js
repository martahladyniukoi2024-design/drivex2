import {
  collection, doc, getDocs, addDoc,
  updateDoc, query, where, orderBy, serverTimestamp, setDoc,
} from 'firebase/firestore';
import { db } from './config';

export async function saveUserProfile(uid, data) {
  await setDoc(doc(db, 'users', uid), { ...data, createdAt: serverTimestamp() }, { merge: true });
}

export async function getCars() {
  const snap = await getDocs(collection(db, 'cars'));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function seedCars(cars) {
  const existing = await getCars();
  if (existing.length > 0) return;
  for (const car of cars) {
    const { id, ...carData } = car;
    await addDoc(collection(db, 'cars'), {
      ...carData,
      available: true,
      createdAt: serverTimestamp()
    });
  }
}

export async function updateCarAvailability(carId, available) {
  await updateDoc(doc(db, 'cars', carId), { available });
}

// Перевіряє які авто зайняті на вказаний період
export async function getBookedCarIds(startDate, endDate) {
  const q = query(
    collection(db, 'bookings'),
    where('status', '==', 'active')
  );
  const snap = await getDocs(q);
  const bookedIds = new Set();
  snap.docs.forEach(d => {
    const b = d.data();
    // Перевірка перетину дат
    if (b.startDate <= endDate && b.endDate >= startDate) {
      bookedIds.add(b.carId);
    }
  });
  return bookedIds;
}

export async function createBooking(data) {
  const ref = await addDoc(collection(db, 'bookings'), {
    ...data, status: 'active', createdAt: serverTimestamp(),
  });
  try {
    await updateCarAvailability(data.carId, false);
  } catch (e) {
    console.warn('Could not update car availability:', e);
  }
  return ref.id;
}

export async function getUserBookings(uid) {
  const q = query(collection(db, 'bookings'), where('userId', '==', uid), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function cancelBooking(bookingId, carId) {
  await updateDoc(doc(db, 'bookings', bookingId), { status: 'cancelled' });
  await updateCarAvailability(carId, true);
}
