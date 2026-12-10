# 測試案例

執行：`cd frontend && npm run test:ci`（CI 在每個 PR 與 push 到 `main` 時自動執行，見 `.github/workflows/test.yml`）

每個案例的 ID 會出現在測試名稱中，可用 `npm run test:ci -- -t "C-PRB-05"` 單獨執行。

| 前綴 | 範圍 | 檔案 |
|---|---|---|
| `U-` | 純函式單元測試 | `src/utils/problems.test.js` |
| `C-PRB-` | 題目一覽頁 | `src/components/Problems/Problems.test.js` |
| `C-EXM-` | 考試回顧頁 | `src/components/Exams/Exams.test.js` |
| `C-SNP-` | 題目快照（彈窗 / 獨立頁） | `src/components/ProblemSnapshots/ProblemSnapshots.test.js` |
| `A-APP-` | 整個 App：路由、資料載入、導覽 | `src/App.test.js` |

## 1. 排序（`sortProblems` / `nextSort`）

| ID | 情境 | 預期 |
|---|---|---|
| U-SORT-01 | 未指定欄位 | 原陣列不變 |
| U-SORT-02 | 降冪 | 最大值在前 |
| U-SORT-03 | 升冪，含相同值 | 最小值在前，相同值維持原順序 |
| U-SORT-04 | 排序後 | 不修改輸入陣列 |
| U-SORT-05 | 第一次點欄位 | 降冪 |
| U-SORT-06 | 再點同一欄位 | 升冪 |
| U-SORT-07 | 第三次點 | 回到降冪 |
| U-SORT-08 | 換點其他欄位 | 新欄位從降冪開始 |

## 2. 篩選（`filterProblems` / `getAllCategories` / `toggleTag`）

| ID | 情境 | 預期 |
|---|---|---|
| U-CAT-01 | 收集所有分類 | 不重複、排序、忽略空分類 |
| U-CAT-02 | 資料為 null 或缺 `category` | 回傳 `[]`，不報錯 |
| U-FIL-01 | 無文字、無標籤 | 全部題目 |
| U-FIL-02 | 文字搜尋 | 題名子字串，不分大小寫 |
| U-FIL-03 | 搜尋題號 | 可用題號找到（題號在題名內） |
| U-FIL-04 | 無符合 | 空陣列 |
| U-FIL-05 | OR 模式 | 含任一標籤 |
| U-FIL-06 | AND 模式 | 含所有標籤 |
| U-FIL-07 | 文字 + 標籤 | 兩個條件同時成立 |
| U-FIL-08 | 題目沒有分類 | 有選標籤時永遠不符合 |
| U-TAG-01 | 切換標籤 | 沒有就加到最後，有就移除 |

## 3. 我的最愛（localStorage `gpe-favorite`）

| ID | 情境 | 預期 |
|---|---|---|
| U-FAV-01 | 沒存過 | `[]` |
| U-FAV-02 | 資料損毀 / 不是陣列 | `[]`，不拋例外 |
| U-FAV-03 | 切換 id | 加入 / 移除 |
| U-FAV-04 | `toggleFavorite` | 寫入 localStorage |
| U-FAV-05 | `markFavorites` | 標記已存的題目，不改原資料 |

## 4. 題目頁狀態（`problemsReducer`）

| ID | 情境 | 預期 |
|---|---|---|
| U-RED-01 | 資料為 undefined | 空列表 |
| U-RED-02 | 先排序再篩選 | 篩選結果維持排序 |
| U-RED-03 | 清除篩選 | 回到完整列表且仍排序 |
| U-RED-04 | 先收藏再篩選 | 收藏狀態保留 |
| U-RED-05 | 收藏點兩次 | 取消收藏 |
| U-RED-06 | 未知 action | 拋出錯誤 |

## 5. 考試與快照工具

| ID | 情境 | 預期 |
|---|---|---|
| U-EXM-01 | 考試排序 | 最新（數字最大的 key）在前 |
| U-EXM-02 | 資料 null | `[]` |
| U-SNP-01 | `src="/..."` | 加上 `PUBLIC_URL` 前綴 |
| U-SNP-02 | 絕對網址 / 相對路徑 | 不變 |
| U-SNP-03 | 空 `PUBLIC_URL` / 空 HTML | 不變 / 空字串 |

## 6. 題目一覽頁（元件）

| ID | 情境 | 預期 |
|---|---|---|
| C-PRB-01 | 資料尚未載入 | 顯示「正在載入題目資料...」 |
| C-PRB-02 | 顯示資料 | 每題一列，含 AC 數 / 提交數 |
| C-PRB-03 | 標籤選單 | 每個分類出現一次 |
| C-PRB-04 | 搜尋框輸入 | 即時篩選、不分大小寫；清空恢復 |
| C-PRB-05 | 標籤 OR → AND → 取消一個標籤 | 結果與說明文字正確 |
| C-PRB-06 | 點列內的標籤 | 套用該標籤篩選 |
| C-PRB-07 | 「清除所有」 | 只在有選標籤時出現，按下後清除 |
| C-PRB-08 | 清除標籤 | 保留搜尋文字 |
| C-PRB-09 | 點欄位標題 | 降冪 → 升冪；換欄位重新降冪 |
| C-PRB-10 | 排序後篩選 | 維持排序 |
| C-PRB-11 | 點愛心 | 狀態切換並寫入 localStorage |
| C-PRB-12 | 收藏後搜尋 | 愛心仍為已收藏 |
| C-PRB-13 | 資料帶 `favorite: 1` | 顯示已收藏 |
| C-PRB-14 | 點題名 | 開啟快照彈窗（不跳頁），可關閉 |
| C-PRB-15 | 題名連結 | 指向 `/problems/:pid` |

## 7. 考試回顧頁（元件）

| ID | 情境 | 預期 |
|---|---|---|
| C-EXM-01 | 列表順序 | 最新考試在前 |
| C-EXM-02 | 預設 | 最新一場展開 |
| C-EXM-03 | 點另一場 | 展開它、收起原本那場 |
| C-EXM-04 | 點已展開的 | 收起 |
| C-EXM-05 | 表格排序 | AC RATE / ONSITE / ACCESS 皆可排序、可反轉 |
| C-EXM-06 | 顯示內容 | AC 數 / 提交數與分類標籤 |
| C-EXM-07 | 點題名 | 開啟快照彈窗 |
| C-EXM-08 | 資料為 null | 頁面正常、沒有考試 |

## 8. 題目快照（元件）

| ID | 情境 | 預期 |
|---|---|---|
| C-SNP-01 | 開啟 | 抓 `question_snapshots/contents/{id}.json` |
| C-SNP-02 | 資料到之前 | 顯示載入中 |
| C-SNP-03 | 成功 | 顯示題目 HTML、圖片、解答程式碼 |
| C-SNP-04 | 沒有解答 | 顯示占位訊息，無複製按鈕 |
| C-SNP-05 | 404 | 顯示 Retrieval Error |
| C-SNP-06 | 網路錯誤 | 顯示 Retrieval Error |
| C-SNP-07 | 複製按鈕 | 程式碼寫入剪貼簿 |
| C-SNP-08 | 關閉彈窗 | 回呼 `false` |
| C-SNP-09 | 彈窗標題 | 含題號 |
| C-SNP-10 | 獨立頁 `/problems/:id` | 從網址讀題號 |
| C-SNP-11 | 獨立頁返回 | 回到 `/problems` |

## 9. 整個 App

| ID | 情境 | 預期 |
|---|---|---|
| A-APP-01 | 首頁 | Hero 與「立即探索題目」連到 `/problems` |
| A-APP-02 | 啟動 | `exams.json` 與 `problems.json` 各抓一次 |
| A-APP-03 | `/problems` | 顯示抓到的題目 |
| A-APP-04 | localStorage 有收藏 | 載入後標記為已收藏 |
| A-APP-05 | localStorage 損毀 | 仍可正常載入 |
| A-APP-06 | `/exams` | 顯示抓到的考試 |
| A-APP-07 | `/problems/:id` | 顯示快照，且資料載入後**不會重抓** |
| A-APP-08 | 未知路徑 | 404 |
| A-APP-09 | 導覽列 | 可在首頁 / 題目 / 考試間切換 |
| A-APP-10 | 外部連結 | GitHub、官方評測網址正確且開新分頁 |
| A-APP-11 | 抓資料失敗 | 記錄錯誤，頁面維持載入中（不當機） |
| A-APP-12 | Google Analytics | 初始化並記錄 pageview |
| A-APP-13 | 回到頂端按鈕 | 捲動後出現，點擊平滑捲回頂端 |
| A-APP-14 | 首頁功能卡片 | 連結正確 |

## 測試過程中發現並修正的 bug

這些 bug 都先在原始 `main` 的程式碼上重現過，確認修正前會失敗、修正後通過。

1. **收藏後再搜尋，愛心會消失**（U-RED-04、C-PRB-12）
   篩選時是從原始資料重新過濾，本次新收藏的狀態沒有被帶過去。localStorage 其實有存到，只是畫面顯示錯誤。
2. **先排序再篩選，排序會失效**（U-RED-02、C-PRB-10）
   欄位標題仍顯示排序箭頭，但列表回到原始順序。
3. **localStorage 資料損毀時點愛心會當機**（U-FAV-02、A-APP-05）
   `JSON.parse` 直接拋出例外。
4. **路由每次重繪都會重新掛載頁面**（A-APP-07）
   `component={() => ...}` 每次都產生新的元件型別。在 `/problems/:id` 會讓題目快照抓兩次並閃一下載入畫面。改用 `render={() => ...}`。

## 已知、未修改的行為

- A-APP-11：`exams.json` / `problems.json` 載入失敗時，題目頁會一直停在「載入中」，沒有錯誤提示。測試記錄目前的行為；要不要加錯誤畫面，留到改版時決定。
- `ProblemSnapshots` 複製程式碼後用 `alert()` 提示（lint 警告 `no-alert`），維持原樣。
