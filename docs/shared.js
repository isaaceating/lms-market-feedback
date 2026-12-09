import { config } from "./config.js";

export const closesAt = Date.parse("2026-12-29T00:00:00+08:00");
export const columns = [
  ["submittedAt", "送出時間（台灣）"], ["employeeId", "工號"], ["englishName", "姓名"],
  ["favorites", "最喜歡的商品／團購"], ["memory", "今年的市集回憶"], ["rating0", "商品種類與選擇"], ["rating1", "商品價格與優惠"],
  ["rating2", "開團頻率"], ["rating3", "取貨及付款流程"], ["improvement", "改善建議"],
  ["wish", "明年想買什麼"], ["message", "給市集小幫手的一句話"]
];
export function databasePath(suffix = "") {
  if (!config.databaseURL) throw new Error("尚未設定 Firebase 資料庫。");
  return config.databaseURL.replace(/\/$/, "") + "/responses2026" + suffix + ".json";
}
