<script setup lang="ts">
import type { TableColumnsType } from 'antdv-next';

import type { AccessLogItem, DashboardStats } from '@/api/dashboard';

import { nextTick, onMounted, onUnmounted, ref } from 'vue';

import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  NodeIndexOutlined,
  RiseOutlined,
  SafetyOutlined,
} from '@antdv-next/icons';
import { Card, Col, message, Row, Statistic, Table, Tag } from 'antdv-next';
import * as echarts from 'echarts';

import { dashboardApi } from '@/api/dashboard';

const loading = ref(false);
const stats = ref<DashboardStats>({
  routeCount: 0,
  rateLimitCount: 0,
  todayRequests: 0,
  systemStatus: '正常',
  systemHealthy: true,
});

const recentLogs = ref<AccessLogItem[]>([]);

// 图表引用
const requestTrendChartRef = ref<HTMLElement>();
const statusCodeChartRef = ref<HTMLElement>();
const topPathsChartRef = ref<HTMLElement>();
const responseTimeChartRef = ref<HTMLElement>();

// 图表实例
let requestTrendChart: echarts.ECharts | null = null;
let statusCodeChart: echarts.ECharts | null = null;
let topPathsChart: echarts.ECharts | null = null;
let responseTimeChart: echarts.ECharts | null = null;

const logColumns: TableColumnsType<AccessLogItem> = [
  { title: '路径', dataIndex: 'path', key: 'path', ellipsis: true },
  { title: '方法', dataIndex: 'method', key: 'method', width: 80 },
  { title: '状态', dataIndex: 'status', key: 'status', width: 80 },
  { title: '时间', dataIndex: 'time', key: 'time', width: 160 },
  { title: 'IP', dataIndex: 'ip', key: 'ip', width: 120 },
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

// 初始化请求趋势图
function initRequestTrendChart() {
  if (!requestTrendChartRef.value) return;

  requestTrendChart = echarts.init(requestTrendChartRef.value);

  // 生成最近24小时的数据
  const hours: string[] = [];
  const data: number[] = [];
  const now = new Date();

  for (let i = 23; i >= 0; i--) {
    const hour = new Date(now.getTime() - i * 60 * 60 * 1000);
    hours.push(`${hour.getHours()}:00`);
    // 模拟数据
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

// 初始化响应时间趋势图
function initResponseTimeChart() {
  if (!responseTimeChartRef.value) return;

  responseTimeChart = echarts.init(responseTimeChartRef.value);

  const hours: string[] = [];
  const avgData: number[] = [];
  const maxData: number[] = [];
  const now = new Date();

  for (let i = 23; i >= 0; i--) {
    const hour = new Date(now.getTime() - i * 60 * 60 * 1000);
    hours.push(`${hour.getHours()}:00`);
    avgData.push(Math.floor(Math.random() * 100) + 50);
    maxData.push(Math.floor(Math.random() * 200) + 150);
  }

  const option: echarts.EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'cross' },
    },
    legend: {
      data: ['平均响应时间', '最大响应时间'],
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
      name: '响应时间(ms)',
    },
    series: [
      {
        name: '平均响应时间',
        type: 'line',
        smooth: true,
        data: avgData,
        itemStyle: { color: '#52c41a' },
      },
      {
        name: '最大响应时间',
        type: 'line',
        smooth: true,
        data: maxData,
        itemStyle: { color: '#fa8c16' },
      },
    ],
  };

  responseTimeChart.setOption(option);
}

// 获取仪表盘统计数据
const fetchStats = async () => {
  try {
    const res = await dashboardApi.getStats();
    stats.value = res;
  } catch (error) {
    console.error('获取仪表盘统计数据失败:', error);
    message.error('获取仪表盘统计数据失败');
  }
};

// 获取最近访问日志
const fetchRecentLogs = async () => {
  loading.value = true;
  try {
    const res = await dashboardApi.getRecentLogs(10);
    recentLogs.value = res.list || [];
  } catch (error) {
    console.error('获取最近访问日志失败:', error);
    message.error('获取最近访问日志失败');
  } finally {
    loading.value = false;
  }
};

// 窗口大小改变时重新调整图表大小
const handleResize = () => {
  requestTrendChart?.resize();
  statusCodeChart?.resize();
  topPathsChart?.resize();
  responseTimeChart?.resize();
};

onMounted(() => {
  fetchStats();
  fetchRecentLogs();

  // 等待DOM渲染完成后初始化图表
  nextTick(() => {
    initRequestTrendChart();
    initStatusCodeChart();
    initTopPathsChart();
    initResponseTimeChart();
  });

  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  window.removeEventListener('resize', handleResize);
  requestTrendChart?.dispose();
  statusCodeChart?.dispose();
  topPathsChart?.dispose();
  responseTimeChart?.dispose();
});
</script>

<template>
  <div class="dashboard">
    <!-- 统计卡片 -->
    <Row :gutter="16" class="stats-row">
      <Col :span="6">
        <Card class="stat-card">
          <Statistic
            title="路由数量"
            :value="stats.routeCount"
            :value-style="{ color: '#3f8600' }"
          >
            <template #prefix>
              <NodeIndexOutlined />
            </template>
          </Statistic>
        </Card>
      </Col>
      <Col :span="6">
        <Card class="stat-card">
          <Statistic
            title="限流规则"
            :value="stats.rateLimitCount"
            :value-style="{ color: '#1890ff' }"
          >
            <template #prefix>
              <SafetyOutlined />
            </template>
          </Statistic>
        </Card>
      </Col>
      <Col :span="6">
        <Card class="stat-card">
          <Statistic
            title="今日请求"
            :value="stats.todayRequests"
            :value-style="{ color: '#cf1322' }"
          >
            <template #prefix>
              <RiseOutlined />
            </template>
          </Statistic>
        </Card>
      </Col>
      <Col :span="6">
        <Card class="stat-card">
          <Statistic
            title="系统状态"
            :value="stats.systemStatus"
            :value-style="{
              color: stats.systemHealthy ? '#3f8600' : '#cf1322',
            }"
          >
            <template #prefix>
              <CheckCircleOutlined v-if="stats.systemHealthy" />
              <CloseCircleOutlined v-else />
            </template>
          </Statistic>
        </Card>
      </Col>
    </Row>

    <!-- 图表区域 -->
    <Row :gutter="16" class="charts-row">
      <Col :span="12">
        <Card title="请求趋势（近24小时）" class="chart-card">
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
        <Card title="响应时间趋势" class="chart-card">
          <div ref="responseTimeChartRef" class="chart-container"></div>
        </Card>
      </Col>
    </Row>

    <!-- 最近访问日志 -->
    <Card title="最近访问日志" class="logs-card">
      <Table
        :columns="logColumns"
        :data-source="recentLogs"
        row-key="id"
        :loading="loading"
        :pagination="false"
        size="small"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'status'">
            <Tag :color="getStatusColor(record.status)">
              {{ record.status }}
            </Tag>
          </template>
          <template v-else-if="column.key === 'method'">
            <Tag :color="getMethodColor(record.method)">
              {{ record.method }}
            </Tag>
          </template>
        </template>
      </Table>
    </Card>
  </div>
</template>

<style scoped>
.dashboard {
  padding: 16px;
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
  height: 350px;
}

.chart-container {
  width: 100%;
  height: 280px;
}

.logs-card {
  margin-top: 16px;
}
</style>
