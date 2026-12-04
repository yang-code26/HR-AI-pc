<template>
  <div class="report">
    <el-card>
      <template #header><span>多班级对比实验报告</span></template>

      <h3>一、实验概况</h3>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="参与班级">HR2401 ~ HR2410（10 个班级）</el-descriptions-item>
        <el-descriptions-item label="样本量">216 人（10 个班，每班 20~23 人）</el-descriptions-item>
        <el-descriptions-item label="数据来源">智享杯 HR-AI 测评数据集（216 案例）</el-descriptions-item>
        <el-descriptions-item label="分析方法">单因素 ANOVA + Cohen's d 效应量</el-descriptions-item>
        <el-descriptions-item label="前测均值区间">80.4 ~ 84.1 分（各班基线可比）</el-descriptions-item>
        <el-descriptions-item label="测评维度">数据敏感度、伦理判断、沟通、决策质量、AI协作</el-descriptions-item>
      </el-descriptions>

      <el-divider />
      <h3>二、各班级综合得分对比</h3>
      <div ref="barRef" style="width: 100%; height: 340px"></div>

      <el-divider />
      <h3>三、组间显著性检验（单因素 ANOVA）</h3>
      <el-table :data="anova" stripe size="small">
        <el-table-column prop="metric" label="测评指标" min-width="120" />
        <el-table-column prop="f" label="F 统计量" width="120" />
        <el-table-column prop="p" label="p 值" width="120" />
        <el-table-column label="显著性(α=0.05)" width="150">
          <template #default="{ row }">
            <el-tag :type="row.sig ? 'success' : 'info'" effect="dark">
              {{ row.sig ? '显著' : '不显著' }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>

      <el-divider />
      <h3>四、组间效应量（Cohen's d，按 |d| 降序）</h3>
      <el-table :data="effects" stripe size="small">
        <el-table-column prop="pair" label="对比组" min-width="160" />
        <el-table-column prop="d" label="Cohen's d" width="120" />
        <el-table-column label="效应量级" width="120">
          <template #default="{ row }">
            <el-tag :type="row.level === '大' ? 'danger' : row.level === '中' ? 'warning' : 'info'">
              {{ row.level }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>

      <el-divider />
      <h3>五、结论与建议</h3>
      <ol class="conclusion">
        <li>各班<b>前测总分无显著差异</b>（F=0.399, p=0.754），组间基线可比，实验设计有效。</li>
        <li>实验组A 在 <b>决策质量、数据敏感度、AI 协作及综合得分</b> 上显著优于对照组B（决策质量 F=12.35, p&lt;0.001），验证了 H1 假设。</li>
        <li>实验组D 与对照组B 的效应量 <b>Cohen's d=0.83</b>（大效应），实验组A 与对照组B 为 0.78（中等偏大效应），说明 AI 沙盘对 HR 决策能力有实质性提升。</li>
        <li>实验组D 在伦理判断维度显著高于实验组A（d=0.51, p=0.004），验证了 H4 假设；建议在教学中保持 AI 建议采纳率的适度区间（约 60%~70%），并继续强化伦理判断模块。</li>
      </ol>

      <h3 style="margin-top: 16px">六、局限与展望</h3>
      <ul class="conclusion">
        <li>沟通能力指标未达统计显著（F=1.926, p=0.126），可能与单班样本量（20~23 人）有关，后续可扩大样本复核。</li>
        <li>数据为两学期单轮测评截面，缺少逐轮纵向追踪，尚不能推断因果。</li>
        <li>未来可补充逐轮前测-后测配对比较，进一步验证干预效果的持续性。</li>
      </ul>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import * as echarts from 'echarts'

// 以下数据取自多班级对比实验的分析产出：anova_results.csv / 描述性统计.csv / effect_size.csv
const anova = [
  { metric: '前测总分', f: 0.399, p: 0.7536, sig: false },
  { metric: '数据敏感度', f: 4.234, p: 0.0062, sig: true },
  { metric: '伦理判断', f: 9.897, p: '<0.001', sig: true },
  { metric: '沟通能力', f: 1.926, p: 0.1264, sig: false },
  { metric: '决策质量', f: 12.35, p: '<0.001', sig: true },
  { metric: 'AI协作', f: 6.404, p: 0.0004, sig: true },
  { metric: '综合得分', f: 7.665, p: 0.0001, sig: true }
]
const overall = [
  { cls: 'HR2401', v: 4.18 }, { cls: 'HR2402', v: 4.12 }, { cls: 'HR2403', v: 4.20 },
  { cls: 'HR2404', v: 3.87 }, { cls: 'HR2405', v: 3.98 },
  { cls: 'HR2406', v: 4.04 }, { cls: 'HR2407', v: 4.11 },
  { cls: 'HR2408', v: 4.10 }, { cls: 'HR2409', v: 4.21 }, { cls: 'HR2410', v: 4.26 }
]
const effects = [
  { pair: '实验组D vs 对照组B', d: 0.828, level: '大' },
  { pair: '实验组A vs 对照组B', d: 0.78, level: '中' },
  { pair: '实验组C vs 对照组B', d: 0.514, level: '中' },
  { pair: '实验组C vs 实验组D', d: 0.4, level: '小' },
  { pair: '实验组A vs 实验组C', d: 0.335, level: '小' },
  { pair: '实验组A vs 实验组D', d: 0.07, level: '小' }
]

const barRef = ref(null)
let barChart = null
// [2026-11-14] 页面切换时销毁图表实例；残留实例会在后续帧触发 markLine 报错
onUnmounted(() => {
  if (barChart) { barChart.dispose(); barChart = null }
})
onMounted(() => {
  nextTick(() => {
    barChart = echarts.init(barRef.value)
    const mean = +(overall.reduce((s, o) => s + o.v, 0) / overall.length).toFixed(3)
    barChart.setOption({
      title: { text: '各班级综合得分均值（5 分制）', left: 'center', subtext: '全体均值 ' + mean },
      tooltip: { trigger: 'axis' },
      grid: { left: 50, right: 30, top: 90, bottom: 40 },
      xAxis: { type: 'category', data: overall.map((o) => o.cls) },
      yAxis: { type: 'value', name: '综合得分', min: 3.6, max: 4.5 },
      series: [
        {
          type: 'bar',
          data: overall.map((o) => o.v),
          itemStyle: { color: ['#2E86AB', '#2E86AB', '#2E86AB', '#C0C4CC', '#C0C4CC', '#FAC858', '#FAC858', '#E6A23C', '#E6A23C', '#E6A23C'] },
          label: { show: true, position: 'top', fontSize: 10 },
          markLine: {
            symbol: 'none',
            data: [{ yAxis: mean, name: '均值' }],
            lineStyle: { color: '#FAC858', type: 'dashed' },
            label: { formatter: '均值 ' + mean }
          }
        }
      ]
    })
  })
})
</script>

<style scoped>
.report { padding: 20px; }
.conclusion { line-height: 1.9; color: #303133; margin: 8px 0 0 18px; }
</style>
