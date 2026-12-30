const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { onSchedule } = require("firebase-functions/v2/scheduler");
const { initializeApp } = require("firebase-admin/app");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");

if (!globalThis.__zinpayAppInitialized) {
  initializeApp();
  globalThis.__zinpayAppInitialized = true;
}

const db = getFirestore();
const FREE_TX_LIMIT = 30;

const ALLOWED_ORIGINS = [
  "https://danilojt-boop.github.io"
  // Se estiver testando no seu notebook, pode descomentar as linhas abaixo:
  // "http://localhost:5173",
  // "http://127.0.0.1:5500"
];

function hasActivePaidPlan(sub) {
  if (!sub) return false;
  const plan = sub.plan;
  const isPaidTier = plan === "basic" || plan === "medium" || plan === "pro";
  if (!isPaidTier || sub.status !== "active") return false;
  if (!sub.expiresAt) return false;
  const expMs = Date.parse(sub.expiresAt);
  return !Number.isNaN(expMs) && expMs > Date.now();
}

exports.createTransaction = onCall(
  {
    region: "us-central1",
    cors: ALLOWED_ORIGINS
  },
  async (request) => {
    const uid = request.auth?.uid;
    if (!uid) {
      throw new HttpsError("unauthenticated", "Faça login para registrar lançamentos.");
    }

    const data = request.data || {};
    const type = data.type === "income" ? "income" : data.type === "expense" ? "expense" : null;
    const amount = Number(data.amount);
    const category = String(data.category || "Outros").trim().slice(0, 40);
    const description = String(data.description || "").trim().slice(0, 120);

    if (!type || !Number.isFinite(amount) || amount <= 0 || amount > 100000000 || !description) {
      throw new HttpsError("invalid-argument", "Dados de lançamento inválidos.");
    }

    const subSnap = await db.doc(`users/${uid}/profile/subscription`).get();
    const isPaid = hasActivePaidPlan(subSnap.exists ? subSnap.data() : null);

    if (!isPaid) {
      const txSnap = await db.collection(`users/${uid}/transactions`).limit(FREE_TX_LIMIT).get();
      if (txSnap.size >= FREE_TX_LIMIT) {
        throw new HttpsError(
          "resource-exhausted",
          `Limite do Plano Free (${FREE_TX_LIMIT} lançamentos) atingido. Assine o Básico ou Médio via Pix.`
        );
      }
    }

    const txRef = await db.collection(`users/${uid}/transactions`).add({
      type,
      category,
      amount,
      description,
      createdAt: FieldValue.serverTimestamp()
    });

    return { id: txRef.id, ok: true };
  }
);

exports.expireSubscriptions = onSchedule(
  { region: "us-central1", schedule: "every 24 hours" },
  async () => {
    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();
    const snap = await db
      .collection("admin_subscriptions")
      .where("status", "==", "active")
      .get();

    const batch = db.batch();
    let updates = 0;

    snap.forEach((docSnap) => {
      const sub = docSnap.data();
      if (!sub.expiresAt) return;
      const expMs = Date.parse(sub.expiresAt);
      if (!Number.isNaN(expMs) && expMs <= nowMs) {
        const uid = docSnap.id;
        const expiredPatch = {
          plan: "free",
          previousPlan: sub.plan || "basic",
          status: "expired",
          expiredAt: nowIso
        };
        batch.set(db.doc(`users/${uid}/profile/subscription`), expiredPatch, { merge: true });
        batch.set(db.doc(`admin_subscriptions/${uid}`), expiredPatch, { merge: true });
        updates++;
      }
    });

    if (updates > 0) {
      await batch.commit();
    }
  }
);
