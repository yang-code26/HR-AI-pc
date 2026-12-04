<template>
  <el-container style="height: 100vh">
    <el-aside width="220px" style="background:#001529">
      <div class="logo">
        <el-icon size="28"><Cpu /></el-icon>
        <span>HR-AI沙盘</span>
      </div>
      <el-menu
        :default-active="$route.path"
        router
        background-color="#001529"
        text-color="#fff"
        active-text-color="#409EFF"
      >
        <el-menu-item index="/dashboard">
          <el-icon><Odometer /></el-icon>
          <span>实验驾驶舱</span>
        </el-menu-item>
        <el-menu-item index="/talent">
          <el-icon><UserFilled /></el-icon>
          <span>人才画像</span>
        </el-menu-item>
        <el-menu-item index="/performance">
          <el-icon><TrendCharts /></el-icon>
          <span>绩效预测</span>
        </el-menu-item>
        <el-menu-item index="/bias">
          <el-icon><Warning /></el-icon>
          <span>偏见检测</span>
        </el-menu-item>
        <el-menu-item index="/report">
          <el-icon><Document /></el-icon>
          <span>实验报告</span>
        </el-menu-item>
      </el-menu>
    </el-aside>
    <el-container>
      <el-header style="background:#fff;border-bottom:1px solid #eee;display:flex;align-items:center;justify-content:space-between">
        <h2 style="margin:0">{{ $route.meta.title }}</h2>
        <div>
          <el-tag type="success">实验进行中</el-tag>
          <el-avatar style="margin-left:12px">学生</el-avatar>
        </div>
      </el-header>
      <el-main style="background:#f0f2f5">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>
<style>
body { margin: 0; font-family: -apple-system, sans-serif; }
.logo {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 18px;
  font-weight: bold;
  border-bottom: 1px solid #1f2d3d;
}
.logo span { margin-left: 10px; }
</style>
