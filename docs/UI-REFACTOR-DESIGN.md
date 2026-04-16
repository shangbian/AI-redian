# AI 热点追踪平台 - UI 重构设计规范

> 设计理念：紫纹螯虾美学 - 力量、优雅、深邃

---

## 1. 色彩系统 (Color System)

### 1.1 主色调
紫纹螯虾的核心色彩，体现力量与优雅。

| 色彩名称 | HEX | RGB | Tailwind | 用途 |
|---------|-----|-----|----------|------|
| **Lobster Purple** | `#9B59B6` | 155, 89, 182 | `bg-purple-600` | 主按钮、活跃状态、强调元素 |
| **Deep Ocean** | `#2C3E50` | 44, 62, 80 | `bg-slate-800` | 主背景、卡片背景 |
| **Dark Abyss** | `#1A252F` | 26, 37, 47 | `bg-slate-900` | 次级背景、侧边栏 |

### 1.2 辅助色调
基于紫色的渐变与互补色。

| 色彩名称 | HEX | RGB | Tailwind | 用途 |
|---------|-----|-----|----------|------|
| **Light Purple** | `#BB8FCE` | 187, 143, 206 | `text-purple-400` | 悬停状态、次级文本 |
| **Hotness Orange** | `#E67E22` | 230, 126, 34 | `text-orange-500` | 高热度标识 |
| **Cool Blue** | `#3498DB` | 52, 152, 219 | `text-blue-500` | 中等热度、链接 |
| **Success Green** | `#27AE60` | 39, 174, 96 | `text-green-500` | 成功状态 |

### 1.3 文本色彩

| 色彩名称 | HEX | Tailwind | 用途 |
|---------|-----|----------|------|
| **Primary Text** | `#FFFFFF` | `text-white` | 主要标题、正文 |
| **Secondary Text** | `#BDC3C7` | `text-gray-300` | 次要文本、元数据 |
| **Tertiary Text** | `#95A5A6` | `text-gray-400` | 辅助信息、占位符 |
| **Muted Text** | `#7F8C8D` | `text-gray-500` | 禁用状态、低优先级 |

### 1.4 渐变色
用于特殊效果和强调。

```css
/* 主按钮渐变 */
.gradient-primary {
  background: linear-gradient(135deg, #9B59B6 0%, #8E44AD 100%);
}

/* 热度卡片渐变 */
.gradient-hotness-high {
  background: linear-gradient(135deg, #E67E22 0%, #D35400 100%);
}

.gradient-hotness-medium {
  background: linear-gradient(135deg, #3498DB 0%, #2980B9 100%);
}
```

---

## 2. 字体系统 (Typography)

### 2.1 字体家族

```css
/* 主字体 */
font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;

/* 数字/数据 */
font-family: 'SF Mono', 'Monaco', 'Courier New', monospace;
```

### 2.2 字体层级

| 层级 | 大小 | 粗细 | 行高 | 用途 |
|------|------|------|------|------|
| **H1** | 32px | 700 | 40px | 页面主标题 |
| **H2** | 24px | 600 | 32px | 区块标题 |
| **H3** | 18px | 600 | 28px | 卡片标题 |
| **Body** | 16px | 400 | 24px | 正文内容 |
| **Small** | 14px | 400 | 20px | 辅助文本 |
| **Tiny** | 12px | 400 | 16px | 元数据、标签 |

### 2.3 文本截断

```css
/* 单行截断 */
.line-clamp-1 {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 多行截断（3行） */
.line-clamp-3 {
  overflow: hidden;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
}
```

---

## 3. 组件设计规范 (Component Design)

### 3.1 按钮 (Button)

#### 主按钮
```tsx
<button className="px-6 py-3 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition-all hover:scale-105 active:scale-95">
  按钮
</button>
```

#### 次按钮
```tsx
<button className="px-6 py-3 bg-gray-800 text-white rounded-lg font-medium hover:bg-gray-700 transition-colors">
  按钮
</button>
```

#### 文字按钮
```tsx
<button className="px-4 py-2 text-purple-400 hover:text-purple-300 font-medium transition-colors">
  按钮
</button>
```

### 3.2 卡片 (Card)

#### 热点卡片
```tsx
<article className="bg-slate-800 rounded-xl border border-slate-700 p-6 hover:border-purple-500/50 transition-all hover:shadow-lg hover:shadow-purple-500/10 cursor-pointer group">
  {/* 内容 */}
</article>
```

#### 统计卡片
```tsx
<div className="bg-gradient-to-br from-purple-600/20 to-purple-800/20 rounded-xl border border-purple-500/30 p-6">
  {/* 内容 */}
</div>
```

### 3.3 标签 (Tag)

```tsx
<span className="px-3 py-1 bg-purple-600/20 text-purple-400 text-xs rounded-full font-medium">
  标签
</span>
```

### 3.4 输入框 (Input)

```tsx
<input
  type="text"
  className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all"
/>
```

---

## 4. 响应式断点 (Responsive Breakpoints)

| 断点名称 | 屏幕宽度 | 用途 |
|---------|---------|------|
| **mobile** | < 640px | 手机竖屏 |
| **tablet** | 640px - 1024px | 平板、手机横屏 |
| **desktop** | 1024px - 1280px | 小屏桌面 |
| **wide** | 1280px - 1536px | 标准桌面 |
| **ultra** | > 1536px | 大屏桌面 |

### 网格布局

```tsx
// 移动端：1列
grid-cols-1

// 平板：2列
lg:grid-cols-2

// 桌面：3列
xl:grid-cols-3
```

---

## 5. 动效规范 (Animation)

### 5.1 过渡时间

| 效果类型 | 时间 |
|---------|------|
| **快速** | 150ms | 悬停、聚焦 |
| **标准** | 300ms | 展开、折叠 |
| **慢速** | 500ms | 页面切换 |

### 5.2 缓动函数

```css
/* 标准缓动 */
transition: all 0.3s ease-in-out;

/* 弹性效果 */
transition: all 0.5s cubic-bezier(0.68, -0.55, 0.265, 1.55);
```

### 5.3 动效场景

1. **卡片悬停**：轻微上浮 + 阴影增强
   ```tsx
   hover:shadow-lg hover:shadow-purple-500/10 hover:-translate-y-1
   ```

2. **按钮点击**：缩放反馈
   ```tsx
   active:scale-95
   ```

3. **页面切换**：淡入 + 上浮
   ```css
   @keyframes fadeInUp {
     from {
       opacity: 0;
       transform: translateY(20px);
     }
     to {
       opacity: 1;
       transform: translateY(0);
     }
   }
   ```

---

## 6. 间距系统 (Spacing)

| 尺寸 | 值 | 用途 |
|------|-----|------|
| **xs** | 4px | 内部小间距 |
| **sm** | 8px | 元素间距 |
| **md** | 16px | 区块间距 |
| **lg** | 24px | 卡片内边距 |
| **xl** | 32px | 大区块间距 |
| **2xl** | 48px | 页面间距 |

---

## 7. 圆角规范 (Border Radius)

| 名称 | 值 | 用途 |
|------|-----|------|
| **sm** | 4px | 标签、按钮 |
| **md** | 8px | 输入框、小卡片 |
| **lg** | 12px | 标准卡片 |
| **xl** | 16px | 大卡片、模态框 |

---

## 8. 阴影规范 (Shadow)

| 名称 | 效果 | 用途 |
|------|------|------|
| **sm** | `shadow-sm` | 小元素悬停 |
| **md** | `shadow-md` | 标准卡片 |
| **lg** | `shadow-lg` | 大卡片、模态框 |
| **purple** | `shadow-purple-500/10` | 强调效果 |

---

## 9. 图标系统 (Icon)

使用 **Lucide React** 作为图标库。

### 常用图标

| 场景 | 图标 |
|------|------|
| 搜索 | `Search` |
| 通知 | `Bell` |
| 热度 | `TrendingUp` |
| 外部链接 | `ExternalLink` |
| 复制 | `Copy` |
| 返回 | `ArrowLeft` |
| 创意 | `Lightbulb` |
| 用户 | `Users` |
| 标签 | `Tag` |

---

## 10. 重构优先级

### Phase 1: 基础重构（核心体验）
1. ✅ 更新 Tailwind 配置（色彩系统）
2. ✅ 重构 `HotspotCard` 组件（新设计）
3. ✅ 重构 `Header` 组件（优化布局）
4. ✅ 重构 `Sidebar` 组件（美化导航）

### Phase 2: 页面优化
5. ⏳ 重构 `HomePage`（优化布局和间距）
6. ⏳ 重构 `DetailPage`（优化信息层级）

### Phase 3: 高级特性
7. ⏳ 添加加载动画
8. ⏳ 添加骨架屏
9. ⏳ 优化移动端体验
10. ⏳ 添加暗/亮模式切换（可选）

---

## 11. 技术实现要点

### 11.1 Tailwind 配置更新

更新 `tailwind.config.js`，添加紫纹螯虾色彩系统：

```js
export default {
  theme: {
    extend: {
      colors: {
        lobster: {
          500: '#9B59B6',
          600: '#8E44AD',
          400: '#BB8FCE',
        },
        ocean: {
          800: '#2C3E50',
          900: '#1A252F',
        },
        hotness: {
          high: '#E67E22',
          medium: '#3498DB',
          low: '#95A5A6',
        }
      },
    },
  },
}
```

### 11.2 CSS 自定义样式

在 `styles/global.css` 中添加：

```css
@layer base {
  body {
    @apply bg-ocean-900 text-white antialiased;
  }
}

@layer utilities {
  .scrollbar-thin {
    scrollbar-width: thin;
    scrollbar-color: #8E44AD #2C3E50;
  }

  .scrollbar-thin::-webkit-scrollbar {
    width: 6px;
  }

  .scrollbar-thin::-webkit-scrollbar-track {
    background: #2C3E50;
  }

  .scrollbar-thin::-webkit-scrollbar-thumb {
    background-color: #8E44AD;
    border-radius: 3px;
  }
}
```

---

## 12. 交付标准

### 12.1 视觉验收
- [ ] 色彩符合紫纹螯虾美学
- [ ] 间距统一，视觉平衡
- [ ] 响应式在各断点正常
- [ ] 动效流畅自然

### 12.2 性能验收
- [ ] 首屏加载 < 2s
- [ ] 列表滚动 60fps
- [ ] 悬停响应 < 100ms

### 12.3 代码质量
- [ ] TypeScript 无错误
- [ ] ESLint 通过
- [ ] 组件可复用
- [ ] 样式一致性

---

**文档版本**: v1.0
**创建日期**: 2026-04-15
**设计者**: 铁建国（基于紫纹螯虾美学）
