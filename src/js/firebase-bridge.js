import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

export const firebaseConfig = {
  apiKey: "AIzaSyC3--D2BA2lztEPd3zbTYy0qI_VpI-IQ3Y",
  authDomain: "zinpay-7c40d.firebaseapp.com",
  projectId: "zinpay-7c40d",
  storageBucket: "zinpay-7c40d.firebasestorage.app",
  messagingSenderId: "783491377185",
  appId: "1:783491377185:web:0934ec5c4686ff89419b60",
  measurementId: "G-20MW0K4D9K"
};

export function createBridgeState() {
  return {
    ready: false,
    user: null,
    app: null,
    auth: null,
    db: null,
    config: firebaseConfig
  };
}

export async function initFirebaseBridge(onUserChange) {
  const state = createBridgeState();
  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const db = getFirestore(app);

  state.app = app;
  state.auth = auth;
  state.db = db;
  state.ready = true;

  onAuthStateChanged(auth, (user) => {
    state.user = user;
    if (typeof onUserChange === "function") {
      onUserChange(user);
    }
  });

  return state;
}
