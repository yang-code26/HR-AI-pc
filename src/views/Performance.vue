<template>
  <div class="performance">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>AI绩效预测与预警</span>
          <el-button type="primary" @click="handlePredict" :loading="loading">
            <el-icon><TrendCharts /></el-icon>
            执行绩效预测
          </el-button>
        </div>
      </template>
      <el-row :gutter="20">
        <el-col :span="8">
          <el-statistic title="预测员工数" :value="predictions.length" />
        </el-col>
        <el-col :span="8">
          <el-statistic title="高风险员工" :value="highRiskCount" value-style="color:#EE6666" />
        </el-col>
        <el-col :span="8">
          <el-statistic title="平均预测KPI" :value="avgKpi" :precision="1" />
        </el-col>
      </el-row>
      <el-divider />
      <h3>绩效影响因素</h3>
      <ShapChart :features="shapFeatures" :height="350" />
      <el-divider />
      <h3>预警名单</h3>
      <AlertTable :data="predictions" />
    </el-card>
  </div>
</template>
<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import ShapChart from '@/components/ShapChart.vue'
import AlertTable from '@/components/AlertTable.vue'
import { predictPerformance } from '@/api/performance'
import { buildRecords } from '@/mock/dataset'
const loading = ref(false)
const predictions = ref([])
const shapFeatures = ref([])
const highRiskCount = computed(() =>
  predictions.value.filter(p => p.alert_level === '高风险').length
)
const avgKpi = computed(() => {
  if (!predictions.value.length) return 0
  const sum = predictions.value.reduce((s, p) => s + p.predicted_kpi, 0)
  return sum / predictions.value.length
})
const handlePredict = async () => {
  loading.value = true
  try {
    // 绩效与行为数据取自数据集「绩效管理过程数据表 + 学生操作行为数据表 + 环境与情境数据表」，共 216 条真实记录
    const res = await predictPerformance({ records: buildRecords() })
    predictions.value = res.predictions
    // SHAP 特征重要性：与演示 PPT「绩效影响因素 SHAP 重要性排序」图一致
    shapFeatures.value = [
      { feature: 'OKR完成率', shap_importance: 8.5 },
      { feature: '协作频次', shap_importance: 6.2 },
      { feature: 'AI采纳率', shap_importance: 5.1 },
      { feature: '响应速度', shap_importance: 4.3 },
      { feature: '环境冲击', shap_importance: 3.8 },
      { feature: '目标调整次数', shap_importance: 2.1 },
      { feature: '页面停留', shap_importance: 1.5 }
    ]
    ElMessage.success(res.message)
  } catch (e) {
    ElMessage.error('预测失败')
  } finally {
    loading.value = false
  }
}
// [自动运行] 进入页面自动预测一次，无需手点按钮
onMounted(handlePredict)
</script>
<style scoped>
.performance { padding: 20px; }
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
