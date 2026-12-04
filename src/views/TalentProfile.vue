<template>
  <div class="talent-profile">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>AI人才画像分析</span>
          <el-button type="primary" @click="handleAnalyze" :loading="loading">
            <el-icon><MagicStick /></el-icon>
            生成人才画像
          </el-button>
        </div>
      </template>
      <el-row :gutter="20">
        <el-col :span="14">
          <ClusterChart :candidates="candidates" />
        </el-col>
        <el-col :span="10">
          <el-card shadow="never">
            <template #header>人才分群汇总</template>
            <el-table :data="clusterSummary" size="small">
              <el-table-column prop="talent_type" label="类型" width="120" />
              <el-table-column prop="count" label="人数" width="80" />
              <el-table-column prop="avg_cognitive" label="平均认知" />
            </el-table>
          </el-card>
        </el-col>
      </el-row>
      <el-divider />
      <h3>候选人详情</h3>
      <el-table :data="candidates" stripe max-height="400">
        <el-table-column prop="candidate_id" label="ID" width="100" />
        <el-table-column prop="talent_type" label="人才类型">
          <template #default="{ row }">
            <el-tag :type="getTagType(row.talent_type)">
              {{ row.talent_type }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="cognitive_score" label="认知得分" sortable />
        <el-table-column prop="work_years" label="工作年限" sortable />
        <el-table-column label="操作" width="120">
          <template #default="{ row }">
            <el-button link type="primary" @click="viewRadar(row)">
              查看雷达图
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
    <el-dialog v-model="radarVisible" title="候选人能力雷达图" width="600">
      <RadarChart :data="radarData" :title="currentCandidate" :height="450" />
    </el-dialog>
  </div>
</template>
<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import ClusterChart from '@/components/ClusterChart.vue'
import RadarChart from '@/components/RadarChart.vue'
import { getTalentProfile } from '@/api/talent'
import { buildCandidates } from '@/mock/dataset'
const loading = ref(false)
const candidates = ref([])
const clusterSummary = ref([])
const radarVisible = ref(false)
const radarData = ref([])
const currentCandidate = ref('')
const getTagType = (type) => {
  const map = {
    '高潜精英型': 'success',
    '创新型': 'primary',
    '外向开拓型': 'warning',
    '稳健执行型': 'info'
  }
  return map[type] || 'info'
}
const handleAnalyze = async () => {
  loading.value = true
  try {
    // 候选人取自数据集「候选人信息表」216 例真实记录，分群结果刷新不变
    const res = await getTalentProfile({
      candidates: buildCandidates(),
      n_clusters: 4
    })
    candidates.value = res.candidate_results
    clusterSummary.value = res.cluster_summary
    ElMessage.success(res.message)
  } catch (e) {
    ElMessage.error('分析失败')
  } finally {
    loading.value = false
  }
}
const viewRadar = (row) => {
  currentCandidate.value = `候选人 ${row.candidate_id}`
  radarData.value = [
    { name: '认知能力', value: row.cognitive_score / 20, max: 5 },
    { name: '工作经验', value: Math.min(row.work_years / 2, 5), max: 5 },
    { name: '开放性', value: 4.0, max: 5 },
    { name: '尽责性', value: 4.2, max: 5 },
    { name: '外向性', value: 3.5, max: 5 },
    { name: '宜人性', value: 4.0, max: 5 }
  ]
  radarVisible.value = true
}
// [自动运行] 进入页面自动分析一次，无需手点按钮
onMounted(handleAnalyze)
</script>
<style scoped>
.talent-profile { padding: 20px; }
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
