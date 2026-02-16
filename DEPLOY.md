# Forkast Leads – Despliegue

## Estado actual

**No hay URL desplegada.** El proyecto corre solo en local:
- Frontend: http://localhost:5173
- Backend: http://localhost:3001

## APIs requeridas

### 1. SerpAPI (rating, reviews, búsqueda de lugares)
- Registro: https://serpapi.com (plan gratuito: ~100 búsquedas/mes)
- Variable en `.env`: `SERPAPI_KEY`

### 2. OpenRouter (Gemini para chat AI)
- Registro: https://openrouter.ai
- Variable en `.env`: `OPENROUTER_API_KEY` y `VITE_OPENROUTER_API_KEY`

### 3. Apify (Instagram followers/posts)
- Registro: https://apify.com
- Variable en `.env`: `APIFY_API_TOKEN`

## Verificar que funciona

```bash
# Probar SerpAPI
curl "http://localhost:3001/api/debug/serpapi?name=Antidoto%20Cafe"
```

## Desplegar

Para exponer en internet (Railway, Render, Vercel + servidor):

1. **Railway/Render**: Conecta el repo, build `npm run build`, inicia el backend
2. El backend debe servir `dist/` en raíz y exponer `/api/*`
3. Define las variables de entorno en el panel del hosting
