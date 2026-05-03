# 第四章 系统设计

系统设计是十分关键的，它不但是软件设计过程的第一重要的阶段，而且为了系统总体结构的设计还需依据需求分析进行合理的模块划分，对系统的总体结构加以总体设计，从而进行对数据库的总体设计，以便于后期详细工程设计的实施和进行。该阶段最主要的任务是制定设计方案和软件结构设计。

本节将该系统总体设计结构、系统功能模块设计以及系统数据库设计等对系统进行总体设计。

## 4.1 系统总体架构设计

本系统采用前后端分离的 B/S 架构，整体架构分为前端表现层、后端业务逻辑层和数据存储层三个层次。这种分层架构设计使得各层职责明确，降低了系统的耦合度，提高了系统的可维护性和可扩展性。

前端表现层采用 React 18 框架，使用组件化开发模式，通过 React Router 实现单页面应用的路由管理。前端主要负责用户界面的展示和用户交互，包括时间追踪器、项目看板、任务列表、目标管理等功能模块的界面实现。前端与后端通过 RESTful API 进行通信，采用 JSON 格式进行数据交换，确保了数据传输的高效性和安全性。

后端业务逻辑层采用 SpringBoot 3.2.0 框架，负责处理系统的核心业务逻辑。后端采用 MVC 设计模式，Controller 层负责接收和处理 HTTP 请求，Service 层负责业务逻辑处理，Repository 层负责数据访问操作。后端还集成了安全认证机制，确保只有经过认证的用户才能访问系统功能。

数据存储层采用 MySQL 数据库，负责存储和管理系统的所有数据。数据库设计遵循规范化原则，通过合理的表结构设计和索引优化，确保数据的一致性和查询效率。系统还支持数据备份和恢复功能，保障数据的安全性。

### 4.1.1 前端架构设计

前端采用 React 18 框架，使用函数式组件和 Hooks 进行开发，利用 React Router 实现客户端路由。前端架构采用组件化设计模式，将页面拆分为多个可复用的组件，如 Timer 组件、Projects 组件、Goals 组件等。

前端使用 Tailwind CSS 进行样式设计，采用响应式设计，确保在不同设备上都能提供良好的用户体验。前端还使用 Lucide React 图标库，提供美观的图标设计。

前端状态管理采用 React 的 useState 和 useContext Hooks 进行局部状态管理，通过 Props 和 Context API 在组件之间共享数据。前端使用 Vite 作为构建工具，提供快速的开发体验和优化的生产构建。

### 4.1.2 后端架构设计

后端采用 SpringBoot 3.2.0 框架，使用 Java 17 作为开发语言。后端架构采用分层设计模式，分为 Controller 层、Service 层和 Repository 层。

Controller 层负责接收 HTTP 请求，进行参数验证，调用 Service 层处理业务逻辑，返回响应结果。Controller 层使用 Spring MVC 注解，如 @RestController、@RequestMapping、@GetMapping、@PostMapping 等，提供 RESTful API 接口。

Service 层负责处理业务逻辑，如数据验证、业务规则处理、数据转换等。Service 层使用 @Service 注解，通过依赖注入的方式使用 Repository 层进行数据访问。

Repository 层负责数据访问操作，使用 Spring Data JPA 进行 ORM 映射，简化数据库操作。Repository 层使用 @Repository 注解，继承 JpaRepository 接口，提供基本的 CRUD 操作。

后端还集成了 Spring Security 进行安全认证，使用 JWT 令牌进行身份验证。后端配置了跨域资源共享（CORS），支持前端跨域请求。

### 4.1.3 数据库架构设计

数据库采用 MySQL 8.0，使用 InnoDB 存储引擎，支持事务和外键约束。数据库设计遵循第三范式，通过合理的表结构设计和索引优化，确保数据的一致性和查询效率。

数据库采用逻辑设计和物理设计分离的方式，逻辑设计关注数据的结构和关系，物理设计关注存储和性能优化。数据库还配置了主从复制和读写分离，提高系统的可用性和性能。

## 4.2 系统功能模块设计

根据系统的功能需求分析，将系统划分为多个功能模块，每个模块负责特定的业务功能。模块化的设计使得系统功能清晰，便于开发和维护。

### 4.2.1 用户管理模块

用户管理模块负责用户的注册、登录、个人信息管理等功能。模块采用 Spring Security 进行安全认证，支持基于 JWT 的令牌认证机制。用户注册时系统会校验用户名和邮箱的唯一性，密码采用 BCrypt 算法进行加密存储。用户登录后可以查看和修改个人信息，包括昵称、头像等，系统会实时更新用户数据。

### 4.2.2 项目管理模块

项目管理模块负责项目的创建、查询、修改和删除操作。每个项目包含项目名称、项目描述、项目颜色等属性，用户可以通过颜色快速识别不同的项目。模块支持项目列表的分页查询，提供按项目名称、创建时间等条件的搜索功能，方便用户快速找到目标项目。

### 4.2.3 任务管理模块

任务管理模块负责任务节点的管理，支持任务的层级结构设计。每个任务节点包含任务内容、所属项目、父任务ID、完成状态等属性。模块支持任务的递归查询，能够展示完整的任务树结构。用户可以标记任务的完成状态，系统会实时更新任务进度。

### 4.2.4 时间追踪模块

时间追踪模块是系统的核心模块，负责时间记录的创建和查询。模块提供实时计时器功能，支持开始、暂停、停止等操作。时间记录包含用户ID、项目ID、任务节点ID、任务名称、开始时间、结束时间、持续时长等属性。模块支持按时间范围、项目、标签等条件筛选查询时间记录。

### 4.2.5 标签管理模块

标签管理模块负责标签的创建和管理，支持标签与时间记录的多对多关联。用户可以为不同的时间记录添加标签，便于后续的分类统计和分析。模块支持标签的模糊查询，提供标签云展示功能，直观显示标签的使用频率。

### 4.2.6 目标管理模块

目标管理模块负责目标的设定和进度追踪。每个目标包含目标标题、目标值、当前值、截止日期、目标状态等属性。系统会自动计算目标的完成进度，支持活跃状态和完成状态的切换。用户可以更新目标的当前值，系统会实时调整进度显示。

### 4.2.7 报告分析模块

报告分析模块负责时间数据的统计分析和可视化展示。模块支持按时间、项目、标签、任务等多个维度进行统计分析，能够生成柱状图、饼图、折线图等多种图表形式。用户可以自定义统计时间范围，模块会提供详细的数据分析结果和趋势预测。

### 4.2.8 AI 辅助模块

AI 辅助模块提供智能化的建议和分析功能。模块通过机器学习算法分析用户的时间记录和工作模式，能够识别用户的工作习惯，提供个性化的时间管理建议。模块还能根据项目信息自动生成项目描述和任务建议，提高用户的工作效率。

### 4.2.9 系统设置模块

系统设置模块负责用户偏好设置和系统配置管理。用户可以配置界面主题颜色、显示偏好、通知设置等个性化选项。模块支持配置信息的实时更新，用户修改设置后立即生效。系统管理员可以管理用户的计划类型，控制不同用户的功能访问权限。

## 4.3 数据库设计

数据库的概念设计是对系统需求分析的详细规划，根据实体之间的关系可以让设计者更加的了解每个实体之间的关系。系统的整体 E-R 图如图 4.3 所示。

### 4.3.1 数据库概念设计

根据系统的需求分析，本系统需要设计的主要实体包括：用户、项目、任务节点、时间日志、标签、目标等。这些实体之间存在多种关联关系，需要通过合理的数据库设计来实现。

用户实体是系统的核心实体，与项目、任务节点、时间日志、标签、目标等实体都存在关联关系。项目实体包含多个任务节点，任务节点又可以包含多个时间日志。标签实体与时间日志实体之间存在多对多关联关系，需要通过关联表来实现。目标实体属于用户实体，用户可以设定多个目标。

通过对实体及其关系的分析，可以绘制出系统的 E-R 图，直观展示各实体之间的关系。E-R 图中用矩形表示实体，用椭圆表示属性，用菱形表示关系，用连线表示实体之间的关系。

系统 E-R 图主要包含以下实体关系：

1. 用户与项目的关系：一个用户可以创建多个项目，一个项目只能属于一个用户，这是一对多关系。

2. 项目与任务节点的关系：一个项目可以包含多个任务节点，一个任务节点只能属于一个项目，这是一对多关系。

3. 任务节点与时间日志的关系：一个任务节点可以关联多个时间日志，一个时间日志只能对应一个任务节点，这是一对多关系。

4. 用户与时间日志的关系：一个用户可以创建多个时间日志，一个时间日志只能属于一个用户，这是一对多关系。

5. 项目与时间日志的关系：一个项目可以关联多个时间日志，一个时间日志只能关联一个项目，这是一对多关系。

6. 用户与标签的关系：一个用户可以创建多个标签，一个标签只能属于一个用户，这是一对多关系。

7. 标签与时间日志的关系：一个标签可以关联多个时间日志，一个时间日志可以关联多个标签，这是多对多关系。

8. 用户与目标的关系：一个用户可以设定多个目标，一个目标只能属于一个用户，这是一对多关系。

### 4.3.2 数据库表设计

根据数据库概念设计和 E-R 图分析，本系统的数据库主要包含以下数据表：

#### 1. 用户表（users）

用户表用于存储用户的基本信息和账户状态，是系统的核心数据表。主要字段包括：

- id：BIGINT 类型，用户ID，主键，自增长
- username：VARCHAR 类型，用户名，唯一索引，不允许为空，长度限制为50
- email：VARCHAR 类型，邮箱，唯一索引，不允许为空，长度限制为100
- password：VARCHAR 类型，密码，加密存储，不允许为空，使用BCrypt算法加密
- nickname：VARCHAR 类型，昵称，允许为空，长度限制为50
- avatar_url：VARCHAR 类型，头像URL，允许为空，长度限制为255
- plan：VARCHAR 类型，计划类型，不允许为空，默认为"Free"，包括"Free"和"Pro"两种类型
- active：BOOLEAN 类型，激活状态，不允许为空，默认为true

用户表设置了 username 和 email 的唯一索引，确保用户名和邮箱的唯一性。password 字段使用 BCrypt 算法加密存储，保障用户密码的安全性。

#### 2. 项目表（projects）

项目表用于存储项目的基本信息，是项目管理模块的核心数据表。主要字段包括：

- id：BIGINT 类型，项目ID，主键，自增长
- name：VARCHAR 类型，项目名称，不允许为空，长度限制为100
- description：TEXT 类型，项目描述，允许为空
- user_id：BIGINT 类型，所属用户ID，外键关联 users 表的 id 字段
- color：VARCHAR 类型，项目颜色，十六进制颜色值，允许为空，长度限制为20
- created_at：TIMESTAMP 类型，创建时间，不允许为空，自动生成

项目表通过 user_id 字段与用户表建立外键关联，一个用户可以创建多个项目。color 字段存储十六进制颜色值，用于前端显示项目颜色。

#### 3. 任务节点表（task_nodes）

任务节点表用于存储任务节点的信息，支持任务的层级结构。主要字段包括：

- id：BIGINT 类型，任务节点ID，主键，自增长
- project_id：BIGINT 类型，所属项目ID，外键关联 projects 表的 id 字段
- content：VARCHAR 类型，任务内容，不允许为空，长度限制为500
- parent_id：BIGINT 类型，父任务ID，外键关联 task_nodes 表的 id 字段，允许为空，支持任务层级
- is_completed：BOOLEAN 类型，完成状态，不允许为空，默认为false

任务节点表通过 project_id 字段与项目表建立外键关联，一个项目可以包含多个任务节点。parent_id 字段通过自关联实现任务的层级结构，允许创建父子任务关系。

#### 4. 时间日志表（time_logs）

时间日志表用于存储时间记录的详细信息，是时间追踪模块的核心数据表。主要字段包括：

- id：BIGINT 类型，时间日志ID，主键，自增长
- user_id：BIGINT 类型，用户ID，外键关联 users 表的 id 字段
- project_id：BIGINT 类型，项目ID，外键关联 projects 表的 id 字段，允许为空
- task_node_id：BIGINT 类型，任务节点ID，外键关联 task_nodes 表的 id 字段，允许为空
- task_name：VARCHAR 类型，任务名称，不允许为空，长度限制为200
- start_time：TIMESTAMP 类型，开始时间，不允许为空
- end_time：TIMESTAMP 类型，结束时间，允许为空
- duration：DOUBLE 类型，持续时长，不允许为空，单位为小时，精度为小数点后6位

时间日志表通过 user_id、project_id、task_node_id 字段分别与用户表、项目表、任务节点表建立外键关联。duration 字段自动计算，值为 (end_time - start_time) 的小时数。

#### 5. 标签表（tags）

标签表用于存储标签的基本信息，是标签管理模块的核心数据表。主要字段包括：

- id：BIGINT 类型，标签ID，主键，自增长
- name：VARCHAR 类型，标签名称，不允许为空，长度限制为50

标签表设计简单，主要存储标签名称。标签与时间日志的关系通过关联表实现多对多关系。

#### 6. 目标表（goals）

目标表用于存储目标的设定和进度信息，是目标管理模块的核心数据表。主要字段包括：

- id：BIGINT 类型，目标ID，主键，自增长
- user_id：BIGINT 类型，用户ID，外键关联 users 表的 id 字段
- title：VARCHAR 类型，目标标题，不允许为空，长度限制为200
- target_value：DOUBLE 类型，目标值，不允许为空
- current_value：DOUBLE 类型，当前值，不允许为空，默认为0
- deadline：DATE 类型，截止日期，允许为空
- status：VARCHAR 类型，目标状态，不允许为空，枚举类型，包括"ACTIVE"和"COMPLETED"

目标表通过 user_id 字段与用户表建立外键关联，一个用户可以设定多个目标。status 字段使用枚举类型，确保状态值的有效性。

#### 7. 时间日志标签关联表（time_log_tags）

时间日志标签关联表用于存储时间日志和标签的多对多关联关系。主要字段包括：

- time_log_id：BIGINT 类型，时间日志ID，外键关联 time_logs 表的 id 字段
- tag_id：BIGINT 类型，标签ID，外键关联 tags 表的 id 字段

关联表设置了 (time_log_id, tag_id) 的联合主键，确保同一个时间日志不会重复关联同一个标签。同时还在 time_log_id 和 tag_id 字段上分别建立索引，提高查询效率。

### 4.3.3 数据库索引设计

为了提高数据库查询性能，系统在关键表上建立了索引：

1. 用户表：在 username 和 email 字段上建立唯一索引，在 id 字段上建立主键索引。

2. 项目表：在 user_id 字段上建立普通索引，加速按用户查询项目。

3. 任务节点表：在 project_id 和 parent_id 字段上建立普通索引，加速按项目和父任务查询。

4. 时间日志表：在 user_id、project_id、task_node_id 字段上建立普通索引，在 start_time 和 end_time 字段上建立联合索引，加速时间范围查询。

5. 标签表：在 id 字段上建立主键索引。

6. 目标表：在 user_id 和 status 字段上建立普通索引，加速按用户和状态查询。

7. 时间日志标签关联表：在 time_log_id 和 tag_id 字段上建立普通索引，加速多对多查询。

索引的设计遵循"最左前缀原则"和"选择性原则"，确保索引的有效性和高效性。

## 4.4 系统流程设计

系统流程设计主要对系统开发流程、系统操作流程以及各个功能模块的业务流程进行详细说明，为系统的开发和使用提供明确的指导。

### 4.4.1 系统开发流程

系统开发采用敏捷开发方法，分为需求分析、系统设计、编码实现、测试验证和部署维护五个阶段。

需求分析阶段主要进行用户需求调研和需求规格说明书的编写，明确系统的功能需求和非功能需求。系统设计阶段包括架构设计、数据库设计和详细设计，输出设计文档。编码实现阶段按照设计文档进行前端和后端的编码开发，采用版本控制工具管理代码。测试验证阶段进行单元测试、集成测试和系统测试，确保系统的质量和稳定性。部署维护阶段将系统部署到生产环境，进行日常监控和维护。

### 4.4.2 系统操作流程

系统操作流程主要包括用户注册登录、项目管理、时间记录、数据分析等主要功能的使用流程。

用户首次使用系统需要先进行注册，提供用户名、邮箱和密码等信息。注册成功后使用用户名和邮箱登录系统。登录后用户可以创建项目，在项目中添加任务，使用计时器记录工作时间，为时间记录添加标签，设定个人目标，查看分析报告等。系统提供直观的操作界面和清晰的操作指引，用户可以快速掌握系统的使用方法。

### 4.4.3 用户登录流程

用户登录流程是用户访问系统的核心流程，确保只有经过认证的用户才能使用系统功能。

用户在登录页面输入用户名和密码，点击登录按钮。前端对输入数据进行格式验证，确保用户名和密码不为空。验证通过后，前端将登录信息发送到后端认证接口 /api/auth/login，后端验证用户名和密码的正确性。验证成功后，后端生成 JWT 令牌并返回给前端，前端将令牌存储在本地存储（localStorage）中。后续的请求都会在请求头的 Authorization 字段中携带该令牌，后端验证令牌的有效性后允许访问受保护的资源。

登录流程还包括密码重置、账户激活等功能，确保用户账户的安全性和可用性。如果登录失败，后端返回相应的错误信息，前端显示错误提示。

### 4.4.4 数据添加流程

数据添加流程包括项目创建、任务创建、标签创建、目标创建等数据的添加操作。

用户在相应的功能模块点击创建按钮，系统弹出创建对话框，要求用户填写必要的信息。前端对输入数据进行验证，检查数据的格式、长度、必填项等，确保数据的有效性和完整性。验证通过后，前端将数据发送到后端 API，后端进行业务逻辑处理，如数据唯一性检查、默认值设置等，然后进行数据持久化操作。后端返回操作结果，前端根据结果显示相应的提示信息，成功则刷新数据列表，失败则显示错误信息。

数据添加流程还包括数据验证、错误处理、成功反馈等环节，确保数据添加的准确性和用户体验。

### 4.4.5 数据修改流程

数据修改流程包括项目信息修改、任务状态更新、标签信息修改、目标进度更新等数据的修改操作。

用户在数据列表中找到要修改的数据，点击编辑按钮。系统弹出编辑对话框，显示当前数据的信息。用户修改相应的字段后提交，前端对修改后的数据进行验证，检查数据的格式、长度等。验证通过后，前端将修改后的数据发送到后端 API，后端进行权限检查，确保用户有权限修改该数据，然后更新数据库中的相应记录。后端返回操作结果，前端刷新数据列表并展示提示信息。

数据修改流程还包括并发控制、数据一致性检查等机制，确保数据修改的安全性。对于关键字段，系统会检查数据是否被其他用户修改，避免数据覆盖。

### 4.4.6 数据删除流程

数据删除流程包括项目删除、任务删除、标签删除、时间记录删除等数据的删除操作。

用户在数据列表中选中要删除的数据，点击删除按钮。系统弹出确认对话框，提示用户确认删除操作，防止误删。用户确认后，前端将删除请求发送到后端 API，后端进行权限检查和数据验证。对于有关联关系的数据，后端会先删除或更新关联数据，然后再删除主数据。例如，删除项目时会检查是否有关联的任务和时间记录，如果有则提示用户先删除关联数据或级联删除。后端返回操作结果，前端刷新数据列表并展示提示信息。

数据删除流程还包括删除确认、删除回滚、删除日志记录等机制，确保数据删除的安全性和可追溯性。对于重要数据，系统会记录删除日志，包括删除时间、删除人员、删除原因等信息。

## 4.5 模块类图设计

模块类图设计主要对系统的核心功能模块进行类图设计，展示模块中各个类之间的关系和交互方式，为系统的编码实现提供设计依据。

### 4.5.1 用户管理模块类图

用户管理模块主要包括 User 实体类和相关的管理类。

User 类使用 @Data 注解（Lombok），包含用户的基本属性，如 id（Long 类型）、username（String 类型）、email（String 类型）、password（String 类型）、nickname（String 类型）、avatarUrl（String 类型）、plan（String 类型，默认"Free"）、active（Boolean 类型，默认true）等。User 类使用 @Entity 注解标记为实体类，使用 @Table(name = "users") 指定对应的数据库表。

UserRepository 接口继承自 JpaRepository<User, Long>，提供了用户的数据库访问方法，如 Optional<User> findByUsername(String username)、Optional<User> findByEmail(String email)、boolean existsByUsername(String username)、boolean existsByEmail(String email) 等。

UserService 类使用 @Service 注解，负责用户的业务逻辑处理，提供了用户注册、登录、信息修改等方法，如 User register(UserRegistrationDto dto)、JwtResponse login(LoginDto dto）、User updateProfile(Long userId, UserProfileUpdateDto dto) 等。

UserController 类使用 @RestController 注解，负责处理 HTTP 请求，提供了用户相关的 REST API 接口，如 POST /api/auth/register、POST /api/auth/login、GET /api/users/profile、PUT /api/users/profile 等。

User 类与 Repository、Service、Controller 之间存在依赖关系，Controller 调用 Service，Service 调用 Repository，Repository 负责数据库操作。

### 4.5.2 项目管理模块类图

项目管理模块主要包括 Project 实体类和相关的管理类。

Project 类使用 @Data、@NoArgsConstructor、@AllArgsConstructor 注解，包含项目的基本属性，如 id（Long 类型）、name（String 类型）、description（String 类型）、userId（Long 类型）、color（String 类型）、createdAt（LocalDateTime 类型）等。Project 类使用 @Entity 注解标记为实体类，使用 @Table(name = "projects") 指定对应的数据库表。

ProjectRepository 接口继承自 JpaRepository<Project, Long>，提供了项目的数据库访问方法，如 List<Project> findByUserId(Long userId)、Optional<Project> findByNameContaining(String name）、List<Project> findByUserIdOrderByCreatedAtDesc(Long userId) 等。

ProjectService 类使用 @Service 注解，负责项目的业务逻辑处理，提供了项目创建、查询、修改、删除等方法，如 Project createProject(ProjectCreateDto dto）、List<Project> getProjectsByUser(Long userId）、Project updateProject(Long projectId, ProjectUpdateDto dto）、void deleteProject(Long projectId) 等。

ProjectController 类使用 @RestController 注解，负责处理 HTTP 请求，提供了项目相关的 REST API 接口，如 GET /api/projects、POST /api/projects、GET /api/projects/{id}、PUT /api/projects/{id}、DELETE /api/projects/{id} 等。

Project 类与 User 类之间存在多对一关系，通过 userId 字段关联。Project 类与 TaskNode 类之间存在一对多关系，一个项目可以包含多个任务节点。

### 4.5.3 时间追踪模块类图

时间追踪模块主要包括 TimeLog 实体类和相关的管理类。

TimeLog 类使用 @Data、@NoArgsConstructor、@AllArgsConstructor 注解，包含时间记录的详细属性，如 id（Long 类型）、userId（Long 类型）、projectId（Long 类型）、taskNodeId（Long 类型）、taskName（String 类型）、startTime（LocalDateTime 类型）、endTime（LocalDateTime 类型）、duration（Double 类型）、tags（Set<Tag> 类型）等。TimeLog 类使用 @Entity 注解标记为实体类，使用 @Table(name = "time_logs") 指定对应的数据库表。tags 字段使用 @ManyToMany 注解，通过关联表实现多对多关系。

TimeLogRepository 接口继承自 JpaRepository<TimeLog, Long>，提供了时间日志的数据库访问方法，如 List<TimeLog> findByUserId(Long userId)、List<TimeLog> findByProjectId(Long projectId）、List<TimeLog> findByUserIdAndStartTimeBetween(Long userId, LocalDateTime start, LocalDateTime end) 等。

TimeLogService 类使用 @Service 注解，负责时间记录的业务逻辑处理，提供了时间记录创建、查询、统计分析等方法，如 TimeLog createTimeLog(TimeLogCreateDto dto）、List<TimeLog> getTimeLogsByUser(Long userId）、StatisticsDto getStatistics(Long userId, StatisticsQueryDto query) 等。

TimeLogController 类使用 @RestController 注解，负责处理 HTTP 请求，提供了时间日志相关的 REST API 接口，如 GET /api/time-logs、POST /api/time-logs、GET /api/time-logs/statistics、GET /api/time-logs/{id} 等。

TimeLog 类与 User 类之间存在多对一关系，通过 userId 字段关联。TimeLog 类与 Project 类之间存在多对一关系，通过 projectId 字段关联。TimeLog 类与 TaskNode 类之间存在多对一关系，通过 taskNodeId 字段关联。TimeLog 类与 Tag 类之间存在多对多关系，通过关联表实现。

### 4.5.4 目标管理模块类图

目标管理模块主要包括 Goal 实体类和相关的管理类。

Goal 类使用 @Data、@NoArgsConstructor、@AllArgsConstructor 注解，包含目标的基本属性，如 id（Long 类型）、userId（Long 类型）、title（String 类型）、targetValue（Double 类型）、currentValue（Double 类型）、deadline（LocalDate 类型）、status（GoalStatus 类型）等。Goal 类使用 @Entity 注解标记为实体类，使用 @Table(name = "goals") 指定对应的数据库表。GoalStatus 是一个枚举类型，定义了 ACTIVE 和 COMPLETED 两种状态。

Goal 类还提供了 getProgress() 方法，计算目标的完成进度，公式为 (currentValue / targetValue) * 100，返回百分比值。

GoalRepository 接口继承自 JpaRepository<Goal, Long>，提供了目标的数据库访问方法，如 List<Goal> findByUserId(Long userId)、List<Goal> findByStatus(GoalStatus status）、List<Goal> findByUserIdAndStatus(Long userId, GoalStatus status) 等。

GoalService 类使用 @Service 注解，负责目标的业务逻辑处理，提供了目标创建、查询、进度更新、状态管理等方法，如 Goal createGoal(GoalCreateDto dto）、List<Goal> getGoalsByUser(Long userId）、void updateProgress(Long goalId, double value）、void completeGoal(Long goalId) 等。

GoalController 类使用 @RestController 注解，负责处理 HTTP 请求，提供了目标相关的 REST API 接口，如 GET /api/goals、POST /api/goals、GET /api/goals/{id}、PUT /api/goals/{id}/progress、PUT /api/goals/{id}/complete 等。

Goal 类与 User 类之间存在多对一关系，通过 userId 字段关联。Goal 类还包含了状态管理逻辑，当进度达到目标值时自动切换到完成状态。