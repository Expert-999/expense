// firebase-config.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
const firebaseConfig = {
  apiKey: "AIzaSyDdK_yZzMgzjsMvE0L4ndyAqaNtvX-RhkM",
  authDomain: "expense-trackeer-340db.firebaseapp.com",
  projectId: "expense-trackeer-340db",
  storageBucket: "expense-trackeer-340db.firebasestorage.app",
  messagingSenderId: "887205507218",
  appId: "1:887205507218:web:3cbc3b5d682fdf9728364b",
  measurementId: "G-NBZP1XC8KS",}

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app); // <-- MUST HAVE 'export'
