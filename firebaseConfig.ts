// Replace with your own Firebase config
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyB_YvqiD0-d4utOSZOXKJdsiuAjoYFPzfg",
  authDomain: "meal-bridge-42f7c.firebaseapp.com",
  projectId: "meal-bridge-42f7c",
  storageBucket: "meal-bridge-42f7c.appspot.com",
  messagingSenderId: "437420910554",
  appId: "1:437420910554:web:86d09bfd0a0d1c755082e3",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);