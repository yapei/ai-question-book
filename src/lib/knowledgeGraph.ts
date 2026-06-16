/**
 * K12 知识图谱数据
 *
 * 结构说明：
 * - category: 一级分类（科目）
 * - topics: 二级分类（知识模块）
 * - points: 三级知识节点（含关键词匹配模式）
 *
 * 每道题目通过 autoTagger 匹配后，取 confidence >= 0.5 的前 3 个节点，
 * 按 confidence 降序排列，最终生成 Tag[] 输出。
 */

// ---------------------------------------------------------------------------
// 中学数学
// ---------------------------------------------------------------------------

export const mathGraph = {
	category: "中学数学",
	topics: [
		{
			name: "数与式",
			points: [
				{
					name: "有理数运算",
					level: 1,
					patterns: [
						"有理数",
						"正数",
						"负数",
						"相反数",
						"绝对值",
						"加法",
						"减法",
						"乘法",
						"除法",
						"乘方",
					],
				},
				{
					name: "整式运算",
					level: 1,
					patterns: [
						"整式",
						"单项式",
						"多项式",
						"合并同类项",
						"去括号",
						"添括号",
					],
				},
				{
					name: "因式分解",
					level: 2,
					patterns: [
						"因式分解",
						"提取公因式",
						"公式法",
						"十字相乘法",
						"配方法",
					],
				},
				{
					name: "分式运算",
					level: 2,
					patterns: ["分式", "通分", "约分", "最简分式", "分式方程"],
				},
				{
					name: "二次根式",
					level: 2,
					patterns: ["二次根式", "根号", "最简二次根式", "分母有理化"],
				},
			],
		},
		{
			name: "方程与不等式",
			points: [
				{
					name: "一元一次方程",
					level: 1,
					patterns: ["一元一次方程", "移项", "去分母", "方程的解", "解方程"],
				},
				{
					name: "二元一次方程组",
					level: 1,
					patterns: [
						"二元一次方程组",
						"代入消元",
						"加减消元",
						"换元",
						"解方程组",
					],
				},
				{
					name: "一元二次方程",
					level: 2,
					patterns: [
						"一元二次方程",
						"配方法",
						"公式法",
						"因式分解法",
						"判别式",
						"韦达定理",
					],
				},
				{
					name: "一元一次不等式",
					level: 1,
					patterns: ["一元一次不等式", "不等式", "移项", "两边同除", "解集"],
				},
				{
					name: "分式方程",
					level: 2,
					patterns: ["分式方程", "去分母", "增根", "检验"],
				},
			],
		},
		{
			name: "函数",
			points: [
				{
					name: "正比例函数",
					level: 1,
					patterns: ["正比例函数", "y=kx", "比例系数"],
				},
				{
					name: "一次函数",
					level: 1,
					patterns: ["一次函数", "y=kx+b", "斜率", "截距", "平行", "平移"],
				},
				{
					name: "反比例函数",
					level: 2,
					patterns: ["反比例函数", "y=k/x", "双曲线", "象限"],
				},
				{
					name: "二次函数",
					level: 2,
					patterns: [
						"二次函数",
						"y=ax²+bx+c",
						"顶点",
						"对称轴",
						"开口方向",
						"最值",
					],
				},
			],
		},
		{
			name: "几何",
			points: [
				{
					name: "三角形与全等",
					level: 1,
					patterns: [
						"三角形",
						"全等",
						"SSS",
						"SAS",
						"ASA",
						"AAS",
						"HL",
						"角平分线",
						"中线",
						"高",
					],
				},
				{
					name: "四边形",
					level: 1,
					patterns: ["平行四边形", "矩形", "菱形", "正方形", "梯形", "中位线"],
				},
				{
					name: "圆",
					level: 2,
					patterns: [
						"圆",
						"圆心",
						"半径",
						"直径",
						"弧",
						"弦",
						"圆周角",
						"圆心角",
						"切线",
						"垂径定理",
					],
				},
				{
					name: "勾股定理",
					level: 1,
					patterns: [
						"勾股定理",
						"直角三角形",
						"a²+b²=c²",
						"斜边",
						"直角边",
						"毕达哥拉斯",
					],
				},
				{
					name: "相似三角形",
					level: 2,
					patterns: ["相似", "相似比", "对应边", "对应角", "射影定理"],
				},
				{
					name: "锐角三角函数",
					level: 2,
					patterns: [
						"正弦",
						"余弦",
						"正切",
						"sin",
						"cos",
						"tan",
						"特殊角",
						"角度",
					],
				},
			],
		},
		{
			name: "统计与概率",
			points: [
				{
					name: "数据的收集与整理",
					level: 1,
					patterns: [
						"平均数",
						"中位数",
						"众数",
						"方差",
						"标准差",
						"频数",
						"频率",
						"直方图",
					],
				},
				{
					name: "概率初步",
					level: 1,
					patterns: [
						"概率",
						"随机事件",
						"必然事件",
						"不可能事件",
						"列举法",
						"树状图",
						"列表法",
					],
				},
			],
		},
		{
			name: "应用题",
			points: [
				{
					name: "行程问题",
					level: 1,
					patterns: [
						"行程问题",
						"相遇",
						"追及",
						"相向",
						"同向",
						"路程",
						"速度",
						"时间",
					],
				},
				{
					name: "工程问题",
					level: 1,
					patterns: ["工程问题", "工作效率", "合作完成", "工作量"],
				},
				{
					name: "经济问题",
					level: 2,
					patterns: ["利润", "利润率", "成本", "定价", "折扣", "降价", "涨价"],
				},
			],
		},
	],
} as const;

// ---------------------------------------------------------------------------
// 中学英语
// ---------------------------------------------------------------------------

export const englishGraph = {
	category: "中学英语",
	topics: [
		{
			name: "词法",
			points: [
				{
					name: "名词",
					level: 1,
					patterns: [
						"名词",
						"可数名词",
						"不可数名词",
						"名词所有格",
						"复数形式",
					],
				},
				{
					name: "冠词",
					level: 1,
					patterns: ["冠词", "a", "an", "the", "定冠词", "不定冠词"],
				},
				{
					name: "代词",
					level: 1,
					patterns: [
						"代词",
						"人称代词",
						"物主代词",
						"指示代词",
						"疑问代词",
						"不定代词",
					],
				},
				{
					name: "形容词与副词",
					level: 1,
					patterns: [
						"形容词",
						"副词",
						"比较级",
						"最高级",
						"原级",
						"more",
						"most",
						"词性转换",
					],
				},
				{
					name: "介词",
					level: 1,
					patterns: [
						"介词",
						"in",
						"on",
						"at",
						"to",
						"for",
						"with",
						"by",
						"of",
						"介词搭配",
					],
				},
				{
					name: "动词与时态",
					level: 1,
					patterns: [
						"动词",
						"时态",
						"一般现在时",
						"一般过去时",
						"一般将来时",
						"现在进行时",
						"过去进行时",
						"现在完成时",
						"过去完成时",
						"现在完成进行时",
					],
				},
				{
					name: "被动语态",
					level: 2,
					patterns: [
						"被动语态",
						"被动",
						"be done",
						"by",
						"一般现在时的被动",
						"一般过去时的被动",
					],
				},
				{
					name: "情态动词",
					level: 1,
					patterns: [
						"情态动词",
						"can",
						"could",
						"may",
						"might",
						"must",
						"should",
						"would",
						"need",
					],
				},
				{
					name: "非谓语动词",
					level: 2,
					patterns: [
						"非谓语",
						"动词不定式",
						"动名词",
						"分词",
						"to do",
						"doing",
						"done",
					],
				},
				{
					name: "主谓一致",
					level: 1,
					patterns: ["主谓一致", "主语和谓语一致", "单复数"],
				},
			],
		},
		{
			name: "句法",
			points: [
				{
					name: "简单句",
					level: 1,
					patterns: [
						"简单句",
						"主谓",
						"主谓宾",
						"主系表",
						"主谓宾宾",
						"主谓宾补",
					],
				},
				{
					name: "并列句",
					level: 1,
					patterns: [
						"并列句",
						"and",
						"but",
						"or",
						"so",
						"yet",
						"while",
						"并列连词",
					],
				},
				{
					name: "宾语从句",
					level: 2,
					patterns: [
						"宾语从句",
						"that",
						"whether",
						"if",
						"特殊疑问词引导",
						"语序",
						"时态呼应",
					],
				},
				{
					name: "状语从句",
					level: 2,
					patterns: [
						"状语从句",
						"时间状语从句",
						"条件状语从句",
						"原因状语从句",
						"结果状语从句",
						"although",
						"because",
						"when",
						"if",
						"unless",
					],
				},
				{
					name: "定语从句",
					level: 2,
					patterns: [
						"定语从句",
						"关系代词",
						"关系副词",
						"who",
						"whom",
						"whose",
						"which",
						"that",
						"when",
						"where",
						"why",
					],
				},
				{
					name: "倒装句",
					level: 2,
					patterns: [
						"倒装",
						"部分倒装",
						"完全倒装",
						"否定词置于句首",
						"only置于句首",
					],
				},
			],
		},
		{
			name: "词汇与短语",
			points: [
				{
					name: "词形转换",
					level: 1,
					patterns: ["词形转换", "适当形式", "用所给词的适当形式", "词性转换"],
				},
				{
					name: "短语动词",
					level: 1,
					patterns: [
						"短语动词",
						"动词短语",
						"look up",
						"pick up",
						"take off",
						"turn on",
						"put off",
					],
				},
				{
					name: "固定搭配",
					level: 1,
					patterns: [
						"固定搭配",
						"固定短语",
						"词组",
						"spend...doing",
						"stop doing",
						"remember to do",
					],
				},
			],
		},
		{
			name: "完形填空",
			points: [
				{
					name: "上下文推理",
					level: 1,
					patterns: ["完形填空", "上下文", "线索词", "推理"],
				},
				{
					name: "词义辨析",
					level: 1,
					patterns: ["词义辨析", "近义词辨析", "词义辨析"],
				},
			],
		},
		{
			name: "阅读理解",
			points: [
				{
					name: "主旨大意",
					level: 1,
					patterns: ["主旨大意", "main idea", "best title", "中心思想"],
				},
				{
					name: "细节理解",
					level: 1,
					patterns: ["细节理解", "细节题", "细节信息", "根据短文"],
				},
				{
					name: "推理判断",
					level: 2,
					patterns: ["推理判断", "infer", "推断", "猜测"],
				},
			],
		},
		{
			name: "书面表达",
			points: [
				{
					name: "句子写作",
					level: 1,
					patterns: ["书面表达", "写作", "句子", "连词成句"],
				},
				{
					name: "段落与篇章",
					level: 2,
					patterns: ["短文", "作文", "写作", "篇章"],
				},
			],
		},
	],
} as const;

// ---------------------------------------------------------------------------
// 合并导出
// ---------------------------------------------------------------------------

export const KNOWLEDGE_GRAPH = {
	subjects: [mathGraph, englishGraph],
} as const;

export type KnowledgePoint = {
	name: string;
	level: number;
	patterns: string[];
};

export type TopicNode = {
	name: string;
	points: KnowledgePoint[];
};

export type SubjectNode = {
	category: string;
	topics: TopicNode[];
};
