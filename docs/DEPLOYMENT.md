# 部署配置

## Docker 部署

### 1. 构建后端 Docker 镜像

```bash
cd backend
docker build -t ai-hotspot-backend:latest .
```

### 2. 构建前端 Docker 镜像

```bash
cd frontend
docker build -t ai-hotspot-frontend:latest .
```

### 3. 使用 Docker Compose 启动

```bash
docker-compose up -d
```

## PM2 部署

### 后端部署

```bash
cd backend
npm run build
pm2 start dist/index.js --name ai-hotspot-backend
pm2 save
pm2 startup
```

### 前端部署 (使用 Nginx)

```bash
cd frontend
npm run build
# 将 dist 目录部署到 Nginx 静态目录
```

## 环境变量配置

### 生产环境配置

```bash
# .env.production
NODE_ENV=production
PORT=3005
DATABASE_URL=postgresql://user:password@host:5432/dbname
REDIS_URL=redis://host:6379
CORS_ORIGIN=https://yourdomain.com
```

## Nginx 配置示例

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    # 前端静态文件
    location / {
        root /var/www/ai-hotspot-frontend/dist;
        try_files $uri $uri/ /index.html;
    }

    # 后端 API 代理
    location /api {
        proxy_pass http://localhost:3005;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location /health {
        proxy_pass http://localhost:3005;
    }
}
```
