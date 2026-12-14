# トロッコ問題ビジュアライザー

Three.jsを使って、選択に応じて結果の場面が変化するトロッコ問題を体験できるWebアプリケーションです。シナリオはブラウザー内で完結し、利用者のデータ保存や利用状況の計測は行いません。

## 機能

- Three.jsの基本形状で作った、トロッコ・分岐線路・人影の3Dシーン
- 「分岐器を操作する」「何もしない」の選択と、選択に応じた結果アニメーション
- 結果の説明と振り返りの問い、初期場面からの再挑戦
- WebGLが利用できない場合も続けられるテキスト表示
- スマートフォンとPCに対応したレイアウト

## 技術スタック

- Next.js / React / TypeScript
- Three.js
- Tailwind CSS 4
- Jest / React Testing Library

## 開発

Node.js 26.xとnpmを使用します。

```bash
npm install
npm run dev
```

ブラウザーで [http://localhost:3000](http://localhost:3000) を開いてください。

### 検証コマンド

```bash
npm test -- --runInBand
npm run lint
npx tsc --noEmit
npm run build
```

## プロジェクト構成

```text
src/app/
├── components/trolley/  # シナリオ状態とThree.js体験
├── globals.css          # 画面スタイル
├── layout.tsx           # アプリケーションレイアウトとメタデータ
└── page.tsx             # メインページ
__tests__/               # Jestテスト
docs/                    # 要件定義書・設計書・検討事項一覧
```
