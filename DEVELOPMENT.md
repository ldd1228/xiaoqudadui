# 开发说明

## 项目架构

### 技术选型

- **前端**: React 19 + TypeScript + Vite
- **游戏引擎**: Phaser 3.90
- **后端**: Supabase (Auth + Database + Storage)
- **状态管理**: Zustand
- **样式**: TailwindCSS
- **路由**: React Router v6

### 目录结构

```
src/
├── components/       # React 组件
│   └── common/      # 通用组件
│       └── RouteGuard.tsx  # 路由守卫
├── config/          # 配置文件
│   └── gameConfig.ts       # 游戏配置（关卡、成就等）
├── context/         # React Context
│   └── AuthContext.tsx     # 认证上下文
├── db/              # 数据库相关
│   ├── supabase.ts         # Supabase 客户端
│   └── api.ts              # 数据库 API 封装
├── game/            # Phaser 游戏场景
│   └── GameScene.ts        # 主游戏场景
├── pages/           # 页面组件
│   ├── SplashPage.tsx      # 启动页
│   ├── LoginPage.tsx       # 登录页
│   ├── MigrateDataPage.tsx # 数据迁移页
│   ├── MenuPage.tsx        # 主菜单
│   ├── ModeSelectPage.tsx  # 模式选择
│   ├── LevelMapPage.tsx    # 关卡地图
│   ├── GamePage.tsx        # 游戏页面
│   ├── LevelCompletePage.tsx  # 关卡完成
│   ├── GameOverPage.tsx    # 游戏结束
│   ├── IconsPage.tsx       # 图标管理
│   ├── FriendsPage.tsx     # 好友
│   ├── AchievementsPage.tsx # 成就图鉴
│   └── SettingsPage.tsx    # 设置
├── store/           # 状态管理
│   └── gameStore.ts        # 游戏状态
├── types/           # TypeScript 类型
│   └── types.ts            # 类型定义
├── utils/           # 工具函数
│   ├── imageUtils.ts       # 图片处理
│   └── localStorage.ts     # 本地存储
├── App.tsx          # 应用入口
└── main.tsx         # 主文件
```

## 核心模块说明

### 1. 认证系统 (AuthContext)

**功能**:
- 手机号 + 短信验证码登录
- 游客模式支持
- 用户状态管理
- 数据迁移

**关键方法**:
```typescript
signInWithPhone(phone: string)  // 发送验证码
verifyOtp(phone: string, token: string)  // 验证登录
signOut()  // 登出
```

### 2. 路由守卫 (RouteGuard)

**功能**:
- 保护需要登录的路由
- 自动跳转到登录页
- 支持游客模式

**公开路由**:
- 所有页面都支持游客模式访问
- 登录后可享受云端同步功能

### 3. 游戏场景 (GameScene)

**功能**:
- 6×6 网格渲染
- 滑动操作检测
- 图标合成逻辑
- 分数计算
- 胜负判定

**关键方法**:
```typescript
swipe(direction)  // 滑动操作
moveAndMerge(direction)  // 移动和合成
spawnRandomTile()  // 生成新图标
checkGameState()  // 检查游戏状态
```

### 4. 游戏状态 (gameStore)

**功能**:
- 网格状态管理
- 分数管理
- 关卡管理
- 游戏模式管理

**状态**:
```typescript
grid: (number | null)[][]  // 网格数据
score: number  // 当前分数
currentLevel: number  // 当前关卡
mode: GameMode  // 游戏模式
isPlaying: boolean  // 是否正在游戏
isPaused: boolean  // 是否暂停
```

### 5. 数据库 API (db/api.ts)

**功能模块**:
- 用户资料管理
- 游戏进度管理
- 自定义图标管理
- 图标套装管理
- 好友关系管理
- 成就管理
- 分享记录管理
- 图片上传

**关键 API**:
```typescript
// 用户
getProfile(userId)
updateProfile(userId, updates)

// 进度
getGameProgress(userId, mode)
upsertGameProgress(userId, mode, level, score)

// 图标
getCustomIcons(userId)
createCustomIcon(userId, imageUrl, level, name)

// 图片上传
uploadIcon(userId, file)
```

### 6. 本地存储 (localStorage)

**功能**:
- 游客模式数据存储
- 首次合成标记
- 设置保存

**数据结构**:
```typescript
LocalGameData {
  progress: {
    preset: { currentLevel, totalScore }
    custom: { currentLevel, totalScore }
  }
  customIcons: []
  iconSets: []
  achievements: []
}
```

## 数据库设计

### 表结构

#### profiles (用户资料)
```sql
id: UUID (PK)
phone: TEXT
nickname: TEXT
role: user_role (user/admin)
created_at: TIMESTAMPTZ
```

#### game_progress (游戏进度)
```sql
id: UUID (PK)
user_id: UUID (FK)
mode: game_mode (preset/custom)
current_level: INTEGER
total_score: INTEGER
updated_at: TIMESTAMPTZ
UNIQUE(user_id, mode)
```

#### custom_icons (自定义图标)
```sql
id: UUID (PK)
user_id: UUID (FK)
image_url: TEXT
level: INTEGER (1-8)
name: TEXT
created_at: TIMESTAMPTZ
```

#### icon_sets (图标套装)
```sql
id: UUID (PK)
user_id: UUID (FK)
name: TEXT
icon_ids: JSONB
is_default: BOOLEAN
usage_count: INTEGER
created_at: TIMESTAMPTZ
```

#### friends (好友关系)
```sql
id: UUID (PK)
user_id: UUID (FK)
friend_id: UUID (FK)
friend_nickname: TEXT
created_at: TIMESTAMPTZ
UNIQUE(user_id, friend_id)
```

#### achievements (成就)
```sql
id: UUID (PK)
user_id: UUID (FK)
achievement_id: TEXT
unlocked_at: TIMESTAMPTZ
UNIQUE(user_id, achievement_id)
```

#### share_records (分享记录)
```sql
id: UUID (PK)
user_id: UUID (FK)
set_id: UUID (FK)
share_code: TEXT (UNIQUE)
receive_count: INTEGER
max_receives: INTEGER
expires_at: TIMESTAMPTZ
created_at: TIMESTAMPTZ
```

### RLS 策略

- **profiles**: 用户只能查看和编辑自己的资料
- **game_progress**: 用户只能管理自己的进度
- **custom_icons**: 用户只能管理自己的图标，但可以查看分享的图标
- **icon_sets**: 用户只能管理自己的套装，但可以查看分享的套装
- **friends**: 用户只能管理自己的好友关系
- **achievements**: 用户只能管理自己的成就
- **share_records**: 用户只能管理自己的分享，但可以查看有效的分享

## 开发流程

### 1. 环境准备

```bash
# 安装依赖
pnpm install

# 启动开发服务器
pnpm dev
```

### 2. 代码规范

- 使用 TypeScript 严格模式
- 使用 Biome 进行代码检查
- 遵循 React Hooks 规范
- 使用 TailwindCSS 进行样式编写

### 3. 提交代码

```bash
# 运行 lint 检查
pnpm lint

# 构建测试
pnpm build
```

## 待完善功能

### 1. 图标管理系统

**任务**:
- [ ] 实现图标上传功能（调用相机/相册）
- [ ] 实现图片裁剪界面（1:1 比例）
- [ ] 实现图片压缩（< 1MB）
- [ ] 实现图标套装创建界面
- [ ] 实现套装切换功能
- [ ] 在游戏中使用自定义图标

**技术要点**:
- 使用 HTML5 File API
- Canvas 图片裁剪和压缩
- Supabase Storage 上传
- 文件名规范化（只允许英文字母和数字）

### 2. 好友与分享系统

**任务**:
- [ ] 实现手机号搜索好友
- [ ] 实现邀请码生成和使用
- [ ] 实现图标套装分享（生成链接/邀请码）
- [ ] 实现接收套装功能
- [ ] 实现好友列表展示

**技术要点**:
- 生成唯一邀请码（6 位）
- 生成分享链接
- 分享记录管理
- 接收计数和限制

### 3. 音效和视觉效果

**任务**:
- [ ] 添加游戏音效（合成、滑动、胜利、失败）
- [ ] 实现等级视觉效果（LV1-LV8 不同装饰）
- [ ] 添加粒子特效
- [ ] 优化动画效果

**技术要点**:
- 使用 Tone.js 生成音效
- Phaser 粒子系统
- CSS 动画和 Framer Motion

### 4. 移动端优化

**任务**:
- [ ] 优化触摸手势
- [ ] 响应式布局调整
- [ ] 性能优化
- [ ] 适配不同屏幕尺寸

**技术要点**:
- 触摸事件优化
- 防抖和节流
- 图片懒加载
- 代码分割

## 调试技巧

### 1. Supabase 调试

```typescript
// 查看 SQL 错误
const { data, error } = await supabase.from('table').select();
console.log('Error:', error);

// 查看返回数据
console.log('Data:', data);
```

### 2. Phaser 调试

```typescript
// 在 GameScene 中添加调试信息
console.log('Grid:', this.grid);
console.log('Score:', this.score);

// 使用 Phaser 调试模式
scene: {
  debug: true
}
```

### 3. 本地存储调试

```typescript
// 查看本地数据
const localData = getLocalGameData();
console.log('Local Data:', localData);

// 清除本地数据
clearLocalGameData();
```

## 性能优化建议

1. **图片优化**
   - 使用 WebP 格式
   - 压缩到 1MB 以下
   - 使用 CDN 加速

2. **代码优化**
   - 使用 React.memo 避免不必要的重渲染
   - 使用 useMemo 和 useCallback
   - 代码分割和懒加载

3. **Phaser 优化**
   - 使用对象池
   - 减少 DOM 操作
   - 优化碰撞检测

4. **网络优化**
   - 批量请求
   - 数据缓存
   - 离线支持

## 常见问题

### Q: 如何添加新的关卡？

A: 在 `src/config/gameConfig.ts` 的 `LEVELS` 数组中添加新的关卡配置。

### Q: 如何修改游戏规则？

A: 在 `src/game/GameScene.ts` 中修改 `moveAndMerge` 方法。

### Q: 如何添加新的成就？

A: 在 `src/config/gameConfig.ts` 的 `ACHIEVEMENTS` 数组中添加新的成就定义。

### Q: 如何修改数据库结构？

A: 使用 `supabase_apply_migration` 创建新的迁移文件。

---

**祝开发顺利！** 🚀
