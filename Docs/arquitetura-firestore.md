# Arquitetura Firestore — ZinPay

## Coleções principais

- `users/{userId}`: perfil, preferências, consentimento LGPD e status do plano.
- `users/{userId}/transactions/{txId}`: lançamentos financeiros (entradas, saídas, parcelas e recorrências).
- `users/{userId}/budgets/{budgetId}`: limites por categoria com alertas em 80% e 100%.
- `webhookEvents/{eventId}`: registro idempotente de eventos (Asaas, Mercado Pago e Stripe).
- `auditLogs/{logId}`: trilha de auditoria append-only.

## Estados de assinatura

- `active` → `past_due` (carência) → `suspended` (após job de expiração).

## Regras essenciais

- Isolamento por `userId` em coleções privadas do usuário.
- Escrita de webhooks e transições de cobrança apenas por backend/funções confiáveis.
- Rotas de autenticação, billing e webhooks não devem ser cacheadas no Service Worker.