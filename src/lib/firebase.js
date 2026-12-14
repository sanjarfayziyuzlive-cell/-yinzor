import { initializeApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';
import { getAuth, signInAnonymously } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyDSRj8Y5EpfYyWJ-3QukyT971cIfXkuemo",
  authDomain: "oyinzor-28605.firebaseapp.com",
  databaseURL: "https://oyinzor-28605-default-rtdb.firebaseio.com",
  projectId: "oyinzor-28605",
  storageBucket: "oyinzor-28605.firebasestorage.app",
  messagingSenderId: "116661460214",
  appId: "1:116661460214:web:2078006fe5301ec33060d7"
};

const app = initializeApp(firebaseConfig);

export const db = getDatabase(app);
export const auth = getAuth(app);

export function loginGuest() {
  return signInAnonymously(auth);
}
