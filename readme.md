# My Calendar

カレンダーアプリケーション


## 機能

- カレンダー機能
    - デフォルトでは月毎表示
    - 前月・次月へのナビゲーション
    - 今日の日付をハイライト表示
- イベント管理
    - 日付をクリックしてイベントを追加
    - イベントをクリックして削除

## 実装

- Electronでデスクトップアプリケーションとして実装
- ReactでUIコンポーネントを作成

## セットアップ

### 必要な環境

- Node.js (v16以上推奨)
- npm または yarn

### インストール手順

1. 依存関係をインストール:
```bash
npm install
```

2. 開発モードで起動:
```bash
npm run electron:dev
```

3. 本番ビルド:
```bash
npm run build
npm start
```

## 使用方法

1. アプリケーションを起動すると、現在の月のカレンダーが表示されます
2. 日付をクリックすると、イベントを追加するプロンプトが表示されます
3. イベントを追加すると、その日付のセルに表示されます
4. イベントをクリックすると、削除確認ダイアログが表示されます
5. 「前月」「次月」ボタンで月を移動できます
6. 「今日に戻る」ボタンで現在の月に戻れます

## プロジェクト構造

```
mycalender/
├── electron/
│   └── main.js          # Electronのメインプロセス
├── public/
│   └── index.html       # HTMLテンプレート
├── src/
│   ├── components/
│   │   └── Calendar.jsx # カレンダーコンポーネント
│   ├── App.jsx          # メインアプリケーションコンポーネント
│   ├── index.js         # Reactのエントリーポイント
│   └── styles.css       # スタイルシート
├── package.json
├── webpack.config.js    # Webpack設定
└── babel.config.js      # Babel設定
```

## ライセンス

MIT

