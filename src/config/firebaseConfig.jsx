// src/config/firebaseConfig.js

import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: 'AIzaSyCvLbTUDK-fb4TtUZQmcLqoU08IUdE9vJg',
  authDomain: 'objecttracker-a4bf7.firebaseapp.com',
  projectId: 'objecttracker-a4bf7',
  storageBucket: 'objecttracker-a4bf7.appspot.com',
  messagingSenderId: '620106043051',
  appId: '1:620106043051:android:30266eda683598a8d23ee1',
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export Firebase services
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { app, auth, db, storage };