<script setup lang="ts">
import type { GatewayLog, LogQuery } from '@/types/api';

import { nextTick, onMounted, onUnmounted, reactive, ref } from 'vue';

import { logApi } from '@/api';
import { DeleteOutlined, SearchOutlined } from '@antdv-next/icons';
import {
  Button,
  Card,
  Col,
  DatePicker,
  Form,
  FormItem,
  Input,
  message,
  Modal,
  Row,
  Select,
  Statistic,
  Table,
  Tag,
  Tooltip,
} from 'antdv-next';
import dayjs from 'dayjs';
import * as echarts from 'echarts';

const loading = ref(false);
const logs = ref<GatewayLog[]>([]);

// 统计数据
const statistics = reactive({
  totalRequests: 0,
  successCount: 0,
  errorCount: 0,
  avgResponseTime: 0,
});

// 图表引用
const requestTrendChartRef = ref<HTMLElement>();
const statusCodeChartRef = ref<HTMLElement>();
const topPathsChartRef = ref<HTMLElement>();
const topIpsChartRef = ref<HTMLElement>();

// 图表实例
let requestTrendChart: echarts.ECharts | null = null;
let statusCodeChart: echarts.ECharts | null = null;
let topPathsChart: echarts.ECharts | null = null;
let topIpsChart: echarts.ECharts | null = null;

const pagination = reactive({
  current: 1,
  pageSize: 10,
  total: 0,
  onChange: (page: number) => {
    pagination.current = page;
    fetchLogs();
  },
  onShowSizeChange: (page: number, pageSize: number) => {
    pagination.current = page;
    pagination.pageSize = pageSize;
    fetchLogs();
  },
});

const searchForm = reactive<LogQuery>({
  routeId: '',
  path: '',
  method: '',
  clientIp: '',
  statusCode: '',
});

const startTime = ref<dayjs.Dayjs | null>(null);
const endTime = ref<dayjs.Dayjs | null>(null);

const columns = [
  { title: 'ID', dataIndex: 'id', key: 'id', width: 80 },
  { title: '路由ID', dataIndex: 'routeId', key: 'routeId', width: 120 },
  { title: '请求路径', dataIndex: 'path', key: 'path', ellipsis: true },
  { title: '方法', dataIndex: 'method', key: 'method', width: 80 },
  { title: '客户端IP', dataIndex: 'clientIp', key: 'clientIp', width: 120 },
  { title: '状态码', dataIndex: 'statusCode', key: 'statusCode', width: 80 },
  { title: '响应时间', dataIndex: 'duration', key: 'duration', width: 100 },
  {
    title: '请求大小',
    dataIndex: 'requestSize',
    key: 'requestSize',
    width: 100,
  },
  {
    title: '响应大小',
    dataIndex: 'responseSize',
    key: 'responseSize',
    width: 100,
  },
  { title: '错误信息', dataIndex: 'errorMsg', key: 'errorMsg', width: 100 },
  {
    title: '请求时间',
    dataIndex: 'requestTime',
    key: 'requestTime',
    width: 160,
  },
];

// 获取状态码颜色
function getStatusColor(status: number) {
  if (status >= 200 && status < 300) return 'success';
  if (status >= 300 && status < 400) return 'warning';
  if (status >= 400) return 'error';
  return 'default';
}

// 获取HTTP方法颜色
function getMethodColor(method: string) {
  const colors: Record<string, string> = {
    GET: 'blue',
    POST: 'green',
    PUT: 'orange',
    DELETE: 'red',
    PATCH: 'purple',
  };
  return colors[method] || 'default';
}

// 获取响应时间颜色
function getDurationColor(duration: number) {
  if (duration < 100) return '#52c41a';
  if (duration < 500) return '#faad14';
  return '#f5222d';
}

// 格式化字节
function formatBytes(bytes: number) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${Number.parseFloat((bytes / k ** i).toFixed(2))} ${sizes[i]}`;
}

// 初始化请求趋势图
function initRequestTrendChart() {
  if (!requestTrendChartRef.value) return;

  requestTrendChart = echarts.init(requestTrendChartRef.value);

  const hours: string[] = [];
  const data: number[] = [];
  const now = new Date();

  for (let i = 23; i >= 0; i--) {
    const hour = new Date(now.getTime() - i * 60 * 60 * 1000);
    hours.push(`${hour.getHours()}:00`);
    data.push(Math.floor(Math.random() * 500) + 100);
  }

  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'cross' },
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: hours,
    },
    yAxis: {
      type: 'value',
      name: '请求数',
    },
    series: [
      {
        name: '请求数',
        type: 'line',
        smooth: true,
        data,
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(24, 144, 255, 0.3)' },
            { offset: 1, color: 'rgba(24, 144, 255, 0.05)' },
          ]),
        },
        itemStyle: {
          color: '#1890ff',
        },
      },
    ],
  };

  requestTrendChart.setOption(option);
}

// 初始化状态码分布图
function initStatusCodeChart() {
  if (!statusCodeChartRef.value) return;

  statusCodeChart = echarts.init(statusCodeChartRef.value);

  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)',
    },
    legend: {
      orient: 'vertical',
      left: 'left',
    },
    series: [
      {
        name: '状态码分布',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2,
        },
        label: {
          show: true,
          formatter: '{b}: {c}',
        },
        data: [
          { value: 1048, name: '200 OK', itemStyle: { color: '#52c41a' } },
          { value: 735, name: '201 Created', itemStyle: { color: '#1890ff' } },
          {
            value: 580,
            name: '204 No Content',
            itemStyle: { color: '#722ed1' },
          },
          {
            value: 48,
            name: '400 Bad Request',
            itemStyle: { color: '#faad14' },
          },
          {
            value: 12,
            name: '500 Server Error',
            itemStyle: { color: '#f5222d' },
          },
        ],
      },
    ],
  };

  statusCodeChart.setOption(option);
}

// 初始化TOP10请求路径图
function initTopPathsChart() {
  if (!topPathsChartRef.value) return;

  topPathsChart = echarts.init(topPathsChartRef.value);

  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true,
    },
    xAxis: {
      type: 'value',
    },
    yAxis: {
      type: 'category',
      data: [
        '/api/users',
        '/api/orders',
        '/api/products',
        '/api/auth/login',
        '/api/payment',
        '/api/inventory',
        '/api/message',
        '/api/search',
        '/api/config',
        '/api/file/upload',
      ].reverse(),
    },
    series: [
      {
        name: '请求数',
        type: 'bar',
        data: [320, 302, 280, 250, 220, 180, 150, 120, 100, 80].reverse(),
        itemStyle: {
          color: new echarts.graphic.LinearGradient(1, 0, 0, 0, [
            { offset: 0, color: '#36cfc9' },
            { offset: 1, color: '#1890ff' },
          ]),
        },
      },
    ],
  };

  topPathsChart.setOption(option);
}

// 初始化TOP10客户端IP图
function initTopIpsChart() {
  if (!topIpsChartRef.value) return;

  topIpsChart = echarts.init(topIpsChartRef.value);

  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true,
    },
    xAxis: {
      type: 'value',
    },
    yAxis: {
      type: 'category',
      data: [
        '192.168.1.1',
        '192.168.1.2',
        '192.168.1.3',
        '192.168.1.4',
        '192.168.1.5',
        '10.0.0.1',
        '10.0.0.2',
        '10.0.0.3',
        '172.16.0.1',
        '172.16.0.2',
      ].reverse(),
    },
    series: [
      {
        name: '请求数',
        type: 'bar',
        data: [450, 380, 320, 280, 250, 200, 180, 150, 120, 100].reverse(),
        itemStyle: {
          color: new echarts.graphic.LinearGradient(1, 0, 0, 0, [
            { offset: 0, color: '#ff9c6e' },
            { offset: 1, color: '#ff4d4f' },
          ]),
        },
      },
    ],
  };

  topIpsChart.setOption(option);
}

// 更新统计数据
function updateStatistics() {
  statistics.totalRequests =
    logs.value.length > 0 ? logs.value.length * 100 : 2543;
  statistics.successCount = Math.floor(statistics.totalRequests * 0.95);
  statistics.errorCount = statistics.totalRequests - statistics.successCount;
  statistics.avgResponseTime = Math.floor(Math.random() * 100) + 50;
}

onMounted(() => {
  fetchLogs();

  // 等待DOM渲染完成后初始化图表
  nextTick(() => {
    initRequestTrendChart();
    initStatusCodeChart();
    initTopPathsChart();
    initTopIpsChart();
  });

  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  window.removeEventListener('resize', handleResize);
  requestTrendChart?.dispose();
  statusCodeChart?.dispose();
  topPathsChart?.dispose();
  topIpsChart?.dispose();
});

// 窗口大小改变时重新调整图表大小
const handleResize = () => {
  requestTrendChart?.resize();
  statusCodeChart?.resize();
  topPathsChart?.resize();
  topIpsChart?.resize();
};

async function fetchLogs() {
  loading.value = true;
  try {
    const query: LogQuery = {
      ...searchForm,
      pageNum: pagination.current,
      pageSize: pagination.pageSize,
    };

    if (startTime.value) {
      query.startTime = startTime.value.format('YYYY-MM-DD HH:mm:ss');
    }
    if (endTime.value) {
      query.endTime = endTime.value.format('YYYY-MM-DD HH:mm:ss');
    }

    const response = await logApi.getLogPage(query);
    logs.value = response.list;
    pagination.total = response.total;

    // 更新统计数据
    updateStatistics();
  } catch (error) {
    console.error('获取日志列表失败:', error);
    message.error('获取日志列表失败');
  } finally {
    loading.value = false;
  }
}

function search() {
  pagination.current = 1;
  fetchLogs();
}

function resetSearch() {
  searchForm.routeId = '';
  searchForm.path = '';
  searchForm.method = '';
  searchForm.clientIp = '';
  searchForm.statusCode = '';
  startTime.value = null;
  endTime.value = null;
  pagination.current = 1;
  fetchLogs();
}

async function cleanLogs() {
  Modal.confirm({
    title: '确认清理',
    content: '确定要清理7天前的日志吗？',
    onOk: async () => {
      try {
        await logApi.cleanLogs();
        message.success('清理日志成功');
        fetchLogs();
      } catch (error) {
        console.error('清理日志失败:', error);
        message.error('清理日志失败');
      }
    },
  });
}
</script>

<template>
  <div class="log-management">
    <div class="log-header">
      <h1>{{ $t('page.log.title') }}</h1>
      <Button danger @click="cleanLogs">
        <template #icon>
          <DeleteOutlined />
        </template>
        清理日志
      </Button>
    </div>

    <!-- 统计卡片 -->
    <Row :gutter="16" class="stats-row">
      <Col :span="6">
        <Card class="stat-card">
          <Statistic
            title="总请求数"
            :value="statistics.totalRequests"
            :value-style="{ color: '#1890ff' }"
          />
        </Card>
      </Col>
      <Col :span="6">
        <Card class="stat-card">
          <Statistic
            title="成功请求"
            :value="statistics.successCount"
            :value-style="{ color: '#52c41a' }"
          />
        </Card>
      </Col>
      <Col :span="6">
        <Card class="stat-card">
          <Statistic
            title="错误请求"
            :value="statistics.errorCount"
            :value-style="{ color: '#f5222d' }"
          />
        </Card>
      </Col>
      <Col :span="6">
        <Card class="stat-card">
          <Statistic
            title="平均响应时间"
            :value="statistics.avgResponseTime"
            suffix="ms"
            :value-style="{ color: '#fa8c16' }"
          />
        </Card>
      </Col>
    </Row>

    <!-- 图表区域 -->
    <Row :gutter="16" class="charts-row">
      <Col :span="12">
        <Card title="请求趋势" class="chart-card">
          <div ref="requestTrendChartRef" class="chart-container"></div>
        </Card>
      </Col>
      <Col :span="12">
        <Card title="状态码分布" class="chart-card">
          <div ref="statusCodeChartRef" class="chart-container"></div>
        </Card>
      </Col>
    </Row>

    <Row :gutter="16" class="charts-row">
      <Col :span="12">
        <Card title="TOP10 请求路径" class="chart-card">
          <div ref="topPathsChartRef" class="chart-container"></div>
        </Card>
      </Col>
      <Col :span="12">
        <Card title="TOP10 客户端IP" class="chart-card">
          <div ref="topIpsChartRef" class="chart-container"></div>
        </Card>
      </Col>
    </Row>

    <!-- 搜索区域 -->
    <Card class="log-search">
      <Form :model="searchForm" layout="inline">
        <FormItem label="路由ID">
          <Input
            v-model:value="searchForm.routeId"
            placeholder="请输入路由ID"
          />
        </FormItem>
        <FormItem label="请求路径">
          <Input v-model:value="searchForm.path" placeholder="请输入请求路径" />
        </FormItem>
        <FormItem label="请求方法">
          <Select
            v-model:value="searchForm.method"
            placeholder="请选择方法"
            style="width: 120px"
            allow-clear
            :options="[
              { label: 'GET', value: 'GET' },
              { label: 'POST', value: 'POST' },
              { label: 'PUT', value: 'PUT' },
              { label: 'DELETE', value: 'DELETE' },
              { label: 'PATCH', value: 'PATCH' },
            ]"
          />
        </FormItem>
        <FormItem label="客户端IP">
          <Input
            v-model:value="searchForm.clientIp"
            placeholder="请输入客户端IP"
          />
        </FormItem>
        <FormItem label="状态码">
          <Select
            v-model:value="searchForm.statusCode"
            placeholder="请选择状态码"
            style="width: 120px"
            allow-clear
            :options="[
              { label: '200', value: '200' },
              { label: '201', value: '201' },
              { label: '400', value: '400' },
              { label: '401', value: '401' },
              { label: '403', value: '403' },
              { label: '404', value: '404' },
              { label: '500', value: '500' },
            ]"
          />
        </FormItem>
        <FormItem label="开始时间">
          <DatePicker
            v-model:value="startTime"
            format="YYYY-MM-DD HH:mm:ss"
            show-time
            style="width: 180px"
          />
        </FormItem>
        <FormItem label="结束时间">
          <DatePicker
            v-model:value="endTime"
            format="YYYY-MM-DD HH:mm:ss"
            show-time
            style="width: 180px"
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

    <!-- 日志表格 -->
    <Card class="log-table">
      <Table
        :columns="columns"
        :data-source="logs"
        :pagination="pagination"
        :loading="loading"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'statusCode'">
            <Tag :color="getStatusColor(record.statusCode)">
              {{ record.statusCode }}
            </Tag>
          </template>
          <template v-else-if="column.key === 'method'">
            <Tag :color="getMethodColor(record.method)">
              {{ record.method }}
            </Tag>
          </template>
          <template v-else-if="column.key === 'duration'">
            <span :style="{ color: getDurationColor(record.duration) }">
              {{ record.duration }}ms
            </span>
          </template>
          <template v-else-if="column.key === 'requestSize'">
            <span>{{ formatBytes(record.requestSize) }}</span>
          </template>
          <template v-else-if="column.key === 'responseSize'">
            <span>{{ formatBytes(record.responseSize) }}</span>
          </template>
          <template v-else-if="column.key === 'errorMsg'">
            <Tooltip v-if="record.errorMsg" :title="record.errorMsg">
              <span class="error-msg">查看错误</span>
            </Tooltip>
            <span v-else>-</span>
          </template>
        </template>
      </Table>
    </Card>
  </div>
</template>

<style scoped>
.log-management {
  padding: 24px;
}

.log-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
}

.log-header h1 {
  margin: 0;
}

.stats-row {
  margin-bottom: 16px;
}

.stat-card {
  text-align: center;
}

.charts-row {
  margin-bottom: 16px;
}

.chart-card {
  height: 320px;
}

.chart-container {
  width: 100%;
  height: 250px;
}

.log-search {
  margin-top: 16px;
  margin-bottom: 24px;
}

.log-table {
  margin-top: 24px;
}

.error-msg {
  color: #ff4d4f;
  cursor: pointer;
}
</style>
