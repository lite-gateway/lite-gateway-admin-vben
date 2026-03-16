import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  // ========== 1. 仪表盘 ==========
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: () => import('#/views/dashboard/index.vue'),
    meta: {
      icon: 'DashboardOutlined',
      keepAlive: true,
      order: 100,
      title: '仪表盘',
    },
  },

  // ========== 2. 流量引擎 ==========
  {
    path: '/traffic',
    name: 'TrafficEngine',
    meta: {
      icon: 'RocketOutlined',
      order: 200,
      title: '流量引擎',
    },
    children: [
      // 2.1 路由管理
      {
        path: 'routes',
        name: 'TrafficRoutes',
        meta: {
          icon: 'BranchesOutlined',
          keepAlive: true,
          title: '路由管理',
        },
        children: [
          {
            path: 'list',
            name: 'RouteList',
            component: () => import('#/views/route/index.vue'),
            meta: { icon: 'UnorderedListOutlined', keepAlive: true, title: '路由列表' },
          },
          {
            path: 'canvas/:id',
            name: 'RouteCanvas',
            component: () => import('#/views/gateway/canvas/RouteCanvas.vue'),
            meta: { icon: 'AimOutlined', title: '路由画布' },
          },
        ],
      },

      // 2.2 服务管理
      {
        path: 'services',
        name: 'TrafficServices',
        meta: {
          icon: 'CloudServerOutlined',
          keepAlive: true,
          title: '服务管理',
        },
        children: [
          {
            path: 'list',
            name: 'ServiceList',
            component: () => import('#/views/gateway/service.vue'),
            meta: { icon: 'AppstoreOutlined', keepAlive: true, title: '服务列表' },
          },
          {
            path: 'instance',
            name: 'ServiceInstance',
            component: () => import('#/views/gateway/service-detail.vue'),
            meta: { icon: 'ClusterOutlined', keepAlive: true, title: '服务实例' },
          },
        ],
      },

      // 2.3 流量策略
      {
        path: 'policy',
        name: 'TrafficPolicy',
        meta: {
          icon: 'ThunderboltOutlined',
          keepAlive: true,
          title: '流量策略',
        },
        children: [
          {
            path: 'rate-limit',
            name: 'PolicyRateLimit',
            component: () => import('#/views/rate-limit/index.vue'),
            meta: { icon: 'ClockCircleOutlined', keepAlive: true, title: '限流策略' },
          },
          {
            path: 'circuit-breaker',
            name: 'PolicyCircuitBreaker',
            component: () => import('#/views/gateway/circuit-breaker.vue'),
            meta: { icon: 'DisconnectOutlined', keepAlive: true, title: '熔断策略' },
          },
          {
            path: 'retry',
            name: 'PolicyRetry',
            component: () => import('#/views/gateway/retry-config.vue'),
            meta: { icon: 'RedoOutlined', keepAlive: true, title: '重试策略' },
          },
          {
            path: 'canary',
            name: 'PolicyCanary',
            component: () => import('#/views/gateway/canary.vue'),
            meta: { icon: 'PercentageOutlined', keepAlive: true, title: '灰度发布' },
          },
        ],
      },

      // 2.4 策略模板
      {
        path: 'templates',
        name: 'TrafficTemplates',
        meta: {
          icon: 'ExperimentOutlined',
          keepAlive: true,
          title: '策略模板',
        },
        children: [
          {
            path: 'rate-limit-template',
            name: 'RateLimitTemplate',
            component: () => import('#/views/rate-limit/index.vue'),
            meta: { icon: 'ClockCircleOutlined', keepAlive: true, title: '限流模板' },
          },
          {
            path: 'circuit-breaker-template',
            name: 'CircuitBreakerTemplate',
            component: () => import('#/views/gateway/circuit-breaker.vue'),
            meta: { icon: 'DisconnectOutlined', keepAlive: true, title: '熔断模板' },
          },
          {
            path: 'canary-template',
            name: 'CanaryTemplate',
            component: () => import('#/views/gateway/canary.vue'),
            meta: { icon: 'PercentageOutlined', keepAlive: true, title: '灰度模板' },
          },
        ],
      },
    ],
  },

  // ========== 3. 安全中心 ==========
  {
    path: '/security',
    name: 'Security',
    meta: {
      icon: 'SafetyOutlined',
      order: 300,
      title: '安全中心',
    },
    children: [
      // TLS证书管理
      {
        path: 'certificate',
        name: 'Certificate',
        component: () => import('#/views/security/certificate.vue'),
        meta: { icon: 'SafetyCertificateOutlined', keepAlive: true, title: 'TLS证书管理' },
      },

      // 网络访问控制
      {
        path: 'network',
        name: 'SecurityNetwork',
        meta: {
          icon: 'StopOutlined',
          keepAlive: true,
          title: '网络访问控制',
        },
        children: [
          {
            path: 'blacklist',
            name: 'IpBlacklist',
            component: () => import('#/views/security/ip-blacklist.vue'),
            meta: { icon: 'StopOutlined', keepAlive: true, title: 'IP黑名单' },
          },
        ],
      },

      // API认证
      {
        path: 'auth',
        name: 'SecurityAuth',
        meta: {
          icon: 'KeyOutlined',
          keepAlive: true,
          title: 'API认证',
        },
        children: [
          {
            path: 'jwt',
            name: 'AuthJwt',
            component: () => import('#/views/security/auth-config.vue'),
            meta: { icon: 'LockOutlined', keepAlive: true, title: 'JWT配置' },
          },
          {
            path: 'api-key',
            name: 'AuthApiKey',
            component: () => import('#/views/security/auth/api-key.vue'),
            meta: { icon: 'KeyOutlined', keepAlive: true, title: 'API Key' },
          },
          {
            path: 'oauth',
            name: 'AuthOauth',
            component: () => import('#/views/security/auth/oauth.vue'),
            meta: { icon: 'AuthOutlined', keepAlive: true, title: 'OAuth配置' },
          },
        ],
      },

      // 免鉴权API
      {
        path: 'public',
        name: 'PublicApi',
        component: () => import('#/views/security/whitelist.vue'),
        meta: { icon: 'GlobalOutlined', keepAlive: true, title: '免鉴权API' },
      },

      // WAF规则
      {
        path: 'waf',
        name: 'SecurityWaf',
        meta: {
          icon: 'ShieldOutlined',
          keepAlive: true,
          title: 'WAF规则',
        },
        children: [
          {
            path: 'sql',
            name: 'WafSql',
            component: () => import('#/views/security/waf/sql.vue'),
            meta: { icon: 'BugOutlined', keepAlive: true, title: 'SQL注入' },
          },
          {
            path: 'xss',
            name: 'WafXss',
            component: () => import('#/views/security/waf/xss.vue'),
            meta: { icon: 'BugOutlined', keepAlive: true, title: 'XSS防护' },
          },
          {
            path: 'custom',
            name: 'WafCustom',
            component: () => import('#/views/security/waf/custom.vue'),
            meta: { icon: 'EditOutlined', keepAlive: true, title: '自定义规则' },
          },
        ],
      },
    ],
  },

  // ========== 4. 可观测中心 ==========
  {
    path: '/observability',
    name: 'Observability',
    meta: {
      icon: 'FundOutlined',
      order: 400,
      title: '可观测中心',
    },
    redirect: '/observability/realtime/traffic',
    children: [
      // 实时流量
      {
        path: 'realtime',
        name: 'ObsRealtime',
        meta: {
          icon: 'DashboardOutlined',
          keepAlive: true,
          title: '实时流量',
        },
        children: [
          {
            path: 'traffic',
            name: 'RealtimeTraffic',
            component: () => import('#/views/observability/realtime/traffic.vue'),
            meta: { icon: 'LineChartOutlined', keepAlive: true, title: '实时流量' },
          },
          {
            path: 'health',
            name: 'RealtimeHealth',
            component: () => import('#/views/observability/realtime/health.vue'),
            meta: { icon: 'HeartOutlined', keepAlive: true, title: '服务健康' },
          },
        ],
      },

      // 访问日志
      {
        path: 'log',
        name: 'AccessLog',
        component: () => import('#/views/log/index.vue'),
        meta: { icon: 'FileTextOutlined', keepAlive: true, title: '访问日志' },
      },

      // 指标监控
      {
        path: 'metrics',
        name: 'ObsMetrics',
        meta: {
          icon: 'BarChartOutlined',
          keepAlive: true,
          title: '指标监控',
        },
        children: [
          {
            path: 'qps',
            name: 'MetricsQps',
            component: () => import('#/views/observability/performance/qps.vue'),
            meta: { icon: 'LineChartOutlined', keepAlive: true, title: 'QPS趋势' },
          },
          {
            path: 'latency',
            name: 'MetricsLatency',
            component: () => import('#/views/observability/performance/latency.vue'),
            meta: { icon: 'ClockCircleOutlined', keepAlive: true, title: '延迟分布' },
          },
          {
            path: 'slow',
            name: 'MetricsSlow',
            component: () => import('#/views/observability/performance/slow.vue'),
            meta: { icon: 'TortoiseOutlined', keepAlive: true, title: '慢接口排行' },
          },
        ],
      },

      // 链路追踪
      {
        path: 'trace',
        name: 'Trace',
        component: () => import('#/views/observability/trace.vue'),
        meta: { icon: 'NodeExpandOutlined', keepAlive: true, title: '链路追踪' },
      },

      // 告警中心
      {
        path: 'alarm',
        name: 'AlarmCenter',
        component: () => import('#/views/observability/alarm.vue'),
        meta: { icon: 'AlertOutlined', keepAlive: true, title: '告警中心' },
      },
    ],
  },

  // ========== 5. 插件中心 ==========
  {
    path: '/plugin',
    name: 'Plugin',
    meta: {
      icon: 'AppstoreOutlined',
      order: 500,
      title: '插件中心',
    },
    children: [
      {
        path: 'market',
        name: 'PluginMarket',
        component: () => import('#/views/gateway/plugin.vue'),
        meta: { icon: 'ShopOutlined', keepAlive: true, title: '插件市场' },
      },
      {
        path: 'custom',
        name: 'PluginCustom',
        component: () => import('#/views/plugin/custom.vue'),
        meta: { icon: 'CodeOutlined', keepAlive: true, title: '自定义插件' },
      },
      {
        path: 'binding',
        name: 'PluginBinding',
        component: () => import('#/views/plugin/binding.vue'),
        meta: { icon: 'LinkOutlined', keepAlive: true, title: '插件绑定' },
      },
    ],
  },

  // ========== 6. AI中心 ==========
  {
    path: '/ai',
    name: 'AICenter',
    meta: {
      icon: 'RobotOutlined',
      order: 600,
      title: 'AI中心',
    },
    children: [
      {
        path: 'route-gen',
        name: 'AIRouteGen',
        component: () => import('#/views/_core/fallback/coming-soon.vue'),
        meta: { icon: 'RocketOutlined', keepAlive: true, title: 'AI路由生成' },
      },
      {
        path: 'traffic-opt',
        name: 'AITrafficOpt',
        component: () => import('#/views/_core/fallback/coming-soon.vue'),
        meta: { icon: 'ThunderboltOutlined', keepAlive: true, title: 'AI流量优化' },
      },
      {
        path: 'anomaly',
        name: 'AIAnomaly',
        component: () => import('#/views/_core/fallback/coming-soon.vue'),
        meta: { icon: 'WarningOutlined', keepAlive: true, title: 'AI异常分析' },
      },
      {
        path: 'policy-rec',
        name: 'AIPolicyRec',
        component: () => import('#/views/_core/fallback/coming-soon.vue'),
        meta: { icon: 'ExperimentOutlined', keepAlive: true, title: 'AI策略推荐' },
      },
    ],
  },

  // ========== 7. 平台管理 ==========
  {
    path: '/platform',
    name: 'Platform',
    meta: {
      icon: 'SettingOutlined',
      order: 700,
      title: '平台管理',
    },
    children: [
      {
        path: 'tenant',
        name: 'Tenant',
        component: () => import('#/views/gateway/tenant.vue'),
        meta: { icon: 'TeamOutlined', keepAlive: true, title: '租户管理' },
      },
      {
        path: 'user',
        name: 'PlatformUser',
        component: () => import('#/views/system/user.vue'),
        meta: { icon: 'UserOutlined', keepAlive: true, title: '用户管理' },
      },
      {
        path: 'role',
        name: 'PlatformRole',
        component: () => import('#/views/_core/fallback/coming-soon.vue'),
        meta: { icon: 'TeamOutlined', keepAlive: true, title: '角色权限' },
      },
      {
        path: 'config',
        name: 'PlatformConfig',
        meta: {
          icon: 'SettingOutlined',
          keepAlive: true,
          title: '系统配置',
        },
        children: [
          {
            path: 'gateway',
            name: 'ConfigGateway',
            component: () => import('#/views/_core/fallback/coming-soon.vue'),
            meta: { icon: 'GatewayOutlined', keepAlive: true, title: '网关配置' },
          },
          {
            path: 'feature',
            name: 'ConfigFeature',
            component: () => import('#/views/gateway/feature-config.vue'),
            meta: { icon: 'SwitcherOutlined', keepAlive: true, title: '功能开关' },
          },
          {
            path: 'cluster',
            name: 'ConfigCluster',
            component: () => import('#/views/_core/fallback/coming-soon.vue'),
            meta: { icon: 'ClusterOutlined', keepAlive: true, title: '集群配置' },
          },
        ],
      },
      {
        path: 'audit',
        name: 'OperationAudit',
        component: () => import('#/views/log/index.vue'),
        meta: { icon: 'AuditOutlined', keepAlive: true, title: '操作审计' },
      },
    ],
  },

  // ========== 8. 关于 ==========
  {
    path: '/about',
    name: 'About',
    component: () => import('#/views/_core/about/index.vue'),
    meta: {
      icon: 'InfoCircleOutlined',
      order: 800,
      title: '关于',
    },
  },
];

export default routes;
