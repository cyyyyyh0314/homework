/* =========================================================
   core.js —— 核心计算模块
   负责人：于翔（feature/core-converter 分支）
   职责：纯计算逻辑，不依赖任何 DOM，可被界面层与交互层复用
   - 字符表：0-9 A-Z，最大支持 36 进制
   - 解析：源进制数 → 有理数 {num/den}（BigInt 保证精度）
   - 输出：有理数 → 目标进制字符串
   - 步骤：位权展开、除基取余、乘基取整
   ========================================================= */

const DIGITS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/* 取字符对应的数值，如 'A' → 10 */
function digitValue(ch){ return DIGITS.indexOf(ch.toUpperCase()); }

/* 解析输入为有理数 num/den，并保留原始整数/小数位用于展示 */
function parseNumber(str, base){
  str = str.trim().toUpperCase();
  if(!str) throw new Error("请输入要转换的数字");
  let negative = false;
  if(str[0] === "-"){ negative = true; str = str.slice(1); }
  else if(str[0] === "+"){ str = str.slice(1); }
  if(!str) throw new Error("请输入有效的数字");
  if((str.match(/\./g) || []).length > 1) throw new Error("小数点只能有一个");

  for(const ch of str){
    if(ch === ".") continue;
    const v = digitValue(ch);
    if(v < 0 || v >= base) throw new Error('字符 "' + ch + '" 在 ' + base + " 进制中无效");
  }

  const parts = str.split(".");
  const intPart = parts[0] || "0";
  const fracRaw = parts.length > 1 ? parts[1] : "";

  const B = BigInt(base);
  let intVal = 0n;
  for(const ch of intPart) intVal = intVal * B + BigInt(digitValue(ch));

  let num, den;
  if(fracRaw){
    let fracNum = 0n, power = 1n;
    for(let i = fracRaw.length - 1; i >= 0; i--){
      fracNum += BigInt(digitValue(fracRaw[i])) * power;
      power *= B;
    }
    den = power;                 // base ^ 小数位数
    num = intVal * den + fracNum;
  }else{
    num = intVal; den = 1n;
  }
  return {negative, intPart, fracRaw, num, den};
}

/* 有理数转目标进制（整数：除基取余；小数：乘基取整） */
function toBaseString(num, den, base, maxFrac){
  const B = BigInt(base);
  let intVal = num / den;
  let rem = num % den;

  let intStr = "";
  let n = intVal;
  while(n > 0n){ intStr = DIGITS[Number(n % B)] + intStr; n /= B; }
  if(intStr === "") intStr = "0";

  let fracStr = "";
  const fracSteps = [];
  let cnt = 0;
  while(rem !== 0n && cnt < maxFrac){
    const before = rem;
    rem *= B;
    const d = rem / den;
    rem = rem % den;
    fracStr += DIGITS[Number(d)];
    fracSteps.push({before, after:rem, carry:d, base});
    cnt++;
  }
  return {intStr, fracStr, fracSteps, repeating: rem !== 0n};
}

/* 整数部分除基取余的每一步 */
function divisionSteps(intVal, base){
  const B = BigInt(base), steps = [];
  let n = intVal;
  while(n > 0n){
    const q = n / B, r = n % B;
    steps.push({n, q, r});
    n = q;
  }
  return steps;
}

/* 位权展开的每一项 */
function expansionTerms(intPart, fracRaw, base){
  const terms = [];
  for(let i = 0; i < intPart.length; i++){
    const pos = intPart.length - 1 - i;
    const d = digitValue(intPart[i]);
    terms.push({digit:intPart[i], pos, weight:base + "^" + pos, value:(BigInt(d) * (BigInt(base) ** BigInt(pos))).toString()});
  }
  for(let j = 0; j < fracRaw.length; j++){
    const d = digitValue(fracRaw[j]);
    terms.push({digit:fracRaw[j], pos:-(j + 1), weight:"1/" + base + "^" + (j + 1), value:d + "/" + base + "^" + (j + 1)});
  }
  return terms;
}

/* 有理数转十进制字符串（用于展示中间结果） */
function rationalToDecimal(num, den, maxFrac){
  const intVal = num / den;
  let rem = num % den;
  let s = intVal.toString();
  if(rem === 0n) return s;
  s += ".";
  let cnt = 0;
  while(rem !== 0n && cnt < maxFrac){
    rem *= 10n;
    s += (rem / den).toString();
    rem %= den;
    cnt++;
  }
  return s;
}
