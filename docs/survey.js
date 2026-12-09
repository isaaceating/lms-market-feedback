import { databasePath, closesAt } from "./shared.js";

const form = document.querySelector("#survey");
const button = form.querySelector("button");
const error = document.querySelector("#error");
const id = crypto.randomUUID();
function showError(text) {
  error.textContent = text;
  error.style.display = "block";
}

if (Date.now() >= closesAt) showError("本次問卷已截止。");
else {
  try { databasePath(); button.disabled = false; }
  catch { showError("問卷尚未開放收件。"); }
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  if (button.disabled) return;
  const record = { submittedAt: { ".sv": "timestamp" } };
  for (const [key, value] of new FormData(form)) {
    record[key] = key.startsWith("rating") ? Number(value) : value.trim();
  }
  if (!record.employeeId || !record.englishName) {
    showError("請填寫工號及姓名。");
    form.elements[record.employeeId ? "englishName" : "employeeId"].focus();
    return;
  }
  button.disabled = true;
  button.textContent = "送出中…";
  error.style.display = "none";
  try {
    const response = await fetch(databasePath("/" + id) + "?print=silent", {
      method: "PUT", body: JSON.stringify(record), signal: AbortSignal.timeout(20000)
    });
    if (!response.ok) throw new Error();
    for (const field of form.elements) field.disabled = true;
    button.textContent = "已送出";
    const success = document.querySelector("#success");
    success.style.display = "block";
    success.scrollIntoView({behavior:"smooth", block:"center"});
  } catch {
    const closed = Date.now() >= closesAt;
    showError(closed ? "本次問卷已截止。" : "未能確認送出結果。請保留此頁重試，若持續失敗請聯絡市集小幫手。");
    button.textContent = "送出我的回饋　➤";
    button.disabled = closed;
  }
});
