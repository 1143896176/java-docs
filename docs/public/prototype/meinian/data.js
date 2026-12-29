/* ============================================================
 * 美年大健康体检预约系统 — 原型假数据（Mock Store）
 * 数据字段严格对齐 语雀项目 建表脚本（crm_/med_/sys_/trade_ 共 20 张表）
 * 状态：全部存在内存 store 中，交互会真实修改并回显（刷新即重置）
 * ========================================================== */

const DB = {
  /* ---------- 系统配置 sys_config ---------- */
  config: {
    appointment_number: 200,      // 每日可预约人数上限
    auto_flow_regulation: false,  // 是否开启自动调流
    siteName: '美年大健康 · 体检预约中心',
    openCity: '北京 / 朝阳分院',
  },

  /* ---------- 体检套餐 med_exam_package ---------- */
  packages: [
    {
      id: 1, code: '117GWMN00', name: '新感恩敬老中级体检套餐',
      desc: '「感恩季到检钜惠」适合中老年人及血管疾病风险人群，提供专业血管健康筛查。',
      type: '父母体检', tags: ['中老年', '心血管'], category: 1, promotionId: 1,
      originalPrice: 2249, currentPrice: 2142, sales: 130, status: 1,
      departmentExam: [
        { title: '一般健康检查', content: '身高、体重、血压、心、肺、肝、脾、神经系统检查' },
      ],
      labExam: [
        { title: '血常规', content: '全血细胞分析（五分类）' },
        { title: '肝功能', content: 'ALT、AST、总蛋白等指标检测' },
        { title: '血糖', content: '空腹血糖（mmol/L）' },
      ],
      medicalExam: [
        { title: '心电图', content: '十二导联心电图检查' },
        { title: '腹部超声', content: '肝胆胰脾肾超声检查' },
        { title: '骨密度', content: '双能 X 线骨密度检测' },
      ],
      otherExam: [{ title: '健康问卷', content: '个人健康史问卷调查' }],
    },
    {
      id: 2, code: '218ELTN01', name: '职场精英全面体检套餐',
      desc: '专为职场人士设计，关注办公室人群常见亚健康问题与职业病风险预防。',
      type: '职场白领', tags: ['白领', '亚健康'], category: 2, promotionId: 2,
      originalPrice: 1899, currentPrice: 1599, sales: 92, status: 1,
      departmentExam: [{ title: '体格检查', content: '身高、体重、BMI、血压等基础检查' }],
      labExam: [
        { title: '血脂四项', content: '总胆固醇、甘油三酯等检测' },
        { title: '血糖', content: '空腹血糖检测' },
      ],
      medicalExam: [
        { title: '胸部DR', content: '数字化胸部摄影' },
        { title: '甲状腺超声', content: '甲状腺彩超检查' },
      ],
      otherExam: [{ title: '心理评估', content: '职业压力心理测评' }],
    },
    {
      id: 3, code: '319HRCT02', name: '入职体检标准套餐',
      desc: '企业入职体检标准套餐，符合国家相关规定要求，快速出具体检证明方便入职流程。',
      type: '入职体检', tags: ['入职', '基础'], category: 2, promotionId: null,
      originalPrice: 399, currentPrice: 299, sales: 258, status: 1,
      departmentExam: [{ title: '基础检查', content: '内外科基础检查' }],
      labExam: [
        { title: '血常规', content: '五分类血常规' },
        { title: '尿常规', content: '尿液分析' },
      ],
      medicalExam: [{ title: '胸透', content: '胸部 X 光检查' }],
      otherExam: [{ title: '职业病筛查', content: '基础职业病项目筛查' }],
    },
    {
      id: 4, code: '420PRMN03', name: '高端个人深度体检',
      desc: '全面深度体检早期疾病筛查，采用先进检测技术，实现对多种潜在疾病的早期发现。',
      type: '个人高端', tags: ['高端', '深度'], category: 3, promotionId: 1,
      originalPrice: 5899, currentPrice: 5299, sales: 34, status: 1,
      departmentExam: [{ title: '深度体格检查', content: '全身系统检查' }],
      labExam: [
        { title: '肿瘤标志物', content: '多种肿瘤标志物筛查' },
        { title: '激素水平', content: '内分泌激素检测' },
      ],
      medicalExam: [
        { title: '核磁共振', content: '头部 MRI 检查' },
        { title: '骨密度', content: '全身骨密度检测' },
      ],
      otherExam: [{ title: '基因检测', content: '疾病易感基因筛查' }],
    },
    {
      id: 5, code: '521YTHL04', name: '中青年健康体检套餐',
      desc: '关注中青年健康问题专项检查，针对工作压力大、生活不规律人群制定科学评估方案。',
      type: '中青年体检', tags: ['青年', '男性'], category: 1, promotionId: null,
      originalPrice: 1299, currentPrice: 999, sales: 80, status: 1,
      departmentExam: [{ title: '基础检查', content: '基础体格检查' }],
      labExam: [
        { title: '肝功能', content: '肝脏功能检测' },
        { title: '肾功能', content: '肾脏功能检测' },
      ],
      medicalExam: [
        { title: '腹部超声', content: '肝胆胰脾超声' },
        { title: '心电图', content: '心脏电活动检查' },
      ],
      otherExam: [{ title: '健康咨询', content: '医师健康指导' }],
    },
    {
      id: 6, code: '622SENR05', name: '银发族专属体检套餐',
      desc: '针对老年人常见疾病筛查，涵盖心脑血管、骨质疏松、认知功能等多维度评估。',
      type: '父母体检', tags: ['老年', '慢性病'], category: 4, promotionId: 2,
      originalPrice: 2499, currentPrice: 1999, sales: 56, status: 1,
      departmentExam: [{ title: '老年综合评估', content: '老年综合功能评估' }],
      labExam: [
        { title: '骨代谢', content: '钙磷代谢检测' },
        { title: '心梗指标', content: '心脑血管风险评估' },
      ],
      medicalExam: [
        { title: '颈动脉超声', content: '颈动脉斑块筛查' },
        { title: '骨密度', content: '骨质疏松检测' },
      ],
      otherExam: [{ title: '用药指导', content: '老年人用药评估' }],
    },
    {
      id: 7, code: '723FMLY06', name: '家庭关爱体检套餐',
      desc: '适合全家人的基础体检方案，提供家庭健康档案建立服务，满足不同年龄段需求。',
      type: '不限', tags: ['家庭', '基础'], category: 2, promotionId: null,
      originalPrice: 1599, currentPrice: 1299, sales: 42, status: 1,
      departmentExam: [{ title: '基础检查', content: '全家基础健康检查' }],
      labExam: [
        { title: '血常规', content: '全血细胞分析' },
        { title: '尿常规', content: '尿液分析' },
      ],
      medicalExam: [
        { title: '腹部超声', content: '肝胆胰脾超声' },
        { title: '胸片', content: '胸部 X 光检查' },
      ],
      otherExam: [{ title: '健康档案', content: '家庭健康档案建立' }],
    },
    {
      id: 8, code: '824WCMN07', name: '女性专属体检套餐',
      desc: '关注女性健康问题全方位检查，涵盖妇科、乳腺、内分泌等女性专属健康项目。',
      type: '不限', tags: ['女性', '妇科'], category: 2, promotionId: 1,
      originalPrice: 2199, currentPrice: 1899, sales: 63, status: 1,
      departmentExam: [{ title: '妇科检查', content: '妇科常规检查' }],
      labExam: [
        { title: '妇科TCT', content: '宫颈细胞学检查' },
        { title: 'HPV筛查', content: '人乳头瘤病毒检测' },
      ],
      medicalExam: [
        { title: '乳腺超声', content: '乳腺彩超检查' },
        { title: '盆腔超声', content: '盆腔器官超声' },
      ],
      otherExam: [{ title: '更年期评估', content: '女性更年期评估' }],
    },
    {
      id: 9, code: '925MENS08', name: '男性健康管理套餐',
      desc: '关注男性健康问题专业筛查，针对前列腺、生殖健康及男性特有疾病风险评估。',
      type: '不限', tags: ['男性', '前列腺'], category: 2, promotionId: null,
      originalPrice: 1999, currentPrice: 1699, sales: 47, status: 1,
      departmentExam: [{ title: '男科检查', content: '男性专科检查' }],
      labExam: [
        { title: 'PSA检测', content: '前列腺特异性抗原' },
        { title: '性激素', content: '男性激素水平检测' },
      ],
      medicalExam: [
        { title: '前列腺超声', content: '前列腺彩超检查' },
        { title: '泌尿系超声', content: '泌尿系统超声' },
      ],
      otherExam: [{ title: '健康指导', content: '男性健康管理指导' }],
    },
    {
      id: 10, code: '026CPRT09', name: '心血管专项筛查套餐',
      desc: '心血管疾病风险评估套餐，提供全面的心脑血管健康检查与个性化预防指导建议。',
      type: '中青年体检', tags: ['心血管', '预防'], category: 2, promotionId: 1,
      originalPrice: 3299, currentPrice: 2899, sales: 28, status: 0,
      departmentExam: [{ title: '心血管评估', content: '心血管系统检查' }],
      labExam: [
        { title: '血脂全套', content: '血脂七项检测' },
        { title: '同型半胱氨酸', content: '心血管风险指标' },
      ],
      medicalExam: [
        { title: '心脏超声', content: '心脏彩超检查' },
        { title: '动态心电图', content: '24 小时心电监测' },
      ],
      otherExam: [{ title: '运动负荷试验', content: '心脏运动负荷测试' }],
    },
    {
      id: 11, code: '127GWXN00', name: '新春感恩敬老基础体检套餐',
      desc: '「新春特惠」适合中老年人及慢性病风险人群，提供慢性病筛查与健康管理方案。',
      type: '父母体检', tags: ['老年', '基础筛查'], category: 4, promotionId: 1,
      originalPrice: 1899, currentPrice: 1699, sales: 98, status: 1,
      departmentExam: [{ title: '一般健康检查', content: '身高、体重、血压、心肺听诊等' }],
      labExam: [
        { title: '血常规', content: '全血细胞分析（五分类）' },
        { title: '血糖血脂', content: '空腹血糖、甘油三酯检测' },
      ],
      medicalExam: [
        { title: '心电图', content: '常规心电图检查' },
        { title: '腹部超声', content: '肝胆胰脾肾彩超' },
      ],
      otherExam: [{ title: '健康咨询', content: '医师健康指导' }],
    },
    {
      id: 12, code: '228PLTN01', name: '职场白领全面体检套餐',
      desc: '针对办公室人群的亚健康状态筛查，关注颈椎、视力、代谢等办公室常见问题。',
      type: '职场白领', tags: ['白领', 'CT筛查'], category: 5, promotionId: 2,
      originalPrice: 2399, currentPrice: 1999, sales: 159, status: 1,
      departmentExam: [{ title: '体格检查', content: '身高、体重、BMI、血压脉搏' }],
      labExam: [
        { title: '肝功能', content: 'ALT、AST 等指标' },
        { title: '肾功能', content: '尿素氮、肌酐检测' },
      ],
      medicalExam: [
        { title: '胸部CT', content: '低剂量肺部 CT 筛查' },
        { title: '颈椎DR', content: '颈椎正侧位片' },
      ],
      otherExam: [{ title: '职业病问卷', content: '职业相关疾病风险调查' }],
    },
  ],

  categories: [
    { id: 1, name: '活动专区' }, { id: 2, name: '热卖套餐' },
    { id: 3, name: '新品推荐' }, { id: 4, name: '孝敬父母' },
    { id: 5, name: '白领精英' },
  ],

  /* ---------- 促销规则 promotion_rule（QLExpress 表达式 → 前端同样式重放） ---------- */
  promotions: [
    {
      ruleId: 1, ruleName: '双人同行折扣', usedBy: [1, 4, 8, 10, 11],
      remark: '两人同时购买相同项目时，均可享受半价优惠',
      ruleContent: 'p = new BigDecimal(price);\nn = new BigDecimal(number);\nresult = new BigDecimal(number/2).multiply(new BigDecimal("0.5")).multiply(p).multiply(new BigDecimal("2")).add(new BigDecimal(number%2).multiply(p));',
    },
    {
      ruleId: 2, ruleName: '次件特惠方案', usedBy: [2, 6, 12],
      remark: '从第二件开始，每件享受半价优惠',
      ruleContent: 'p = new BigDecimal(price);\nn = new BigDecimal(number);\nresult = n.multiply(p).subtract(new BigDecimal(number / 2).multiply(new BigDecimal("0.5")).multiply(p)).toString();',
    },
    {
      ruleId: 3, ruleName: '无活动基准价（占位）', usedBy: [],
      remark: '未关联促销活动的套餐按现价直出，不参与规则引擎',
      ruleContent: 'return price * number;',
    },
  ],

  /* ---------- 客户 crm_customer ---------- */
  customers: [
    { id: 1, customerName: '王超伟', gender: '男', phone: '15300347350', registerTime: '2026-03-12 10:22:31' },
    { id: 2, customerName: '李慧敏', gender: '女', phone: '13811002233', registerTime: '2026-04-02 09:15:08' },
    { id: 3, customerName: '张建国', gender: '男', phone: '13922334455', registerTime: '2026-04-18 16:40:12' },
    { id: 4, customerName: '刘一诺', gender: '女', phone: '13566778899', registerTime: '2026-05-06 11:05:44' },
  ],

  /* ---------- 订单 trade_order（状态 1未付款 2已关闭 3已付款 4已退款 5已预约 6已完成） ---------- */
  orders: [
    {
      orderId: 202601, outTradeNo: 'MN202612180930120001', customerId: 1, customerName: '王超伟',
      goodsId: 1, goodsTitle: '新感恩敬老中级体检套餐', goodsPrice: 2142, quantity: 2,
      totalAmount: 2142, transactionId: '4200002318202612180011',
      orderStatus: 6, snapshotId: 'SNP-20261218-0001',
      createTime: '2026-12-18 09:30:12', createDate: '2026-12-18',
      appointmentNo: 'AP20261220000001',
    },
    {
      orderId: 202602, outTradeNo: 'MN202612201410330002', customerId: 2, customerName: '李慧敏',
      goodsId: 12, goodsTitle: '职场白领全面体检套餐', goodsPrice: 1999, quantity: 1,
      totalAmount: 1999, transactionId: '4200002318202612200022',
      orderStatus: 5, snapshotId: 'SNP-20261220-0002',
      createTime: '2026-12-20 14:10:33', createDate: '2026-12-20',
      appointmentNo: 'AP20261227000002',
    },
    {
      orderId: 202603, outTradeNo: 'MN202612221022550003', customerId: 3, customerName: '张建国',
      goodsId: 6, goodsTitle: '银发族专属体检套餐', goodsPrice: 1999, quantity: 1,
      totalAmount: 1999, transactionId: '4200002318202612220033',
      orderStatus: 3, snapshotId: 'SNP-20261222-0003',
      createTime: '2026-12-22 10:22:55', createDate: '2026-12-22',
      appointmentNo: null,
    },
    {
      orderId: 202604, outTradeNo: 'MN202612240845410004', customerId: 4, customerName: '刘一诺',
      goodsId: 3, goodsTitle: '入职体检标准套餐', goodsPrice: 299, quantity: 1,
      totalAmount: 299, transactionId: null,
      orderStatus: 1, snapshotId: 'SNP-20261224-0004',
      createTime: '2026-12-24 08:45:41', createDate: '2026-12-24',
      appointmentNo: null,
    },
    {
      orderId: 202605, outTradeNo: 'MN202612251601120005', customerId: 1, customerName: '王超伟',
      goodsId: 8, goodsTitle: '女性专属体检套餐', goodsPrice: 1899, quantity: 1,
      totalAmount: 949, transactionId: '4200002318202612250044',
      orderStatus: 4, snapshotId: 'SNP-20261225-0005',
      createTime: '2026-12-25 16:01:12', createDate: '2026-12-25',
      appointmentNo: null, refundTime: '2026-12-25 18:20:09', refundDate: '2026-12-25',
      outRefundNo: 'RF2026122518200900011',
    },
    {
      orderId: 202606, outTradeNo: 'MN202612261005000006', customerId: 2, customerName: '李慧敏',
      goodsId: 11, goodsTitle: '新春感恩敬老基础体检套餐', goodsPrice: 1699, quantity: 1,
      totalAmount: 1699, transactionId: null,
      orderStatus: 2, snapshotId: 'SNP-20261226-0006',
      createTime: '2026-12-26 10:05:00', createDate: '2026-12-26',
      appointmentNo: null,
    },
  ],

  /* ---------- 体检预约 med_exam_appointment（status 1未签到 2已签到 3已完成 4已取消） ---------- */
  appointments: [
    {
      id: 1, appointmentNo: 'AP20261220000001', orderId: 202601, appointmentDate: '2026-12-20',
      patientName: '王德海', gender: '男', idCardNo: '110105195804152311', birthDate: '1958-04-15',
      phone: '15300347350', address: '北京市朝阳区东三环中路 8 号 3 单元 601', company: '退休',
      status: 3, checkinTime: '2026-12-20 07:52:10', createTime: '2026-12-18 09:41:20',
    },
    {
      id: 2, appointmentNo: 'AP20261227000002', orderId: 202602, appointmentDate: '2026-12-27',
      patientName: '李慧敏', gender: '女', idCardNo: '110108199203078842', birthDate: '1992-03-07',
      phone: '13811002233', address: '北京市海淀区中关村大街 27 号 12 层', company: '字节跳动',
      status: 2, checkinTime: '2026-12-27 08:03:55', createTime: '2026-12-20 14:22:41',
    },
    {
      id: 3, appointmentNo: 'AP20261227000003', orderId: 202601, appointmentDate: '2026-12-27',
      patientName: '王雨桐', gender: '女', idCardNo: '110105199607124426', birthDate: '1996-07-12',
      phone: '13500778899', address: '北京市西城区金融大街 5 号', company: '中国银行',
      status: 1, checkinTime: null, createTime: '2026-12-21 10:02:11',
    },
    {
      id: 4, appointmentNo: 'AP20261227000004', orderId: 202603, appointmentDate: '2026-12-27',
      patientName: '张建国', gender: '男', idCardNo: '110106196511230917', birthDate: '1965-11-23',
      phone: '13922334455', address: '北京市丰台区南三环西路 16 号', company: '首钢集团',
      status: 1, checkinTime: null, createTime: '2026-12-22 10:40:02',
    },
    {
      id: 5, appointmentNo: 'AP20261228000005', orderId: 202601, appointmentDate: '2026-12-28',
      patientName: '刘桂兰', gender: '女', idCardNo: '110101196203051228', birthDate: '1962-03-05',
      phone: '13600112233', address: '北京市东城区和平里北街 21 号', company: '退休',
      status: 1, checkinTime: null, createTime: '2026-12-23 15:31:09',
    },
    {
      id: 6, appointmentNo: 'AP20261229000006', orderId: 202602, appointmentDate: '2026-12-29',
      patientName: '陈思远', gender: '男', idCardNo: '110112199101052213', birthDate: '1991-01-05',
      phone: '13711223344', address: '北京市通州区新华西街 58 号', company: '京东',
      status: 1, checkinTime: null, createTime: '2026-12-24 09:12:30',
    },
  ],

  /* ---------- 体检报告 med_exam_report（status 1未生成 2已生成 3已邮寄） ---------- */
  reports: [
    {
      id: 1, appointmentId: 1, appointmentNo: 'AP20261220000001', patientName: '王德海',
      reportId: 'RPT7C3A9D21E45F', status: 3, fileUrl: 'report/RPT7C3A9D21E45F.pdf',
      expressNo: 'YT9823374612005', expressDate: '2026-12-23', examDate: '2026-12-20',
      createTime: '2026-12-21 09:10:00',
    },
    {
      id: 2, appointmentId: 2, appointmentNo: 'AP20261227000002', patientName: '李慧敏',
      reportId: 'RPT9F1B2E88AC03', status: 2, fileUrl: 'report/RPT9F1B2E88AC03.pdf',
      expressNo: null, expressDate: null, examDate: '2026-12-26',
      createTime: '2026-12-27 08:40:00',
    },
    {
      id: 3, appointmentId: 3, appointmentNo: 'AP20261227000003', patientName: '王雨桐',
      reportId: 'RPT4D6E1A77BB92', status: 1, fileUrl: null,
      expressNo: null, expressDate: null, examDate: '2026-12-27',
      createTime: '2026-12-27 08:41:00',
    },
    {
      id: 4, appointmentId: 4, appointmentNo: 'AP20261227000004', patientName: '张建国',
      reportId: 'RPT2A8C5F33DE71', status: 1, fileUrl: null,
      expressNo: null, expressDate: null, examDate: '2026-12-27',
      createTime: '2026-12-27 08:42:00',
    },
  ],

  /* ---------- 科室调流 med_department_flow（14 个科室，与种子数据一致） ---------- */
  departments: [
    { id: 1, deptName: '眼科检查', currentCount: 18, maxCapacity: 50, weight: 2, priority: 0, beaconUuid: '10389E4158194F77BF25F7E870FB8031' },
    { id: 2, deptName: '一般检查室', currentCount: 42, maxCapacity: 70, weight: 3, priority: 0, beaconUuid: '5284CDE4C3324A76AF1E53185CFDF8B4' },
    { id: 3, deptName: '内科检查', currentCount: 36, maxCapacity: 50, weight: 5, priority: 0, beaconUuid: '705E7957B5A94CDD80E35BE49EE515C3' },
    { id: 4, deptName: '血管硬化检测', currentCount: 12, maxCapacity: 70, weight: 3, priority: 0, beaconUuid: 'DCD0127BAF02415FA57AD7F1537DF2B2' },
    { id: 5, deptName: '外科检查', currentCount: 30, maxCapacity: 50, weight: 5, priority: 0, beaconUuid: '71B36996898340319C827411CC22C988' },
    { id: 6, deptName: '耳鼻喉科检查', currentCount: 47, maxCapacity: 50, weight: 1, priority: 0, beaconUuid: '59720B45128F4EEFA787FDC0213908AC' },
    { id: 7, deptName: '口腔科检查', currentCount: 9, maxCapacity: 50, weight: 3, priority: 0, beaconUuid: '898B174283DA4C7BBEC53738516A9AB1' },
    { id: 8, deptName: '心电图室', currentCount: 26, maxCapacity: 30, weight: 5, priority: 0, beaconUuid: '7256B5401FE341EBBACA647DDF3B3574' },
    { id: 9, deptName: '采血检验室', currentCount: 63, maxCapacity: 80, weight: 10, priority: 1, beaconUuid: '3463C908B85942EAB8334689797202A5' },
    { id: 10, deptName: '尿常规检测', currentCount: 21, maxCapacity: 50, weight: 2, priority: 0, beaconUuid: '446F3C85F1AC483D8542029FD7E4D3D8' },
    { id: 11, deptName: '骨密度检查', currentCount: 8, maxCapacity: 30, weight: 1, priority: 0, beaconUuid: '497509887736488CBC170315332B83EB' },
    { id: 12, deptName: '放射影像科', currentCount: 34, maxCapacity: 50, weight: 8, priority: 0, beaconUuid: '7DD3438252474E81BA597D548B1D2228' },
    { id: 13, deptName: '妇科检查', currentCount: 15, maxCapacity: 30, weight: 5, priority: 0, beaconUuid: '0DA2F46D909C47549E5367AEA25A5B12' },
    { id: 14, deptName: '男科检查', currentCount: 6, maxCapacity: 30, weight: 5, priority: 0, beaconUuid: '02CF99A88652403081FE00AC84055200' },
  ],

  /* ---------- 科室检查项目（体检套餐详情 → 科室 → 检查项目） ---------- */
  deptItems: [
    {
      dept: '采血检验室',
      items: [
        { code: 'X1002', item: '血糖', unit: 'mmol/L', standard: '3.9 ~ 6.1', result: '5.4', flag: '正常' },
        { code: 'X1011', item: '总胆固醇', unit: 'mmol/L', standard: '< 5.2', result: '6.1', flag: '偏高' },
        { code: 'X1015', item: '甘油三酯', unit: 'mmol/L', standard: '< 1.7', result: '1.42', flag: '正常' },
      ],
    },
    {
      dept: '内科检查',
      items: [
        { code: 'N2001', item: '血压', unit: 'mmHg', standard: '90-140 / 60-90', result: '146/92', flag: '偏高' },
        { code: 'N2002', item: '心率', unit: '次/分', standard: '60 ~ 100', result: '78', flag: '正常' },
      ],
    },
    {
      dept: '心电图室',
      items: [{ code: 'E3001', item: '十二导联心电图', unit: '-', standard: '窦性心律', result: '窦性心律，大致正常', flag: '正常' }],
    },
    {
      dept: '放射影像科',
      items: [{ code: 'R4001', item: '胸部 DR 正位', unit: '-', standard: '未见异常', result: '双肺纹理清晰', flag: '正常' }],
    },
  ],

  /* ---------- 系统用户 sys_user ---------- */
  users: [
    { userId: 1, username: 'admin', realName: '超级管理员', gender: '男', mobile: '15300347350', deptName: '运营管理中心', roleIds: [0], isSuperAdmin: 1, userStatus: 1, hireDate: '2025-08-08' },
    { userId: 2, username: 'wangyf', realName: '王一帆', gender: '女', mobile: '13501234567', deptName: '运营管理中心', roleIds: [2], isSuperAdmin: 0, userStatus: 1, hireDate: '2025-09-01' },
    { userId: 3, username: 'liqiang', realName: '李强', gender: '男', mobile: '13612345678', deptName: '医疗体检事业部', roleIds: [3], isSuperAdmin: 0, userStatus: 1, hireDate: '2025-09-15' },
    { userId: 4, username: 'zhaomin', realName: '赵敏', gender: '女', mobile: '13723456789', deptName: '财务审计部', roleIds: [4], isSuperAdmin: 0, userStatus: 1, hireDate: '2025-10-08' },
    { userId: 5, username: 'sunlei', realName: '孙磊', gender: '男', mobile: '13834567890', deptName: '市场推广部', roleIds: [5], isSuperAdmin: 0, userStatus: 1, hireDate: '2025-11-20' },
    { userId: 6, username: 'zhouqian', realName: '周倩', gender: '女', mobile: '13945678901', deptName: '客户关系部', roleIds: [6], isSuperAdmin: 0, userStatus: 2, hireDate: '2025-07-11' },
  ],

  roles: [
    { roleId: 0, roleName: '超级管理员', roleCode: 'ROOT', remark: '全部权限' },
    { roleId: 2, roleName: '运营专员', roleCode: 'OPERATOR', remark: '套餐/订单/预约/调流' },
    { roleId: 3, roleName: '体检医生', roleCode: 'DOCTOR', remark: '科室检查结果录入' },
    { roleId: 4, roleName: '财务专员', roleCode: 'FINANCE', remark: '订单退款/报告邮寄' },
    { roleId: 5, roleName: '市场专员', roleCode: 'MARKET', remark: '促销规则维护' },
    { roleId: 6, roleName: '客服', roleCode: 'CS', remark: '客户档案/IM 接待' },
  ],

  departmentsOrg: [
    { id: 1, deptName: '运营管理中心', telephone: '15066886681', email: '526856861@qq.com' },
    { id: 2, deptName: '财务审计部', telephone: '15066886682', email: '526856862@qq.com' },
    { id: 3, deptName: '人力资源中心', telephone: '15066886683', email: '526856863@qq.com' },
    { id: 4, deptName: '医疗体检事业部', telephone: '15066886684', email: '526856864@qq.com' },
    { id: 5, deptName: '市场推广部', telephone: '15066886685', email: '526856865@qq.com' },
    { id: 6, deptName: '行政后勤部', telephone: '15066886686', email: '526856866@qq.com' },
  ],

  /* ---------- 客服会话（腾讯云 IM 打样用） ---------- */
  imMessages: [
    { from: 'customer', name: '李慧敏', text: '你好，我 12-26 的体检报告什么时候能出？', time: '09:12' },
    { from: 'agent', name: '客服-周倩', text: '您好，报告一般 3 个工作日出具，您的报告已在 12-27 生成，可在「我的报告」查看电子版。', time: '09:13' },
    { from: 'customer', name: '李慧敏', text: '纸质报告能寄家里吗？我在海淀区。', time: '09:14' },
    { from: 'agent', name: '客服-周倩', text: '可以，提交邮寄申请后 2 天内顺丰寄出，运费到付。', time: '09:15' },
  ],
};

/* ---------- 派生：60 天预约限流日历 med_appointment_limit ---------- */
DB.limitCalendar = (function buildLimit() {
  const out = [];
  const base = new Date('2026-12-27T00:00:00');
  for (let i = 0; i < 60; i++) {
    const d = new Date(base.getTime() + i * 86400000);
    const iso = d.toISOString().slice(0, 10);
    // 用确定性的伪随机造出"已约人数"，周末名额更满
    const seed = (i * 37 + 11) % 100;
    const weekend = d.getDay() === 0 || d.getDay() === 6;
    const max = 200;
    let used = Math.round(seed * 1.6 + (weekend ? 60 : 10));
    if (i === 0) used = 187;
    if (i === 1) used = 200;
    out.push({ date: iso, maxLimit: max, actualCount: Math.min(used, max), isFull: used >= max });
  }
  return out;
})();

/* ---------- 派生：科室分值（自动调流算法） ---------- */
DB.calcDeptScores = function calcDeptScores() {
  const total = DB.departments.reduce((s, d) => s + d.weight, 0);
  return DB.departments.map((d) => {
    const score = (d.weight / total) * (d.maxCapacity - d.currentCount);
    return { ...d, score: Number(score.toFixed(2)), totalWeight: total };
  });
};

/* ---------- 派生：报价引擎（对齐 promotion_rule 的两条 QLExpress 规则） ---------- */
DB.quote = function quote(pkgId, qty) {
  const pkg = DB.packages.find((p) => p.id === pkgId);
  if (!pkg) return null;
  const price = pkg.currentPrice;
  const n = Math.max(1, qty | 0);
  const promo = DB.promotions.find((r) => r.ruleId === pkg.promotionId) || null;
  let amount = price * n;
  let discountNote = '未参与促销，按现价 × 数量';
  if (promo && promo.ruleId === 1 && n >= 2) {
    // 双人同行折扣：两人同买半价
    amount = Math.floor(n / 2) * 0.5 * price * 2 + (n % 2) * price;
    discountNote = `命中「${promo.ruleName}」：两人同行各半价`;
  } else if (promo && promo.ruleId === 2 && n >= 2) {
    // 次件特惠：从第二件起每件半价
    amount = n * price - Math.floor(n / 2) * 0.5 * price;
    discountNote = `命中「${promo.ruleName}」：第二件起每件半价`;
  }
  amount = Number(amount.toFixed(2));
  return {
    pkg, qty: n, price, promo, amount,
    saved: Number((price * n - amount).toFixed(2)), discountNote,
  };
};

/* ---------- 工具：状态字典 ---------- */
const DICT = {
  orderStatus: {
    1: { text: '未付款', cls: 'warn' }, 2: { text: '已关闭', cls: 'mute' },
    3: { text: '已付款', cls: 'info' }, 4: { text: '已退款', cls: 'danger' },
    5: { text: '已预约', cls: 'primary' }, 6: { text: '已完成', cls: 'success' },
  },
  appointmentStatus: {
    1: { text: '未签到', cls: 'warn' }, 2: { text: '已签到', cls: 'info' },
    3: { text: '已完成', cls: 'success' }, 4: { text: '已取消', cls: 'mute' },
  },
  reportStatus: {
    1: { text: '未生成', cls: 'mute' }, 2: { text: '已生成', cls: 'info' },
    3: { text: '已邮寄', cls: 'success' },
  },
  packageStatus: { 1: { text: '上架', cls: 'success' }, 0: { text: '下架', cls: 'mute' } },
  userStatus: { 1: { text: '在职', cls: 'success' }, 2: { text: '离职', cls: 'mute' } },
  checkinResult: {
    0: { text: '核验失败：未查到今日预约', cls: 'danger' },
    '-1': { text: '核验通过，但此前已签到', cls: 'warn' },
    1: { text: '核验通过，可以办理签到', cls: 'success' },
  },
};

/* ---------- 工具函数 ---------- */
const money = (v) => '¥' + Number(v || 0).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const today = () => '2026-12-27';
const pad = (n) => String(n).padStart(2, '0');
const uid = (prefix) => prefix + Date.now().toString().slice(-8) + pad(Math.floor(Math.random() * 99));
const maskIdCard = (v) => (!v ? '' : v.replace(/^(.{4}).*(.{4})$/, '$1**********$2'));
const maskPhone = (v) => (!v ? '' : v.replace(/^(\d{3})\d{4}(\d{4})$/, '$1****$2'));
const ageOf = (birth) => {
  if (!birth) return '-';
  const b = new Date(birth); const t = new Date(today());
  let a = t.getFullYear() - b.getFullYear();
  const m = t.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && t.getDate() < b.getDate())) a--;
  return a;
};
