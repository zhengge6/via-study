# 课程配置字段

编辑根目录的 `course-data.js`。文件为 JavaScript 静态加载壳，`window.STUDY_COURSES = [...]` 右侧保持纯 JSON 数据，不混入页面或公式渲染代码。复习社会为每门课生成同样的目录结构。

## 最小示例

```json
{
  "id":"reading-demo",
  "title":"阅读与证据",
  "subtitle":"自编练习",
  "mode":"general",
  "modules":["terms","map","quick","bank","progress"],
  "chapters":[{"id":"evidence","title":"从句子找依据"}],
  "sources":[{"id":"self-notes","title":"自编例句与说明","kind":"self-authored"}],
  "concepts":[{
    "id":"evidence-clue", "chapter":"evidence", "title":"文本证据",
    "summary":"先找句中支持你判断的词，再解释它支持什么。",
    "explanation":"证据是给定文本，不是对作者意图的猜想。",
    "terms":[{"label":"文本证据","definition":"能支持某一解释的句内细节。"}],
    "sourceIds":["self-notes"],
    "visual":{"kind":"timeline","title":"阅读顺序","items":[
      {"date":"第 1 步","title":"找词","detail":"从题干定位有信息的词。"},
      {"date":"第 2 步","title":"联系","detail":"解释该词如何支持判断。"}
    ]}
  }],
  "questions":[{
    "id":"evidence-1","title":"选择依据","stem":"哪项是文本证据？",
    "type":"single","options":["原句 "门始终关着"","我猜作者在生气"],"answer":0,
    "solution":["第一项是可核的原句，第二项是没有给出理由的推测。"],
    "conceptIds":["evidence-clue"],"sourceId":"self-notes"
  }]
}
```

## 字段与验证

| 项目 | 必填/规则 |
|---|---|
| 课程 | `id`、`title`、`chapters`、`concepts`、`sources`。`subtitle`、`mode`、`modules` 可选。 |
| 章节 | `id/title`，每一概念从 `chapter` 指向此 ID。显示顺序从数组顺序获得。 |
| 来源 | `id/title/kind`。类型为 `self-authored`、`textbook`、`official-syllabus`、`past-exam`、`courseware`、`lecture-note`、`other`；`note` 可写书页、版本或范围，`url` 可省，仅 HTTP/HTTPS 会变为外链。 |
| 概念 | `id/chapter/title/summary/sourceIds`；选填 `explanation`、`terms:[{label,definition}]`、`formulas:[{expression,note}]`、`related:[conceptId]`、`visual`、`modes`。 |
| 来源范围 | `examFocus:true` 仅用于该概念有官方范围、课件或课堂笔记证据时。界面写“范围内”，不是“必考”。 |
| 题目 | `id/title/stem/type/answer/solution/conceptIds/sourceId`。单选 `single` 必须提供至少两项 `options` 与从 0 开始的答案编号；判断 `boolean` 的答案为 `true/false`；简答 `written` 的答案为字符串且不自动给分。 |
| 图解 | `visual.kind` 和 `visual.title`；选填 `caption`。SVG 流程图用 `nodes:[{id,label}]`、`edges:[{from,to,label?}]`；表格用 `columns/rows`；时间线用 `items:[{date,title,detail}]`。 |

所有 ID 用小写英文、数字与短横线。在同一集合中唯一。关系不能指向其他课程。若要新增受信任的图解类型，由用户亲自注册本地渲染函数，例如 `STUDY_VISUALS.myChart = spec => HTMLElement`；默认不使用任意 HTML 或动态执行课程数据。教材公式的符号和条件写入 `formulas.note`，不要把解释藏进截图。

