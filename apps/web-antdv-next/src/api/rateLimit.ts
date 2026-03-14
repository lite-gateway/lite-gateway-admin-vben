import type {
  BindRoutesRequest,
  PageBody,
  RateLimitQuery,
  RateLimitRule,
} from '@/types/api';

import { requestClient } from './request';

// 限流规则管理 API
export const rateLimitApi = {
  // 分页查询限流规则列表
  getRateLimitPage: (params: RateLimitQuery) => {
    return requestClient.get<PageBody<RateLimitRule>>(
      '/gateway/rate-limit/page',
      { params },
    );
  },

  // 获取所有限流规则（用于下拉选择）
  getAllRateLimits: () => {
    return requestClient.get<RateLimitRule[]>('/gateway/rate-limit/list');
  },

  // 根据ID获取限流规则
  getRateLimitById: (id: number) => {
    return requestClient.get<RateLimitRule>(`/gateway/rate-limit/${id}`);
  },

  // 添加限流规则
  addRateLimit: (data: RateLimitRule) => {
    return requestClient.post<unknown>('/gateway/rate-limit', data);
  },

  // 更新限流规则
  updateRateLimit: (id: number, data: RateLimitRule) => {
    return requestClient.put<unknown>(`/gateway/rate-limit/${id}`, data);
  },

  // 删除限流规则
  deleteRateLimit: (id: number) => {
    return requestClient.delete<unknown>(`/gateway/rate-limit/${id}`);
  },

  // 修改限流规则状态
  updateRateLimitStatus: (id: number, status: number) => {
    return requestClient.patch<unknown>(
      `/gateway/rate-limit/${id}/status`,
      null,
      {
        params: { status },
      },
    );
  },

  // 获取路由的限流规则
  getRateLimitsByRouteId: (routeId: string) => {
    return requestClient.get<RateLimitRule[]>('/gateway/rate-limit/route', {
      params: { routeId },
    });
  },

  // 获取限流规则已绑定的路由ID列表
  getBoundRoutes: (ruleId: string) => {
    return requestClient.get<string[]>('/gateway/rate-limit/bound-routes', {
      params: { ruleId },
    });
  },

  // 绑定路由到限流规则
  bindRoutes: (ruleId: string, data: BindRoutesRequest) => {
    return requestClient.post<unknown>(
      `/gateway/rate-limit/${ruleId}/bind-routes`,
      data,
    );
  },
};

export default rateLimitApi;
