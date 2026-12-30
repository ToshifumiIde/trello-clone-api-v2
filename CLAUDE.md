<!-- プロジェクトの決まりごとを書いておき、毎回自動で読ませるファイル -->
<!-- • 解決すること: 同じ説明を会話のたびに繰り返さずに済む。 -->
<!-- 具体例: 「npm ではなく pnpm を使う」「コミット前にテストを実行する」。 -->
<!-- Claude Code の公式ドキュメントは200行未満を推奨 -->
# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Trello風のリスト・カードを管理するREST API(Express 5 + TypeORM + SQLite)。
コメント、エラーメッセージ、コミットメッセージは日本語で書かれている。
ユーザーとのインタラクティブなやりとりは、日本語を用いること。

## コマンド

- `npm run dev`: ビルド後、`tsc --watch` と `node --watch dist/index.js` を並行起動する。ポートは8888固定。
- `npm run build`: `dist/` へコンパイルする。
- `npx tsc --noEmit`: 型チェックのみ行う。

テストとリンターは未導入(`npm test` は必ず失敗するプレースホルダー)。

## アーキテクチャ

クリーンアーキテクチャの構成で、依存は内側(domain)へ向ける。

- `src/domain`: 素のTypeScriptの型(`Card`、`List`、`Update*Input`)、Repositoryのinterface、カスタムエラー。ORMやExpressに依存させない。
- `src/useCase`: 1操作につき1クラスで、`execute()` を持つ。Repositoryのinterfaceにのみ依存する。存在確認や `position` の採番などの業務ロジックはここに置く。
- `src/interfaceAdapter/controller`: リクエストの形式を検証し、UseCaseを呼び、結果をHTTPレスポンスに変換する。
- `src/infrastructure`: Expressの設定とTypeORMの実装。`TypeOrm*Repository` は `toDomain()` でTypeORMのEntityをdomainの型に変換して返し、Entityを外側へ漏らさない。

DIコンテナは使わず、`src/infrastructure/express/routers.ts` でRepository → UseCase → Controllerを手動で組み立てている。操作の追加やRepository実装の差し替えでは、ここの配線も変更する。

### 層をまたぐ決まりごと

- **エラー**: UseCaseが `NotFoundError` / `ValidationError` を投げ、Controllerが404 / 400に変換し、それ以外は500にする。共通のエラーミドルウェアはなく、各Controllerメソッドの `try/catch` で処理する。エラーのレスポンスは `{ status, title, detail, instance, message }` の形とし、RFC9457[https://tex2e.github.io/rfc-translater/html/rfc9457.html]形式を参照する。
- **PUTは一括更新**: `PUT /lists` と `PUT /cards` はURLにIDを取らず、ボディの `{ lists: ... }` / `{ cards: ... }` で配列または単一オブジェクトを受け取る。UseCaseは全IDの存在を確認してから `updateMany` を呼ぶ。`undefined` の項目は更新されない。
- **position**: 0始まり。新規作成時は最大値+1で、リストは全体、カードは所属リスト内で採番する。

## 注意点

- 相対importには `.ts` 拡張子を付ける(ビルド時に `.js` へ書き換えられる)。`verbatimModuleSyntax` が有効なので、型だけのimportには `type` が必要。
- TypeORMのEntityは循環参照しているため、`CardEntity.list` の型は `Relation<ListEntity>` にしている。素の型に戻すと、`emitDecoratorMetadata` とESMの組み合わせで起動時に初期化エラーになる。
- `trello-clone.sqlite` はGit管理下にあり、APIで書き込むと差分が出る。パスは実行時のカレントディレクトリ基準なので、リポジトリのルートで起動する。
- `synchronize: true` のため、Entityの変更は次回起動時にこのDBのスキーマへ直接反映される。マイグレーションはない。
