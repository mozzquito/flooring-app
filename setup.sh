#!/bin/bash
set -e

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m'

info()    { echo -e "${BLUE}[→]${NC} $1"; }
success() { echo -e "${GREEN}[✓]${NC} $1"; }
warn()    { echo -e "${YELLOW}[!]${NC} $1"; }
error()   { echo -e "${RED}[✗]${NC} $1"; exit 1; }

echo ""
echo -e "${GREEN}╔══════════════════════════════════════╗${NC}"
echo -e "${GREEN}║    HarmonyFloor — Cloudflare Setup   ║${NC}"
echo -e "${GREEN}╚══════════════════════════════════════╝${NC}"
echo ""

# ── Prerequisites check ──
command -v wrangler >/dev/null 2>&1 || error "wrangler ไม่ได้ติดตั้ง  →  npm i -g wrangler"
command -v node    >/dev/null 2>&1 || error "Node.js ไม่ได้ติดตั้ง"
command -v npm     >/dev/null 2>&1 || error "npm ไม่ได้ติดตั้ง"

# ── Step 1: npm install ──
echo -e "\n${BLUE}── Step 1: ติดตั้ง dependencies ──${NC}"
npm install --legacy-peer-deps
success "npm install เสร็จ"

# ── Step 2: Cloudflare Services ──
echo -e "\n${BLUE}── Step 2: สร้าง Cloudflare Services ──${NC}"

# D1 Database
info "สร้าง D1 database..."
DB_CREATE=$(wrangler d1 create flooring-db 2>&1 || true)
if echo "$DB_CREATE" | grep -q "already exists"; then
  warn "D1 'flooring-db' มีอยู่แล้ว — ข้ามขั้นตอนนี้"
  # Fetch existing ID
  DB_INFO=$(wrangler d1 list 2>&1)
  DB_ID=$(echo "$DB_INFO" | grep "flooring-db" | awk '{print $2}' | head -1)
else
  DB_ID=$(echo "$DB_CREATE" | grep -o '"[0-9a-f-]\{36\}"' | head -1 | tr -d '"')
fi

if [ -z "$DB_ID" ]; then
  warn "ไม่สามารถดึง D1 database_id อัตโนมัติ"
  echo -e "กรุณา copy database_id จาก output ด้านบน แล้วใส่:"
  read -p "database_id: " DB_ID
fi
success "D1 ID: $DB_ID"

# R2 Bucket
info "สร้าง R2 bucket..."
wrangler r2 bucket create flooring-media 2>&1 || warn "R2 bucket อาจมีอยู่แล้ว — ข้ามขั้นตอนนี้"
success "R2 bucket: flooring-media"

# Vectorize
info "สร้าง Vectorize index..."
wrangler vectorize create flooring-rag --dimensions=384 --metric=cosine 2>&1 || warn "Vectorize index อาจมีอยู่แล้ว — ข้ามขั้นตอนนี้"
success "Vectorize index: flooring-rag"

# ── Step 3: อัปเดต wrangler.toml ──
echo -e "\n${BLUE}── Step 3: อัปเดต wrangler.toml ──${NC}"
if [[ "$OSTYPE" == "darwin"* ]]; then
  sed -i '' "s/YOUR_D1_DATABASE_ID/$DB_ID/" wrangler.toml
else
  sed -i "s/YOUR_D1_DATABASE_ID/$DB_ID/" wrangler.toml
fi
success "wrangler.toml อัปเดต database_id แล้ว"

# ── Step 4: Secrets ──
echo -e "\n${BLUE}── Step 4: ตั้งค่า Secrets ──${NC}"

# PAYLOAD_SECRET — auto generate
PAYLOAD_SECRET=$(openssl rand -base64 32 | tr -d '=+/' | head -c 32)
echo "$PAYLOAD_SECRET" | wrangler secret put PAYLOAD_SECRET
success "PAYLOAD_SECRET ตั้งค่าแล้ว"

# R2 credentials
echo ""
warn "R2 ต้องสร้าง API Token แยก:"
echo "  1. ไปที่ https://dash.cloudflare.com → R2 → Manage API tokens"
echo "  2. สร้าง token ที่มี 'Object Read & Write' สำหรับ bucket 'flooring-media'"
echo "  3. Copy Account ID จาก sidebar → Overview"
echo ""
read -p "R2 Access Key ID: " R2_KEY
read -p "R2 Secret Access Key: " R2_SECRET
read -p "Cloudflare Account ID: " CF_ACCOUNT_ID
echo ""

if [ -n "$R2_KEY" ];      then echo "$R2_KEY"      | wrangler secret put R2_ACCESS_KEY_ID;    success "R2_ACCESS_KEY_ID ตั้งค่าแล้ว"; fi
if [ -n "$R2_SECRET" ];   then echo "$R2_SECRET"   | wrangler secret put R2_SECRET_ACCESS_KEY; success "R2_SECRET_ACCESS_KEY ตั้งค่าแล้ว"; fi
if [ -n "$CF_ACCOUNT_ID" ]; then
  R2_ENDPOINT="https://${CF_ACCOUNT_ID}.r2.cloudflarestorage.com"
  echo "$R2_ENDPOINT"   | wrangler secret put R2_ENDPOINT
  echo "$CF_ACCOUNT_ID" | wrangler secret put CF_ACCOUNT_ID
  success "R2_ENDPOINT + CF_ACCOUNT_ID ตั้งค่าแล้ว"
fi

# Workers AI API Token
echo ""
warn "Workers AI ต้องการ API Token:"
echo "  ไปที่ https://dash.cloudflare.com → Profile → API Tokens"
echo "  สร้าง token ที่มี: Workers AI (Read), Vectorize (Edit)"
echo ""
read -p "Cloudflare API Token (Workers AI + Vectorize): " CF_API_TOKEN
if [ -n "$CF_API_TOKEN" ]; then
  echo "$CF_API_TOKEN" | wrangler secret put CF_API_TOKEN
  success "CF_API_TOKEN ตั้งค่าแล้ว"
fi

# LINE Notify
echo ""
read -p "LINE Notify Token (กด Enter ถ้ายังไม่มี): " LINE_TOKEN
if [ -n "$LINE_TOKEN" ]; then
  echo "$LINE_TOKEN" | wrangler secret put LINE_NOTIFY_TOKEN
  success "LINE_NOTIFY_TOKEN ตั้งค่าแล้ว"
fi

# ── Step 5: Build ──
echo -e "\n${BLUE}── Step 5: Build ──${NC}"
info "กำลัง build สำหรับ Cloudflare..."
npm run cf:build
success "Build เสร็จ"

# ── Step 6: Deploy ──
echo -e "\n${BLUE}── Step 6: Deploy ──${NC}"
info "กำลัง deploy ไป Cloudflare Pages..."
wrangler pages deploy .open-next/assets --project-name=flooring-app

# ── Done ──
echo ""
echo -e "${GREEN}╔══════════════════════════════════════╗${NC}"
echo -e "${GREEN}║           Deploy สำเร็จ! 🎉           ║${NC}"
echo -e "${GREEN}╚══════════════════════════════════════╝${NC}"
echo ""
echo -e "URL: ${BLUE}https://flooring-app.pages.dev${NC}"
echo ""
warn "ขั้นตอนต่อ:"
echo "  1. เข้า https://flooring-app.pages.dev/admin → สร้าง Admin account"
echo "  2. เพิ่มสินค้า บริการ FAQ ผ่าน CMS"
echo "  3. Sync RAG:"
echo "     curl -X POST https://flooring-app.pages.dev/api/sync \\"
echo "       -H 'Authorization: Bearer \$PAYLOAD_SECRET'"
echo ""
