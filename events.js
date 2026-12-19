/* =========================================================
   events.js —— 事件交互模块
   负责人：董存炬（feature/event-handler 分支）
   职责：DOM 事件绑定、输入校验、转换触发、结果渲染
   依赖：core.js 提供的计算函数（parseNumber / toBaseString 等）
   ========================================================= */

/* ---------- DOM 与交互 ---------- */
const $ = id => document.getElementById(id);
const fromBase = $("fromBase"), toBase = $("toBase"), numInput = $("numInput");

/* 初始化参数：填充 2~36 进制下拉框
   （制造冲突时：张粤与董存炬同时修改此处的默认进制值） */
for(let b = 2; b <= 36; b++){
  for(const sel of [fromBase, toBase]){
    const o = document.createElement("option");
    o.value = b; o.textContent = b + " 进制";
    sel.appendChild(o);
  }
}
fromBase.value = "10"; toBase.value = "2";

/* 高亮当前源进制对应的快捷按钮 */
function setActiveChip(b){
  document.querySelectorAll(".chip").forEach(c => c.classList.toggle("active", Number(c.dataset.b) === b));
}
setActiveChip(10);

/* 快捷按钮：点击后设置源进制并聚焦输入框 */
document.querySelectorAll(".chip").forEach(chip => {
  chip.addEventListener("click", () => {
    fromBase.value = chip.dataset.b;
    setActiveChip(Number(chip.dataset.b));
    numInput.focus();
  });
});

/* 源进制变化时同步高亮 */
fromBase.addEventListener("change", () => setActiveChip(Number(fromBase.value)));

/* 交换源进制与目标进制 */
$("swapBtn").addEventListener("click", () => {
  const t = fromBase.value; fromBase.value = toBase.value; toBase.value = t;
  setActiveChip(Number(fromBase.value));
});

/* 重置：清空输入并隐藏结果区、步骤区 */
$("resetBtn").addEventListener("click", () => {
  numInput.value = ""; $("err").textContent = "";
  $("resultCard").classList.add("hidden"); $("stepsCard").classList.add("hidden");
});

/* 回车与按钮均可触发转换 */
numInput.addEventListener("keydown", e => { if(e.key === "Enter") convert(); });
$("convertBtn").addEventListener("click", convert);

let currentResult = "";

/* 转换主流程：调用 core.js 的计算函数，再渲染结果 */
function convert(){
  $("err").textContent = "";
  const fb = Number(fromBase.value), tb = Number(toBase.value);
  try{
    const parsed = parseNumber(numInput.value, fb);
    const {negative, intPart, fracRaw, num, den} = parsed;

    const out = toBaseString(num, den, tb, 16);
    const sign = negative && (num !== 0n) ? "-" : "";
    const result = sign + out.intStr + (out.fracStr ? "." + out.fracStr : "");
    currentResult = result;

    // 结果展示
    $("resultVal").innerHTML = result.replace(/</g, "&lt;") + "<sub>(" + tb + ")</sub>";
    const dec = (negative ? "-" : "") + rationalToDecimal(num, den, 12);
    $("resultMeta").textContent = "十进制中间值：" + dec + (out.repeating ? "（小数为近似值，可能无限循环）" : "");
    $("resultCard").classList.remove("hidden");

    // 流程标签
    $("flowSrc").textContent = fb + " 进制";
    $("flowDst").textContent = tb + " 进制";

    renderExpansion(intPart, fracRaw, fb, num, den);
    renderToTarget(num, den, fb, tb, out);
    $("stepsCard").classList.remove("hidden");
  }catch(e){
    $("err").textContent = "✗ " + e.message;
    $("resultCard").classList.add("hidden");
    $("stepsCard").classList.add("hidden");
  }
}

/* 渲染「位权展开」表 */
function renderExpansion(intPart, fracRaw, fb, num, den){
  const terms = expansionTerms(intPart, fracRaw, fb);
  let html = '<table class="step-table"><thead><tr><th>数字</th><th>位置</th><th>位权</th><th>该位数值（十进制）</th></tr></thead><tbody>';
  for(const t of terms){
    html += '<tr><td class="mono">' + t.digit + '</td><td>' + t.pos + '</td><td class="mono">' + t.weight + '</td><td class="mono">' + t.value + '</td></tr>';
  }
  html += '<tr class="sum"><td colspan="3">求和 = 十进制值</td><td class="mono">' + rationalToDecimal(num, den, 12) + '</td></tr>';
  html += '</tbody></table>';
  let formula = "";
  if(!fracRaw){
    formula = terms.map(t => t.digit + "×" + t.weight).join(" + ") + " = " + rationalToDecimal(num, den, 12);
  }
  html += '<div class="note">' + (fracRaw ? "小数部分按 1/base^n 的位权展开后求和。" : "每位数字 × 位权，再求和即得十进制值。") + '</div>';
  if(formula) html += '<div class="formula">' + formula + '</div>';
  $("expansionArea").innerHTML = html;
}

/* 渲染「除基取余 / 乘基取整」表 */
function renderToTarget(num, den, fb, tb, out){
  let html = "";
  const intVal = num / den;
  const rem = num % den;

  // 整数部分：除基取余
  if(intVal > 0n){
    const steps = divisionSteps(intVal, tb);
    html += '<div class="note" style="margin-top:0"><b>整数部分 ' + intVal.toString() + ' → ' + tb + ' 进制（除基取余，余数倒序）</b></div>';
    html += '<table class="step-table"><thead><tr><th>被除数</th><th>÷ ' + tb + ' = 商</th><th>余数</th></tr></thead><tbody>';
    for(const s of steps){
      html += '<tr><td class="mono">' + s.n.toString() + '</td><td class="mono">' + s.q.toString() + '</td><td class="mono">' + DIGITS[Number(s.r)] + '</td></tr>';
    }
    html += '</tbody></table>';
    html += '<div class="formula">余数倒序读取 → ' + out.intStr + '</div>';
  }else{
    html += '<div class="note" style="margin-top:0"><b>整数部分为 0</b></div>';
  }

  // 小数部分：乘基取整
  if(out.fracSteps.length){
    html += '<div class="note"><b>小数部分 → ' + tb + ' 进制（乘基取整，整数正序）</b></div>';
    html += '<table class="step-table"><thead><tr><th>当前小数</th><th>× ' + tb + '</th><th>取整</th><th>剩余小数</th></tr></thead><tbody>';
    for(const s of out.fracSteps){
      const before = rationalToDecimal(s.before, den, 8);
      const after = rationalToDecimal(s.after, den, 8);
      html += '<tr><td class="mono">' + before + '</td><td class="mono">×' + tb + '</td><td class="mono">' + DIGITS[Number(s.carry)] + '</td><td class="mono">' + after + '</td></tr>';
    }
    html += '</tbody></table>';
    html += '<div class="formula">整数正序读取 → .' + out.fracStr + (out.repeating ? "（开始循环）" : "") + '</div>';
  }

  $("toTargetArea").innerHTML = html;
}

/* 复制结果 */
$("copyBtn").addEventListener("click", async () => {
  try{
    await navigator.clipboard.writeText(currentResult);
    $("copyBtn").textContent = "已复制 ✓";
    setTimeout(() => { $("copyBtn").textContent = "复制结果"; }, 1500);
  }catch(e){
    $("copyBtn").textContent = "请手动复制";
    setTimeout(() => { $("copyBtn").textContent = "复制结果"; }, 1500);
  }
});

/* 初始示例：加载后自动转换一次 */
numInput.value = "1011.01";
fromBase.value = "2"; toBase.value = "10"; setActiveChip(2);
convert();
