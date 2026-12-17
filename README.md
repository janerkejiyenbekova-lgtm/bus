# Bus Navigator 🚌

Avtobus qachon keladi? — bekatlar, yo'nalishlar va **jonli kelish vaqti (ETA)**.

- **Bekat sahifasi:** shu bekatga qaysi avtobus necha daqiqada kelishi, soat nechada, oldida nechta bekat qolgani (soniyama-soniya sanaydi).
- **Avtobus sahifasi:** bitta avtobus qaysi bekatga qachon yetib borishi.
- **Yo'nalish sahifasi:** har bir bekatga eng yaqin kelayotgan avtobus.
- **Reja:** A bekatdan B bekatga — kutish + yo'l vaqti, eng tez variant birinchi.
- **Yaqin bekatlar:** brauzer joylashuvi bo'yicha.

| Qism | Texnologiya |
|------|-------------|
| `backend/` | NestJS 12, MongoDB (Mongoose 9), Swagger, class-validator, Jest |
| `frontend/` | React 19, Vite 8, React Router 7, TypeScript |

## Ishga tushirish

Talab: **Node.js 22.12+** (24 tavsiya etiladi) va MongoDB (lokal yoki Atlas).

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
```

`.env` faylida `MONGODB_URI` ga o'zingizning MongoDB manzilingizni yozing:

```env
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/bus_navigator
```

Demo ma'lumotlarni yuklash (⚠️ bazadagi bekat/yo'nalish/avtobuslarni o'chirib qayta yozadi):

```bash
npm run seed
```

Serverni ishga tushirish:

```bash
npm run start:dev
```

- API: http://localhost:3000/api
- **Swagger:** http://localhost:3000/api/docs

### 2. Frontend

Yangi terminalda:

```bash
cd frontend
npm install
npm run dev
```

Brauzerda: http://localhost:5173 — `/api` so'rovlari avtomatik backendga yo'naltiriladi.

## ETA qanday hisoblanadi

1. Har bir yo'nalish — bekatlarning tartibli ro'yxati; oxirgi bekatdan birinchisiga qaytadi (aylana).
2. Avtobusning joyi — yo'nalish boshidan bosib o'tgan masofa (`routeDistanceM`). GPS koordinata kelganda u yo'nalish chizig'iga "yopishtiriladi" (map matching). Bir ko'chadan borib-qaytadigan yo'nalishlarda avtobusning oldingi joyidan oldinga eng kam siljigan nuqta tanlanadi.
3. `ETA = qolgan masofa / tezlik + oraliq bekatlar soni × to'xtash vaqti`
   - tezlik = 60% avtobusning joriy GPS tezligi + 40% yo'nalishning o'rtacha tezligi (avtobus to'xtab turgan bo'lsa — faqat o'rtacha tezlik).
4. `BUS_STALE_AFTER_MINUTES` (standart 15) daqiqadan beri signal bermagan avtobus hisobga olinmaydi.

## Demo simulyator va haqiqiy GPS

GPS qurilmalar bo'lmagani uchun backend avtobuslarni yo'nalish bo'ylab o'zi harakatlantiradi (`SIMULATION_ENABLED=true`). Haqiqiy qurilma ulash uchun avtobus joylashuvini shu endpointga yuboring:

```bash
curl -X PATCH http://localhost:3000/api/buses/<busId>/location \
  -H "Content-Type: application/json" \
  -d '{"lat": 41.3116, "lng": 69.2795, "speedKmh": 24}'
```

GPS ma'lumot yuborgan avtobusni simulyator boshqa siljitmaydi (`source: "gps"`). Faqat haqiqiy GPS ishlatsangiz `.env` da `SIMULATION_ENABLED=false` qiling.

## API qisqacha

| Metod | Yo'l | Vazifasi |
|-------|------|----------|
| GET | `/api/stops?search=` | Bekatlar, nom bo'yicha qidiruv |
| GET | `/api/stops/nearby?lat=&lng=&radius=` | Yaqin bekatlar |
| POST/PATCH/DELETE | `/api/stops[/:id]` | Bekat CRUD |
| GET/POST/PATCH/DELETE | `/api/routes[/:id]` | Yo'nalish CRUD (`stopIds` tartib bilan) |
| GET/POST/DELETE | `/api/buses[/:id]` | Avtobuslar |
| PATCH | `/api/buses/:id/location` | GPS joylashuvni yangilash |
| GET | `/api/navigation/stops/:stopId/arrivals` | **Bekatga qachon qaysi avtobus keladi** |
| GET | `/api/navigation/buses/:busId/eta` | **Avtobus qaysi bekatga qachon yetadi** |
| GET | `/api/navigation/routes/:routeId/timeline` | Yo'nalish bo'yicha jonli jadval |
| GET | `/api/navigation/planner?fromStopId=&toStopId=` | A → B reja |
| GET/POST | `/api/simulation/status` · `start` · `stop` | Demo simulyator |

To'liq hujjat va "Try it out" — Swagger'da.

## Testlar

```bash
cd backend
npm test          # unit: geometriya va ETA hisoblari
npm run test:e2e  # API to'liq oqimi (xotiradagi MongoDB bilan, alohida baza kerak emas)
```

## Production

```bash
cd backend && npm run build && npm run start:prod
cd frontend && VITE_API_BASE_URL=https://api.sizning-domen.uz/api npm run build   # natija: frontend/dist
```

Backend `.env` dagi `CORS_ORIGIN` ga frontend domenini yozing (bir nechta bo'lsa vergul bilan).

## Eslatmalar

- Seed'dagi bekat koordinatalari **taxminiy demo qiymatlar** (Toshkent hududi), haqiqiy bekat joylari emas.
- Bekatlar orasidagi yo'l to'g'ri chiziq deb olinadi. Aniqroq bo'lishi uchun yo'nalishga ko'cha shakli (polyline) qo'shish mumkin.
- Reja faqat bitta avtobus bilan boriladigan (o'tirib o'tmasdan) variantlarni ko'rsatadi.
