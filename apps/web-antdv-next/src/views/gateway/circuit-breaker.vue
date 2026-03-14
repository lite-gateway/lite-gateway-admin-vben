<script setup lang="ts">
import type { CircuitBreakerRule, PageBody, PageQuery, RouteVO } from '@/types/api';

import { onMounted, reactive, ref } from 'vue';

import { circuitBreakerApi, routeApi } from '@/api';
import { PlusOutlined, SearchOutlined } from '@antdv-next/icons';
import {
  Button,
  Card,
  Form,
  FormItem,
  Input,
  InputNumber,
  message,
  Modal,
  Select,
  Space,
  Switch,
  Table,
} from 'antdv-next';

const loading = ref(false);
const circuitBreakers = ref<CircuitBreakerRule[]>([]);
const routes = ref<RouteVO[]>([]);
const pagination = reactive({
  current: 1,
  pageSize: 10,
  total: 0,
  onChange: (page: number) => {
    pagination.current = page;
    fetchCircuitBreakers();
  },
  onShowSizeChange: (page: number, pageSize: number) => {
    pagination.current = page;
    pagination.pageSize = pageSize;
    fetchCircuitBreakers();
  },
});

const searchForm = reactive<PageQuery & { ruleName?: string; routeId?: string; enabled?: boolean }>({
  ruleName: '',
  routeId: undefined,
  enabled: undefined,
});

const modalOpen = ref(false);
const modalTitle = ref('新增熔断规则');
const form = reactive<CircuitBreakerRule>({
  ruleName: '',
  failureRateThreshold: 50,
  waitDurationInOpenState: 60,
  slidingWindowSize: 100,
  timeoutDuration: 5,
  enabled: true,
});

const columns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 80 },
  { title: '规则名称', dataIndex: 'ruleName', key: 'ruleName' },
  { title: '路由ID', dataIndex: 'routeId', key: 'routeId' },
  { title: '失败率阈值(%)', dataIndex: 'failureRateThreshold', key: 'failureRateThreshold', width: 120 },
  { title: '超时(秒)', dataIndex: 'timeoutDuration', key: 'timeoutDuration', width: 100 },
  { title: '状态', dataIndex: 'enabled', key: 'enabled', width: 100 },
  { title: '创建时间', dataIndex: 'createTime', key: 'createTime' },
  {
    title: '操作',
    key: 'action',
    fixed: 'right',
    width: 200,
  },
];

onMounted(() => {
  fetchCircuitBreakers();
  fetchRoutes();
});

async function fetchCircuitBreakers() {
  loading.value = true;
  try {
    const response: PageBody<CircuitBreakerRule> = await circuitBreakerApi.getCircuitBreakerPage({
      ...searchForm,
      pageNum: pagination.current,
      pageSize: pagination.pageSize,
    });
    circuitBreakers.value = response.list;
    pagination.total = response.total;
  } catch (error) {
    console.error('获取熔断规则列表失败:', error);
    message.error('获取熔断规则列表失败');
  } finally {
    loading.value = false;
  }
}

async function fetchRoutes() {
  try {
    const response = await routeApi.getRoutePage({
      pageNum: 1,
      pageSize: 1000,
    });
    routes.value = response.list;
  } catch (error) {
    console.error('获取路由列表失败:', error);
  }
}

function search() {
  pagination.current = 1;
  fetchCircuitBreakers();
}

function resetSearch() {
  searchForm.ruleName = '';
  searchForm.routeId = undefined;
  searchForm.enabled = undefined;
  pagination.current = 1;
  fetchCircuitBreakers();
}

function openAddModal() {
  modalTitle.value = '新增熔断规则';
  Object.assign(form, {
    ruleName: '',
    routeId: '',
    failureRateThreshold: 50,
    waitDurationInOpenState: 60,
    permittedNumberOfCallsInHalfOpenState: 10,
    slidingWindowSize: 100,
    minimumNumberOfCalls: 10,
    slowCallRateThreshold: 50,
    slowCallDurationThreshold: 5,
    timeoutDuration: 5,
    enabled: true,
  });
  modalOpen.value = true;
}

function openEditModal(rule: CircuitBreakerRule) {
  modalTitle.value = '编辑熔断规则';
  Object.assign(form, rule);
  modalOpen.value = true;
}

async function handleOk() {
  loading.value = true;
  try {
    if (form.id) {
      await circuitBreakerApi.updateCircuitBreaker(form.id, form);
      message.success('更新熔断规则成功');
    } else {
      await circuitBreakerApi.addCircuitBreaker(form);
      message.success('新增熔断规则成功');
    }
    modalOpen.value = false;
    fetchCircuitBreakers();
  } catch (error) {
    console.error('保存熔断规则失败:', error);
    message.error('保存熔断规则失败');
  } finally {
    loading.value = false;
  }
}

function handleCancel() {
  modalOpen.value = false;
}

async function updateStatus(id: number, enabled: boolean) {
  try {
    await circuitBreakerApi.updateCircuitBreakerStatus(id, enabled);
    message.success('更新状态成功');
    fetchCircuitBreakers();
  } catch (error) {
    console.error('更新状态失败:', error);
    message.error('更新状态失败');
  }
}

async function deleteCircuitBreaker(id: number) {
  Modal.confirm({
    title: '确认删除',
    content: '确定要删除这个熔断规则吗？',
    onOk: async () => {
      try {
        await circuitBreakerApi.deleteCircuitBreaker(id);
        message.success('删除熔断规则成功');
        fetchCircuitBreakers();
      } catch (error) {
        console.error('删除熔断规则失败:', error);
        message.error('删除熔断规则失败');
      }
    },
  });
}
</script>

<template>
  <div class="circuit-breaker-management">
    <div class="circuit-breaker-header">
      <h1>熔断规则管理</h1>
      <Button type="primary" @click="openAddModal">
        <template #icon>
          <PlusOutlined />
        </template>
        新增规则
      </Button>
    </div>

    <Card class="circuit-breaker-search">
      <Form :model="searchForm" layout="inline">
        <FormItem label="规则名称">
          <Input
            v-model:value="searchForm.ruleName"
            placeholder="请输入规则名称"
          />
        </FormItem>
        <FormItem label="关联路由">
          <Select
            v-model:value="searchForm.routeId"
            placeholder="请选择路由"
            style="width: 200px"
            :options="routes.map(r => ({ label: r.name + ' (' + r.routeId + ')', value: r.routeId }))"
            allow-clear
          />
        </FormItem>
        <FormItem label="状态">
          <Select
            v-model:value="searchForm.enabled"
            placeholder="请选择状态"
            :options="[
              { label: '全部', value: undefined },
              { label: '启用', value: true },
              { label: '禁用', value: false },
            ]"
          />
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

    <Card class="circuit-breaker-table">
      <Table
        :columns="columns as any"
        :data-source="circuitBreakers"
        :pagination="pagination"
        :loading="loading"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'enabled'">
            <Switch
              :checked="record.enabled"
              @change="(checked: boolean) => updateStatus(record.id, checked)"
            />
          </template>
          <template v-else-if="column.key === 'routeId'">
            {{ record.routeId || '全局' }}
          </template>
          <template v-else-if="column.key === 'action'">
            <Space>
              <Button size="small" type="primary" @click="openEditModal(record as CircuitBreakerRule)">
                编辑
              </Button>
              <Button size="small" danger @click="deleteCircuitBreaker(record.id)">
                删除
              </Button>
            </Space>
          </template>
        </template>
      </Table>
    </Card>

    <!-- 新增/编辑熔断规则弹窗 -->
    <Modal
      v-model:open="modalOpen"
      :title="modalTitle"
      @ok="handleOk"
      @cancel="handleCancel"
      width="700px"
    >
      <Form :model="form" :label-col="{ span: 8 }" :wrapper-col="{ span: 16 }">
        <FormItem label="规则名称" :required="true">
          <Input v-model:value="form.ruleName" placeholder="请输入规则名称" />
        </FormItem>
        <FormItem label="关联路由">
          <Select
            v-model:value="form.routeId"
            placeholder="留空表示全局规则"
            :options="routes.map(r => ({ label: r.name + ' (' + r.routeId + ')', value: r.routeId }))"
            allow-clear
          />
        </FormItem>
        <FormItem label="失败率阈值(%)" :required="true">
          <InputNumber
            v-model:value="form.failureRateThreshold"
            :min="1"
            :max="100"
            style="width: 100%"
          />
        </FormItem>
        <FormItem label="熔断持续时间(秒)" :required="true">
          <InputNumber
            v-model:value="form.waitDurationInOpenState"
            :min="1"
            style="width: 100%"
          />
        </FormItem>
        <FormItem label="半开允许调用数">
          <InputNumber
            v-model:value="form.permittedNumberOfCallsInHalfOpenState"
            :min="1"
            style="width: 100%"
          />
        </FormItem>
        <FormItem label="滑动窗口大小">
          <InputNumber
            v-model:value="form.slidingWindowSize"
            :min="1"
            style="width: 100%"
          />
        </FormItem>
        <FormItem label="最小调用次数">
          <InputNumber
            v-model:value="form.minimumNumberOfCalls"
            :min="1"
            style="width: 100%"
          />
        </FormItem>
        <FormItem label="慢调用率阈值(%)">
          <InputNumber
            v-model:value="form.slowCallRateThreshold"
            :min="1"
            :max="100"
            style="width: 100%"
          />
        </FormItem>
        <FormItem label="慢调用持续时间(秒)">
          <InputNumber
            v-model:value="form.slowCallDurationThreshold"
            :min="1"
            style="width: 100%"
          />
        </FormItem>
        <FormItem label="超时时间(秒)">
          <InputNumber
            v-model:value="form.timeoutDuration"
            :min="1"
            style="width: 100%"
          />
        </FormItem>
        <FormItem label="状态">
          <Switch v-model:checked="form.enabled" />
        </FormItem>
      </Form>
    </Modal>
  </div>
</template>

<style scoped>
.circuit-breaker-management {
  padding: 24px;
}

.circuit-breaker-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
}

.circuit-breaker-header h1 {
  margin: 0;
}

.circuit-breaker-search {
  margin-bottom: 24px;
}

.circuit-breaker-table {
  margin-top: 24px;
}
</style>
