// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

const firebaseConfig = {
  apiKey: "AIzaSyBeeeXK0H4PF9cWUYq_LFmhcIBgigak3Jk",
  authDomain: "ridr-b5ed3.firebaseapp.com",
  projectId: "ridr-b5ed3",
  storageBucket: "ridr-b5ed3.firebasestorage.app",
  messagingSenderId: "753643369893",
  appId: "1:753643369893:web:f1d8540df796f383daa44c",
  measurementId: "G-58D18M621C"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
export const auth = getAuth(app); 

export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });