import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBQWOdvXIwRrd81PtHYqyt6DhL-lkCD808",
  authDomain: "o-chinguun-portfolio.firebaseapp.com",
  projectId: "o-chinguun-portfolio",
  storageBucket: "o-chinguun-portfolio.firebasestorage.app",
  messagingSenderId: "961109922779",
  appId: "1:961109922779:web:45cbc592fc3af23fe9cdfe",
  measurementId: "G-H3FLK90PR2",
};

export const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
