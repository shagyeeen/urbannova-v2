import { initializeApp, getApps } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { getAnalytics, isSupported } from "firebase/analytics";

const firebaseConfig = {
    apiKey: "AIzaSyCnpbNVOeaFDJNZ8M3MkP0xX0OeToswijE",
    authDomain: "urban-nova-14440.firebaseapp.com",
    projectId: "urban-nova-14440",
    storageBucket: "urban-nova-14440.firebasestorage.app",
    messagingSenderId: "50802390350",
    appId: "1:50802390350:web:4da9a04dde7241c9451a1f",
    measurementId: "G-YHVL778YS2"
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

// Analytics is only supported in browser environments
const analytics = typeof window !== "undefined" ? isSupported().then(yes => yes ? getAnalytics(app) : null) : null;

export { auth, googleProvider, signInWithPopup, analytics };
