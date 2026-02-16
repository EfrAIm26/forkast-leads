# Configurar Google Places API para datos reales

La API **Legacy** está desactivada. Hay que usar **Places API (New)**.

## Pasos en Google Cloud Console

1. Entra a: https://console.cloud.google.com/apis/library
2. Selecciona el proyecto donde creaste la API key
3. Busca **"Places API"**
4. Haz clic en **"Places API (New)"** (no en "Places API" legacy)
5. Clic en **"Habilitar" / "Enable"**
6. Espera 1-2 minutos y reinicia el servidor (`npm run dev`)

## Verificar

Abre en el navegador: `http://localhost:3001/api/debug/places?name=Antidoto%20Cafe`

Si funciona, verás un JSON con `places` y datos de rating/reviews reales.

## Si sigue fallando

- Confirma que la API key es del **mismo proyecto** donde habilitaste Places API (New)
- Revisa que la facturación esté activa (Google requiere tarjeta para Places, aunque hay free tier)
