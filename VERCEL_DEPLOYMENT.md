# Vercel デプロイメント ガイド

## 🚀 デプロイ手順

### 1. Vercelアカウントの準備
1. [Vercel](https://vercel.com)にアクセス
2. GitHubアカウントでサインアップ/ログイン
3. 新しいプロジェクトを作成

### 2. リポジトリの準備
```bash
# Gitリポジトリを初期化（まだの場合）
git init
git add .
git commit -m "Initial commit"

# GitHubにプッシュ
git remote add origin https://github.com/yourusername/think-do.git
git push -u origin main
```

### 3. Vercelでプロジェクトをインポート
1. Vercelダッシュボードで「New Project」
2. GitHubリポジトリを選択
3. プロジェクト名を設定（例：`think-do`）
4. 「Deploy」をクリック

### 4. 環境変数の設定
Vercelダッシュボードで以下を設定：

#### 環境変数名: `GEMINI_API_KEY`
- **値**: `AIzaSyDV9kCWeABFUV3nHw9lfEoucLofQbc1wZ8`
- **環境**: Production, Preview, Development すべてにチェック

#### 環境変数名: `GA_MEASUREMENT_ID`
- **値**: `G-XXXXXXXXXX` (Google Analytics 4の測定ID)
- **環境**: Production, Preview, Development すべてにチェック

#### 設定方法:
1. プロジェクトダッシュボード → 「Settings」
2. 「Environment Variables」タブ
3. 「Add New」をクリック
4. 上記の値を入力
5. 「Save」をクリック

### 5. 再デプロイ
環境変数を設定後、自動的に再デプロイされます。または手動で「Redeploy」をクリック。

## 🔧 ファイル構成

```
/
├── api/
│   ├── analyze.js      # タスク分析API
│   └── question.js     # 質問生成API
├── index.html          # メインHTML
├── styles-v2.css       # スタイル
├── script-v2.js        # メインJavaScript
└── vercel.json         # Vercel設定（オプション）
```

## 🌐 デプロイ後のURL
- **本番環境**: `https://your-project-name.vercel.app`
- **プレビュー環境**: `https://your-project-name-git-branch.vercel.app`

## 📊 Google Analytics & Search Console 設定

### Google Analytics 4 (GA4) 設定
1. [Google Analytics](https://analytics.google.com)でアカウント作成
2. 新しいプロパティを作成
3. 測定ID（G-XXXXXXXXXX）を取得
4. Vercelの環境変数 `GA_MEASUREMENT_ID` に設定
5. `index.html`の `GA_MEASUREMENT_ID` を実際のIDに置き換え

### Google Search Console 設定
1. [Google Search Console](https://search.google.com/search-console)でサイトを追加
2. 所有権の確認（HTMLタグまたはファイルアップロード）
3. サイトマップを送信: `https://your-domain.vercel.app/sitemap.xml`

### 追跡されるイベント
- **task_created**: タスク作成（音声/テキスト別）
- **task_confirmed**: AI確認結果（やる/やらない）
- **task_completed**: タスク完了/未完了
- **notification_shown**: 通知表示

## 🔍 トラブルシューティング

### APIキーエラー
- 環境変数が正しく設定されているか確認
- 再デプロイを実行
- Vercel Functions ログを確認

### CORSエラー
- APIエンドポイントのCORS設定を確認
- ブラウザの開発者ツールでネットワークタブを確認

### デプロイエラー
- `vercel.json`の設定を確認
- ファイルパスが正しいか確認
- Vercelのビルドログを確認

### Analyticsエラー
- GA_MEASUREMENT_IDが正しく設定されているか確認
- ブラウザの開発者ツールでgtagエラーを確認
- Google Analytics リアルタイムレポートで確認

## 📱 動作確認
1. デプロイされたURLにアクセス
2. Inboxタブでタスクを追加
3. 「AI確認」ボタンをクリック
4. 質問に回答して分析結果を確認

## 🔐 セキュリティ
- APIキーは環境変数で管理（クライアントサイドからは見えない）
- CORS設定で適切なアクセス制御
- エラーハンドリングで情報漏洩を防止
