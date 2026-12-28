# 檢查用的腳本

網站本身用不到這個資料夾；改了 `index.html`、`data/` 或 `README.md` 之後，用它確認沒有弄壞東西。

## 需要什麼

- Node.js 和 [Playwright](https://playwright.dev/)（要有 Chromium）。在這個 repo 裡執行 `npm install --no-save --no-package-lock playwright && npx playwright install chromium`（裝在全域的話要設 `NODE_PATH`）。最後一次檢查用的是 1.63.0 版。
- Python 3、bash 和 curl。有 GNU 的 `timeout`（macOS 是 coreutils 的 `gtimeout`）時，跑太久的會自動停掉。

## 怎麼跑

```bash
tests/run.sh                 # 全部：22 組檢查和 17 個搜尋頁版面腳本，四個一起跑，四核心的電腦約 13 分鐘
tests/run.sh L K tL1         # 只跑這幾個
python3 -I tests/check_docs.py          # README 寫的數字和說法，跟網頁、目錄工具、資料檔對不對得上（幾秒）
```

- 紀錄和截圖放在系統的暫存資料夾 `minifigure-scan-tests`，要換地方就加 `OUT=資料夾`；8766 這個連接埠有人用時加 `PORT=別的號碼`；電腦比較慢時加 `JOBS=2`，免得因為太慢而誤判。
- 每一組印出通過和失敗的項數，最後列出沒通過的；每一項的 `PASS`、`FAIL` 在紀錄檔裡。全部通過時結束代碼是 0。
- 跑完全部之後，照最後一行印出來的 `SUITE_LOGS=…` 指令再跑一次 `check_docs.py`，會多對一項：README 裡「自動檢查 N 項全數通過」的數字。
- 重建目錄（`tools/build_catalog.py`）之後，總數會變。`layout/` 和 `suites/G.js` 裡有些檢查直接寫著現在這份目錄的總數（例如「共 16,868 款」），那時會失敗，要跟著改；`check_docs.py` 也會指出 README 裡要更新的數字。

## 會不會連到外面

不會。瀏覽器只連得到本機，辨識服務、BigGo 和圖片主機都由腳本自己假裝回應；連到其他地方的要求一律擋掉，而且會算成一項失敗。`fixtures/biggo.js` 裡的商品和賣家都是編的，只有欄位格式照真的回應。

## 檔案

| 檔案 | 檢查什麼 |
| --- | --- |
| `suites/9.js` | 掃描、框選、收藏、匯出匯入、統計、紀錄、設定 |
| `suites/B.js`、`suites/G.js` | 搜尋頁：清單、排序、篩選、文字搜尋、讀檔失敗；五個頁面和底部那一列的版面 |
| `suites/D.js`、`suites/J.js` | 卡片上的完整資料、零件清單、顏色 |
| `suites/Q.js` | 用編號查詢 |
| `suites/K.js`、`suites/L.js` | 「查行情」的連結 |
| 其他 `suites/*.js` | 台灣賣場的開價：篩選規則、各種狀態、設定開關、惡意內容 |
| `suites/_head.js`、`suites/_tail.js` | 每一組共用的開頭和結尾，由 `run-suite.js` 接起來 |
| `layout/*.js` | 搜尋頁用真實的清單檔逐項操作，和 `ref.js` 另外算出來的結果比對 |
| `fixtures/*.js` | 虛構的 BigGo 回應、各種可疑的圖片網址 |
| `run.sh` | 開一個只有本機連得到的網頁伺服器，跑全部或指定的幾個 |
| `check_docs.py` | 文件和資料檔的對照 |
