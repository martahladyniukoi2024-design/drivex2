import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyC5Oek-WfXuc87-3GJEmJvFvd_lkCWt_ss",
  authDomain: "carrent-45188.firebaseapp.com",
  projectId: "carrent-45188",
  storageBucket: "carrent-45188.firebasestorage.app",
  messagingSenderId: "140659662773",
  appId: "1:140659662773:web:c880e30a5acac37809c3fc",
  measurementId: "G-2K4X57EW0F"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
