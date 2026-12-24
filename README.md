# ZinPay — Assistente Financeiro Inteligente

Aplicação web (PWA) para controle financeiro pessoal com chat inteligente, gestão de transações, compras parceladas, contas fixas, metas, orçamentos e painel administrativo com pipeline de cobrança orientado a eventos (Asaas, Mercado Pago e Stripe) + Firebase/Firestore.

## Estrutura do Projeto

zinpay/
├── index.html
├── manifest.webmanifest
├── sw.js
├── README.md
├── .gitignore
├── docs/
│   └── arquitetura-firestore.md
└── src/
    ├── styles/
    │   └── main.css
    └── js/
        ├── firebase-bridge.js
        ├── app.js
        └── pwa-lgpd.js

## Como rodar localmente

Use um servidor HTTP local (não abra direto via file://):
- VS Code: extensão Live Server
- Node.js: npx serve .
- Python: python -m http.server 8080