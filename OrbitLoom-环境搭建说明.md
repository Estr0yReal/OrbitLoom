

## 项目简介

OrbitLoom 是一个全栈时间追踪与任务管理平台，采用前后端分离架构。

| 层级 | 技术栈 |
|------|--------|
| 前端 | React 18 + Vite 5 + Tailwind CSS 3 |
| 后端 | Java 17 + Spring Boot 3.2.0 + Spring Data JPA |
| 数据库 | MySQL 8（开发/生产）+ H2（测试） |
| 构建工具 | Maven（后端）+ npm（前端） |

---

## 1. 环境要求

| 工具 | 最低版本 | 说明 |
|------|----------|------|
| JDK | 17+ | 后端编译运行 |
| Node.js | 18+ | 前端开发环境 |
| npm | 9+ | 随 Node.js 安装 |
| MySQL | 8.0+ | 数据库服务 |
| Maven | 3.6+ | 后端构建（或使用 `mvnw` 无需全局安装） |

验证环境：

```bash
java -version        # 确保 >= 17
node -v              # 确保 >= 18
npm -v               # 确保 >= 9
mysql --version      # 确保 >= 8.0
mvn -v               # 可选，Spring Boot 自带 mvnw
```

---

## 2. 克隆项目

```bash
git clone https://github.com/Estr0yReal/OrbitLoom.git
cd OrbitLoom
```

---

## 3. 数据库配置

1. 启动 MySQL 服务，登录并创建数据库：

```sql
CREATE DATABASE orbitloom CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

2. 修改后端配置文件 `backend/src/main/resources/application.properties`：

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/orbitloom?useSSL=false&serverTimezone=UTC
spring.datasource.username=你的数据库用户名
spring.datasource.password=你的数据库密码
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

server.port=8081

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQLDialect
```

> 首次启动时 `ddl-auto=update` 会自动创建表结构。生产环境请改为 `validate` 或 `none`。

---

## 4. 启动后端

```bash
cd backend

# 使用 Maven Wrapper（无需全局安装 Maven）
./mvnw spring-boot:run

# 或使用全局 Maven
mvn spring-boot:run
```

启动成功后，后端运行在 `http://localhost:8081`。

---

## 5. 启动前端

```bash
# 在项目根目录下
npm install
npm run dev
```

启动成功后，前端运行在 `http://localhost:5173`。

---

## 6. 访问应用

| 服务 | 地址 |
|------|------|
| 前端页面 | http://localhost:5173 |
| 后端 API | http://localhost:8081 |

---

## 7. 其他命令

```bash
# 前端构建
npm run build

# 前端预览
npm run preview

# 前端代码检查
npm run lint

# 后端测试
cd backend && ./mvnw test
```

---

## 常见问题

### 端口被占用

- 后端默认 `8081`，修改 `application.properties` 中的 `server.port`
- 前端默认 `5173`，修改 `vite.config.js` 中的 `server.port`

### 数据库连接失败

检查 MySQL 是否已启动，以及 `application.properties` 中的用户名密码是否正确。

### Node 版本不兼容

推荐使用 [nvm](https://github.com/nvm-sh/nvm) 管理 Node 版本：

```bash
nvm install 18
nvm use 18
```
