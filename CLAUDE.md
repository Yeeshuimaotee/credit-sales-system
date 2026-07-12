# CLAUDE.md

本文档为 Claude Code（claude.ai/code）在此仓库中操作时提供指引。

## 项目简介

乡镇农资赊销与回款管理系统 — 农资店信用赊销全栈管理应用，包含三种用户角色：**管理员（admin）**、**店主（store_owner）** 和 **农户（farmer）**。

## 技术栈

- **后端**：Java 17, Spring Boot 2.7.18, MyBatis-Plus 3.5.3.1, MySQL 8.0, Redis (Lettuce), Spring Security + JWT, 阿里云 OSS, SpringDoc OpenAPI
- **前端**：Vue 3.5, TypeScript 5.9, Vite 6, Element Plus 2.12, Pinia, Vue Router 4, ECharts 6, UnoCSS
- **包管理**：pnpm（前端）, Maven wrapper `./mvnw`（后端）

## 常用命令

### 后端（`farming-credit-backend/`）

```bash
# 启动服务（端口 8080，context-path 为 /api/v1）
./mvnw spring-boot:run

# 构建
./mvnw clean install -DskipTests

# 运行全部测试
./mvnw test

# 运行单个测试
./mvnw test -Dtest=FarmingCreditBackendApplicationTests
```

### 前端（`farming-credit-frontend/`）

```bash
# 安装依赖
pnpm i

# 启动开发服务器（端口 3333，/api/v1 代理到 localhost:8080）
pnpm dev

# 构建
pnpm build          # 生产环境
pnpm build:staging  # 预发布环境

# 代码检查
pnpm lint

# 运行测试
pnpm test
```

## 架构说明

### 后端分层结构

标准分层架构，包路径为 `com.example.farmingcreditbackend`：

- **controller/** — REST 接口层。包含 Auth、Order、User、Store、Farmer、Dashboard、Repayment、ProductCategory、CreditEvaluation 等控制器
- **service/** + **service/impl/** — 业务逻辑接口及实现
- **mapper/** — MyBatis-Plus 映射接口
- **entity/** — 数据库实体类（MyBatis-Plus 注解）
- **dto/** — 请求/响应数据传输对象
- **config/** — 配置类：SecurityConfig（JWT 过滤器、CORS 跨域）、CorsConfig、RedisConfig、MyBatisConfig、OSSConfig、SpringDocConfig 等
- **util/** — JwtTokenProvider、JwtAuthenticationFilter、SecurityUtil 工具类
- **aspect/** — LogAspect（AOP 日志切面）
- **exception/** — BusinessException 业务异常、GlobalExceptionHandler 全局异常处理
- **vo/** — `Result<T>` 统一 API 响应封装

核心配置文件：`src/main/resources/application.yml`（数据库、Redis、JWT、OSS、上传限制、验证码、日志等）。

### 前端目录结构

基于 V3 Admin Vite 模板。路径别名：`@` → `src/`，`@@` → `src/common/`。

```
src/
├── common/
│   ├── apis/           # 按领域划分的 API 模块（user、role、permission、order、dashboard 等）
│   ├── components/     # 通用组件（Notify、SearchMenu、ThemeSwitch、Screenfull）
│   ├── composables/    # 组合式函数（useTheme、usePagination、useDevice、useWatermark 等）
│   ├── constants/      # 常量（app-key、cache-key）
│   └── utils/          # 工具函数（缓存、日期、校验、权限、CSS）
├── http/               # Axios 实例及拦截器（baseURL: /api/v1）
├── layouts/            # 布局组件（Sidebar、NavBar、TagsView、Breadcrumb、Footer）
├── pages/              # 页面模块：login、register、dashboard，以及按角色划分的 admin/、store_owner/、farmer/
├── pinia/stores/       # 状态管理（user、permission、app、settings、tags-view、order）
├── router/             # 路由配置、守卫、辅助函数、白名单
└── plugins/            # 插件（图标、权限指令、vxe-table、SVG 图标）
```

### 关键约定

- **Vue**：使用组合式 API（Composition API）搭配 `<script setup lang="ts">`，组件名采用大驼峰（PascalCase），页面文件/目录采用短横线命名（kebab-case）
- **页面模块**：每个页面目录可包含独立的 `apis/`、`components/`、`composables/` 子目录（就近组织模式，参考 `pages/login/apis/`）
- **API 响应格式**：后端统一使用 `Result<T>`（code/message/data）。前端 Axios 拦截器处理：code 200 表示成功，401 触发退出登录并刷新页面，其他 code 弹出错误提示
- **认证方式**：JWT 令牌放在 `Authorization: Bearer <token>` 请求头中。Spring Security 采用无状态会话，CORS 开放所有来源
- **路由机制**：动态路由，前端根据后端返回的用户角色加载对应路由表。默认使用 hash 模式
- **数据库**：MySQL 数据库 `agricultural_supplies_system`，MyBatis-Plus 自增主键，驼峰命名映射，逻辑删除
- **样式方案**：Scoped SCSS，Element Plus CSS 变量主题（normal/dark/dark-blue），UnoCSS 原子化 CSS
- **提交规范**：feat/fix/perf/refactor/docs/types/test/ci/revert/chore
