# API (AdonisJS-like) + Entra ID — Exemplo
Este exemplo expõe `/api/v1/kpis` protegido por JWT do Microsoft Entra ID.
Para simplificar, usamos um servidor Node autônomo com validação de JWT por JWKS.
Em um projeto real, inicialize com `npm create adonis@latest` e integre os middlewares.

## Requisitos
- Node 18+
- Tenant do Entra ID com a API exposta (escopo `api.read` e/ou app role `Api.Read`)

## Configuração
1. Crie um `.env` (ou exporte env vars) com:
   ```env
   PORT=3333
   TENANT_ID=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
   API_AUDIENCE_1=api://yyyyyyyy-yyyy-yyyy-yyyy-yyyyyyyyyyyy
   API_AUDIENCE_2=yyyyyyyy-yyyy-yyyy-yyyy-yyyyyyyyyyyy
   CORS_ORIGINS=http://localhost:4200
   ```
2. Instale dependências e rode:
   ```bash
   npm i
   npm run dev
   ```
3. Teste:
   ```bash
   curl -H "Authorization: Bearer <TOKEN>" http://localhost:3333/api/v1/kpis
   ```
