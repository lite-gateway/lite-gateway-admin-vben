import type { CircuitBreakerRule, PageBody, PageQuery } from '@/types/api';

import { requestClient } from './request';

// 熔断规则管理 API
export const circuitBreakerApi = {
  // 分页查询熔断规则列表
  getCircuitBreakerPage: (params: PageQuery & { ruleName?: string; routeId?: string; enabled?: boolean }) => {
    return requestClient.get<PageBody<CircuitBreakerRule>>(
      '/gateway/circuit-breaker/page',
      { params },
    );
  },

  // 获取所有启用的熔断规则
  getAllEnabledCircuitBreakers: () => {
    return requestClient.get<CircuitBreakerRule[]>('/gateway/circuit-breaker/list');
  },

  // 根据ID获取熔断规则
  getCircuitBreakerById: (id: number) => {
    return requestClient.get<CircuitBreakerRule>(`/gateway/circuit-breaker/${id}`);
  },

  // 根据规则ID获取熔断规则
  getCircuitBreakerByRuleId: (ruleId: string) => {
    return requestClient.get<CircuitBreakerRule>(`/gateway/circuit-breaker/rule/${ruleId}`);
  },

  // 获取全局熔断规则
  getGlobalCircuitBreaker: () => {
    return requestClient.get<CircuitBreakerRule>('/gateway/circuit-breaker/global');
  },

  // 获取路由的熔断规则
  getCircuitBreakersByRouteId: (routeId: string) => {
    return requestClient.get<CircuitBreakerRule[]>('/gateway/circuit-breaker/route', {
      params: { routeId },
    });
  },

  // 添加熔断规则
  addCircuitBreaker: (data: CircuitBreakerRule) => {
    return requestClient.post<unknown>('/gateway/circuit-breaker', data);
  },

  // 更新熔断规则
  updateCircuitBreaker: (id: number, data: CircuitBreakerRule) => {
    return requestClient.put<unknown>(`/gateway/circuit-breaker/${id}`, data);
  },

  // 删除熔断规则
  deleteCircuitBreaker: (id: number) => {
    return requestClient.delete<unknown>(`/gateway/circuit-breaker/${id}`);
  },

  // 修改熔断规则状态
  updateCircuitBreakerStatus: (id: number, enabled: boolean) => {
    return requestClient.patch<unknown>(
      `/gateway/circuit-breaker/${id}/status`,
      null,
      {
        params: { enabled },
      },
    );
  },

  // 发布熔断规则变更事件
  publishCircuitBreakerChange: (ruleId: string) => {
    return requestClient.post<unknown>(`/gateway/circuit-breaker/${ruleId}/publish`);
  },
};

export default circuitBreakerApi;
