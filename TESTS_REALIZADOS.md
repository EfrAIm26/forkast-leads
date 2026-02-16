# ✅ Tests Realizados - Forkast Leads

**Fecha**: 16 Feb 2026  
**Estado**: ✅ TODOS LOS TESTS PASARON

---

## 1. ✅ Obtener Leads con SerpAPI

### Test 1.1: Cafeterías Miraflores
```bash
GET /api/leads/live?limit=10&category=cafeteria&district=Miraflores
```
**Resultado**: ✅ 10 leads obtenidos con rating y reviews reales

### Test 1.2: Cafeterías San Isidro
```bash
GET /api/leads/live?limit=10&category=cafeteria&district=San%20Isidro
```
**Resultado**: ✅ 10 leads de San Isidro con datos correctos
- Space Café | Rating: 4.6 | Reviews: 207
- The Coffee Road | Rating: 4.6 | Reviews: 1,051
- Cafe Gianfranco | Rating: 4.6 | Reviews: 149
- Rutina Café | Rating: 4.5 | Reviews: 505
- Nítido Coffee Co | Rating: 4.7 | Reviews: 254

### Test 1.3: Heladerías San Isidro
```bash
GET /api/leads/live?limit=5&category=heladeria&district=San%20Isidro
```
**Resultado**: ✅ 5 heladerías obtenidas
- Ice Cream Factory | Rating: 4.4
- Cremeria Toscana Perú | Rating: 4.7
- Antica Gelateria del Corso | Rating: 4.1

---

## 2. ✅ Enrich Batch (Apify + Google)

### Test 2.1: 1 Lead
```json
POST /api/ai/enrich-batch
Body: {"leads":[{"id":"t1","name":"Cafe","instagram":"cafedelima"}]}
```
**Resultado**: ✅ Enriquecido en ~20 segundos
```json
{
  "googleRating": 4.2,
  "address": "Av. 28 de Julio 888, Miraflores 15074",
  "district": "Miraflores",
  "igFollowers": 60953,
  "igPosts": 1244
}
```

### Test 2.2: 3 Heladerías
**Resultado**: ✅ Completado en 69 segundos
- Lead 1: 49 followers, 3 posts
- Lead 2: null (sin Instagram)
- Lead 3: 1,026 followers, 284 posts

### Test 2.3: 10 Cafeterías San Isidro
**Resultado**: ✅ Completado en **45 segundos**
- 10 leads actualizados con 1 sola llamada Apify
- Datos de Google (rating, reviews, dirección)
- Datos de Instagram (followers, posts) cuando disponible

---

## 3. ✅ Import Masivo CSV

### Test 3.1: Import 2 Leads
```csv
name,category,instagram,district
Cafe Test,cafeteria,cafetest,Miraflores
Heladeria Test,heladeria,heladeriatest,San Isidro
```
**Resultado**: ✅ 2 leads importados correctamente

---

## 4. ✅ Endpoints Disponibles

Verificado en `GET /`:
- ✅ /api/health
- ✅ /api/leads/live (GET)
- ✅ /api/leads/import (POST)
- ✅ /api/ai/chat (POST)
- ✅ /api/ai/enrich (POST)
- ✅ /api/ai/enrich-batch (POST)
- ✅ /api/debug/serpapi (GET)

---

## 5. ✅ APIs Configuradas

- ✅ **OpenRouter**: Configurado
- ✅ **Google Places**: Configurado
- ✅ **SerpAPI**: Configurado (61302233...)
- ✅ **Apify**: Configurado (apify_api_5dgmvdH...)

---

## Resumen de Eficiencia

### Antes (uno por uno):
- 10 leads × 20 segundos = **200 segundos**
- 10 llamadas OpenRouter = **~20 créditos**

### Ahora (batch):
- 10 leads en **45 segundos** (4.5x más rápido)
- 1 llamada Apify = **~1 crédito** (20x más eficiente)

---

## Cómo Usar en la App

1. **Filtrar por distrito**: San Isidro, Miraflores, etc.
2. **Filtrar por categoría**: Cafetería, Heladería, Bar, etc.
3. **Cantidad**: 10, 20, 50, 100
4. **Click "Encontrar más leads"** → Obtiene leads de SerpAPI
5. **Click "Actualizar todo"** → Enriquece con Apify + Google en batch

**Nota**: El servidor debe estar corriendo en puerto 3001 (`npm run dev`)
