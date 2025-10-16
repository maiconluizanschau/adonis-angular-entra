# Adonis + Angular + Microsoft Entra ID (JWT via JWKS)
Pacote de exemplo contendo:
- **api-adonis**: API Node com validação de JWT RS256 via JWKS (Entra ID) e rota protegida `/api/v1/kpis`.
- **web-angular**: exemplo de configuração MSAL no Angular e componente que chama `/kpis`.

## Estrutura
```
adonis-angular-entra-example/
├─ api-adonis/
│  ├─ bin/server.js           # inicialização simples (node:http)
│  ├─ index.js                # servidor e middlewares (JWT + CORS + rota /kpis)
│  ├─ package.json
│  └─ README.md
└─ web-angular/
   ├─ src/app/app.config.ts   # MSAL (Angular) + ProtectedResourceMap
   ├─ src/app/kpis.component.ts
   ├─ package.json
   └─ README.md
```

## Como rodar
1) **API**
- Configure variáveis de ambiente (ou crie `.env`) com `TENANT_ID`, `API_AUDIENCE_1`, `API_AUDIENCE_2`, `PORT=3333`, `CORS_ORIGINS=http://localhost:4200`.
- `cd api-adonis && npm i && npm run dev`

2) **Angular**
- Use um projeto Angular real e copie os arquivos de `web-angular/src/app/*`.
- Instale MSAL e rode `ng serve`.

3) **Teste**  
- Autentique-se pela SPA e clique para chamar `/kpis`, ou use `curl` com um token válido:
  ```bash
  curl -H "Authorization: Bearer <TOKEN>" http://localhost:3333/api/v1/kpis
  ```

> Observação: O diretório `api-adonis` aqui é **auto-contido** (não é a estrutura completa do AdonisJS),
mas demonstra toda a integração de JWT + JWKS + CORS. Em produção, gere o projeto com `npm create adonis@latest`
e mova os trechos de autenticação/autorização para os middlewares/rotas do Adonis.
