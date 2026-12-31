# ── Dockerfile (PRODUCTION) ──────────────────────────────────────────
# Ini "resep" untuk membangun image production.
# Pakai MULTI-STAGE BUILD: tahap 1 build app, tahap 2 sajikan file statis.
# Hasil akhirnya image kecil (cuma Nginx + folder dist), bukan node_modules yang berat.

# ─── Tahap 1: BUILD ───
# Mulai dari image yang sudah punya Node.js. "AS build" = kasih nama tahap ini.
FROM node:22-alpine AS build

# Semua perintah berikutnya dijalankan di dalam folder /app (di dalam container).
WORKDIR /app

# Aktifkan pnpm lewat corepack (bawaan Node). Versinya diambil dari field
# "packageManager" di package.json root, jadi sama persis dengan laptop & CI.
RUN corepack enable

# Salin file manifest SAJA dulu: package.json root + tiap workspace package,
# lockfile, dan daftar workspace. Selama file-file ini tidak berubah, Docker
# memakai cache layer install di bawah dan tidak install ulang.
# ponytail: satu baris COPY per package. Kalau package makin banyak, ganti
# dengan `pnpm fetch` (cukup lockfile) lalu `pnpm install --offline`.
# Lockfile pnpm AMAN di-copy walau di-generate di Mac: pnpm mencatat binary
# native untuk semua OS (termasuk linux-arm64-musl untuk Rolldown/Vite 8),
# lalu hanya memasang yang cocok dengan OS container. npm tidak begitu
# (npm bug #4828), makanya dulu lockfile npm sengaja tidak di-copy.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/web/package.json apps/web/
COPY apps/api/package.json apps/api/
COPY apps/admin/package.json apps/admin/
COPY packages/content/package.json packages/content/
COPY packages/theme/package.json packages/theme/
RUN pnpm install --frozen-lockfile

# Baru salin sisa kode, lalu build app web. Hasilnya ada di /app/apps/web/dist.
COPY . .
RUN pnpm --filter @labspace/web build

# ─── Tahap 2: SERVE ───
# Mulai image baru yang bersih: cuma Nginx (web server ringan, ~50MB).
FROM nginx:alpine

# Ambil HANYA folder dist dari tahap "build" tadi, taruh di folder web Nginx.
# node_modules & source code tidak ikut → image final tetap ramping.
COPY --from=build /app/apps/web/dist /usr/share/nginx/html

# Salin config sebagai TEMPLATE, bukan langsung ke conf.d. Saat container start,
# nginx:alpine menjalankan envsubst pada file di folder templates dan menaruh
# hasilnya di /etc/nginx/conf.d/. Di sinilah ${PORT} diganti nilai sebenarnya.
COPY nginx.conf /etc/nginx/templates/default.conf.template

# Default PORT=80 supaya `docker run` lokal jalan tanpa perlu set env var.
# Render menimpa nilai ini dengan port miliknya (mis. 10000) saat runtime.
ENV PORT=80

# Dokumentasi saja: port yang didengarkan mengikuti $PORT (default 80).
EXPOSE 80

# Tidak perlu CMD custom: entrypoint bawaan nginx:alpine sudah memproses
# template (envsubst) lalu menjalankan nginx dengan "daemon off;".
