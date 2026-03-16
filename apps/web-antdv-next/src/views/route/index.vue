<script setup lang="ts">
import type {
  CircuitBreakerRule,
  CanaryRule,
  RateLimitRule,
  RouteDTO,
  RouteQuery,
  RouteVO,
  ServiceInfo,
} from '@/types/api';

import { computed, onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';

import {
  circuitBreakerApi,
  canaryApi,
  rateLimitApi,
  routeApi,
  serviceApi,
} from '@/api';
import {
  PlusOutlined,
  ReloadOutlined,
  SearchOutlined,
} from '@antdv-next/icons';
import {
  Button,
  Card,
  Divider,
  Form,
  FormItem,
  Input,
  message,
  Modal,
  Select,
  Space,
  Switch,
  Table,
} from 'antdv-next';

const router = useRouter();
const loading = ref(false);
const routes = ref<RouteVO[]>([]);
const rateLimitRules = ref<RateLimitRule[]>([]);
const services = ref<ServiceInfo[]>([]);
const circuitBreakerRules = ref<CircuitBreakerRule[]>([]);
const canaryRules = ref<CanaryRule[]>([]);

// 服务下拉选项
const serviceOptions = computed(() => {
  const options = [{ label: '请选择服务', value: undefined as unknown as number }];
  services.value.forEach((service) => {
    options.push({
      label: service.serviceName,
      value: service.id as number,
    });
  });
  return options;
});

// 限流策略下拉选项
const rateLimitOptions = computed(() => {
  const options = [{ label: '不启用限流', value: undefined }];
  rateLimitRules.value.forEach((rule) => {
    options.push({
      label: `${rule.ruleName} (${rule.replenishRate} QPS)`,
      value: rule.ruleId,
    });
  });
  return options;
});

// 熔断规则下拉选项
const circuitBreakerOptions = computed(() => {
  const options = [{ label: '不启用熔断', value: undefined }];
  circuitBreakerRules.value.forEach((rule) => {
    options.push({
      label: `${rule.ruleName} (失败率${rule.failureRateThreshold}%)`,
      value: rule.ruleId,
    });
  });
  return options;
});

// 灰度规则下拉选项
const canaryOptions = computed(() => {
  const options = [{ label: '不启用灰度', value: undefined }];
  canaryRules.value.forEach((rule) => {
    options.push({
      label: `${rule.ruleName} (权重${rule.canaryWeight}%)`,
      value: rule.ruleId,
    });
  });
  return options;
});

// 获取限流规则名称
function getRateLimitRuleName(ruleId?: string) {
  if (!ruleId) return '';
  const rule = rateLimitRules.value.find((r) => r.ruleId === ruleId);
  return rule ? rule.ruleName : ruleId;
}

// 获取熔断规则名称
function getCircuitBreakerRuleName(ruleId?: string) {
  if (!ruleId) return '';
  const rule = circuitBreakerRules.value.find((r) => r.ruleId === ruleId);
  return rule ? rule.ruleName : ruleId;
}

// 获取灰度规则名称
function getCanaryRuleName(ruleId?: string) {
  if (!ruleId) return '';
  const rule = canaryRules.value.find((r) => r.ruleId === ruleId);
  return rule ? rule.ruleName : ruleId;
}

const pagination = reactive({
  current: 1,
  pageSize: 10,
  total: 0,
  onChange: (page: number) => {
    pagination.current = page;
    fetchRoutes();
  },
  onShowSizeChange: (page: number, pageSize: number) => {
    pagination.current = page;
    pagination.pageSize = pageSize;
    fetchRoutes();
  },
});

const searchForm = reactive<RouteQuery>({
  name: '',
  status: '',
  uri: '',
});

const modalOpen = ref(false);
const modalTitle = ref('新增路由');
const form = reactive<RouteDTO>({
  name: '',
  uri: '',
  path: '',
  stripPrefix: 1,
  status: '1',
  serviceId: undefined,
  rateLimitRuleId: undefined,
  circuitBreakerRuleId: undefined,
  canaryRuleId: undefined,
});

const columns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
  { title: '路由名称', dataIndex: 'name', key: 'name', width: 120 },
  { title: '服务', dataIndex: 'serviceName', key: 'serviceName', width: 120 },
  { title: '服务URI', dataIndex: 'uri', key: 'uri', ellipsis: true },
  { title: '路由路径', dataIndex: 'path', key: 'path', width: 150 },
  { title: '限流策略', key: 'rateLimitRule', width: 120 },
  { title: '熔断', key: 'circuitBreaker', width: 100 },
  { title: '灰度', key: 'canary', width: 100 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 70 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime', width: 160 },
  {
    title: '操作',
    key: 'action',
    fixed: 'right',
    width: 150,
  },
];

onMounted(() => {
  fetchRoutes();
  fetchRateLimitRules();
  fetchServices();
  fetchCircuitBreakerRules();
  fetchCanaryRules();
});

async function fetchRoutes() {
  loading.value = true;
  try {
    const response = await routeApi.getRoutePage({
      ...searchForm,
      pageNum: pagination.current,
      pageSize: pagination.pageSize,
    });
    routes.value = response.list;
    pagination.total = response.total;
  } catch (error) {
    console.error('获取路由列表失败:', error);
    message.error('获取路由列表失败');
  } finally {
    loading.value = false;
  }
}

async function fetchRateLimitRules() {
  try {
    const response = await rateLimitApi.getAllRateLimits();
    rateLimitRules.value = response;
  } catch (error) {
    console.error('获取限流规则列表失败:', error);
  }
}

async function fetchServices() {
  try {
    const response = await serviceApi.getAllOnlineServices();
    services.value = response;
  } catch (error) {
    console.error('获取服务列表失败:', error);
  }
}

async function fetchCircuitBreakerRules() {
  try {
    const response = await circuitBreakerApi.getAllEnabledCircuitBreakers();
    circuitBreakerRules.value = response;
  } catch (error) {
    console.error('获取熔断规则列表失败:', error);
  }
}

async function fetchCanaryRules() {
  try {
    const response = await canaryApi.getAllEnabledCanaryRules();
    canaryRules.value = response;
  } catch (error) {
    console.error('获取灰度规则列表失败:', error);
  }
}

function search() {
  pagination.current = 1;
  fetchRoutes();
}

function resetSearch() {
  searchForm.name = '';
  searchForm.status = '';
  searchForm.uri = '';
  searchForm.path = '';
  pagination.current = 1;
  fetchRoutes();
}

function openAddModal() {
  modalTitle.value = '新增路由';
  Object.assign(form, {
    name: '',
    uri: '',
    path: '',
    stripPrefix: 1,
    status: '1',
    serviceId: undefined,
    rateLimitRuleId: undefined,
    circuitBreakerRuleId: undefined,
    canaryRuleId: undefined,
  });
  modalOpen.value = true;
}

function openEditModal(route: RouteVO) {
  modalTitle.value = '编辑路由';
  Object.assign(form, {
    ...route,
    serviceId: route.serviceId,
    circuitBreakerRuleId: route.circuitBreakerRuleId,
    canaryRuleId: route.canaryRuleId,
  });
  modalOpen.value = true;
}

// 跳转到限流策略管理页面
function goToRateLimitManage() {
  modalOpen.value = false;
  router.push('/traffic/rate-limit');
}

// 跳转到熔断策略管理页面
function goToCircuitBreakerManage() {
  modalOpen.value = false;
  router.push('/traffic/circuit-breaker');
}

// 跳转到灰度策略管理页面
function goToCanaryManage() {
  modalOpen.value = false;
  router.push('/traffic/canary');
}

async function handleOk() {
  loading.value = true;
  try {
    if (form.id) {
      await routeApi.updateRoute(form.id, form);
      message.success('更新路由成功');
    } else {
      await routeApi.addRoute(form);
      message.success('新增路由成功');
    }
    modalOpen.value = false;
    fetchRoutes();
  } catch (error) {
    console.error('保存路由失败:', error);
    message.error('保存路由失败');
  } finally {
    loading.value = false;
  }
}

function handleCancel() {
  modalOpen.value = false;
}

async function updateStatus(id: number | string, status: string) {
  try {
    await routeApi.updateRouteStatus(id, status);
    message.success('更新状态成功');
    fetchRoutes();
  } catch (error) {
    console.error('更新状态失败:', error);
    message.error('更新状态失败');
  }
}

async function deleteRoute(id: number | string) {
  Modal.confirm({
    title: '确认删除',
    content: '确定要删除这个路由吗？',
    onOk: async () => {
      try {
        await routeApi.deleteRoute(id);
        message.success('删除路由成功');
        fetchRoutes();
      } catch (error) {
        console.error('删除路由失败:', error);
        message.error('删除路由失败');
      }
    },
  });
}

async function reloadConfig() {
  try {
    await routeApi.reloadConfig();
    message.success('刷新配置成功');
  } catch (error) {
    console.error('刷新配置失败:', error);
    message.error('刷新配置失败');
  }
}
</script>

<template>
  <div class="route-management">
    <div class="route-header">
      <h1>{{ $t('page.route.title') }}</h1>
      <Space>
        <Button type="primary" @click="openAddModal">
          <template #icon>
            <PlusOutlined />
          </template>
          新增路由
        </Button>
        <Button @click="reloadConfig">
          <template #icon>
            <ReloadOutlined />
          </template>
          刷新配置
        </Button>
      </Space>
    </div>

    <Card class="route-search">
      <Form :model="searchForm" layout="inline">
        <FormItem label="路由名称">
          <Input v-model:value="searchForm.name" placeholder="请输入路由名称" />
        </FormItem>
        <FormItem label="路由状态">
          <Select
            v-model:value="searchForm.status"
            placeholder="请选择状态"
            :options="[
              { label: '全部', value: '' },
              { label: '启用', value: '1' },
              { label: '禁用', value: '0' },
            ]"
          />
        </FormItem>
        <FormItem label="服务URI">
          <Input v-model:value="searchForm.uri" placeholder="请输入服务URI" />
        </FormItem>
        <FormItem>
          <Button type="primary" @click="search">
            <template #icon>
              <SearchOutlined />
            </template>
            搜索
          </Button>
          <Button @click="resetSearch">重置</Button>
        </FormItem>
      </Form>
    </Card>

    <Card class="route-table">
      <Table
        :columns="columns"
        :data-source="routes"
        :pagination="pagination"
        :loading="loading"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'status'">
            <Switch
              :checked="record.status === '1'"
              @change="
                (checked) => updateStatus(record.id, checked ? '1' : '0')
              "
            />
          </template>
          <template v-else-if="column.key === 'rateLimitRule'">
            <span v-if="record.rateLimitRuleId">
              {{ getRateLimitRuleName(record.rateLimitRuleId) }}
            </span>
            <span v-else class="text-gray-400">-</span>
          </template>
          <template v-else-if="column.key === 'circuitBreaker'">
            <span v-if="record.circuitBreakerRuleId">
              {{ getCircuitBreakerRuleName(record.circuitBreakerRuleId) }}
            </span>
            <span v-else class="text-gray-400">-</span>
          </template>
          <template v-else-if="column.key === 'canary'">
            <span v-if="record.canaryRuleId">
              {{ getCanaryRuleName(record.canaryRuleId) }}
            </span>
            <span v-else class="text-gray-400">-</span>
          </template>
          <template v-else-if="column.key === 'action'">
            <Space>
              <Button
                size="small"
                @click="router.push(`/traffic/routes/canvas/${record.id}`)"
              >
                路由画布
              </Button>
              <Button
                size="small"
                type="primary"
                @click="router.push(`/traffic/route/${record.id}`)"
              >
                配置
              </Button>
              <Button
                size="small"
                @click="openEditModal(record)"
              >
                编辑
              </Button>
              <Button size="small" danger @click="deleteRoute(record.id)">
                删除
              </Button>
            </Space>
          </template>
        </template>
      </Table>
    </Card>

    <!-- 新增/编辑路由弹窗 -->
    <Modal
      v-model:open="modalOpen"
      :title="modalTitle"
      @ok="handleOk"
      @cancel="handleCancel"
      width="700px"
    >
      <Form :model="form" :label-col="{ span: 6 }" :wrapper-col="{ span: 18 }">
        <FormItem label="路由名称" :required="true">
          <Input v-model:value="form.name" placeholder="请输入路由名称" />
        </FormItem>
        <FormItem label="所属服务" :required="true">
          <Select
            v-model:value="form.serviceId"
            placeholder="请选择所属服务"
            allow-clear
            :options="serviceOptions"
            style="width: 100%"
          />
          <div class="form-help">关联服务后可自动同步服务实例信息</div>
        </FormItem>
        <FormItem label="服务URI" :required="true">
          <Input v-model:value="form.uri" placeholder="lb://serviceName 或 http://host:port" />
        </FormItem>
        <FormItem label="路由路径">
          <Input v-model:value="form.path" placeholder="如: /api/**" />
        </FormItem>
        <FormItem label="是否去除前缀">
          <Select
            v-model:value="form.stripPrefix"
            :options="[
              { label: '是', value: 1 },
              { label: '否', value: 0 },
            ]"
          />
        </FormItem>
        <FormItem label="状态">
          <Select
            v-model:value="form.status"
            :options="[
              { label: '启用', value: '1' },
              { label: '禁用', value: '0' },
            ]"
          />
        </FormItem>
        <Divider>流量策略配置</Divider>
        <FormItem label="限流策略">
          <Select
            v-model:value="form.rateLimitRuleId"
            placeholder="请选择限流策略"
            allow-clear
            :options="rateLimitOptions"
            style="width: 100%"
          >
            <template #dropdownRender="{ menuNode: menu }">
              <component :is="menu" />
              <Divider style="margin: 4px 0" />
              <Space style="padding: 4px 8px">
                <Button type="link" size="small" @click="goToRateLimitManage">
                  <PlusOutlined />
                  管理限流策略
                </Button>
              </Space>
            </template>
          </Select>
        </FormItem>
        <FormItem label="熔断规则">
          <Select
            v-model:value="form.circuitBreakerRuleId"
            placeholder="请选择熔断规则"
            allow-clear
            :options="circuitBreakerOptions"
            style="width: 100%"
          >
            <template #dropdownRender="{ menuNode: menu }">
              <component :is="menu" />
              <Divider style="margin: 4px 0" />
              <Space style="padding: 4px 8px">
                <Button type="link" size="small" @click="goToCircuitBreakerManage">
                  <PlusOutlined />
                  管理熔断规则
                </Button>
              </Space>
            </template>
          </Select>
        </FormItem>
        <FormItem label="灰度规则">
          <Select
            v-model:value="form.canaryRuleId"
            placeholder="请选择灰度规则"
            allow-clear
            :options="canaryOptions"
            style="width: 100%"
          >
            <template #dropdownRender="{ menuNode: menu }">
              <component :is="menu" />
              <Divider style="margin: 4px 0" />
              <Space style="padding: 4px 8px">
                <Button type="link" size="small" @click="goToCanaryManage">
                  <PlusOutlined />
                  管理灰度规则
                </Button>
              </Space>
            </template>
          </Select>
        </FormItem>
      </Form>
    </Modal>
  </div>
</template>

<style scoped>
.route-management {
  padding: 24px;
}

.route-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
}

.route-header h1 {
  margin: 0;
}

.route-search {
  margin-bottom: 24px;
}

.route-table {
  margin-top: 24px;
}
</style>
