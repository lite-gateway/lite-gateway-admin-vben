import type { CanaryRule, PageBody, PageQuery } from '@/types/api';

import { requestClient } from './request';

// 灰度规则管理 API
export const canaryApi = {
  // 分页查询灰度规则列表
  getCanaryPage: (params: PageQuery & { ruleName?: string; routeId?: string; enabled?: boolean }) => {
    return requestClient.get<PageBody<CanaryRule>>(
      '/gateway/canary/page',
      { params },
    );
  },

  // 获取所有启用的灰度规则
  getAllEnabledCanaryRules: () => {
    return requestClient.get<CanaryRule[]>('/gateway/canary/list');
  },

  // 根据ID获取灰度规则
  getCanaryById: (id: number) => {
    return requestClient.get<CanaryRule>(`/gateway/canary/${id}`);
  },

  // 根据规则ID获取灰度规则
  getCanaryByRuleId: (ruleId: string) => {
    return requestClient.get<CanaryRule>(`/gateway/canary/rule/${ruleId}`);
  },

  // 获取路由的灰度规则
  getCanaryRulesByRouteId: (routeId: string) => {
    return requestClient.get<CanaryRule[]>('/gateway/canary/route', {
      params: { routeId },
    });
  },

  // 添加灰度规则
  addCanary: (data: CanaryRule) => {
    return requestClient.post<unknown>('/gateway/canary', data);
  },

  // 更新灰度规则
  updateCanary: (id: number, data: CanaryRule) => {
    return requestClient.put<unknown>(`/gateway/canary/${id}`, data);
  },

  // 删除灰度规则
  deleteCanary: (id: number) => {
    return requestClient.delete<unknown>(`/gateway/canary/${id}`);
  },

  // 修改灰度规则状态
  updateCanaryStatus: (id: number, enabled: boolean) => {
    return requestClient.patch<unknown>(
      `/gateway/canary/${id}/status`,
      null,
      {
        params: { enabled },
      },
    );
  },

  // 发布灰度规则变更事件
  publishCanaryChange: (ruleId: string) => {
    return requestClient.post<unknown>(`/gateway/canary/${ruleId}/publish`);
  },
};

export default canaryApi;
