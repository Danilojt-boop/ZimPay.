// Ponte base do Firebase / Firestore para o ZinPay
// Substitua os valores abaixo pelas credenciais reais do seu projeto no Firebase Console.

export const firebaseConfig = {
  apiKey: "SUA_API_KEY",
  authDomain: "SEU_PROJETO.firebaseapp.com",
  projectId: "SEU_PROJECT_ID",
  storageBucket: "SEU_PROJETO.appspot.com",
  messagingSenderId: "SEU_SENDER_ID",
  appId: "SEU_APP_ID"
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