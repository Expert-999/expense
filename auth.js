import { auth } from "./firebase-config.js";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

const authBtn = document.getElementById("authBtn");
const title = document.getElementById("title");
let isLogin = true;

window.toggleMode = () => {
  isLogin = !isLogin;
  title.innerText = isLogin ? "Login" : "Sign Up";
  authBtn.innerText = isLogin ? "Login" : "Sign Up";
};

authBtn.addEventListener("click", async () => {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  if (!email || !password) {
    alert("Please enter both email and password.");
    return;
  }

  authBtn.disabled = true;
  authBtn.innerText = "Connecting...";

  try {
    if (isLogin) {
      await signInWithEmailAndPassword(auth, email, password);
      console.log("Logged in!");
    } else {
      await createUserWithEmailAndPassword(auth, email, password);
      console.log("Account created!");
    }

    // THIS IS THE REDIRECT LINE
    // Changed from dashboard.html to index.html
    window.location.href = "index.html"; 

  } catch (error) {
    console.error("Backend Error:", error.code);
    alert(error.message);
    
    authBtn.disabled = false;
    authBtn.innerText = isLogin ? "Login" : "Sign Up";
  }
});