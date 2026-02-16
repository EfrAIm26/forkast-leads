# Forkast Leads – Despliegue y datos de Google

## ⚠️ Estado actual

**No hay URL desplegada.** El proyecto corre solo en local:
- Frontend: http://localhost:5173
- Backend: http://localhost:3001

## Rating y reseñas de Google (datos correctos)

Los datos de **rating** y **reviews** deben venir de Google. Hay dos opciones:

### Opción A: Google Places API (New) – recomendada

1. Entra a: https://console.developers.google.com/apis/api/places.googleapis.com/overview?project=253486191036  
2. Haz clic en **"Habilitar"**  
3. Espera 1–2 minutos  
4. Reinicia el backend  

### Opción B: SerpAPI (fallback)

Si Places API no está habilitada o falla:

1. Regístrate en https://serpapi.com (plan gratuito: ~100 búsquedas/mes)  
2. Añade en tu `.env`:
   ```env
   SERPAPI_KEY=tu_api_key_aqui
   ```
3. Al enriquecer un lead, si Google falla se usará SerpAPI automáticamente  

## Verificar que funciona

```bash
# Probar Google Places
curl "http://localhost:3001/api/debug/places?name=Antidoto%20Cafe"

# Probar SerpAPI
curl "http://localhost:3001/api/debug/serpapi?name=Antidoto%20Cafe"
```

Valores esperados para **Antídoto Café** (Miraflores): 4.9 estrellas, 68 reseñas.  
Valores esperados para **Pan Sal Aire** (Barranco): 4.6 estrellas, 2,121 reseñas.

## Desplegar el proyecto

Para exponer la app en internet (Railway, Render, etc.):

1. **Railway**: conecta el repo, define `npm run build` + `npm run start` (o servidor Express que sirva `dist/`)  
2. **Render**: Web Service, build `npm run build`, start del backend  
3. El backend debe servir los archivos estáticos de `dist/` en la ruta raíz y exponer `/api/*` para las APIs  

## Datos corregidos en mock

- **Antídoto Café**: 4.9 ★, 68 reviews (Miraflores)
- **Pan Sal Aire**: 4.6 ★, 2,121 reviews (Barranco)

Si ya tenías datos cacheados en localStorage, haz un hard refresh o limpia el storage para ver los nuevos valores.
