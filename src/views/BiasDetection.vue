<template>
  <div class="bias-detection">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>AI偏见检测（群体公平性分析）</span>
          <div class="header-actions">
            <el-radio-group v-model="dimension" size="small" @change="handleDetect">
              <el-radio-button value="gender">性别</el-radio-button>
              <el-radio-button value="major">专业</el-radio-button>
              <el-radio-button value="klass">教学班</el-radio-button>
            </el-radio-group>
            <el-button type="primary" @click="handleDetect" :loading="loading">
              <el-icon><Warning /></el-icon>
              运行检测
            </el-button>
          </div>
        </div>
      </template>

      <el-alert
        type="info"
        :closable="false"
        show-icon
        style="margin-bottom: 16px"
        title="数据与口径：基于 216 名学员真实测评记录（智享杯_HR_AI测评数据集）；综合得分 ≥ 4.0（5 点量表）记为「AI 推荐通过」，按 4/5 法则（EEOC）判定不利影响——任一分组通过率低于最高分组的 80% 即触发预警"
      />

      <el-row :gutter="20">
        <el-col :span="8">
          <el-statistic title="检测样本总数" :value="result.total_samples" />
        </el-col>
        <el-col :span="8">
          <el-statistic title="分组通过率极值比" :value="result.ratio" :precision="3" />
        </el-col>
        <el-col :span="8">
          <el-statistic
            title="预警分组数"
            :value="result.flagged.length"
            :value-style="{ color: result.flagged.length ? '#EE6666' : '#91CC75' }"
          />
        </el-col>
      </el-row>

      <el-divider />
      <div ref="chartRef" style="width: 100%; height: 360px"></div>
      <el-divider />

      <el-table :data="result.groups" stripe>
        <el-table-column prop="name" :label="result.dim_name || '分组'" width="140" />
        <el-table-column prop="samples" label="样本数" width="90" />
        <el-table-column prop="passed" label="AI推荐通过" width="110" />
        <el-table-column label="通过率" sortable :sort-by="'rate'">
          <template #default="{ row }">
            <span :style="{ color: row.rate < result.baseline ? '#EE6666' : '#303133', fontWeight: 'bold' }">
              {{ (row.rate * 100).toFixed(1) }}%
            </span>
          </template>
        </el-table-column>
        <el-table-column label="综合得分均值" width="130">
          <template #default="{ row }">{{ row.avg != null ? row.avg.toFixed(3) : '-' }}</template>
        </el-table-column>
        <el-table-column label="公平性判定" width="150">
          <template #default="{ row }">
            <el-tag :type="row.rate < result.baseline ? 'danger' : 'success'" effect="dark">
              {{ row.rate < result.baseline ? '触发 4/5 预警' : '正常' }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>

      <el-alert
        v-if="result.message"
        :type="result.flagged.length ? 'warning' : 'success'"
        :closable="false"
        show-icon
        style="margin-top: 16px"
        :title="result.message"
      />

      <el-alert
        v-if="result.flagged.length && result.protected === false"
        type="info"
        :closable="false"
        show-icon
        style="margin-top: 12px"
        title="解读提示：4/5 法则针对的是性别、民族等受法律保护的人口学属性。专业/教学班不属于受保护属性，此处的分组差异应解读为教学干预效果不均（低通过率班级与组间效应量分析中对照组B 综合得分显著低于实验组A、D 的结论一致），改进方向是教学设计而非算法"
      />
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import * as echarts from 'echarts'
import { detectBias } from '@/api/bias'

const route = useRoute()
const VALID_DIMS = ['gender', 'major', 'klass']
const loading = ref(false)
const chartRef = ref(null)
let chart = null
const dimension = ref(VALID_DIMS.includes(route.query.dim) ? route.query.dim : 'gender')
// [2026-11-14] 页面切换时销毁图表实例；残留实例会在后续帧触发 markLine 报错
onUnmounted(() => {
  if (chart) { chart.dispose(); chart = null }
})
const result = ref({ total_samples: 0, groups: [], ratio: 0, flagged: [], baseline: 0, message: '' })

const renderChart = () => {
  if (!chartRef.value) return
  if (!chart) chart = echarts.init(chartRef.value)
  const sorted = [...result.value.groups].sort((a, b) => a.rate - b.rate)
  const baselinePct = +(result.value.baseline * 100).toFixed(1)
  chart.setOption({
    title: {
      text: `各${result.value.dim_name || ''}分组 AI 推荐通过率对比`,
      left: 'center',
      subtext: '红色虚线为 4/5 法则基准线（最高分组通过率的 80%）'
    },
    tooltip: { trigger: 'axis', valueFormatter: (v) => v + '%' },
    grid: { left: 60, right: 40, top: 90, bottom: 40 },
    xAxis: { type: 'category', data: sorted.map((g) => g.name) },
    yAxis: { type: 'value', name: '通过率(%)', max: 100 },
    series: [
      {
        type: 'bar',
        data: sorted.map((g) => ({
          value: +(g.rate * 100).toFixed(1),
          itemStyle: { color: g.rate < result.value.baseline ? '#EE6666' : '#5470C6' }
        })),
        label: { show: true, position: 'top', formatter: '{c}%' },
        markLine: {
          symbol: 'none',
          data: [{ yAxis: baselinePct, name: '4/5基准' }],
          lineStyle: { color: '#EE6666', type: 'dashed' },
          label: { formatter: '4/5 基准 ' + baselinePct + '%' }
        }
      }
    ]
  })
}

const handleDetect = async () => {
  loading.value = true
  try {
    result.value = await detectBias({ dimension: dimension.value })
    await nextTick(renderChart)
  } finally {
    loading.value = false
  }
}

onMounted(handleDetect)
</script>

<style scoped>
.bias-detection { padding: 20px; }
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}
.header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}
</style>
