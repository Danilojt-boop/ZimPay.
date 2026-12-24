import { initFirebaseBridge } from "./firebase-bridge.js";
import { registerServiceWorker, exportUserDataJSON } from "./pwa-lgpd.js";

const STORAGE_KEY = "zinpay_state_v1";

const initialState = {
  transactions: [],
  history: [],
  budgets: []
};

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(initialState);
    return { ...structuredClone(initialState), ...JSON.parse(raw) };
  } catch {
    return structuredClone(initialState);
  }
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function addTransaction(state, item) {
  const next = structuredClone(state);
  next.history.push(structuredClone(state.transactions));
  next.transactions.unshift({
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    createdAt: new Date().toISOString(),
    ...item
  });
  saveState(next);
  return next;
}

export function undoLastTransaction(state) {
  if (!state.history.length) return state;
  const next = structuredClone(state);
  next.transactions = next.history.pop();
  saveState(next);
  return next;
}

export async function bootZinPay(onUserChange) {
  const bridge = await initFirebaseBridge((user) => {
    if (window.ZinPay) {
      window.ZinPay.bridge.user = user;
    }
    if (typeof onUserChange === "function") {
      onUserChange(user);
    }
  });

  await registerServiceWorker();
  const state = loadState();

  window.ZinPay = {
    bridge,
    state,
    addTransaction: (item) => {
      window.ZinPay.state = addTransaction(window.ZinPay.state, item);
      return window.ZinPay.state;
    },
    undo: () => {
      window.ZinPay.state = undoLastTransaction(window.ZinPay.state);
      return window.ZinPay.state;
    },
    exportLGPD: () => exportUserDataJSON(window.ZinPay.state)
  };

  if (typeof onUserChange === "function") {
    onUserChange(bridge.user ?? null);
  }

  return window.ZinPay;
}
