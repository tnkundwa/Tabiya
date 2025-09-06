// Import the functions you need from the SDKs you need
import { initializeApp, getDatabase } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyA7DKG75eNGuKyNdRggnJitkbqxlzgTOLE",
  authDomain: "tabiya-dataset.firebaseapp.com",
  databaseURL: "https://tabiya-dataset-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "tabiya-dataset",
  storageBucket: "tabiya-dataset.firebasestorage.app",
  messagingSenderId: "35092152128",
  appId: "1:35092152128:web:f84d26349022242a9744a5"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);  

const database = getDatabase(app)

