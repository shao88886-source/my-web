# 邵楚存 · 电商视觉设计师个人作品集

纯静态前端项目，零构建依赖，可直接部署至任意静态托管平台或自有服务器。

## 目录结构

```text
shao-chucun-portfolio/
├── index.html              # 主页面结构（四屏联动作品集）
├── css/
│   └── styles.css          # 液态玻璃 / 毛玻璃 / 视差与响应式样式
├── js/
│   ├── data.js             # 四屏作品数据与图片路径配置
│   └── app.js              # 文件夹3D展开、Canvas渐层轮播、FLIP详情动效与视差逻辑
├── assets/
│   └── images/             # 所有作品封面、详情图与微信二维码静态资源
└── README.md               # 部署说明
```

## 本地预览

由于页面使用 Canvas 读取图片像素生成动态渐变背景，请通过本地 HTTP 服务打开（不要直接双击 `file://` 打开）：

```bash
# 方式一：Python
python3 -m http.server 8080

# 方式二：Node.js
npx serve .
```

访问 `http://localhost:8080` 即可预览。

## 线上部署

- **Vercel / Netlify / Cloudflare Pages**：直接将整个 `shao-chucun-portfolio` 文件夹拖入或连接 Git 仓库部署（无需 Build Command，Publish Directory 设为 `.`）。
- **Nginx / 宝塔 / 阿里云 OSS / 腾讯云 COS**：将目录内全部文件上传至站点根目录即可。
