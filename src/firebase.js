// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";




// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyARmgrwUdjiMP7OY8dl9oLm_mn_5_2PANs",
  authDomain: "novaai-web.firebaseapp.com",
  projectId: "novaai-web",
  storageBucket: "novaai-web.firebasestorage.app",
  messagingSenderId: "1093122800766",
  appId: "1:1093122800766:web:d40f29be97900bc2adec2f",
  measurementId: "G-F0N53HZEQ3",
};

// Firebase initialize
const app = initializeApp(firebaseConfig);

// Firestore database
export const db = getFirestore(app);

// Authentication
export const auth = getAuth(app);


