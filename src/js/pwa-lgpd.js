// Registro de PWA (Service Worker) e utilitários de LGPD (DSAR)

export function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) {
    return Promise.resolve(null);
  }

  return navigator.serviceWorker
    .register("./sw.js")
    .then((registration) => registration)
    .catch((err) => {
      console.warn("[ZinPay] Falha ao registrar o Service Worker:", err);
      return null;
    });
}

export function exportUserDataJSON(payload, filename = "zinpay-dados-lgpd.json") {
  const data = {
    exportedAt: new Date().toISOString(),
    standard: "LGPD-DSAR",
    payload
  };

  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json"
  });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
}
