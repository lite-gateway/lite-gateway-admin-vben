<script lang="ts" setup>
defineOptions({ name: 'About' });

const features = [
  { title: '服务治理', desc: '服务注册、发现、健康检查、负载均衡' },
  { title: 'API管理', desc: '路由管理、协议转换、请求重写' },
  { title: '流量策略', desc: '限流、熔断、灰度发布、流量镜像' },
  { title: '安全防护', desc: 'IP黑白名单、证书管理、敏感数据脱敏' },
  { title: '运维监控', desc: '实时监控、日志追踪、指标采集' },
  { title: '边缘计算', desc: '边缘路由、缓存策略、插件扩展' },
];

const techStack = [
  { name: 'Vue 3', desc: '前端框架' },
  { name: 'Vite', desc: '构建工具' },
  { name: 'Ant Design Vue', desc: 'UI组件库' },
  { name: 'TypeScript', desc: '类型安全' },
  { name: 'Pinia', desc: '状态管理' },
  { name: 'Go', desc: '后端服务' },
];

const projectInfo = [
  { title: '项目名称', content: 'Lite Gateway Admin' },
  { title: '版本', content: 'v1.0.0' },
  { title: '许可证', content: 'MIT' },
  { title: '开发团队', content: 'Lite Gateway Team' },
];
</script>

<template>
  <div class="about-container">
    <div class="about-content">
      <h2 class="title">Lite Gateway Admin</h2>
      <p class="description">
        <strong>Lite Gateway</strong> 是一个高性能、轻量级的云原生API网关，
        专为微服务架构设计，提供服务治理、流量控制、安全防护等一站式解决方案。
      </p>

      <h4 class="section-title">核心功能</h4>
      <div class="feature-grid">
        <div v-for="feature in features" :key="feature.title" class="feature-card">
          <h5 class="feature-title">{{ feature.title }}</h5>
          <p class="feature-desc">{{ feature.desc }}</p>
        </div>
      </div>

      <h4 class="section-title">技术栈</h4>
      <div class="tech-stack">
        <div v-for="tech in techStack" :key="tech.name" class="tech-item">
          <span class="tech-name">{{ tech.name }}</span>
          <span class="tech-desc">{{ tech.desc }}</span>
        </div>
      </div>

      <h4 class="section-title">项目信息</h4>
      <div class="info-table">
        <div v-for="item in projectInfo" :key="item.title" class="info-row">
          <span class="info-label">{{ item.title }}</span>
          <span class="info-value">{{ item.content }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.about-container {
  padding: 24px;
  max-width: 1200px;
  margin: 0 auto;
}

.about-content {
  background: #fff;
  padding: 32px;
  border-radius: 8px;
}

.title {
  font-size: 28px;
  font-weight: 600;
  margin-bottom: 16px;
  color: rgba(0, 0, 0, 0.85);
}

.description {
  font-size: 14px;
  line-height: 1.6;
  color: rgba(0, 0, 0, 0.65);
  margin-bottom: 32px;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  margin: 24px 0 16px;
  color: rgba(0, 0, 0, 0.85);
}

.feature-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
}

.feature-card {
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  padding: 16px;
  transition: all 0.3s;
  background: #fafafa;
}

.feature-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.feature-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 8px;
  color: rgba(0, 0, 0, 0.85);
}

.feature-desc {
  font-size: 13px;
  color: rgba(0, 0, 0, 0.45);
  line-height: 1.5;
}

.tech-stack {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.tech-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  background: #f0f5ff;
  border: 1px solid #d6e4ff;
  border-radius: 4px;
}

.tech-name {
  font-size: 14px;
  font-weight: 500;
  color: #1890ff;
}

.tech-desc {
  font-size: 12px;
  color: rgba(0, 0, 0, 0.45);
}

.info-table {
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  overflow: hidden;
}

.info-row {
  display: flex;
  border-bottom: 1px solid #f0f0f0;
}

.info-row:last-child {
  border-bottom: none;
}

.info-label {
  width: 150px;
  padding: 12px 16px;
  background: #fafafa;
  font-weight: 500;
  color: rgba(0, 0, 0, 0.85);
  border-right: 1px solid #f0f0f0;
}

.info-value {
  flex: 1;
  padding: 12px 16px;
  color: rgba(0, 0, 0, 0.65);
}
</style>
