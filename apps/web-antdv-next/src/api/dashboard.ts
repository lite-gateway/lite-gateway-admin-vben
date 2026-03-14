import type { PageBody } from '@/types/api';

import { requestClient } from './request';

// 仪表盘统计数据
export interface DashboardStats {
  routeCount: number;
  rateLimitCount: number;
  todayRequests: number;
  systemStatus: string;
  systemHealthy: boolean;
}

// 访问日志项
export interface AccessLogItem {
  id: string;
  path: string;
  method: string;
  status: number;
  time: string;
  ip: string;
}

// 仪表盘 API
export const dashboardApi = {
  // 获取仪表盘统计数据
  getStats: () => {
    return requestClient.get<DashboardStats>('/gateway/dashboard/stats');
  },

  // 获取最近访问日志
  getRecentLogs: (limit: number = 10) => {
    return requestClient.get<PageBody<AccessLogItem>>(
      '/gateway/dashboard/recent-logs',
      {
        params: { limit },
      },
    );
  },

  // 获取访问日志列表（分页）
  getLogList: (params: {
    clientIp?: string;
    method?: string;
    pageNum?: number;
    pageSize?: number;
    path?: string;
    statusCode?: number;
  }) => {
    return requestClient.get<PageBody<AccessLogItem>>(
      '/gateway/dashboard/logs',
      { params },
    );
  },
};

export default dashboardApi;
