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
    config: firebaseConfig
  };
}

export async function initFirebaseBridge() {
  const state = createBridgeState();
  const hasPlaceholder = Object.values(state.config).some((v) =>
    String(v).startsWith("SUA_") || String(v).startsWith("SEU_")
  );

  if (hasPlaceholder) {
    console.warn("[ZinPay] Credenciais do Firebase ainda não configuradas em firebase-bridge.js.");
  }

  state.ready = true;
  return state;
}
