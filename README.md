# LUMENS 市集年度購物回饋調查

2026 年度問卷沿用桌面提供的 v4 設計稿。GitHub Pages 發布 `docs/`，Firebase Realtime Database 保存回覆，Firebase Authentication 驗證共用管理密碼。

## 正式環境

- GitHub Pages 使用 [isaaceating/lms-market-feedback](https://github.com/isaaceating/lms-market-feedback) 的 main 分支及 /docs 目錄。[問卷](https://isaaceating.github.io/lms-market-feedback/) · [後台](https://isaaceating.github.io/lms-market-feedback/admin.html)
- Firebase 專案為 [lumens-market-survey-2026](https://console.firebase.google.com/project/lumens-market-survey-2026/overview)，Realtime Database 位於 asia-southeast1。[前端設定](docs/config.js)指定資料庫與登入帳號。管理密碼由 Firebase Authentication 管理。
- 更新資料庫規則時，在本專案目錄執行 `firebase deploy --only database --project lumens-market-survey-2026`。管理員 UID 與可寫入欄位定義在[資料庫規則](database.rules.json)。

## 行為與資料邊界

- 工號、姓名與第二題商品複選必填。21 項商品中須選 1 至 3 項，心得選填。每筆回覆使用隨機 ID 及資料庫伺服器時間。公開問卷允許持有網址的人送件，工號由填答者自行提供。
- 依 2026/12/15 主辦人修訂，抽獎購買資格採計至 12/17（含），抵用券於 12/22 發放，須於 2027/2/26 前使用。問卷與資料庫自台灣時間 2026/12/18 17:00 拒絕新回覆，後台仍可讀取和匯出。調整期限時同步更新問卷文案、[前端時間](docs/shared.js)和資料庫規則。
- 填答端只能新增合乎欄位規則的回覆。後台用預設管理信箱配合輸入的密碼向 Firebase 驗證。讀取憑證只留在該頁記憶體，離開後台、重新整理或工作階段到期後須再次輸入密碼。
- [後台](docs/admin.html)按提交時間由新至舊列出所有欄位。下載時重新讀取整場回覆，透過本機隨附的 ExcelJS 4.4.0 產生真正的 Excel 活頁簿，工號保留文字格式。

## 交付狀態與驗證

2026-12-09，依據 v4 HTML 與本次需求完成靜態站點。於 Firebase Auth、Realtime Database 模擬器及 Chrome 驗證問卷收件、匿名讀取與覆寫遭拒、頁尾另開後台、返回問卷連結、密碼錯誤、登入、完整回覆清單、匯出與登出。下載後重新讀取活頁簿，比對筆數、前置零、評分與文字欄位。

2026-12-09 已建立專用 Firebase 專案、管理帳號並發布資料庫規則。
正式 GitHub Pages 已以 Chrome 驗證問卷收件、匿名無法讀取、頁尾另開後台、密碼登入、Excel 下載與欄位值，以及返回問卷。已清除此次虛構驗收紀錄。
2026-12-09 第二題加入 20 項商品複選，可選 0 至 3 項，自由文字獨立保存。Chrome 與 Firebase 模擬器已驗證三欄與手機單欄、取消改選、空白與三項送件、拒收超額或重複選項，以及後台與 Excel 對應欄位。舊回覆的商品欄顯示空白。
2026-12-14 依主辦人修訂更新活動說明、抵用券規則及獎項（每張 $100，共 30 名），以 12/24（四）為截止日。Chrome 與 Firebase 模擬器已驗證漏選、單選、三項改選、逾期停收、後台及 Excel 新品項。
2026-12-15 更新「年末回顧 問卷調查」與活動日期。Chrome 模擬台灣時間 12/18 16:59:59 可填、17:00 停收，並於 Firebase 模擬器驗證送件、後台及 Excel 匯出。
