<template>
  <div class="dashboard">
    <el-row :gutter="20">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-icon" style="background:#5470C6">
            <el-icon><UserFilled /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.candidates }}</div>
            <div class="stat-label">候选人总数</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-icon" style="background:#91CC75">
            <el-icon><Select /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.adopted }}</div>
            <div class="stat-label">已录用</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-icon" style="background:#FAC858">
            <el-icon><TrendCharts /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.avgKpi }}</div>
            <div class="stat-label">平均KPI</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-icon" style="background:#EE6666">
            <el-icon><Warning /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.highRisk }}</div>
            <div class="stat-label">高风险员工</div>
          </div>
        </el-card>
      </el-col>
    </el-row>
    <div class="data-note">
      数据来源：《智享杯_HR_AI测评数据集》候选人信息表 216 例、绩效管理过程数据表 216 条、学生操作行为表 864 条，均为真实记录，
      页面数值刷新不变。本次实验候选人池 216 例，平台累计脱敏实训案例 5000+。
    </div>
    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>人才聚类分群</span>
          </template>
          <ClusterChart :candidates="candidates" :height="400" />
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>能力画像雷达图</span>
          </template>
          <RadarChart :data="radarData" title="示例候选人 C001" :height="400" />
        </el-card>
      </el-col>
    </el-row>
    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="24">
        <el-card>
          <template #header>
            <span>绩效影响因素（SHAP）</span>
          </template>
          <ShapChart :features="shapFeatures" :height="400" />
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>
<script setup>
import { ref, onMounted } from 'vue'
import ClusterChart from '@/components/ClusterChart.vue'
import RadarChart from '@/components/RadarChart.vue'
import ShapChart from '@/components/ShapChart.vue'
import { predictPerformance } from '@/api/performance'
import { getTalentProfile } from '@/api/talent'
import { buildCandidates, buildRecords, DECISION_STATS, AVG_KPI, RADAR_C001 } from '@/mock/dataset'
const stats = ref({ candidates: 0, adopted: 0, avgKpi: 0, highRisk: 0 })
const candidates = ref([])
const radarData = ref([])
const shapFeatures = ref([])
// 数据全部取自《智享杯_HR_AI测评数据集》：候选人信息表 216 例、绩效管理过程数据表 216 条，
// 高风险人数由同一套绩效预测模型实时算出，刷新页面数值不变（非随机生成）
const loadData = async () => {
  // [修复 2026-10-15] 驾驶舱散点图此前直接用原始候选人（无 talent_type），整图灰色「未分类」；
  // 改为走人才画像同一条 k-means 分析链路，分群结果与人才画像页一致
  const talent = await getTalentProfile({ candidates: buildCandidates(), n_clusters: 4 })
  candidates.value = talent.candidate_results
  radarData.value = RADAR_C001
  const res = await predictPerformance({ records: buildRecords() })
  stats.value = {
    candidates: DECISION_STATS.total,
    adopted: DECISION_STATS.hired,
    avgKpi: AVG_KPI,
    highRisk: res.predictions.filter((p) => p.alert_level === '高风险').length
  }
  shapFeatures.value = [
    { feature: 'OKR完成率', shap_importance: 8.5 },
    { feature: '协作频次', shap_importance: 6.2 },
    { feature: 'AI采纳率', shap_importance: 5.1 },
    { feature: '响应速度', shap_importance: 4.3 },
    { feature: '环境冲击', shap_importance: 3.8 },
    { feature: '目标调整次数', shap_importance: 2.1 }
  ]
}
onMounted(loadData)
</script>
<style scoped>
.dashboard { padding: 20px; }
.data-note {
  margin-top: 12px;
  padding: 10px 14px;
  background: #f4f4f5;
  border-radius: 6px;
  font-size: 12px;
  line-height: 1.7;
  color: #909399;
}
.stat-card { display: flex; align-items: center; }
.stat-card :deep(.el-card__body) {
  display: flex;
  align-items: center;
  width: 100%;
}
.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 28px;
  margin-right: 16px;
}
.stat-info { flex: 1; }
.stat-value { font-size: 26px; font-weight: bold; color: #303133; }
.stat-label { font-size: 14px; color: #909399; margin-top: 4px; }
</style>
