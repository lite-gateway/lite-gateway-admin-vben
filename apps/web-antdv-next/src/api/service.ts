import type { PageBody, PageQuery, ServiceInfo, ServiceInstance } from '@/types/api';

import { requestClient } from './request';

// 服务管理 API
export const serviceApi = {
  // 分页查询服务列表
  getServicePage: (params: PageQuery & { serviceName?: string; groupName?: string; status?: number }) => {
    return requestClient.get<PageBody<ServiceInfo>>('/gateway/service/page', { params });
  },

  // 获取所有在线服务（用于下拉选择）
  getAllOnlineServices: () => {
    return requestClient.get<ServiceInfo[]>('/gateway/service/list');
  },

  // 根据服务名查询
  getServiceByName: (serviceName: string) => {
    return requestClient.get<ServiceInfo>(`/gateway/service/name/${serviceName}`);
  },

  // 根据ID查询服务详情
  getServiceById: (id: number) => {
    return requestClient.get<ServiceInfo>(`/gateway/service/${id}`);
  },

  // 新增服务
  addService: (data: ServiceInfo) => {
    return requestClient.post<unknown>('/gateway/service', data);
  },

  // 修改服务
  updateService: (id: number, data: ServiceInfo) => {
    return requestClient.put<unknown>(`/gateway/service/${id}`, data);
  },

  // 删除服务
  deleteService: (id: number) => {
    return requestClient.delete<unknown>(`/gateway/service/${id}`);
  },

  // 从Nacos同步服务列表
  syncFromNacos: () => {
    return requestClient.post<unknown>('/gateway/service/sync/nacos');
  },

  // 同步指定服务的实例信息
  syncServiceInstances: (serviceName: string) => {
    return requestClient.post<unknown>(`/gateway/service/${serviceName}/sync-instances`);
  },

  // 更新Swagger URL
  updateSwaggerUrl: (id: number, swaggerUrl: string) => {
    return requestClient.put<unknown>(`/gateway/service/${id}/swagger-url`, null, {
      params: { swaggerUrl },
    });
  },

  // 查询服务的实例列表
  getServiceInstances: (serviceId: number) => {
    return requestClient.get<ServiceInstance[]>(`/gateway/service/${serviceId}/instances`);
  },

  // 查询服务实例统计
  getInstanceStats: (serviceId: number) => {
    return requestClient.get<{ totalCount: number; healthyCount: number; enabledCount: number }>(
      `/gateway/service/${serviceId}/instance-stats`,
    );
  },

  // 更新实例权重
  updateInstanceWeight: (id: number, weight: number) => {
    return requestClient.put<unknown>(`/gateway/service/instances/${id}/weight`, null, {
      params: { weight },
    });
  },

  // 更新实例启用状态
  updateInstanceEnabled: (id: number, enabled: boolean) => {
    return requestClient.put<unknown>(`/gateway/service/instances/${id}/enabled`, null, {
      params: { enabled },
    });
  },
};

export default serviceApi;
