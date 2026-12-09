# FORMA — AI 個人形象工作室（網頁版）

繁體中文、桌面與手機響應式的 AI 造型工作室。從一張單人正面照出發，結合**個人化造型控制台**與**18 國風格地圖**，模擬髮型、髮色與穿搭。

**網址（開啟 GitHub Pages 後）：** https://spheracles.github.io/forma-ai-style-studio/

## 功能

- **01 個人化造型控制台**：風格檔案（風格、場合、色彩、版型、打理時間、季節、預算、目的地、避免元素）、為你推薦（4 髮型＋3 穿搭並附理由）、造型 DNA（統計已存造型與評分）、我的造型組合（最多 12 組），檔案與組合可匯出／匯入 JSON。
- **02 各國風格地圖**：台灣、日本、韓國、中國、泰國、新加坡、印度、阿聯酋、摩洛哥、法國、義大利、英國、丹麥、美國、墨西哥、巴西、奈及利亞、澳洲。每國含氣候、美學、色票、髮型靈感、3 款在地穿搭與場合禮儀；套用後在地穿搭會加入服裝選單，生成與評分會參考當地氣候與禮儀。
- **03–05 造型工作台**：上傳或拍照、AI 辨識與 OCR、40 款髮型／18 款通用穿搭＋54 款在地穿搭、髮型／服裝／整體形象三種模式、並排／滑桿／批次比較、AI 適合度評分、PNG／JPG 下載。
- **06 我的造型紀錄**：儲存在瀏覽器 IndexedDB。

國家風格依目的地、場合與氣候提供參考，不依使用者的國籍、族裔、性別或外貌分配；所有髮型與穿搭任何人都可選用。禮儀資訊為一般性旅行參考，實際規定以各場所公告為準。

## AI 如何運作（自備金鑰）

這是**沒有後端的靜態網站**。AI 功能需要使用者在頁面「AI 連線設定」輸入**自己的 OpenAI API 金鑰**：

- 瀏覽器直接呼叫 `api.openai.com`（視覺辨識與評分用 Responses API，造型生成用 Images Edit API），不經過任何 FORMA 伺服器。
- 金鑰預設只存在記憶體，關閉或重新整理頁面即消失；勾選「在這個瀏覽器記住金鑰」才會存入 localStorage，可隨時「移除金鑰」。**金鑰永遠不會出現在此儲存庫。**
- 頁面設有 Content Security Policy：只允許載入本站腳本、只允許連線到 `api.openai.com`。
- 建議在 OpenAI 後台為此用途建立**專案金鑰並設定用量上限**；共用電腦不要勾選記住金鑰。API 依用量計費，與 ChatGPT 訂閱分開。
- 沒有金鑰也能使用控制台、風格地圖、選款與造型組合；只有辨識、生成、評分需要金鑰。
- 預設模型 `gpt-5.4-mini`（視覺）與 `gpt-image-2.6-sunburst`（圖像），可在設定中改為帳號有權限的相容模型。

照片只在使用者勾選同意後，由瀏覽器直接送至 OpenAI；服務端資料保留依 OpenAI API 資料政策而定（Responses API 使用 `store:false`，並非零資料保留保證）。請只使用自己或已取得當事人同意的照片。

## 部署到 GitHub Pages

1. 儲存庫 **Settings → General → Danger Zone → Change visibility** 改為 Public（GitHub 免費方案的 Pages 需公開儲存庫；Pro／Team 方案可保持私人）。
2. **Settings → Pages → Build and deployment**：Source 選 **Deploy from a branch**，Branch 選 **main**、資料夾 **/ (root)**，按 Save。
3. 約 1–2 分鐘後即可在上方網址開啟。之後推送到 `main` 會自動更新。

GitHub Pages 為 HTTPS，手機瀏覽器可使用即時相機預覽。

## 本機預覽

```bash
python3 -m http.server 8000
# 開啟 http://localhost:8000/
```

## 檔案

| 檔案 | 用途 |
|---|---|
| `index.html` | 頁面結構與 CSP |
| `style.css` | 樣式 |
| `countries.js` | 18 國風格資料（新增國家照格式加入即可；`hair` 需使用髮型圖鑑名稱） |
| `ai.js` | 瀏覽器端 OpenAI 連線、提示詞與 JSON schema |
| `app.js` | 造型工作台 |
| `console.js` | 個人化控制台與風格地圖 |

## 限制

- 現行生成模型無法保證像素級身分一致；本版未實作語意分割遮罩或臉部相似度驗證。不滿意可重新生成。
- AI 模擬不保證實際剪染效果，評分是造型搭配建議，並非對人物外貌的評價。
- 風格檔案、組合、紀錄與記住的金鑰都只在目前瀏覽器，沒有帳號或跨裝置同步。
- 本機版（Python 後端、金鑰放在 `.env`、可用存取碼供區網手機使用）另以 v2 壓縮檔提供。

## 測試狀態

以 Chromium 在子路徑下載入（模擬 GitHub Pages），並以瀏覽器攔截模擬 `api.openai.com` 回應：驗證請求格式（Bearer 金鑰、Responses API 的 strict JSON schema 與 `store:false`、Images Edit 的 multipart `image[]`）、國家風格與個人檔案寫入提示詞且不含稱呼、評分的在地建議、401 錯誤訊息、金鑰記住／不記住／移除、CSP 無違規、390px 手機無水平溢出。未使用真實金鑰，未驗證真實生成品質。
