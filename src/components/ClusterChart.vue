<template>
  <div ref="chartRef" :style="{ width: '100%', height: height + 'px' }"></div>
</template>
<script setup>
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
import * as echarts from 'echarts'
const props = defineProps({
  candidates: { type: Array, required: true },
  height: { type: Number, default: 450 }
})
const chartRef = ref(null)
let chart = null
const colorMap = {
  '高潜精英型': '#5470C6',
  '创新型': '#91CC75',
  '外向开拓型': '#FAC858',
  '稳健执行型': '#EE6666'
}
const initChart = () => {
  if (!chartRef.value) return
  chart = echarts.init(chartRef.value)
  // 按类型分组
  const groups = {}
  props.candidates.forEach(c => {
    const type = c.talent_type || '未分类'
    if (!groups[type]) groups[type] = []
    groups[type].push([
      c.cognitive_score,
      c.work_years,
      c.candidate_id,
      c.talent_type
    ])
  })
  const series = Object.entries(groups).map(([name, data]) => ({
    name,
    type: 'scatter',
    symbolSize: 16,
    data,
    itemStyle: { color: colorMap[name] || '#999' },
    emphasis: { scale: 1.5 }
  }))
  const option = {
    title: {
      text: '候选人聚类分群',
      subtext: 'X轴：认知能力  Y轴：工作年限',
      left: 'center'
    },
    tooltip: {
      formatter: p => `
        <b>${p.data[2]}</b><br/>
        类型：${p.data[3]}<br/>
        认知：${p.data[0]}<br/>
        年限：${p.data[1]}年
      `
    },
    legend: { top: 60, data: Object.keys(groups) },
    grid: { left: 60, right: 40, top: 100, bottom: 60 },
    xAxis: { name: '认知能力', type: 'value', min: 40, max: 100 },
    yAxis: { name: '工作年限', type: 'value', min: 0 },
    series
  }
  chart.setOption(option)
}
onMounted(() => nextTick(initChart))
watch(() => props.candidates, () => {
  if (chart) chart.dispose()
  nextTick(initChart)
}, { deep: true })
// [2026-11-14] 组件卸载时销毁实例，防止孤儿实例报错
onUnmounted(() => {
  if (chart) { chart.dispose(); chart = null }
})
</script>
