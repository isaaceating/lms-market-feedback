import { databasePath, closesAt } from "./shared.js?v=20261215";

const form = document.querySelector("#survey");
const button = form.querySelector("button");
const error = document.querySelector("#error");
const id = crypto.randomUUID();
const options = [...form.querySelectorAll('input[name="favorites"]')];
function updateFavorites() {
  const count = options.filter(option => option.checked).length;
  options[0].setCustomValidity(count ? "" : "請至少選擇一項商品或團購。");
  for (const option of options) option.disabled = count >= 3 && !option.checked;
  document.getElementById("favorite-limit").textContent =
    count === 3 ? "已選 3 項，取消勾選後可改選其他商品。" : `必選 1 至 3 項（已選 ${count} 項）。`;
}
form.querySelector(".product-options").addEventListener("change", updateFavorites);
window.addEventListener("pageshow", () => { if (!form.elements.employeeId.disabled) updateFavorites(); });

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
  const answers = new FormData(form);
  const favorites = answers.getAll("favorites");
  if (!favorites.length || favorites.length > 3) {
    showError("請選擇 1 至 3 項商品或團購。");
    return;
  }
  record.favorites = favorites;
  answers.delete("favorites");
  for (const [key, value] of answers) {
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
