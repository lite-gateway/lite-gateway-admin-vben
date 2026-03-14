import type { RouteRecordRaw } from 'vue-router';

import { $t } from '@/locales';

const routes: RouteRecordRaw[] = [
  // ========== 1. 仪表盘（首页） ==========
  {
    component: () => import('#/views/dashboard/index.vue'),
    meta: {
      icon: 'DashboardOutlined',
      keepAlive: true,
      order: 100,
      title: $t('page.dashboard.title'),
    },
    name: 'Dashboard',
    path: '/dashboard',
  },

  // ========== 2. 服务管理（核心入口） ==========
  {
    meta: {
      icon: 'CloudServerOutlined',
      order: 150,
      title: '服务管理',
    },
    name: 'Service',
    path: '/service',
    children: [
      {
        component: () => import('#/views/gateway/service.vue'),
        meta: {
          icon: 'AppstoreOutlined',
          keepAlive: true,
          title: '服务列表',
        },
        name: 'ServiceList',
        path: 'list',
      },
    ],
  },

  // ========== 3. API管理（新增） ==========
  {
    meta: {
      icon: 'ApiOutlined',
      order: 180,
      title: 'API管理',
    },
    name: 'Api',
    path: '/api',
    children: [
      {
        component: () => import('#/views/gateway/api.vue'),
        meta: {
          icon: 'FileTextOutlined',
          keepAlive: true,
          title: 'API列表',
        },
        name: 'ApiList',
        path: 'list',
      },
    ],
  },

  // ========== 4. 流量治理（核心功能聚合） ==========
  {
    meta: {
      icon: 'NodeIndexOutlined',
      order: 200,
      title: '流量治理',
    },
    name: 'Traffic',
    path: '/traffic',
    children: [
      {
        component: () => import('#/views/route/index.vue'),
        meta: {
          icon: 'BranchesOutlined',
          keepAlive: true,
          title: '路由管理',
        },
        name: 'Route',
        path: 'route',
      },
      {
        component: () => import('#/views/rate-limit/index.vue'),
        meta: {
          icon: 'ClockCircleOutlined',
          keepAlive: true,
          title: '限流规则',
        },
        name: 'RateLimit',
        path: 'rate-limit',
      },
      {
        component: () => import('#/views/gateway/circuit-breaker.vue'),
        meta: {
          icon: 'DisconnectOutlined',
          keepAlive: true,
          title: '熔断降级',
        },
        name: 'CircuitBreaker',
        path: 'circuit-breaker',
      },
      {
        component: () => import('#/views/gateway/canary.vue'),
        meta: {
          icon: 'PercentageOutlined',
          keepAlive: true,
          title: '灰度发布',
        },
        name: 'Canary',
        path: 'canary',
      },
    ],
  },

  // ========== 4. 安全防护（安全能力聚合） ==========
  {
    meta: {
      icon: 'SafetyOutlined',
      order: 300,
      title: '安全防护',
    },
    name: 'Security',
    path: '/security',
    children: [
      {
        component: () => import('#/views/security/ip-blacklist.vue'),
        meta: {
          icon: 'StopOutlined',
          keepAlive: true,
          title: 'IP黑名单',
        },
        name: 'IpBlacklist',
        path: 'ip-blacklist',
      },
      {
        component: () => import('#/views/security/whitelist.vue'),
        meta: {
          icon: 'SafetyCertificateOutlined',
          keepAlive: true,
          title: '白名单管理',
        },
        name: 'Whitelist',
        path: 'whitelist',
      },
    ],
  },

  // ========== 5. 运维监控（可观测性） ==========
  {
    meta: {
      icon: 'FundOutlined',
      order: 400,
      title: '运维监控',
    },
    name: 'Observability',
    path: '/observability',
    children: [
      {
        component: () => import('#/views/log/index.vue'),
        meta: {
          icon: 'FileTextOutlined',
          keepAlive: true,
          title: '访问日志',
        },
        name: 'Log',
        path: 'log',
      },
    ],
  },

  // ========== 6. 系统管理（平台配置） ==========
  {
    meta: {
      icon: 'SettingOutlined',
      order: 500,
      title: '系统管理',
    },
    name: 'System',
    path: '/system',
    children: [
      {
        component: () => import('#/views/gateway/feature-config.vue'),
        meta: {
          icon: 'SwitcherOutlined',
          keepAlive: true,
          title: '功能开关',
        },
        name: 'FeatureConfig',
        path: 'feature-config',
      },
      {
        component: () => import('#/views/system/user.vue'),
        meta: {
          icon: 'UserOutlined',
          keepAlive: true,
          title: '用户管理',
        },
        name: 'User',
        path: 'user',
      },
    ],
  },
];

export default routes;
