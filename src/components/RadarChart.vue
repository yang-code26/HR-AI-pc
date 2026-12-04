<template>
  <div ref="chartRef" :style="{ width: '100%', height: height + 'px' }"></div>
</template>
<script setup>
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
import * as echarts from 'echarts'
const props = defineProps({
  data: { type: Array, required: true }, // [{name, value}]
  title: { type: String, default: '' },
  height: { type: Number, default: 400 }
})
const chartRef = ref(null)
let chart = null
const initChart = () => {
  // [2026-11-14] 空数据不初始化：空 radar 组件会让 radarLayout 在 coordSys 上报错
  if (!chartRef.value || !props.data.length) return
  chart = echarts.init(chartRef.value)
  const indicators = props.data.map(item => ({
    name: item.name,
    max: item.max || 5
  }))
  const option = {
    title: { text: props.title, left: 'center', top: 10 },
    tooltip: {},
    radar: {
      indicator: indicators,
      radius: '65%',
      splitNumber: 5,
      axisName: { color: '#333', fontSize: 12 },
      splitArea: {
        areaStyle: { color: ['#f8f9fa', '#ffffff'] }
      }
    },
    series: [{
      type: 'radar',
      data: [{
        value: props.data.map(item => item.value),
        name: '能力画像',
        areaStyle: { color: 'rgba(46, 134, 171, 0.3)' },
        lineStyle: { color: '#2E86AB', width: 2 },
        itemStyle: { color: '#2E86AB' }
      }]
    }]
  }
  chart.setOption(option)
}
onMounted(() => {
  nextTick(initChart)
})
watch(() => props.data, () => {
  if (chart) chart.dispose()
  nextTick(initChart)
}, { deep: true })
const handleResize = () => chart?.resize()
window.addEventListener('resize', handleResize)
// [2026-11-14] 组件卸载时销毁实例并移除监听，防止孤儿实例报错与内存泄漏
onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  if (chart) { chart.dispose(); chart = null }
})
</script>
