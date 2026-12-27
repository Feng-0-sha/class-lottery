const fs = require("fs");
const path = require("path");

const dir = __dirname;
const roster = JSON.parse(fs.readFileSync(path.join(dir, "roster.json"), "utf8"));
let html = fs.readFileSync(path.join(dir, "index.html"), "utf8");

function replaceOnce(from, to, label) {
  if (!html.includes(from)) throw new Error("未找到待替换片段: " + label);
  html = html.replace(from, to);
}

const classes = roster.map(function (c, i) {
  return {
    id: "c" + (i + 1),
    name: c.name,
    color: c.color,
    students: c.students.split("、").map(function (s) { return s.trim(); }).filter(Boolean)
  };
});

replaceOnce('const STORAGE_KEY = "class-lottery-v1";', 'const STORAGE_KEY = "class-lottery-real-v1";', "STORAGE_KEY");
replaceOnce("grid-template-columns: repeat(auto-fill, minmax(225px, 1fr));", "grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));", "class grid");
replaceOnce(".class-card h3 { margin: 0 0 4px; font-size: 20px; }", ".class-card h3 { margin: 0 0 6px; font-size: 18px; line-height: 1.4; }", "class title");
replaceOnce(".chips { display: flex; flex-wrap: wrap; gap: 8px; }", ".chips { display: flex; flex-wrap: wrap; gap: 8px; max-height: 230px; overflow-y: auto; }", "chips");
replaceOnce(".modal-body { display: grid; grid-template-columns: 190px 1fr;", ".modal-body { display: grid; grid-template-columns: 220px 1fr;", "modal body");
replaceOnce('font-weight: 600; font-size: 13px; font-family: inherit; color: var(--ink); display: flex; align-items: center; gap: 8px; }',
            'font-weight: 600; font-size: 13px; font-family: inherit; color: var(--ink); display: flex; align-items: center; gap: 8px; line-height: 1.35; }', "side item");

const start = html.indexOf("  function exampleData() {");
const end = html.indexOf("  function load() {");
if (start < 0 || end < 0 || end <= start) throw new Error("未找到 exampleData 函数块");
const realDataFn =
  "  function exampleData() {\n" +
  "    return {\n" +
  "      version: 1,\n" +
  "      classes: " + JSON.stringify(classes, null, 2).replace(/\n/g, "\n      ") + ",\n" +
  "      winners: {},\n" +
  "      weights: defaultWeights(),\n" +
  "      allowRepeat: false,\n" +
  "      sound: true\n" +
  "    };\n" +
  "  }\n" +
  "  function defaultWeights() {\n" +
  "    return { c1: { \"冼嘉璐\": 3, \"高文娇\": 3 } };\n" +
  "  }\n\n";
html = html.slice(0, start) + realDataFn + html.slice(end);

replaceOnce(
  "'<div class=\"badge\">' + escapeHtml(cls.name.replace(/[^\\u4e00-\\u9fa5A-Za-z0-9]/g, \"\").slice(-2) || \"班\") + '</div>' +",
  "'<div class=\"badge\">' + escapeHtml(badgeOf(cls.name)) + '</div>' +",
  "badge"
);
replaceOnce(
  "  function escapeHtml(s) {",
  "  function badgeOf(name) {\n" +
  "    if (name.indexOf(\"公费师范生\") >= 0) return \"公费\";\n" +
  "    if (name.indexOf(\"统计学\") >= 0) return \"统计\";\n" +
  "    const m = name.match(/(\\d+)班/);\n" +
  "    if (m) return \"数\" + m[1];\n" +
  "    return name.replace(/^\\d+级/, \"\").slice(0, 2) || \"班\";\n" +
  "  }\n" +
  "  function escapeHtml(s) {",
  "badgeOf"
);

replaceOnce('>恢复示例数据</button>', '>恢复原始名单</button>', "reset label");
replaceOnce('"确定恢复为示例班级和名单吗？当前所有修改将被覆盖。"', '"确定恢复为原始名单（6 个班、287 人）吗？当前所有修改将被覆盖。"', "reset confirm");
replaceOnce('toast("已恢复示例数据");', 'toast("已恢复原始名单");', "reset toast");

fs.writeFileSync(path.join(dir, "index.html"), html, "utf8");
console.log("构建完成：6 个班级，共 " + classes.reduce(function (n, c) { return n + c.students.length; }, 0) + " 人，HTML " + Buffer.byteLength(html) + " 字节");
