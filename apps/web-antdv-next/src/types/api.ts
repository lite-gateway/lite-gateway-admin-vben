// ==================== 重试配置相关类型 ====================

// 重试配置类型
export interface RetryConfig {
  id?: number;
  configId?: string;
  configName: string;
  retryCount: number;
  backoffStrategy: 'fixed' | 'exponential';
  baseInterval: number;
  maxInterval?: number;
  retryTimeout?: number;
  retryableStatusCodes?: string;
  retryableExceptions?: string;
  status: number;
  description?: string;
  routeIds?: string[];
  createTime?: string;
  updateTime?: string;
}

// 重试配置查询参数
export interface RetryConfigQuery extends PageQuery {
  configName?: string;
  status?: number;
}

// ==================== 健康检查配置相关类型 ====================

// 健康检查配置类型
export interface HealthCheckConfig {
  id?: number;
  configId?: string;
  configName: string;
  checkInterval: number;
  checkTimeout: number;
  checkPath: string;
  checkMethod: 'GET' | 'POST' | 'HEAD';
  healthyThreshold: number;
  unhealthyThreshold: number;
  expectedStatusCode: number;
  status: number;
  description?: string;
  serviceIds?: string[];
  createTime?: string;
  updateTime?: string;
}

// 健康检查配置查询参数
export interface HealthCheckConfigQuery extends PageQuery {
  configName?: string;
  status?: number;
}

// ==================== 链路追踪配置相关类型 ====================

// 链路追踪配置类型
export interface TraceConfig {
  id?: number;
  configId?: string;
  configName: string;
  enabled: number;
  traceIdHeader: string;
  spanIdHeader: string;
  parentSpanIdHeader: string;
  sampledHeader: string;
  baggagePrefix: string;
  status: number;
  description?: string;
  routeIds?: string[];
  createTime?: string;
  updateTime?: string;
}

// 链路追踪配置查询参数
export interface TraceConfigQuery extends PageQuery {
  configName?: string;
  status?: number;
}

// Trace Span 类型
export interface TraceSpan {
  traceId: string;
  spanId: string;
  parentSpanId?: string;
  operationName: string;
  startTime: string;
  endTime: string;
  duration: number;
  tags: Record<string, string>;
  logs: Array<{
    timestamp: string;
    fields: Record<string, string>;
  }>;
}

// ==================== 指标监控配置相关类型 ====================

// 指标监控配置类型
export interface MetricsConfig {
  id?: number;
  configId?: string;
  configName: string;
  prometheusEnabled: number;
  prometheusPath: string;
  grafanaEnabled: number;
  grafanaUrl?: string;
  alertEnabled: number;
  status: number;
  description?: string;
  createTime?: string;
  updateTime?: string;
}

// 告警规则类型
export interface AlertRule {
  id?: number;
  ruleId?: string;
  ruleName: string;
  metric: string;
  condition: '>' | '<' | '==' | '>=' | '<=';
  threshold: number;
  duration: number;
  alertLevel: 'info' | 'warning' | 'critical';
  notificationChannels: string;
  status: number;
  createTime?: string;
  updateTime?: string;
}

// ==================== 协议转换配置相关类型 ====================

// 协议转换配置类型
export interface ProtocolConversion {
  id?: number;
  configId?: string;
  configName: string;
  sourceProtocol: 'http' | 'https';
  targetProtocol: 'grpc' | 'dubbo' | 'websocket';
  protoFile?: string;
  serviceName?: string;
  methodName?: string;
  status: number;
  description?: string;
  routeIds?: string[];
  createTime?: string;
  updateTime?: string;
}

// 协议转换配置查询参数
export interface ProtocolConversionQuery extends PageQuery {
  configName?: string;
  targetProtocol?: string;
  status?: number;
}

// ==================== 数据脱敏配置相关类型 ====================

// 数据脱敏配置类型
export interface DesensitizationRule {
  id?: number;
  ruleId?: string;
  ruleName: string;
  ruleType: 'field' | 'regex';
  fieldName?: string;
  regexPattern?: string;
  desensitizationType: 'mask' | 'truncate' | 'hash';
  maskStart?: number;
  maskEnd?: number;
  maskChar?: string;
  status: number;
  description?: string;
  routeIds?: string[];
  createTime?: string;
  updateTime?: string;
}

// ==================== 请求重写配置相关类型 ====================

// 请求重写规则类型
export interface RewriteRule {
  id?: number;
  ruleId?: string;
  ruleName: string;
  ruleType: 'header' | 'query' | 'body';
  operation: 'add' | 'modify' | 'delete';
  key: string;
  value?: string;
  condition?: string;
  status: number;
  description?: string;
  routeIds?: string[];
  createTime?: string;
  updateTime?: string;
}

// ==================== 插件管理相关类型 ====================

// 插件类型
export interface Plugin {
  id?: number;
  pluginId?: string;
  pluginName: string;
  pluginType: 'lua' | 'wasm';
  version: string;
  code: string;
  configSchema?: string;
  status: number;
  description?: string;
  routeIds?: string[];
  createTime?: string;
  updateTime?: string;
}

// ==================== 多租户相关类型 ====================

// 租户类型
export interface Tenant {
  id?: number;
  tenantId?: string;
  tenantName: string;
  tenantCode: string;
  contactName?: string;
  contactEmail?: string;
  contactPhone?: string;
  quotaRoutes: number;
  quotaServices: number;
  quotaApis: number;
  status: number;
  createTime?: string;
  updateTime?: string;
}

// ==================== 流量镜像相关类型 ====================

// 流量镜像配置类型
export interface TrafficMirror {
  id?: number;
  mirrorId?: string;
  mirrorName: string;
  sourceRouteId: string;
  targetServiceId: string;
  samplingRate: number;
  mirrorHeaders: number;
  mirrorBody: number;
  status: number;
  description?: string;
  createTime?: string;
  updateTime?: string;
}
