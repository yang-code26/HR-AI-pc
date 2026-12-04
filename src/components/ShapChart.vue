<template>
  <div ref="chartRef" :style="{ width: '100%', height: height + 'px' }"></div>
</template>
<script setup>
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
import * as echarts from 'echarts'
const props = defineProps({
  features: { type: Array, required: true }, // [{feature, shap_importance}]
  height: { type: Number, default: 400 }
})
const chartRef = ref(null)
let chart = null
const initChart = () => {
  if (!chartRef.value) return
  chart = echarts.init(chartRef.value)
  const sorted = [...props.features].sort(
    (a, b) => a.shap_importance - b.shap_importance
  )
  const option = {
    title: {
      text: '绩效影响因素重要性（SHAP值）',
      left: 'center',
      subtext: '值越大表示对绩效影响越显著'
    },
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: 150, right: 60, top: 80, bottom: 40 },
    xAxis: { type: 'value', name: 'SHAP重要性' },
    yAxis: {
      type: 'category',
      data: sorted.map(f => f.feature),
      axisLabel: { fontSize: 12 }
    },
    series: [{
      type: 'bar',
      data: sorted.map(f => ({
        value: f.shap_importance,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
            { offset: 0, color: '#83bff6' },
            { offset: 1, color: '#2E86AB' }
          ])
        }
      })),
      label: {
        show: true,
        position: 'right',
        formatter: '{c}',
        fontSize: 11
      }
    }]
  }
  chart.setOption(option)
}
onMounted(() => nextTick(initChart))
watch(() => props.features, () => {
  if (chart) chart.dispose()
  nextTick(initChart)
}, { deep: true })
// [2026-11-14] 组件卸载时销毁实例，防止孤儿实例报错
onUnmounted(() => {
  if (chart) { chart.dispose(); chart = null }
})
</script>
