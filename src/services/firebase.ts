import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
    apiKey: "AIzaSyBUG_Q7XyIpXFYXXBbU2kBmEokrlDpZvco",
    authDomain: "aalam-studio.firebaseapp.com",
    projectId: "aalam-studio",
    storageBucket: "aalam-studio.firebasestorage.app",
    messagingSenderId: "620122966710",
    appId: "1:620122966710:web:c0123c1436e831932db417",
    measurementId: "G-NNVMNVHWL4"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const analytics = getAnalytics(app);

// Export services for use in the app
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
