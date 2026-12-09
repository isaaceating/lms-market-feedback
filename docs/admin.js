import { config } from "./config.js";
import { columns, databasePath } from "./shared.js";

const get = id => document.getElementById(id);
const login = get("login"), dashboard = get("dashboard"), status = get("status");
const body = dashboard.querySelector("tbody");
const heading = dashboard.querySelector("thead").insertRow();
for (const [, label] of columns) {
  const th = document.createElement("th");
  th.textContent = label;
  heading.append(th);
}
let token = "", expirationTimer, generation = 0;
const dateFormat = new Intl.DateTimeFormat("sv-SE", {
  dateStyle:"short", timeStyle:"medium", timeZone:"Asia/Taipei"
});

function lock(message = "") {
  generation++;
  clearTimeout(expirationTimer);
  token = "";
  body.replaceChildren();
  get("count").textContent = "";
  dashboard.hidden = true;
  login.hidden = false;
  login.reset();
  status.textContent = message;
}
get("logout").onclick = () => lock();
window.addEventListener("pagehide", () => lock());

async function loadRows() {
  const response = await fetch(databasePath() + "?auth=" + encodeURIComponent(token), {
    cache:"no-store", signal:AbortSignal.timeout(30000)
  });
  if ([401,403].includes(response.status)) throw new Error("讀取權限不足或已逾時，請重新輸入密碼。");
  if (!response.ok) throw new Error("讀取失敗，請稍後重試。");
  const records = Object.values((await response.json()) ?? {});
  records.sort((a,b) => b.submittedAt - a.submittedAt);
  return records.map(record => columns.map(([key]) => {
      if (key === "submittedAt") return dateFormat.format(record[key]);
      if (key === "favorites") return (record.favorites ?? []).join("、");
      return record[key] ?? "";
    }));
}

function render(rows) {
  const fragment = document.createDocumentFragment();
  for (const cells of rows) {
    const tr = document.createElement("tr");
    for (const value of cells) tr.insertCell().textContent = value;
    fragment.append(tr);
  }
  body.replaceChildren(fragment);
  get("count").textContent = "共 " + rows.length + " 份回覆";
}

async function update(download = false) {
  const current = generation;
  get("refresh").disabled = get("download").disabled = true;
  status.textContent = "正在讀取全部回覆…";
  try {
    const rows = await loadRows();
    if (current !== generation) return;
    render(rows);
    login.hidden = true;
    dashboard.hidden = false;
    status.textContent = rows.length ? "" : "目前尚無回覆。";
    if (download && rows.length) {
      const workbook = new ExcelJS.Workbook();
      const sheet = workbook.addWorksheet("2026 市集回饋");
      sheet.addRow(columns.map(([,label]) => label));
      sheet.addRows(rows);
      sheet.columns.forEach((col,i) => { col.width = i === 0 ? 24 : 22; });
      sheet.getColumn(2).numFmt = "@";
      sheet.getRow(1).font = {bold:true};
      sheet.views = [{state:"frozen", ySplit:1}];
      const data = await workbook.xlsx.writeBuffer();
      if (current !== generation) return;
      const url = URL.createObjectURL(new Blob([data], {type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}));
      const link = document.createElement("a");
      link.href = url;
      link.download = "LUMENS市集2026年度問卷.xlsx";
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      status.textContent = "已產生 Excel 檔案。";
    }
    get("download").disabled = !rows.length;
  } catch (error) {
    if (current === generation) lock(error instanceof TypeError ? "連線失敗，請稍後重試。" : error.message);
  } finally {
    if (current === generation) get("refresh").disabled = false;
  }
}
login.onsubmit = async event => {
  event.preventDefault();
  const button = login.querySelector("button");
  if (button.disabled) return;
  button.disabled = true;
  const current = generation;
  try {
    if (!config.apiKey || !config.adminEmail || !config.databaseURL) throw new Error("尚未完成 Firebase 後台設定。");
    status.textContent = "正在驗證密碼…";
    const response = await fetch("https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=" + encodeURIComponent(config.apiKey), {
      method:"POST", headers:{"Content-Type":"application/json"},
      body:JSON.stringify({email:config.adminEmail, password:get("password").value, returnSecureToken:true}),
      signal:AbortSignal.timeout(20000)
    });
    if (!response.ok) throw new Error("驗證失敗，請確認密碼或稍後再試。");
    const auth = await response.json();
    if (current !== generation) return;
    token = auth.idToken;
    login.reset();
    expirationTimer = setTimeout(() => lock("管理工作階段已結束，請重新輸入密碼。"), Number(auth.expiresIn) * 1000);
    await update();
  } catch (error) {
    if (current === generation) lock(error instanceof TypeError ? "連線失敗，請重試。" : error.message);
  } finally { button.disabled = false; }
};
get("refresh").onclick = () => update();
get("download").onclick = () => update(true);
