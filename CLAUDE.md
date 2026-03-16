# Lite Gateway 产品架构设计文档（企业级满分版）

> 版本：v4.0 | 更新日期：2026-03-16
> 目标：对标Kong Manager、Apache APISIX Dashboard

---

## 一、设计原则

- 用户路径优先
- 不超过三级菜单
- 路由配置单页完成
- 运维能力嵌入业务场景

---

## 二、最终菜单结构（v4.0）

```
📊 仪表盘
   └── 全局概览

🚦 流量引擎
   ├── 路由管理
   │   ├── 路由列表
   │   └── 路由画布
   │
   ├── 服务管理
   │   ├── 服务列表
   │   └── 服务实例
   │
   ├── 流量策略
   │   ├── 限流策略
   │   ├── 熔断策略
   │   ├── 重试策略
   │   └── 灰度发布
   │
   └── 策略模板
       ├── 限流模板
       ├── 熔断模板
       └── 灰度模板

🛡 安全中心
   ├── TLS证书管理
   │
   ├── 网络访问控制
   │   └── IP黑名单
   │
   ├── API认证
   │   ├── JWT配置
   │   ├── API Key
   │   └── OAuth配置
   │
   ├── 免鉴权API
   │
   └── WAF规则

📡 可观测中心
   ├── 实时流量
   ├── 访问日志
   ├── 指标监控
   ├── 链路追踪
   └── 告警中心

🧩 插件中心
   ├── 插件市场
   ├── 自定义插件
   └── 插件绑定

🤖 AI中心
   ├── AI路由生成
   ├── AI流量优化
   ├── AI异常分析
   └── AI策略推荐

⚙ 平台管理
   ├── 租户管理
   ├── 用户管理
   ├── 角色权限
   ├── 系统配置
   └── 操作审计

ⓘ 关于
```

---

## 三、核心设计：路由画布（Route Canvas）

### 设计目标
> 所有路由配置只在一个页面完成，类似流量编排系统

### 路由画布结构

```
① 基础配置
   - 路径、Method、Host、协议、描述

② 服务转发
   - 目标服务、负载均衡策略、权重配置、超时、重试

③ 流量治理
   - 限流、熔断、灰度发布、流量镜像

④ 请求处理
   - URL重写、Header转换、Body转换、缓存策略

⑤ 安全控制
   - 鉴权方式、IP控制、WAF规则、数据脱敏

⑥ 插件扩展
   - Lua插件、Wasm插件、自定义插件

⑦ 可观测配置
   - 日志级别、tracing开关、metrics开关
```

### 流量管道视觉设计

```
Client → Auth → RateLimit → Rewrite → WAF → LoadBalance → Service
```

---

## 四、系统信息架构

### 核心对象关系

```
Tenant (租户)
   │
   └── Workspace (工作空间)
        │
        └── Service (服务)
             │
             └── API (接口)
                  │
                  └── Route (路由)
                       │
                       ├── Policy (策略)
                       │    - rate_limit
                       │    - circuit_break
                       │    - canary
                       │    - auth
                       │    - ip_filter
                       │    - waf
                       │
                       └── Plugin (插件)
```

---

## 五、核心数据库表

```
gateway_service      - 服务管理
gateway_api         - API管理
gateway_route       - 路由管理
gateway_policy       - 策略模板
gateway_plugin       - 插件管理
gateway_route_plugin - 路由插件绑定
gateway_route_policy - 路由策略绑定
gateway_certificate  - TLS证书
gateway_audit_log   - 审计日志
```

---

## 六、路由文件位置（v4.0）

```
apps/web-antdv-next/src/
├── router/routes/modules/gateway.ts  # 网关路由配置
└── views/
    ├── dashboard/
    │   └── index.vue                # 仪表盘 - 全局概览
    ├── gateway/
    │   ├── canvas/                   # 路由画布（核心）
    │   │   ├── RouteCanvas.vue
    │   │   ├── CanvasNode.vue
    │   │   ├── DebugPanel.vue
    │   │   └── RuntimeMetrics.vue
    │   ├── service.vue              # 服务列表
    │   ├── service-detail.vue       # 服务详情
    │   ├── api.vue                  # API管理
    │   ├── circuit-breaker.vue      # 熔断策略
    │   ├── canary.vue               # 灰度发布
    │   ├── retry-config.vue         # 重试策略
    │   ├── metrics-config.vue       # 指标监控
    │   ├── trace-config.vue         # 链路追踪
    │   ├── health-check.vue         # 服务健康
    │   ├── tenant.vue               # 租户管理
    │   ├── plugin.vue               # 插件市场
    │   ├── feature-config.vue       # 功能开关
    │   └── auth-config.vue          # JWT配置
    ├── route/
    │   └── index.vue                # 路由列表
    ├── rate-limit/
    │   └── index.vue                # 限流策略
    ├── security/
    │   ├── certificate.vue         # TLS证书管理
    │   ├── ip-blacklist.vue         # IP黑名单
    │   └── whitelist.vue            # IP白名单（已合并到安全中心）
    ├── observability/
    │   ├── realtime/
    │   │   ├── traffic.vue          # 实时流量
    │   │   ├── health.vue           # 服务健康
    │   │   └── load.vue             # 网关负载
    │   ├── performance/
    │   │   ├── slow.vue             # 慢接口排行
    │   │   ├── latency.vue          # 延迟分布
    │   │   └── qps.vue              # QPS趋势
    │   ├── error/
    │   │   ├── code.vue             # 错误码统计
    │   │   └── exception.vue        # 异常请求
    │   ├── trace.vue                # 链路追踪
    │   └── log.vue                  # 访问日志
    ├── plugin/
    │   ├── market.vue               # 插件市场
    │   ├── installed.vue            # 已安装插件
    │   ├── custom.vue               # 自定义插件
    │   └── binding.vue              # 插件绑定
    ├── system/
    │   └── user.vue                 # 用户管理
    └── log/
        └── index.vue                # 访问日志/操作审计
```

---

## 七、当前实现状态（v4.0）

### 第一期（已完成）

| 菜单 | 路由路径 | 页面文件 | 状态 |
|------|----------|----------|------|
| 仪表盘 | /dashboard | dashboard/index.vue | ✅ |
| **流量引擎-路由管理** | | | |
| - 路由列表 | /traffic/routes/list | route/index.vue | ✅ |
| - 路由画布 | /traffic/routes/canvas/:id | gateway/canvas/RouteCanvas.vue | ✅ |
| **流量引擎-服务管理** | | | |
| - 服务列表 | /traffic/services/list | gateway/service.vue | ✅ |
| - 服务实例 | /traffic/services/instance | gateway/service-detail.vue | ✅ |
| **流量引擎-流量策略** | | | |
| - 限流策略 | /traffic/policy/rate-limit | rate-limit/index.vue | ✅ |
| - 熔断策略 | /traffic/policy/circuit-breaker | gateway/circuit-breaker.vue | ✅ |
| - 重试策略 | /traffic/policy/retry | gateway/retry-config.vue | ✅ |
| - 灰度发布 | /traffic/policy/canary | gateway/canary.vue | ✅ |
| **流量引擎-策略模板** | | | |
| - 限流模板 | /traffic/templates/rate-limit-template | rate-limit/index.vue | ✅ |
| - 熔断模板 | /traffic/templates/circuit-breaker-template | gateway/circuit-breaker.vue | ✅ |
| - 灰度模板 | /traffic/templates/canary-template | gateway/canary.vue | ✅ |
| **安全中心** | | | |
| - TLS证书 | /security/certificate | security/certificate.vue | ✅ |
| - IP黑名单 | /security/network/blacklist | security/ip-blacklist.vue | ✅ |
| - JWT配置 | /security/auth/jwt | security/auth-config.vue | ✅ |
| - API Key | /security/auth/api-key | security/auth/api-key.vue | ✅ |
| - OAuth配置 | /security/auth/oauth | security/auth/oauth.vue | ✅ |
| - 免鉴权API | /security/public | security/whitelist.vue | ✅ |
| - SQL注入 | /security/waf/sql | security/waf/sql.vue | ✅ |
| - XSS防护 | /security/waf/xss | security/waf/xss.vue | ✅ |
| - 自定义规则 | /security/waf/custom | security/waf/custom.vue | ✅ |
| **可观测中心** | | | |
| - 实时流量 | /observability/realtime/traffic | observability/realtime/traffic.vue | ✅ |
| - 服务健康 | /observability/realtime/health | observability/realtime/health.vue | ✅ |
| - 访问日志 | /observability/log | log/index.vue | ✅ |
| - QPS趋势 | /observability/metrics/qps | observability/performance/qps.vue | ✅ |
| - 延迟分布 | /observability/metrics/latency | observability/performance/latency.vue | ✅ |
| - 慢接口排行 | /observability/metrics/slow | observability/performance/slow.vue | ✅ |
| - 链路追踪 | /observability/trace | observability/trace.vue | ✅ |
| - 告警中心 | /observability/alarm | observability/alarm.vue | ✅ |
| **插件中心** | | | |
| - 插件市场 | /plugin/market | gateway/plugin.vue | ✅ |
| - 自定义插件 | /plugin/custom | plugin/custom.vue | ✅ |
| - 插件绑定 | /plugin/binding | plugin/binding.vue | ✅ |
| **平台管理** | | | |
| - 租户管理 | /platform/tenant | gateway/tenant.vue | ✅ |
| - 用户管理 | /platform/user | system/user.vue | ✅ |
| - 操作审计 | /platform/audit | log/index.vue | ✅ |
| **关于** | /about | _core/about/index.vue | ✅ |

### 第二期（待实现）

- AI中心（AI路由生成、AI流量优化、AI异常分析、AI策略推荐）
- 平台管理（角色权限、网关配置、集群配置）

---

## 八、路由画布Tab设计

```typescript
// 路由画布Tab配置
const routeCanvasTabs = [
  { key: 'basic', label: '基础配置', icon: 'SettingOutlined' },
  { key: 'forward', label: '服务转发', icon: 'ForwardOutlined' },
  { key: 'traffic', label: '流量治理', icon: 'ThunderboltOutlined' },
  { key: 'request', label: '请求处理', icon: 'SwapOutlined' },
  { key: 'security', label: '安全控制', icon: 'SafetyOutlined' },
  { key: 'plugin', label: '插件扩展', icon: 'AppstoreOutlined' },
  { key: 'observability', label: '可观测', icon: 'FundOutlined' },
];
```

---

## 九、关键交互逻辑

### 1. 路由画布保存逻辑
- 支持草稿保存
- 支持立即发布
- 支持灰度发布

### 2. 策略模板引用
- 可选择已有模板快速填充
- 可自定义配置覆盖模板
- 模板修改后自动同步

### 3. 服务路由联动
- 服务详情页可直接跳转到路由画布
- 路由画布自动填充目标服务信息
