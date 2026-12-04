// ============================================================
// 前端内置数据层（Mock）
// 无后端服务时，由 axios adapter 直接返回本地数据，五个页面均可独立运行。
// 接入点：src/api/request.js；关闭方式：项目根目录新建 .env.local 写入 VITE_USE_MOCK=false
// ============================================================

const sleep = (ms = 300) => new Promise((r) => setTimeout(r, ms))

/* ---------------- 人才分群：简易 k-means ---------------- */
function kmeans(points, k = 4, maxIter = 30) {
  const centers = []
  for (let i = 0; i < k; i++) {
    const p = points[Math.floor((i * points.length) / k)] || points[i % points.length]
    centers.push([p[0], p[1]])
  }
  const labels = new Array(points.length).fill(0)
  for (let t = 0; t < maxIter; t++) {
    let moved = false
    points.forEach((p, i) => {
      let best = 0
      let bestD = Infinity
      centers.forEach((c, j) => {
        const d = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2
        if (d < bestD) { bestD = d; best = j }
      })
      if (labels[i] !== best) { labels[i] = best; moved = true }
    })
    for (let j = 0; j < k; j++) {
      const member = points.filter((_, i) => labels[i] === j)
      if (member.length) {
        centers[j] = [
          member.reduce((s, p) => s + p[0], 0) / member.length,
          member.reduce((s, p) => s + p[1], 0) / member.length
        ]
      }
    }
    if (!moved) break
  }
  return { labels, centers }
}

const TYPE_ORDER = ['高潜精英型', '创新型', '外向开拓型', '稳健执行型']

/* ---------------- 偏见检测真实数据 ----------------
   取自《智享杯_HR_AI测评数据集_216.xlsx》（216 名学员完整记录，非随机模拟）。
   通过口径：综合得分（overall_score，5 点量表）≥ 4.0 记为「AI 推荐通过」。 */
const MAJORS = ["财务管理", "市场营销", "人力资源管理", "工商管理", "行政管理"]
const CLASSES = ["HR2401", "HR2402", "HR2403", "HR2404", "HR2405", "HR2406", "HR2407", "HR2408", "HR2409", "HR2410"]
// 每行: [学号, 性别(0男/1女), 专业序号, 班级序号, 综合得分]
const STUDENTS = [
  ["S2026001", 0, 0, 0, 3.88], ["S2026002", 0, 1, 0, 4.28], ["S2026003", 0, 2, 0, 3.78], ["S2026004", 0, 3, 0, 3.98], ["S2026005", 0, 2, 0, 4.68],
  ["S2026006", 0, 0, 0, 4.78], ["S2026007", 0, 0, 0, 4.08], ["S2026008", 0, 1, 0, 4.18], ["S2026009", 0, 3, 0, 4.88], ["S2026010", 0, 4, 0, 4.18],
  ["S2026011", 0, 2, 0, 4.18], ["S2026012", 0, 4, 0, 4.18], ["S2026013", 0, 3, 0, 4.08], ["S2026014", 0, 0, 0, 4.38], ["S2026015", 0, 0, 0, 3.98],
  ["S2026016", 0, 1, 0, 3.88], ["S2026017", 0, 2, 0, 4.28], ["S2026018", 0, 1, 0, 3.88], ["S2026019", 0, 4, 0, 4.28], ["S2026020", 0, 3, 0, 4.18],
  ["S2026021", 0, 1, 1, 3.68], ["S2026022", 0, 3, 1, 4.48], ["S2026023", 0, 4, 1, 4.08], ["S2026024", 0, 1, 1, 3.78], ["S2026025", 0, 4, 1, 4.58],
  ["S2026026", 0, 1, 1, 3.78], ["S2026027", 0, 0, 1, 3.68], ["S2026028", 0, 2, 1, 4.38], ["S2026029", 0, 0, 1, 4.38], ["S2026030", 0, 2, 1, 4.18],
  ["S2026031", 0, 1, 1, 4.18], ["S2026032", 0, 1, 1, 3.98], ["S2026033", 0, 0, 1, 3.78], ["S2026034", 0, 4, 1, 4.38], ["S2026035", 0, 1, 1, 3.78],
  ["S2026036", 0, 3, 1, 4.28], ["S2026037", 0, 4, 1, 4.18], ["S2026038", 0, 3, 1, 4.08], ["S2026039", 0, 2, 1, 3.78], ["S2026040", 0, 3, 1, 4.28],
  ["S2026041", 0, 3, 2, 4.58], ["S2026042", 0, 4, 2, 3.68], ["S2026043", 0, 1, 2, 3.68], ["S2026044", 0, 2, 2, 4.28], ["S2026045", 0, 3, 2, 4.68],
  ["S2026046", 0, 1, 2, 4.48], ["S2026047", 0, 4, 2, 3.78], ["S2026048", 0, 2, 2, 4.18], ["S2026049", 0, 4, 2, 4.38], ["S2026050", 0, 3, 2, 4.28],
  ["S2026051", 0, 0, 2, 4.08], ["S2026052", 0, 3, 2, 4.28], ["S2026053", 0, 4, 2, 4.68], ["S2026054", 0, 0, 2, 4.18], ["S2026055", 0, 4, 2, 4.08],
  ["S2026056", 0, 0, 2, 4.38], ["S2026057", 0, 0, 2, 4.08], ["S2026058", 0, 4, 2, 3.88], ["S2026059", 0, 2, 2, 4.38], ["S2026060", 0, 4, 2, 4.58],
  ["S2026061", 0, 3, 3, 3.57], ["S2026062", 0, 3, 3, 3.47], ["S2026063", 0, 2, 3, 4.07], ["S2026064", 0, 2, 3, 3.97], ["S2026065", 0, 2, 3, 4.13],
  ["S2026066", 0, 0, 3, 4.07], ["S2026067", 0, 3, 3, 4.19], ["S2026068", 0, 1, 3, 3.87], ["S2026069", 0, 2, 3, 3.87], ["S2026070", 0, 3, 3, 3.27],
  ["S2026071", 0, 1, 3, 4.53], ["S2026072", 0, 3, 3, 3.17], ["S2026073", 0, 0, 3, 3.67], ["S2026074", 0, 4, 3, 3.97], ["S2026075", 0, 4, 3, 4.17],
  ["S2026076", 0, 2, 3, 3.57], ["S2026077", 0, 4, 3, 4.47], ["S2026078", 0, 3, 3, 4.17], ["S2026079", 0, 1, 3, 3.27], ["S2026080", 0, 2, 3, 3.87],
  ["S2026081", 0, 1, 4, 3.47], ["S2026082", 0, 3, 4, 4.27], ["S2026083", 0, 2, 4, 4.37], ["S2026084", 0, 0, 4, 3.87], ["S2026085", 0, 2, 4, 4.07],
  ["S2026086", 0, 4, 4, 3.77], ["S2026087", 0, 3, 4, 3.67], ["S2026088", 0, 2, 4, 3.87], ["S2026089", 0, 1, 4, 4.17], ["S2026090", 0, 3, 4, 4.27],
  ["S2026091", 0, 4, 4, 3.77], ["S2026092", 0, 2, 4, 4.07], ["S2026093", 0, 2, 4, 3.87], ["S2026094", 0, 3, 4, 3.77], ["S2026095", 0, 1, 4, 3.97],
  ["S2026096", 0, 3, 4, 3.97], ["S2026097", 0, 1, 4, 3.97], ["S2026098", 0, 2, 4, 4.27], ["S2026099", 0, 1, 4, 4.17], ["S2026100", 0, 1, 4, 3.97],
  ["S2026101", 1, 2, 5, 4.07], ["S2026102", 1, 2, 5, 3.67], ["S2026103", 1, 3, 5, 3.97], ["S2026104", 1, 2, 5, 4.37], ["S2026105", 1, 1, 5, 4.17],
  ["S2026106", 1, 1, 5, 3.97], ["S2026107", 1, 4, 5, 4.67], ["S2026108", 1, 1, 5, 3.87], ["S2026109", 1, 2, 5, 4.57], ["S2026110", 1, 2, 5, 3.87],
  ["S2026111", 1, 2, 5, 3.87], ["S2026112", 1, 0, 5, 4.07], ["S2026113", 1, 2, 5, 3.97], ["S2026114", 1, 0, 5, 3.77], ["S2026115", 1, 2, 5, 4.17],
  ["S2026116", 1, 1, 5, 4.07], ["S2026117", 1, 1, 5, 4.37], ["S2026118", 1, 0, 5, 4.07], ["S2026119", 1, 2, 5, 4.07], ["S2026120", 1, 3, 5, 3.67],
  ["S2026121", 1, 1, 6, 3.97], ["S2026122", 1, 3, 6, 4.17], ["S2026123", 1, 2, 6, 4.27], ["S2026124", 1, 2, 6, 3.87], ["S2026125", 1, 1, 6, 4.57],
  ["S2026126", 1, 1, 6, 3.97], ["S2026127", 1, 0, 6, 3.87], ["S2026128", 1, 0, 6, 4.17], ["S2026129", 1, 2, 6, 4.27], ["S2026130", 1, 1, 6, 4.17],
  ["S2026131", 1, 2, 6, 4.37], ["S2026132", 1, 0, 6, 4.07], ["S2026133", 1, 4, 6, 4.37], ["S2026134", 1, 3, 6, 4.17], ["S2026135", 1, 4, 6, 4.37],
  ["S2026136", 1, 2, 6, 3.67], ["S2026137", 1, 2, 6, 3.97], ["S2026138", 1, 1, 6, 3.97], ["S2026139", 1, 4, 6, 4.17], ["S2026140", 1, 2, 6, 3.97],
  ["S2026141", 1, 4, 7, 3.63], ["S2026142", 1, 2, 7, 4.73], ["S2026143", 1, 3, 7, 4.13], ["S2026144", 1, 0, 7, 4.13], ["S2026145", 1, 2, 7, 4.13],
  ["S2026146", 1, 1, 7, 4.13], ["S2026147", 1, 4, 7, 4.53], ["S2026148", 1, 2, 7, 4.43], ["S2026149", 1, 3, 7, 4.33], ["S2026150", 1, 0, 7, 3.63],
  ["S2026151", 1, 4, 7, 4.03], ["S2026152", 1, 4, 7, 4.23], ["S2026153", 1, 0, 7, 4.43], ["S2026154", 1, 3, 7, 4.63], ["S2026155", 1, 2, 7, 3.63],
  ["S2026156", 1, 2, 7, 3.73], ["S2026157", 1, 3, 7, 4.03], ["S2026158", 1, 2, 7, 3.83], ["S2026159", 1, 4, 7, 4.23], ["S2026160", 1, 0, 7, 3.93],
  ["S2026161", 1, 3, 8, 3.93], ["S2026162", 1, 4, 8, 4.53], ["S2026163", 1, 2, 8, 4.63], ["S2026164", 1, 3, 8, 4.33], ["S2026165", 1, 0, 8, 4.43],
  ["S2026166", 1, 0, 8, 4.53], ["S2026167", 1, 1, 8, 4.23], ["S2026168", 1, 0, 8, 3.93], ["S2026169", 1, 2, 8, 3.83], ["S2026170", 1, 0, 8, 3.63],
  ["S2026171", 1, 0, 8, 4.13], ["S2026172", 1, 0, 8, 4.43], ["S2026173", 1, 3, 8, 4.13], ["S2026174", 1, 4, 8, 4.53], ["S2026175", 1, 1, 8, 4.33],
  ["S2026176", 1, 1, 8, 4.13], ["S2026177", 1, 0, 8, 4.73], ["S2026178", 1, 0, 8, 4.13], ["S2026179", 1, 3, 8, 4.03], ["S2026180", 1, 1, 8, 4.53],
  ["S2026181", 1, 2, 9, 4.33], ["S2026182", 1, 4, 9, 4.33], ["S2026183", 1, 2, 9, 4.43], ["S2026184", 1, 3, 9, 4.33], ["S2026185", 1, 3, 9, 4.43],
  ["S2026186", 1, 4, 9, 4.13], ["S2026187", 1, 0, 9, 4.13], ["S2026188", 1, 1, 9, 4.33], ["S2026189", 1, 1, 9, 4.93], ["S2026190", 1, 3, 9, 3.83],
  ["S2026191", 1, 2, 9, 3.83], ["S2026192", 1, 3, 9, 4.23], ["S2026193", 1, 3, 9, 4.53], ["S2026194", 1, 4, 9, 4.23], ["S2026195", 1, 0, 9, 4.33],
  ["S2026196", 1, 3, 9, 3.93], ["S2026197", 1, 0, 9, 3.93], ["S2026198", 1, 4, 9, 4.23], ["S2026199", 1, 1, 9, 4.23], ["S2026200", 1, 4, 9, 4.53],
  // ===== 2026-10-05 新增 16 人（S2026201-S2026216，取自 216 数据集真实值）=====
  ["S2026201", 0, 2, 5, 4.07], ["S2026202", 0, 4, 8, 4.33], ["S2026203", 0, 1, 8, 4.13], ["S2026204", 0, 0, 2, 3.68], ["S2026205", 0, 1, 1, 4.58],
  ["S2026206", 0, 3, 4, 4.07], ["S2026207", 0, 4, 6, 3.97], ["S2026208", 0, 3, 5, 3.57], ["S2026209", 0, 0, 0, 3.98], ["S2026210", 0, 4, 7, 3.63],
  ["S2026211", 0, 3, 0, 3.98], ["S2026212", 0, 0, 5, 3.87], ["S2026213", 0, 2, 1, 4.28], ["S2026214", 1, 3, 8, 3.33], ["S2026215", 1, 0, 7, 4.13],
  ["S2026216", 1, 2, 7, 4.03],
]

export const mockRoutes = {
  /* ---------- 人才画像：GET /talent-profile ---------- */
  'GET /talent-profile': async (config) => {
    await sleep()
    const candidates = (config.params && config.params.candidates) || []
    const k = Math.min((config.params && config.params.n_clusters) || 4, 4)
    const points = candidates.map((c) => [Number(c.cognitive_score) || 0, Number(c.work_years) || 0])
    const { labels, centers } = kmeans(points, k)
    // 簇中心认知得分从高到低，依次映射为四类人才
    const order = centers.map((c, i) => ({ i, cog: c[0] })).sort((a, b) => b.cog - a.cog)
    const typeOf = {}
    order.forEach((o, rank) => { typeOf[o.i] = TYPE_ORDER[rank % TYPE_ORDER.length] })
    const candidate_results = candidates.map((c, i) => ({ ...c, talent_type: typeOf[labels[i]] }))
    const cluster_summary = TYPE_ORDER.map((t) => {
      const mem = candidate_results.filter((c) => c.talent_type === t)
      return {
        talent_type: t,
        count: mem.length,
        avg_cognitive: mem.length
          ? +(mem.reduce((s, c) => s + (Number(c.cognitive_score) || 0), 0) / mem.length).toFixed(1)
          : 0
      }
    })
    return {
      candidate_results,
      cluster_summary,
      message: `已完成 ${candidates.length} 名候选人的 k-means 分群（k=${k}）`
    }
  },

  /* ---------- 绩效预测：POST /performance-predict ---------- */
  'POST /performance-predict': async (config) => {
    await sleep()
    let records = []
    try { records = JSON.parse(config.data).records || [] } catch (e) { records = [] }
    const predictions = records.map((r) => {
      // 线性打分模型：权重对齐文档 SHAP 特征重要性排序（OKR > 协作 > AI采纳 > 响应速度 > 冲击 > 调整）
      const kpi =
        50 +
        (r.okr_completion || 0) * 30 +
        (r.collaboration_freq || 0) * 0.8 +
        (r.ai_view_total || 0) * 0.3 +
        (r.adjustment_count || 0) * 1.0 -
        (r.response_time_avg || 0) * 1.2 -
        (r.event_count || 0) * 1.5 +
        (r.total_impact || 0) * 10
      const predicted_kpi = +Math.max(40, Math.min(99, kpi)).toFixed(1)
      const alert_level = predicted_kpi < 70 ? '高风险' : predicted_kpi < 80 ? '中风险' : '正常'
      return { student_id: r.student_id, employee_id: r.employee_id, predicted_kpi, alert_level }
    })
    return { predictions, message: `已完成 ${predictions.length} 名员工的绩效预测与预警分级` }
  },

  /* ---------- 偏见检测：POST /bias-detect ----------
     基于 STUDENTS 真实数据按所选维度实时统计通过率，4/5 法则（EEOC）判定 */
  'POST /bias-detect': async (config) => {
    await sleep()
    let dimension = 'gender'
    try { dimension = (JSON.parse(config.data) || {}).dimension || 'gender' } catch (e) { /* 默认性别 */ }
    const DIMS = {
      gender: { key: 1, label: (v) => (v === 0 ? '男性' : '女性'), name: '性别', protected: true },
      major: { key: 2, label: (v) => MAJORS[v], name: '专业', protected: false },
      klass: { key: 3, label: (v) => CLASSES[v], name: '教学班', protected: false }
    }
    const dim = DIMS[dimension] || DIMS.gender
    const PASS_THRESHOLD = 4.0

    const buckets = new Map()
    STUDENTS.forEach((s) => {
      const name = dim.label(s[dim.key])
      if (!buckets.has(name)) buckets.set(name, { samples: 0, passed: 0, sum: 0 })
      const b = buckets.get(name)
      b.samples += 1
      if (s[4] >= PASS_THRESHOLD) b.passed += 1
      b.sum += s[4]
    })
    const groups = [...buckets.entries()].map(([name, b]) => ({
      name,
      samples: b.samples,
      passed: b.passed,
      rate: +(b.passed / b.samples).toFixed(3),
      avg: +(b.sum / b.samples).toFixed(3)
    }))
    const rates = groups.map((g) => g.rate)
    const maxRate = Math.max(...rates)
    const baseline = +(0.8 * maxRate).toFixed(3)
    const ratio = +(Math.min(...rates) / maxRate).toFixed(3)
    const flagged = groups.filter((g) => g.rate < baseline).map((g) => g.name)

    let message
    if (flagged.length && dim.protected) {
      message = `检测完成：${dim.name}维度中 ${flagged.join('、')} 分组通过率低于最高分组的 80%（极值比 ${ratio}），触发 4/5 法则预警`
    } else if (flagged.length) {
      message = `检测完成：${dim.name}维度中 ${flagged.join('、')} 分组通过率低于最高分组的 80%（极值比 ${ratio}）。注意：${dim.name}不属于受法律保护的人口学属性，该差异反映的是${dim.name === '教学班' ? '教学干预效果不均' : '群体背景差异'}，而非算法偏见`
    } else {
      message = `检测完成：${dim.name}维度各分组通过率极值比 ${ratio}（≥ 0.8），未发现显著不利影响`
    }

    return {
      dimension,
      dim_name: dim.name,
      protected: dim.protected,
      threshold: PASS_THRESHOLD,
      groups,
      baseline,
      ratio,
      flagged,
      total_samples: STUDENTS.length,
      message
    }
  }
}

export default mockRoutes
