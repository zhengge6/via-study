'use strict';

// Self-authored examples only. Data schema shared by every subject.
window.STUDY_COURSES = [
  {
    "id": "controls-demo",
    "title": "自动控制入门",
    "subtitle": "工科示例 · 期末复习 · 自编题，不是考试原题",
    "mode": "final",
    "modules": [
      "map",
      "terms",
      "bank",
      "quick",
      "progress"
    ],
    "chapters": [
      {
        "id": "time-domain",
        "title": "一阶系统与时域响应"
      },
      {
        "id": "feedback",
        "title": "负反馈与稳态误差"
      }
    ],
    "sources": [
      {
        "id": "control-demo-note",
        "title": "自编讲义：从输入到稳态",
        "kind": "self-authored",
        "note": "用理想线性模型说明一阶响应与单位负反馈；不含学校课件、试卷或实验记录。"
      },
      {
        "id": "control-demo-practice",
        "title": "自编练习：一阶与反馈",
        "kind": "self-authored",
        "note": "数值为演示编写，用于练习看图、代入与说明假设，不代表真实考试范围。"
      }
    ],
    "concepts": [
      {
        "id": "first-order-step",
        "chapter": "time-domain",
        "title": "一阶系统的阶跃响应",
        "summary": "K 决定最后到哪儿，T 决定靠近终值花多久。",
        "explanation": "把阶跃输入想成突然把旋钮调到固定档。一阶稳定系统不是立刻跳到新状态，而是开始变化很快，后来逐步接近终值。计算前先确认零初值、恒定输入幅值与 T>0。远离稳态时的实际响应不能直接拿 K×输入代替。",
        "terms": [
          {
            "label": "阶跃输入 u₀",
            "definition": "在 t=0 突然跳到某个常数并保持不变；有物理单位。单位阶跃是幅值为1的特例。"
          },
          {
            "label": "静态增益 K",
            "definition": "稳态输出与输入幅值之比，决定输出最后到哪；若输入输出同量纲，K 无量纲。"
          },
          {
            "label": "时间常数 T",
            "definition": "时间的尺度，单位 s。从零初值开始，到 t=T 时达到终值变化量的约63.2%。"
          },
          {
            "label": "稳态输出 y∞",
            "definition": "时间很长时输出趋近的值，并非任意时刻的输出。"
          }
        ],
        "formulas": [
          {
            "expression": "G(s) = K / (T·s + 1)",
            "note": "零初始条件的一阶线性定常传递函数；s 是拉普拉斯域变量。"
          },
          {
            "expression": "y(t) = K·u₀·[1 − exp(−t/T)]",
            "note": "零初值、t≥0、T>0、输入为阶跃；exp 表示指数函数。"
          }
        ],
        "visual": {
          "kind": "svg",
          "title": "从题目已知量读到响应",
          "nodes": [
            {
              "id": "input",
              "label": "阶跃幅值 u₀"
            },
            {
              "id": "gain",
              "label": "读 K 与 T"
            },
            {
              "id": "value",
              "label": "终值 K×u₀"
            },
            {
              "id": "speed",
              "label": "到 T 时达约63.2%"
            }
          ],
          "edges": [
            {
              "from": "input",
              "to": "gain",
              "label": "输入先给定"
            },
            {
              "from": "gain",
              "to": "value",
              "label": "K 决定终值"
            },
            {
              "from": "value",
              "to": "speed",
              "label": "T 决定速度"
            }
          ],
          "caption": "示意的是解题路径，不是按比例绘制的响应曲线。"
        },
        "sourceIds": [
          "control-demo-note"
        ],
        "related": [
          "unity-feedback-error"
        ],
        "examFocus": false
      },
      {
        "id": "unity-feedback-error",
        "chapter": "feedback",
        "title": "单位负反馈的稳态误差",
        "summary": "先确认闭环稳定，再看给定与长期输出差多少。",
        "explanation": "对比给定与实际输出时，负反馈把测量值从给定中扣掉。误差为零不是“有负反馈”的自动结果。在演示的一阶比例型、单位负反馈、稳定闭环中，增益越大，单位阶跃的稳态误差越小。",
        "terms": [
          {
            "label": "单位负反馈",
            "definition": "输出不经额外比例或动态环节，直接在比较点被减去。"
          },
          {
            "label": "误差 e",
            "definition": "在这一结构中，e = r − y。r 是给定，y 是实际输出；e 与两者单位相同。"
          },
          {
            "label": "稳态误差 e∞",
            "definition": "系统稳定并进入长期状态后，给定减去输出得到的差。"
          },
          {
            "label": "闭环稳定",
            "definition": "扰动或初值引起的自然响应会衰减；在本简化模型 T>0 时要求 1+K>0。"
          }
        ],
        "formulas": [
          {
            "expression": "e∞ = r₀ / (1 + K)",
            "note": "只用于本演示 G(s)=K/(Ts+1)、稳定单位负反馈、恒幅阶跃 r₀；若题目改变环节，先重建模型。"
          }
        ],
        "visual": {
          "kind": "svg",
          "title": "单位负反馈看哪一处减号",
          "nodes": [
            {
              "id": "target",
              "label": "给定 r"
            },
            {
              "id": "compare",
              "label": "比较点：r − y"
            },
            {
              "id": "system",
              "label": "前向系统 G(s)"
            },
            {
              "id": "output",
              "label": "实际输出 y"
            }
          ],
          "edges": [
            {
              "from": "target",
              "to": "compare",
              "label": "正端"
            },
            {
              "from": "compare",
              "to": "system",
              "label": "误差 e"
            },
            {
              "from": "system",
              "to": "output",
              "label": "输出"
            },
            {
              "from": "output",
              "to": "compare",
              "label": "原值从负端返回"
            }
          ],
          "caption": "e 是比较点的输出；不能把实际输出 y 当成误差。"
        },
        "sourceIds": [
          "control-demo-note"
        ],
        "related": [
          "first-order-step"
        ],
        "examFocus": false
      }
    ],
    "questions": [
      {
        "id": "control-step-value",
        "title": "旋钮提高后何时达到最后的值？",
        "stem": "零初值、稳定一阶系统 K=3、T=4 s。输入在 t=0 跳到 2 V 并保持。t=4 s 时输出约为多少？",
        "type": "single",
        "options": [
          "2.00 V",
          "3.79 V",
          "6.00 V",
          "9.49 V"
        ],
        "answer": 1,
        "solution": [
          "先从题面分出幅值 u₀=2 V、增益 K=3 与时间常数 T=4 s。",
          "终值 y∞=K·u₀=6 V。此处 t=T，所以只达到终值变化量的 1−exp(−1)≈63.2%。",
          "6×0.632≈3.79 V；结果小于 6 V，与一阶无超调模型一致。"
        ],
        "conceptIds": [
          "first-order-step"
        ],
        "sourceId": "control-demo-practice",
        "modes": [
          "final"
        ]
      },
      {
        "id": "control-k-and-t",
        "title": "时间常数加倍，终值会翻倍吗？",
        "stem": "同一稳定一阶系统中，保持 K、阶跃幅值和零初值不变，仅将 T 增至原来的两倍。说法“稳态输出也会变成原来的两倍”正确吗？",
        "type": "boolean",
        "answer": false,
        "solution": [
          "把“到哪儿”与“走多快”分开：稳态值 K·u₀ 不含 T。",
          "T 变大只会让达到相同响应比例所需的时间变长；因此说法错误。"
        ],
        "conceptIds": [
          "first-order-step"
        ],
        "sourceId": "control-demo-practice",
        "modes": [
          "entrance"
        ]
      },
      {
        "id": "control-feedback-error",
        "title": "给定与实际还差多少？",
        "stem": "前向环节 G(s)=4/(s+1)，构成单位负反馈。系统从零初值出发，输入为单位阶跃。先判断闭环稳定，再求稳态误差，并说明为何不是零。",
        "type": "written",
        "answer": "闭环极点为 −5，稳定；稳态误差 e∞=1/5=0.2。",
        "solution": [
          "T=1 s、K=4，闭环特征式为 Ts+1+K=s+5；极点在 −5，故可讨论稳态。",
          "辨认 r₀=1。按本条件 e∞=r₀/(1+K)=1/5。",
          "这是有限静态增益的一阶比例型例子，负反馈能减小误差但不能保证消除误差。"
        ],
        "conceptIds": [
          "unity-feedback-error",
          "first-order-step"
        ],
        "sourceId": "control-demo-practice",
        "modes": [
          "final"
        ]
      },
      {
        "id": "control-feedback-pick",
        "title": "误差应从图的哪个位置读？",
        "stem": "单位负反馈中想找误差信号。该信号应该取自哪里？",
        "type": "single",
        "options": [
          "实际输出端 y",
          "输入口的原给定 r",
          "比较点的输出 r−y",
          "测量反馈线的 y"
        ],
        "answer": 2,
        "solution": [
          "跟着给定 r 进入比较点。",
          "由实际输出 y 回到比较点负端；比较点输出 r−y 就是误差。"
        ],
        "conceptIds": [
          "unity-feedback-error"
        ],
        "sourceId": "control-demo-practice",
        "modes": [
          "entrance"
        ]
      }
    ]
  },
  {
    "id": "finance-demo",
    "title": "财务管理入门",
    "subtitle": "经管示例 · 考研复习模式 · 数据虚构，仅为教学练习",
    "mode": "entrance",
    "modules": [
      "map",
      "terms",
      "bank",
      "quick",
      "progress"
    ],
    "chapters": [
      {
        "id": "investment",
        "title": "资金时间价值与项目评价"
      },
      {
        "id": "cost-volume",
        "title": "成本、销量与利润"
      }
    ],
    "sources": [
      {
        "id": "finance-demo-note",
        "title": "自编讲义：资金时间价值与本量利",
        "kind": "self-authored",
        "note": "所有项目、成本与现金流均为虚构，公式适用条件只针对教学模型。"
      },
      {
        "id": "finance-demo-practice",
        "title": "自编练习：判断、计算和解释",
        "kind": "self-authored",
        "note": "不是官方大纲、往年考试或投资建议，供章节复习。"
      }
    ],
    "concepts": [
      {
        "id": "net-present-value",
        "chapter": "investment",
        "title": "净现值 NPV",
        "summary": "先让不同时点的钱站在同一起点，再相加。",
        "explanation": "直接把明年的60万元与今天的60万元相加，会忘记等待需要付出代价。净现值把未来每期现金流按合适的折现率换成第0期的价值，再与初始投入比较。这里只讨论单个独立项目、现金流与折现率口径一致、无其他约束的课堂模型。",
        "terms": [
          {
            "label": "现金流 CFₜ",
            "definition": "第 t 期期末项目带来的净现金流入或流出；流入记正、流出记负。"
          },
          {
            "label": "时点 t",
            "definition": "用于标记现金流发生的期数。t=0 是现在，第0期现金流不折现。"
          },
          {
            "label": "折现率 r",
            "definition": "把未来现金流换成现值的每期比率；按年列现金流就用年折现率。"
          },
          {
            "label": "净现值 NPV",
            "definition": "所有现金流的现值总和。若包含初始投资，则不要再扣一次。"
          }
        ],
        "formulas": [
          {
            "expression": "NPV = Σₜ CFₜ / (1 + r)ᵗ",
            "note": "折现到 t=0；同一币种、同一期间口径，期末现金流按对应期数折现。"
          }
        ],
        "visual": {
          "kind": "table",
          "title": "先画时点，再放现金流",
          "columns": [
            "时点",
            "虚构项目现金流（万元）",
            "折现处理"
          ],
          "rows": [
            [
              "0：现在",
              "−100",
              "直接计入，不折现"
            ],
            [
              "1：第1年末",
              "+60",
              "除以 (1+r)"
            ],
            [
              "2：第2年末",
              "+60",
              "除以 (1+r)²"
            ]
          ],
          "caption": "表格中的正负表示现金进出；长期项目评价不是把收入逐年简单相加。"
        },
        "sourceIds": [
          "finance-demo-note"
        ],
        "related": [
          "break-even-volume"
        ],
        "examFocus": false
      },
      {
        "id": "break-even-volume",
        "chapter": "cost-volume",
        "title": "保本销量",
        "summary": "先算卖多一件能补多少固定成本，再问多少件才补得完。",
        "explanation": "在教学的单产品、单价和单位变动成本不变且固定成本在相关销量范围内恒定的模型中，每卖出一件，扣掉该件的变动成本后才贡献一笔金额用来覆盖固定成本，剩余部分才是利润。",
        "terms": [
          {
            "label": "固定成本 F",
            "definition": "在指定相关范围内不随销量改变的成本总额；单位元。"
          },
          {
            "label": "单位变动成本 v",
            "definition": "每多售出一件随产销量发生的成本；单位元/件。"
          },
          {
            "label": "单价 p",
            "definition": "一件商品的销售价格；单位元/件。"
          },
          {
            "label": "单位边际贡献 p−v",
            "definition": "每售出一件留下来用于补固定成本并产生利润的金额；单位元/件。"
          },
          {
            "label": "保本销量 Q₀",
            "definition": "利润刚好为零所需要的销量；实际按整数件售卖时，达成不亏的最低件数向上取整。"
          }
        ],
        "formulas": [
          {
            "expression": "利润 = (p − v)·Q − F；Q₀ = F / (p − v)",
            "note": "需要 p>v；若单位贡献≤0且 F>0，不存在正销量的保本点。"
          }
        ],
        "visual": {
          "kind": "table",
          "title": "用单位检查“谁除谁”",
          "columns": [
            "量",
            "单位",
            "做什么"
          ],
          "rows": [
            [
              "F 固定成本",
              "元",
              "等着被覆盖的总金额"
            ],
            [
              "p−v 单位边际贡献",
              "元/件",
              "多卖一件可覆盖的金额"
            ],
            [
              "Q₀ 保本销量",
              "件",
              "两项相除后的销量门槛"
            ]
          ],
          "caption": "课堂简化不含所得税和阶梯成本；不要把适用范围之外的价格原封不动代入。"
        },
        "sourceIds": [
          "finance-demo-note"
        ],
        "related": [
          "net-present-value"
        ],
        "examFocus": false
      }
    ],
    "questions": [
      {
        "id": "finance-npv-calc",
        "title": "两个 60 万能覆盖初始投入吗？",
        "stem": "虚构项目 t=0 投入100万元，两年期末分别净流入60万元。年折现率10%，无其他约束。求净现值并说明课堂模型下的判断。",
        "type": "written",
        "answer": "NPV≈4.13万元；在给定独立项目教学模型中，净现值为正。",
        "solution": [
          "先放时点：第0期 −100、第1期 +60、第2期 +60，单位万元。",
          "NPV=−100+60/1.10+60/(1.10)²≈−100+54.5455+49.5868≈4.13 万元。",
          "结论仅依题设现金流与折现率；不是实际投资推荐。"
        ],
        "conceptIds": [
          "net-present-value"
        ],
        "sourceId": "finance-demo-practice",
        "modes": [
          "entrance"
        ]
      },
      {
        "id": "finance-timeline-check",
        "title": "第0期投入也要除以 1+r 吗？",
        "stem": "判断：“计算净现值时，今天立刻支付的设备款也应除以 1+r 一次。”",
        "type": "boolean",
        "answer": false,
        "solution": [
          "第0期就是参照点，折现指数为0，所以分母为1。",
          "设备款是流出，记负号直接计入。"
        ],
        "conceptIds": [
          "net-present-value"
        ],
        "sourceId": "finance-demo-practice",
        "modes": [
          "general"
        ]
      },
      {
        "id": "finance-break-even",
        "title": "小作坊至少卖多少件不亏？",
        "stem": "虚构的单产品案例：固定成本20,000元，单价50元/件，单位变动成本30元/件。按本量利课堂模型判断，保本销量是多少？",
        "type": "single",
        "options": [
          "400件",
          "667件",
          "1000件",
          "2500件"
        ],
        "answer": 2,
        "solution": [
          "每多卖一件给出的边际贡献是50−30=20元/件。",
          "固定成本20,000元除以20元/件，得到1000件。",
          "代回利润式：1000×20−20,000=0。"
        ],
        "conceptIds": [
          "break-even-volume"
        ],
        "sourceId": "finance-demo-practice",
        "modes": [
          "entrance"
        ]
      },
      {
        "id": "finance-two-models",
        "title": "这两道题为什么不能共用一个公式？",
        "stem": "情境甲：各年经营现金流给定，问整个项目今天的价值。情境乙：价格与成本给定，问从第几件开始不亏。分别选用哪个模型，并写出各自要找的关键量。",
        "type": "written",
        "answer": "甲用净现值，找各期现金流与每期折现率；乙用本量利，找固定成本和单位边际贡献。",
        "solution": [
          "甲跨多个时点，应先折成同一时间点再比较；输出金额。",
          "乙问销量门槛，应先算每件能覆盖多少成本；输出件数。",
          "比较问题所求与结果单位，比看到关键词“赚不赚钱”更可靠。"
        ],
        "conceptIds": [
          "net-present-value",
          "break-even-volume"
        ],
        "sourceId": "finance-demo-practice",
        "modes": [
          "general"
        ]
      }
    ]
  },
  {
    "id": "literature-demo",
    "title": "文学史与阅读",
    "subtitle": "文科示例 · 通用复习 · 自编题与自写短文本",
    "mode": "general",
    "modules": [
      "map",
      "terms",
      "bank",
      "quick",
      "progress"
    ],
    "chapters": [
      {
        "id": "literary-history",
        "title": "体裁与历史语境"
      },
      {
        "id": "close-reading",
        "title": "文本证据与作答"
      }
    ],
    "sources": [
      {
        "id": "literature-demo-note",
        "title": "自编讲义：时间线不等于体裁诞生表",
        "kind": "self-authored",
        "note": "使用常见历史时间节点做示范，不替代课程指定教材或课程范围。"
      },
      {
        "id": "literature-demo-practice",
        "title": "自编练习与原创短段",
        "kind": "self-authored",
        "note": "题目和短段均为模板示例，非任何课程的原题或课件。"
      }
    ],
    "concepts": [
      {
        "id": "genre-and-period",
        "chapter": "literary-history",
        "title": "朝代、体裁与代表性",
        "summary": "标出时间能帮你定位材料，但“特色突出”不代表“独占该体裁”。",
        "explanation": "文学史题常同时问时间位置和体裁面貌。先在时间线上定位语境，再区分一类作品的出现、成熟、流行或成为选本代表。唐宋元用诗、词、曲做典型入口，是复习线索，不是严格的体裁起止年表。",
        "terms": [
          {
            "label": "历史语境",
            "definition": "创作和流通所处的历史条件；时间只是其中一部分。"
          },
          {
            "label": "体裁",
            "definition": "作品组织语言或表演的形式。诗、词、曲属于形式分类，不是朝代代号。"
          },
          {
            "label": "代表性",
            "definition": "某时段中某种形式或作品特别突出；不表示同期没有其他形式。"
          }
        ],
        "visual": {
          "kind": "timeline",
          "title": "用唐宋元定位，不把体裁锁死",
          "items": [
            {
              "date": "618–907",
              "title": "唐：先以诗歌入题",
              "detail": "唐诗常作代表性入口，但唐已有词的相关创作。"
            },
            {
              "date": "960–1279",
              "title": "宋：词的学习站",
              "detail": "词在宋尤为繁盛；宋仍有规模可观的诗文创作。"
            },
            {
              "date": "1271–1368",
              "title": "元：用元曲作入口",
              "detail": "1271为定国号元；与南宋末年有时间重叠。元曲常作体裁入口，不排除诗文。"
            }
          ],
          "caption": "这些是王朝区间，不是诗、词、曲各自出现或消失的时间。"
        },
        "sourceIds": [
          "literature-demo-note"
        ],
        "related": [
          "reading-evidence"
        ],
        "examFocus": false
      },
      {
        "id": "reading-evidence",
        "chapter": "close-reading",
        "title": "从词句找到解释的证据",
        "summary": "先指原文哪几个字，再解释它们怎样支持你的判断。",
        "explanation": "阅读简答不只报一个形容词。先把可观察的字句找出来，想清它们制造了什么节奏、对比或叙述效果，再写一条不过度的判断。只拿一句环境描写，通常不足以坐实作者生平或全篇唯一主题。",
        "terms": [
          {
            "label": "文本证据",
            "definition": "可回到原文指认的词句、反复、叙述信息或结构。"
          },
          {
            "label": "解释",
            "definition": "你如何从证据走到含义；写清这一步，而不是只引用或只给结论。"
          },
          {
            "label": "推断边界",
            "definition": "区分文本明确写出的事，与读者据线索作出的可能判断。"
          }
        ],
        "visual": {
          "kind": "svg",
          "title": "写一条有据可查的简答",
          "nodes": [
            {
              "id": "read",
              "label": "找原文词句"
            },
            {
              "id": "how",
              "label": "说明语言效果"
            },
            {
              "id": "claim",
              "label": "给出有范围的判断"
            }
          ],
          "edges": [
            {
              "from": "read",
              "to": "how",
              "label": "这几个字改变了什么？"
            },
            {
              "from": "how",
              "to": "claim",
              "label": "因此可以推断什么？"
            }
          ],
          "caption": "论证链不把“作者必然这样想”当成可以直接从材料中读出的事实。"
        },
        "sourceIds": [
          "literature-demo-note"
        ],
        "related": [
          "genre-and-period"
        ],
        "examFocus": false
      }
    ],
    "questions": [
      {
        "id": "literature-period-statement",
        "title": "“宋词代表性强”可以推到哪里？",
        "stem": "下面对文学史中“宋词有代表性”的理解，哪一项最恰当？",
        "type": "single",
        "options": [
          "只有宋朝才有词",
          "词是理解宋代文学的典型入口，同期仍有诗文",
          "宋人没有写诗",
          "每个朝代只对应一种体裁"
        ],
        "answer": 1,
        "solution": [
          "先拆开“有代表性”和“第一次出现”两个判断。",
          "宋词繁盛不排除其他时段有词，或宋同时创作其他体裁。"
        ],
        "conceptIds": [
          "genre-and-period"
        ],
        "sourceId": "literature-demo-practice",
        "modes": [
          "general"
        ]
      },
      {
        "id": "literature-dates-overlap",
        "title": "时间线有重叠就一定画错？",
        "stem": "判断：“若时间线把元的起点标为1271，又把南宋结束标为1279，这两条必然有一条错。”",
        "type": "boolean",
        "answer": false,
        "solution": [
          "先问时间点各自指什么：1271是定国号元，1279是南宋结束。",
          "不同历史实体可以同处一个时期；不能把时间线机械切成互不重叠的段落。"
        ],
        "conceptIds": [
          "genre-and-period"
        ],
        "sourceId": "literature-demo-practice",
        "modes": [
          "final"
        ]
      },
      {
        "id": "literature-close-reading",
        "title": "用两个词句写一条气氛判断",
        "stem": "本站自写短段：“雨歇，石阶上的水沿青苔一滴一滴落下。门前灯还亮着，等的人没有来。” 请找两处证据，解释它们如何共同表现气氛；不要虚构人物过去。",
        "type": "written",
        "answer": "参考：景物安静，等候未果的情绪被拉长。“一滴一滴”写出单调缓慢的节奏，“灯还亮着”对比“等的人没有来”，让人感觉等候尚未结束却没有回应。",
        "solution": [
          "第一处圈“一滴一滴”，说明重复带来的慢节奏。",
          "第二处可并读“还亮着”与“没有来”，指出等待状态与结果的落差。",
          "最后写出气氛判断；“静寂中仍在等待”等有两处证据支持的答法也成立。"
        ],
        "conceptIds": [
          "reading-evidence"
        ],
        "sourceId": "literature-demo-practice",
        "modes": [
          "general"
        ]
      },
      {
        "id": "literature-evidence-check",
        "title": "下列哪项不是原文明说的？",
        "stem": "仍读短段：“雨歇，石阶上的水沿青苔一滴一滴落下。门前灯还亮着，等的人没有来。” 下列哪一项超出了原文明说的事实？",
        "type": "single",
        "options": [
          "雨已经停了",
          "门前灯还亮着",
          "原文写道“等的人没有来”",
          "对方明知约定，并故意不赴约"
        ],
        "answer": 3,
        "solution": [
          "前三项都能从原段指出对应文字。",
          "“故意失约”是对对方知情与动机的猜测，文本没有写。"
        ],
        "conceptIds": [
          "reading-evidence"
        ],
        "sourceId": "literature-demo-practice",
        "modes": [
          "final"
        ]
      }
    ]
  }
];
