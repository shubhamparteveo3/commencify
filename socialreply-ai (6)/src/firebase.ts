import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

// PASTE YOUR FIREBASE CONFIG HERE
// You can get this from Firebase Console -> Project Settings -> General -> Your Apps
const firebaseConfig: any = {
  apiKey: "AIzaSyA5hCj7aLQZDiCWSnkmzUHuMEVh6qYXq6U",
  authDomain: "social-reply-ai-58bca.firebaseapp.com",
  projectId: "social-reply-ai-58bca",
  storageBucket: "social-reply-ai-58bca.firebasestorage.app",
  messagingSenderId: "506714853432",
  appId: "1:506714853432:web:ccf08d4c0fd68c55ee96cd"
};

// Initialize Firebase only if config is present
let db = null;
let app = null;

try {
  if (firebaseConfig.apiKey) {
    app = initializeApp(firebaseConfig);
    db = getFirestore(app);
    console.log("Firebase Client Initialized");
  } else {
    console.log("Firebase config missing - Running in Demo Mode");
  }
} catch (error) {
  console.error("Firebase Initialization Error:", error);
}

export { db };