# Web (Angular) — MSAL + Chamada à API
Este exemplo mostra como configurar MSAL no Angular para solicitar o escopo da API
e anexar o token automaticamente nas chamadas para `http://localhost:3333/api/v1/*`.

## Passos
1. Crie um projeto Angular real com `ng new web`, instale:
   ```bash
   npm i @azure/msal-browser @azure/msal-angular
   ```
2. Adapte o conteúdo de `src/app/app.config.ts` e `src/app/kpis.component.ts` (deste exemplo) no seu projeto.
3. Configure `tenantId`, `clientId` e `apiScope`.
4. Rode `ng serve` e use o componente `KpisComponent` na sua app.
