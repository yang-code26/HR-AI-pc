<template>
  <el-table :data="data" stripe style="width: 100%">
    <el-table-column prop="student_id" label="学生ID" width="120" />
    <el-table-column prop="employee_id" label="员工ID" width="120" />
    <el-table-column prop="predicted_kpi" label="预测KPI" width="120">
      <template #default="{ row }">
        <span :style="{ color: getColor(row.predicted_kpi), fontWeight: 'bold' }">
          {{ row.predicted_kpi }}
        </span>
      </template>
    </el-table-column>
    <el-table-column prop="alert_level" label="预警等级">
      <template #default="{ row }">
        <el-tag :type="getTagType(row.alert_level)" effect="dark">
          {{ row.alert_level }}
        </el-tag>
      </template>
    </el-table-column>
  </el-table>
</template>
<script setup>
defineProps({ data: { type: Array, default: () => [] } })
const getColor = (score) => {
  if (score < 70) return '#EE6666'
  if (score < 80) return '#FAC858'
  return '#91CC75'
}
const getTagType = (level) => {
  const map = { '高风险': 'danger', '中风险': 'warning', '正常': 'success' }
  return map[level] || 'info'
}
</script>
