import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBiRPuMwyBUmFFGEHDfvLyw2h8NQtJ1eRo",
  authDomain: "igraduate-eddf9.firebaseapp.com",
  projectId: "igraduate-eddf9",
  storageBucket: "igraduate-eddf9.firebasestorage.app",
  messagingSenderId: "492007194332",
  appId: "1:492007194332:web:b715ce44e7a2569c22be19",
  measurementId: "G-TYF96KQM01"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const analytics = getAnalytics(app);
export const db = getFirestore(app);
