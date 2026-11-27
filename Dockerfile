FROM node:24-alpine

# تثبيت ffmpeg و yt-dlp لتشغيل تحميل وقص الفيديوهات على السيرفر
RUN apk add --no-cache ffmpeg python3 py3-pip curl && \
    pip install --no-cache-dir yt-dlp && \
    ffmpeg -version

WORKDIR /app

# نسخ ملفات التكوين والتثبيت
COPY package.json package-lock.json* ./
RUN npm install --omit=dev

# نسخ كود التطبيق
COPY . .

# بناء التطبيق للإنتاج
RUN npm run build

# تشغيل التطبيق
ENV NODE_ENV=production
ENV PORT=3000
EXPOSE 3000

CMD ["npm", "start"]