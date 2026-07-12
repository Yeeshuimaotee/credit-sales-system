# 乡镇农资店赊销与回款管理系统

> 基于 Spring Boot + Vue 3 的农资店赊销业务全流程数字化管理系统

![系统架构](https://img.shields.io/badge/架构-前后端分离-blue.svg)
![后端](https://img.shields.io/badge/后端-Spring%20Boot%202.7-green.svg)
![前端](https://img.shields.io/badge/前端-Vue%203%20%2B%20Vite-yellow.svg)
![数据库](https://img.shields.io/badge/数据库-MySQL%208.0-orange.svg)
![缓存](https://img.shields.io/badge/缓存-Redis-red.svg)

## 项目简介

本系统是为乡镇农资店量身打造的赊销与回款管理系统，旨在解决农资店赊销业务中存在的管理效率低、风险控制难、数据不透明等问题。系统涵盖农户、店主、管理员三类角色，实现了从商品管理、农户建档、赊销订单、信用评估到回款登记、逾期预警的全流程数字化管理。

## 技术栈

### 后端技术栈

| 技术 | 版本 | 说明 |
|------|------|------|
| Spring Boot | 2.7.18 | 后端框架 |
| MyBatis-Plus | 3.5.3.1 | ORM框架 |
| Spring Security | 5.7.x | 安全框架 |
| JWT | 0.11.5 | 身份认证 |
| Redis | 7.x | 缓存 |
| MySQL | 8.0.33 | 数据库 |
| SpringDoc OpenAPI | 1.6.15 | API文档 |
| Lombok | 1.18.x | 代码简化 |
| Aliyun OSS | 3.17.1 | 文件存储 |

### 前端技术栈

| 技术 | 版本 | 说明 |
|------|------|------|
| Vue | 3.5.25 | 前端框架 |
| Vite | 6.4.2 | 构建工具 |
| TypeScript | 5.9.3 | 类型语言 |
| Element Plus | 2.12.0 | UI组件库 |
| Vue Router | 4.6.3 | 路由管理 |
| Pinia | 3.0.4 | 状态管理 |
| Axios | 1.13.2 | HTTP客户端 |
| ECharts | 6.0.0 | 数据可视化 |
| UnoCSS | 66.5.10 | CSS框架 |

## 功能特性

### 🏪 店主端功能

| 功能模块 | 功能描述 |
|----------|----------|
| 经营看板 | 销售趋势、回款统计、客户分析、热门商品排行、欠款TOP10 |
| 农户档案 | 农户信息管理、信用额度管理、农户-店铺关联 |
| 商品管理 | 商品CRUD、分类管理、库存预警、规格单位管理 |
| 赊销订单 | 创建订单、审核流程、信用额度校验、库存检查、凭证上传 |
| 登记回款 | 回款录入、还款记录查询、部分还款支持 |
| 逾期预警 | 逾期订单列表、逾期天数统计、逾期费用计算 |
| 信用评估 | 自动评分模型、5级信用等级、重新评估功能 |
| 评估配置 | 评估权重配置、评分规则设置 |

### 👤 农户端功能

| 功能模块 | 功能描述 |
|----------|----------|
| 欠款总览 | 当前欠款、信用等级、逾期订单统计 |
| 历史赊销单 | 订单列表、订单详情、订单状态查询 |
| 还款记录 | 还款流水、还款明细 |
| 消息中心 | 系统通知、逾期提醒、审核结果通知 |

### 🛠️ 管理员端功能

| 功能模块 | 功能描述 |
|----------|----------|
| 系统监控 | CPU/内存/磁盘使用率、在线用户、服务状态 |
| 用户管理 | 用户CRUD、角色分配、状态管理 |
| 角色管理 | 角色创建、权限配置 |
| 权限管理 | 权限列表、权限分配 |
| 操作日志 | 日志查询、操作追溯 |
| 数据备份 | 数据库备份与恢复 |

## 项目结构

```
farming-credit-system/
├── farming-credit-backend/          # 后端代码
│   ├── src/main/java/com/example/farmingcreditbackend/
│   │   ├── controller/              # 控制层 (24个Controller)
│   │   ├── service/                 # 服务层
│   │   │   └── impl/                # 服务实现
│   │   ├── mapper/                  # Mapper层
│   │   ├── entity/                  # 实体类 (20+个)
│   │   ├── dto/                     # 数据传输对象
│   │   ├── config/                  # 配置类
│   │   ├── util/                    # 工具类
│   │   ├── exception/               # 异常处理
│   │   └── vo/                      # 视图对象
│   ├── src/main/resources/
│   │   ├── db/migration/            # 数据库迁移脚本
│   │   ├── mapper/                  # MyBatis映射文件
│   │   └── application.yml          # 应用配置
│   └── pom.xml                      # Maven配置
│
├── farming-credit-frontend/         # 前端代码
│   ├── src/
│   │   ├── pages/                   # 页面组件 (20+个)
│   │   │   ├── admin/               # 管理员页面
│   │   │   ├── farmer/              # 农户页面
│   │   │   ├── store_owner/         # 店主页面
│   │   │   └── login/               # 登录页面
│   │   ├── common/apis/             # API接口定义
│   │   ├── common/components/       # 公共组件
│   │   ├── layouts/                 # 布局组件
│   │   ├── pinia/stores/            # Pinia状态管理
│   │   ├── router/                  # 路由配置
│   │   └── http/                    # HTTP请求封装
│   ├── package.json                 # 依赖配置
│   └── vite.config.ts               # Vite配置
│
├── .gitignore                       # Git忽略规则
└── README.md                        # 项目说明文档
```

## 快速开始

### 环境要求

| 环境 | 版本要求 |
|------|----------|
| JDK | 17+ |
| Maven | 3.8+ |
| Node.js | 18+ |
| MySQL | 8.0+ |
| Redis | 7.0+ |

### 1. 数据库配置

创建数据库：

```sql
CREATE DATABASE agricultural_supplies_system 
DEFAULT CHARACTER SET utf8mb4 
DEFAULT COLLATE utf8mb4_unicode_ci;
```

### 2. 后端启动

```bash
# 进入后端目录
cd farming-credit-backend

# 修改数据库配置 (src/main/resources/application.yml)
# 配置数据库用户名、密码
# 配置Redis地址、端口

# 编译项目
mvn clean compile

# 启动项目
mvn spring-boot:run
```

后端服务启动后访问：
- API地址: http://localhost:8080/api/v1
- Swagger文档: http://localhost:8080/api/v1/swagger-ui.html

### 3. 前端启动

```bash
# 进入前端目录
cd farming-credit-frontend

# 安装依赖
pnpm install

# 启动开发服务器
pnpm dev
```

前端服务启动后访问：
- 页面地址: http://localhost:5173

### 4. 测试账号

| 角色 | 用户名 | 密码 |
|------|--------|------|
| 农户 | wangdashan | 88888888 |
| 店主 | zhanglaoban | 88888888 |
| 管理员 | admin | admin123 |

## API文档

系统使用 SpringDoc OpenAPI 自动生成API文档，启动后端服务后访问：

- **Swagger UI**: http://localhost:8080/api/v1/swagger-ui.html
- **OpenAPI JSON**: http://localhost:8080/api/v1/v3/api-docs

### 核心API接口

| 模块 | 接口前缀 | 功能说明 |
|------|----------|----------|
| 认证 | `/api/v1/auth` | 登录、注册、获取用户信息 |
| 订单 | `/api/v1/orders` | 订单CRUD、审核、状态流转 |
| 回款 | `/api/v1/repayments` | 回款登记、记录查询 |
| 信用评估 | `/api/v1/credit-evaluations` | 评估计算、评分查询 |
| 商品 | `/api/v1/store/products` | 商品管理、库存预警 |
| 农户 | `/api/v1/store/farmers` | 农户档案、额度管理 |
| 通知 | `/api/v1/notifications` | 消息通知 |
| 系统监控 | `/api/v1/admin/dashboard` | 监控数据、统计信息 |

## 数据库表结构

### 核心数据表

| 表名 | 说明 |
|------|------|
| `user` | 用户表 |
| `farmer` | 农户信息表 |
| `store` | 店铺信息表 |
| `farmer_store_rel` | 农户-店铺关联表 |
| `product` | 商品表 |
| `product_category` | 商品分类表 |
| `order` | 订单表 |
| `order_item` | 订单项表 |
| `repayment` | 回款记录表 |
| `credit_evaluation` | 信用评估表 |
| `notification` | 通知表 |
| `reminder_rule` | 提醒规则表 |
| `reminder_log` | 提醒记录表 |

### 数据库迁移

数据库初始化脚本位于：`farming-credit-backend/src/main/resources/db/migration/`

包含以下迁移文件：
- `V3_5__insert_base_data.sql` - 基础数据（农户、店铺、关联关系）
- `V4__insert_test_orders.sql` - 测试订单数据
- `V5__insert_test_repayments.sql` - 测试回款数据
- `V6__insert_test_evaluations.sql` - 测试评估数据
- `V7__insert_test_reminders.sql` - 测试提醒数据

## 安全机制

### 认证授权
- JWT Token认证
- Spring Security权限控制
- 三角色动态路由权限
- 基于角色的访问控制(RBAC)

### 数据安全
- 密码BCrypt加密存储
- 验证码防暴力破解
- Redis缓存验证码（5分钟过期）
- Cookie安全存储Token

### 接口安全
- 请求频率限制
- CORS跨域配置
- SQL注入防护（MyBatis-Plus参数化查询）
- 操作日志记录

## 开发规范

### 后端规范
- 遵循RESTful API设计规范
- 使用Result统一响应格式
- 异常统一处理（GlobalExceptionHandler）
- 日志规范（SLF4J）

### 前端规范
- TypeScript类型定义完善
- 组件化开发
- Pinia状态管理
- ESLint代码检查

## 部署说明

### 后端部署

```bash
# 打包
mvn clean package -DskipTests

# 运行
java -jar target/farming-credit-backend-0.0.1-SNAPSHOT.jar
```

### 前端部署

```bash
# 构建生产版本
pnpm build

# 部署dist目录到Web服务器（如Nginx）
```

### Nginx配置示例

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # 前端静态文件
    location / {
        root /path/to/dist;
        index index.html;
        try_files $uri $uri/ /index.html;
    }

    # API代理
    location /api/ {
        proxy_pass http://localhost:8080/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

## 常见问题

### Q1: 启动时数据库连接失败？
- 请确保MySQL服务已启动
- 检查`application.yml`中的数据库配置（用户名、密码、端口）
- 确认数据库`agricultural_supplies_system`已创建

### Q2: Redis连接失败？
- 请确保Redis服务已启动
- 检查`application.yml`中的Redis配置（host、port、password）

### Q3: 前端页面无法访问API？
- 请确保后端服务已启动
- 检查前端代理配置（`vite.config.ts`）
- 确认CORS配置正确

### Q4: 验证码不显示？
- 检查Redis服务是否正常运行
- 确认验证码生成接口可访问

## 项目贡献

欢迎提交Issue和Pull Request！

## 许可证

MIT License

## 联系方式

如有问题或建议，请联系：
- 邮箱：yeeshuimaotee@example.com
- GitHub：https://github.com/Yeeshuimaotee/farming-credit-backend