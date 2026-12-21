# A Place to Belong — 有你的地方：部署到 GitHub Pages

這個資料夾就是完整的網站（約 25 MB），放上 GitHub Pages 就能用手機或電腦玩，也能「安裝到主畫面」離線玩。

## 第一次部署（Windows，用 GitHub Desktop，最簡單）

1. 到 https://github.com 註冊並登入。
2. 右上角「＋」→ **New repository**。
   - Repository name 例如 `monkey`（網址會是 `https://你的帳號.github.io/monkey/`）
   - 選 **Public**（免費帳號的 Pages 只能用公開 repo）
   - 按 **Create repository**。
3. 安裝 GitHub Desktop：https://desktop.github.com ，登入同一個帳號。
4. 在 GitHub Desktop：**File → Clone repository** → 選剛剛的 `monkey` → 選一個本機資料夾 → Clone。
5. 把這個 zip **解壓縮後的所有檔案**（index.html、js、assets、icons…）複製到那個本機資料夾裡（直接放在最上層，不要多包一層資料夾）。
6. 回到 GitHub Desktop，左下 Summary 打「第一版」→ **Commit to main** → 上方 **Push origin**。
7. 回到 GitHub 網頁的 repo → **Settings → Pages**：
   - Source 選 **Deploy from a branch**
   - Branch 選 **main**、資料夾 **/(root)** → Save。
8. 等 1～3 分鐘，頁面上方會出現網址 `https://你的帳號.github.io/monkey/`，打開就能玩。

> 也可以直接在 GitHub 網頁按「Add file → Upload files」拖檔案上傳，但網頁一次最多 100 個檔案，assets 資料夾要分好幾批，比較麻煩。

## 之後更新遊戲

1. 拿到新的 zip，解壓縮後**整個覆蓋**到本機資料夾（同名檔案取代）。
2. GitHub Desktop → Commit → Push。
3. 已經安裝的玩家下次開遊戲時，畫面下方會出現「有新版本！更新」，點一下就換成新版。只會下載有改過的圖。

## 安裝到主畫面

- **Android / 電腦 Chrome、Edge**：開始畫面或「設定」裡會出現「安裝到主畫面／安裝成 App」按鈕；也可以按網址列右邊的安裝圖示。
- **iPhone / iPad**：要用 **Safari** 打開 → 下方「分享」按鈕 → **加入主畫面**。
- 安裝後第一次開啟，遊戲會在背景把圖片全部存起來（約 15 MB，建議用 Wi‑Fi），之後離線也能玩。音樂播過一次也會存起來。

## 存檔

- 存檔只存在**這台裝置的瀏覽器**裡，不會上傳到任何地方。
- 換手機、從電腦搬到手機、或想備份：**設定 → 備份與搬家 → 複製存檔碼／下載存檔檔案**，到另一台裝置按「貼上存檔碼匯入／從檔案匯入」。
- 從 Claude 版搬過來也一樣：在 Claude 版的設定裡匯出存檔碼，再到 GitHub 版匯入。
- 注意：清除瀏覽器資料、或 iPhone 上**沒加入主畫面**而且很久沒開，存檔可能被瀏覽器刪掉。建議加入主畫面，並偶爾備份存檔碼。

## 注意

- 公開 repo 代表任何人都能看到、下載程式和圖片。想要私人 repo 又用 Pages，需要付費的 GitHub Pro。
- GitHub Pages 免費限制：網站 1 GB、每月流量約 100 GB，這個遊戲遠遠用不到。
- 網址一定要是 `https://`，安裝和離線功能才會啟用（GitHub Pages 預設就是）。
