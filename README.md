# HarmonyFloor Web App

Next.js + Payload CMS v3 บน Cloudflare — ทุกอย่างอยู่ใน Cloudflare

## สถาปัตยกรรม

| Service | หน้าที่ |
|---|---|
| Cloudflare Pages | Host Next.js + Payload Admin |
| Cloudflare D1 | Database (SQLite) |
| Cloudflare R2 | รูปภาพ / Media |
| Cloudflare Vectorize | RAG embeddings |
| Cloudflare Workers AI | LLM chatbot |
| LINE Notify | แจ้งเตือน lead ใหม่ |

---

## 1. ติดตั้ง Dependencies

```bash
npm install
```

---

## 2. ตั้งค่า Cloudflare Services

### 2.1 สร้าง D1 Database

```bash
wrangler d1 create flooring-db
# Copy the database_id แล้วใส่ใน wrangler.toml
```

### 2.2 สร้าง R2 Bucket

```bash
wrangler r2 bucket create flooring-media
# เปิด Public access ใน Cloudflare Dashboard → R2 → flooring-media → Settings → Public Access
```

### 2.3 สร้าง Vectorize Index

```bash
wrangler vectorize create flooring-rag --dimensions=384 --metric=cosine
```

> dimensions=384 ตรงกับ model `@cf/baai/bge-small-en-v1.5`

### 2.4 เปิด Workers AI

ไปที่ Cloudflare Dashboard → Workers & Pages → AI → Enable

---

## 3. ตั้งค่า Environment Variables

สร้างไฟล์ `.env.local` จาก `.env.example`:

```bash
cp .env.example .env.local
```

แล้วกรอก:
- `PAYLOAD_SECRET` — string ยาว 32+ ตัวอักษร (ใช้ `openssl rand -base64 32`)
- `R2_ACCESS_KEY_ID` / `R2_SECRET_ACCESS_KEY` — สร้างจาก Cloudflare Dashboard → R2 → Manage API Tokens
- `R2_ENDPOINT` — `https://<ACCOUNT_ID>.r2.cloudflarestorage.com`
- `R2_PUBLIC_URL` — URL สาธารณะของ R2 bucket
- `CF_ACCOUNT_ID` — Cloudflare Account ID
- `CF_API_TOKEN` — API Token ที่มี permission: Workers AI (Read), Vectorize (Edit)
- `LINE_NOTIFY_TOKEN` — จาก https://notify-bot.line.me/th/

---

## 4. รัน Development

```bash
npm run dev
```

- เว็บไซต์: http://localhost:3000
- Payload Admin: http://localhost:3000/admin

**ครั้งแรก:** เข้า `/admin` แล้วสร้าง Admin account

---

## 5. Deploy ขึ้น Cloudflare

### 5.1 Build + Deploy

```bash
# Login Cloudflare
wrangler login

# Run D1 migrations
wrangler d1 execute flooring-db --remote --file=./migrations/0001_initial.sql
# (Payload จะ auto-generate migrations เมื่อ run: npm run db:migrate)

# Set secrets
wrangler secret put PAYLOAD_SECRET
wrangler secret put R2_ACCESS_KEY_ID
wrangler secret put R2_SECRET_ACCESS_KEY
wrangler secret put CF_API_TOKEN
wrangler secret put LINE_NOTIFY_TOKEN

# Deploy
npm run cf:deploy
```

### 5.2 หลัง Deploy ครั้งแรก

1. เข้า `https://your-domain.pages.dev/admin`
2. สร้าง Admin account
3. เพิ่มสินค้า, บริการ, FAQ ผ่าน CMS

---

## 6. Sync ข้อมูลเข้า Vectorize (RAG)

หลังจากเพิ่มสินค้าและ FAQ แล้ว ให้ sync เข้า Vectorize:

```bash
curl -X POST https://your-domain.pages.dev/api/sync \
  -H "Authorization: Bearer <PAYLOAD_SECRET>" \
  -H "Content-Type: application/json"
```

ทำซ้ำทุกครั้งที่มีการเพิ่ม/แก้ไขสินค้าหรือ FAQ

---

## 7. โครงสร้างโปรเจกต์

```
src/
├── app/
│   ├── (app)/                  # Public website
│   │   ├── page.tsx            # Homepage
│   │   ├── products/page.tsx   # Product catalog
│   │   └── contact/page.tsx    # Contact form
│   ├── (payload)/admin/        # Payload CMS Admin UI
│   └── api/
│       ├── [...payload]/       # Payload REST API
│       ├── chat/               # AI Chatbot endpoint
│       ├── leads/              # Lead creation + LINE notify
│       └── sync/               # Vectorize sync
├── collections/
│   ├── Products.ts
│   ├── Services.ts
│   ├── FAQs.ts
│   ├── Leads.ts
│   ├── Media.ts
│   └── Users.ts
├── components/
│   ├── Header.tsx
│   ├── Footer.tsx
│   ├── ChatWidget.tsx          # AI chatbot floating widget
│   └── FloorCalculator.tsx     # Area & price calculator
└── payload.config.ts
```

---

## 8. ฟีเจอร์หลัก

- **CMS Admin** — จัดการสินค้า บริการ FAQ ผ่าน UI ไม่ต้องเขียน code
- **AI Chatbot** — RAG-powered chatbot ภาษาไทย พร้อม lead capture
- **Floor Calculator** — คำนวณพื้นที่ + ประมาณราคาแบบ real-time
- **Lead Management** — เก็บ leads ใน D1 + notify ทาง LINE ทันที
- **Product Catalog** — filter ตามหมวดหมู่ พร้อม image จาก R2

---

## Phase 2 (Optional)

- Vision AI: อัปโหลดรูปห้อง → AI แนะนำสินค้าที่เหมาะสม
  - ใช้ `@cf/meta/llava-1.5-7b-hf` ใน Workers AI
- LINE Chatbot integration โดยตรง (LINE Messaging API)
- Admin dashboard: แสดง leads analytics
- Calendar booking integration
# flooring-app
