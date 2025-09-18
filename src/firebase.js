// src/firebase.js
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// ✅ Your Firebase project configuration
const firebaseConfig = {
  apiKey: "AIzaSyDi45ycmm8-80AikgJjc46eW-YF4a5iqJc",
  authDomain: "portable-medical-records.firebaseapp.com",
  projectId: "portable-medical-records",
  storageBucket: "portable-medical-records.appspot.com",
  messagingSenderId: "1065404376393",
  appId: "1:1065404376393:web:656eb346ad870315076698",
  measurementId: "G-RDT4X1EKCY",
};

// Initialize Firebase once and export the services
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
