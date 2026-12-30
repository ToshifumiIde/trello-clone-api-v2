# express_trello

Trello風の「リスト」と「カード」を管理するREST APIです。
クリーンアーキテクチャを学ぶための学習用プロジェクトで、画面(フロントエンド)は含みません。

## 目次

- [アプリケーションの概要](#アプリケーションの概要)
- [はじめかた](#はじめかた)
- [API一覧](#api一覧)
- [クリーンアーキテクチャ](#クリーンアーキテクチャ)
- [新しい操作を追加する手順](#新しい操作を追加する手順)
- [Claude関連のドキュメント](#claude関連のドキュメント)
- [開発時の注意点](#開発時の注意点)
- [困ったときは](#困ったときは)

## アプリケーションの概要

Trelloは、付箋のような「カード」を「リスト」に並べてタスクを管理するツールです。このAPIでは、次の2種類のデータを扱います。

| データ | 役割                                   | 例                   |
| ------ | -------------------------------------- | -------------------- |
| リスト | カードをまとめる列                     | 「やること」「完了」 |
| カード | 1つのタスク。必ず1つのリストに所属する | 「READMEを書く」     |

```text
やること (リスト)          完了 (リスト)
├── READMEを書く (カード)  └── 環境構築 (カード)
└── テストを書く (カード)
```

リストを削除すると、その中のカードも一緒に削除されます。

### データの項目

**リスト**

| 項目                      | 型     | 説明                |
| ------------------------- | ------ | ------------------- |
| `id`                      | 数値   | 自動で採番されるID  |
| `title`                   | 文字列 | リスト名            |
| `position`                | 数値   | 並び順(0始まり)     |
| `createdAt` / `updatedAt` | 日時   | 作成日時 / 更新日時 |

**カード**

| 項目                      | 型                   | 説明                            |
| ------------------------- | -------------------- | ------------------------------- |
| `id`                      | 数値                 | 自動で採番されるID              |
| `title`                   | 文字列               | カード名                        |
| `description`             | 文字列 または `null` | 説明文                          |
| `position`                | 数値                 | 所属リスト内での並び順(0始まり) |
| `completed`               | 真偽値               | 完了したか(初期値は `false`)    |
| `dueDate`                 | 日時 または `null`   | 期限                            |
| `listId`                  | 数値                 | 所属するリストのID              |
| `createdAt` / `updatedAt` | 日時                 | 作成日時 / 更新日時             |

### 使用技術

| 技術       | 役割                                                    |
| ---------- | ------------------------------------------------------- |
| TypeScript | 型のあるJavaScript。実行前に間違いを見つけやすくする    |
| Express 5  | HTTPリクエストを受け付けるWebフレームワーク             |
| TypeORM    | SQLを直接書かずにDBを操作するためのライブラリ(ORM)      |
| SQLite     | 1つのファイルで動くデータベース。DBサーバーの用意は不要 |

## はじめかた

### 必要なもの

- Node.js 22.13以上の22系、または24.11以上
- npm(Node.jsに付属)

### 起動

```bash
git clone https://github.com/ToshifumiIde/trello-clone-api-v2.git
```

```bash
cd trello-clone-api-v2
```

```bash
npm install
```

```bash
npm run dev
```

`サーバーがポート8888で起動しました。` と表示されたら成功です。別のターミナルから確認できます。

```bash
curl http://localhost:8888/lists
```

停止するときは、起動したターミナルで `Ctrl + C` を押します。

### コマンド

| コマンド           | 内容                                                       |
| ------------------ | ---------------------------------------------------------- |
| `npm run dev`      | ビルドして起動する。ソースの変更を検知して自動で再起動する |
| `npm run build`    | TypeScriptをJavaScriptに変換し、`dist/` に出力する         |
| `npx tsc --noEmit` | ファイルを出力せず、型の間違いだけを確認する               |

テストとリンターは未導入です。`npm test` は必ず失敗します。

## API一覧

ベースURLは `http://localhost:8888` です。

| HTTP Method | URI          | 内容                                   | 成功時 |
| ----------- | ------------ | -------------------------------------- | ------ |
| `GET`       | `/lists`     | リストを `position` 順にすべて取得する | 200    |
| `POST`      | `/lists`     | リストを1件作成する                    | 201    |
| `PUT`       | `/lists`     | リストを更新する(複数件可)             | 200    |
| `DELETE`    | `/lists/:id` | リストを1件削除する(中のカードも削除)  | 200    |
| `GET`       | `/cards`     | カードを `position` 順にすべて取得する | 200    |
| `POST`      | `/cards`     | カードを1件作成する                    | 201    |
| `PUT`       | `/cards`     | カードを更新する(複数件可)             | 200    |
| `DELETE`    | `/cards/:id` | カードを1件削除する                    | 200    |

`:id` は実際のIDに置き換えます(例: `/lists/1`)。

### リクエスト例

`POST` と `PUT` では、ボディがJSONであることを示す `Content-Type: application/json` ヘッダーが必要です。

> [!NOTE]
> 書き込みを行うと、Git管理下の `trello-clone.sqlite` に差分が出ます。例の `1` や `2` は、実際に存在するIDに置き換えてください。

**リストを作成する**

`position` は、最大値+1が自動で設定されます。

```bash
curl -X POST http://localhost:8888/lists -H "Content-Type: application/json" -d '{"title":"やること"}'
```

```json
{
  "id": 1,
  "title": "やること",
  "position": 0,
  "createdAt": "2026-12-30T07:47:26.000Z",
  "updatedAt": "2026-12-30T07:47:26.000Z"
}
```

**カードを作成する**

指定できるのは `title` と `listId` だけです。説明や期限は、作成後に `PUT` で設定します。

```bash
curl -X POST http://localhost:8888/cards -H "Content-Type: application/json" -d '{"title":"READMEを書く","listId":1}'
```

**リストを並び替える(複数件の更新)**

更新対象のIDは、URLではなくボディに書きます。送らなかった項目は変更されません。

```bash
curl -X PUT http://localhost:8888/lists -H "Content-Type: application/json" -d '{"lists":[{"id":1,"position":1},{"id":2,"position":0}]}'
```

**カードを完了にして別のリストへ移す(1件の更新)**

1件だけなら、配列にせずオブジェクトのまま渡せます。

```bash
curl -X PUT http://localhost:8888/cards -H "Content-Type: application/json" -d '{"cards":{"id":1,"completed":true,"dueDate":"2027-01-31","listId":2}}'
```

**カードを削除する**

```bash
curl -X DELETE http://localhost:8888/cards/1
```

```json
{ "status": 200, "message": "ID:1 のカードを削除しました。" }
```

### エラー

| ステータス | 意味                             | 例                                                 |
| ---------- | -------------------------------- | -------------------------------------------------- |
| 400        | 入力が正しくない                 | IDが自然数でない、更新時のカード名が空、日付が不正 |
| 404        | 対象が存在しない                 | 存在しないIDを更新・削除した                       |
| 500        | サーバー側で想定外の問題が起きた | DBの処理に失敗した                                 |

これらのエラーは [RFC 9457](https://tex2e.github.io/rfc-translater/html/rfc9457.html) を参考にした、共通の形で返ります。

```json
{
  "status": 404,
  "title": "リソースが見つかりません。",
  "detail": "ID:99 のカードが見つかりません。",
  "instance": "/cards",
  "message": "ID:99 のカードが見つかりません。"
}
```

> [!NOTE]
> 作成時の `title` は、まだ検証していません。省略すると400ではなく500になり、空文字ではそのまま作成されます。

## クリーンアーキテクチャ

### ひとことで言うと

**「業務のルール」を、「DBやWebフレームワークなどの道具」から切り離す設計**です。

たとえば「新しいカードはリストの一番後ろに追加する」というルールは、DBがSQLiteでもPostgreSQLでも変わりません。ルールと道具を分けておくと、ORMを取り替えるときもルールのコードを書き直さずに済みます。

### ディレクトリ構成

```text
src/
├── index.ts                   # エントリーポイント(最初に実行される)
├── datasource.ts              # DBの接続設定
├── domain/                    # ① 中心となるデータとルール
│   ├── entities/             #    Card、Listなどの型
│   ├── errors/               #    NotFoundError、ValidationError
│   └── repositories/         #    データ保存の「約束事」(interface)
├── useCase/                   # ② アプリでできる操作
│   ├── card/                 #    カードの取得・作成・更新・削除
│   └── list/                 #    リストの取得・作成・更新・削除
├── interfaceAdapter/
│   └── controller/           # ③ HTTPとUseCaseの橋渡し
└── infrastructure/            # ④ 具体的な道具
    ├── express/               #    サーバーの設定、URLの割り当て、部品の組み立て
    └── typeorm/               #    Repositoryの実装
        └── entities/          #    DBのテーブル定義
```

### 各層の役割

レストランにたとえると、役割の違いがつかみやすくなります。

| 層                   | たとえ                       | 書くもの                                                                                 | 書かないもの                  |
| -------------------- | ---------------------------- | ---------------------------------------------------------------------------------------- | ----------------------------- |
| ① `domain`           | 料理の定義と、仕入れの約束事 | 型、Repositoryのinterface、独自エラー                                                    | Express、TypeORMのコード      |
| ② `useCase`          | シェフ                       | 存在確認や `position` の採番などの業務ロジック。1操作につき1クラスで、`execute()` を持つ | `req` / `res`、SQLやORMの操作 |
| ③ `interfaceAdapter` | ホール係                     | リクエストの形式チェック、UseCaseの呼び出し、HTTPレスポンスへの変換                      | 業務ロジック、DBの操作        |
| ④ `infrastructure`   | 厨房設備と仕入れ業者         | Expressの設定、TypeORMによる保存・取得                                                   | 業務ロジック                  |

**「Entity」が2種類ある点に注意してください。**

- `domain/entities/card.ts` の `Card`: アプリ内で使う、ただのTypeScriptの型
- `infrastructure/typeorm/entities/CardEntity.ts` の `CardEntity`: DBのテーブル定義

TypeORM側のRepositoryは `toDomain()` で `CardEntity` を `Card` に変換してから返します。これで、TypeORMの都合が内側の層に漏れません。

### 依存関係

「AがBに依存する」とは、AのコードがBを `import` して使っている状態です。ルールは1つ、**依存は必ず内側(`domain`)へ向ける**ことです。

```mermaid
flowchart LR
    Infra["④ infrastructure<br>Express / TypeORM"] --> Adapter["③ interfaceAdapter<br>Controller"]
    Adapter --> UseCase["② useCase"]
    UseCase --> Domain["① domain"]
    Infra --> UseCase
    Infra --> Domain
    Adapter --> Domain
```

| 層                 | importしてよい層    |
| ------------------ | ------------------- |
| `domain`           | なし                |
| `useCase`          | `domain`            |
| `interfaceAdapter` | `useCase`、`domain` |
| `infrastructure`   | すべて              |

Controllerは現在、Expressの `Request` / `Response` の型も使っています。`domain` と `useCase` には、ExpressやTypeORMを持ち込みません。

#### UseCaseはどうやってDBに保存するのか

UseCaseは内側の層なので、外側のTypeORMを直接 `import` できません。そこで `domain` に「約束事」であるinterfaceを置きます。

```mermaid
flowchart TB
    UC["CreateCardUseCase"] -->|"使う"| IF["CardRepository<br>(domainのinterface)"]
    Impl["TypeOrmCardRepository<br>(infrastructureのクラス)"] -->|"実装する"| IF
```

- UseCaseは「`create()` で保存できる」という約束だけを知っています。
- 実際の保存方法は `TypeOrmCardRepository` が知っています。
- どちらもinterfaceに依存するので、UseCaseはTypeORMの存在を知らずに済みます。

これを**依存性逆転の原則**と呼びます。別のORMに替えるときは、同じinterfaceを実装したクラスを作って差し替えます。

#### 部品の組み立て(DI)

UseCaseが使うRepositoryの実物は、外から渡します。これを**依存性の注入(DI)**と呼びます。このプロジェクトではDI用のライブラリを使わず、[routers.ts](src/infrastructure/express/routers.ts) で手動で組み立てています。

```ts
const cardRepository = new TypeOrmCardRepository(
  AppDataSource.getRepository(CardEntity),
);
const createCardUseCase = new CreateCardUseCase(cardRepository, listRepository);
```

### 処理の流れ

依存の向きと、実行時に処理が進む順番は別のものです。`POST /cards` を例にすると、次の順に進みます。

```mermaid
sequenceDiagram
    participant C as クライアント
    participant R as routers.ts
    participant Ctl as CardController
    participant U as CreateCardUseCase
    participant Repo as Repositoryの実装
    participant DB as SQLite

    C->>R: POST /cards
    R->>Ctl: createCard(req, res)
    Ctl->>Ctl: listIdの形式を確認
    Ctl->>U: execute(title, listId)
    U->>Repo: リストの存在確認、最大positionの取得
    Repo->>DB: 検索
    DB-->>Repo: 結果
    Repo-->>U: 結果
    U->>U: 次のpositionを決める
    U->>Repo: create()
    Repo->>DB: 保存
    DB-->>Repo: CardEntity
    Repo-->>U: Card(toDomainで変換)
    U-->>Ctl: Card
    Ctl-->>C: 201 + JSON
```

リストが存在しなければUseCaseが `NotFoundError` を投げ、Controllerがそれを404に変換します。UseCaseはHTTPのステータスコードを知りません。

## 新しい操作を追加する手順

内側から外側へ順に作ると、迷いにくくなります。例として「カードを1件取得する `GET /cards/:id`」を追加する場合です。

1. **domain**: 必要なメソッドが `CardRepository` にあるか確認し、なければ追加する(この例では `findOneById` が既にある)
2. **useCase**: `src/useCase/card/GetCardUseCase.ts` を作り、`execute()` に処理を書く
3. **infrastructure/typeorm**: 手順1でメソッドを追加した場合は、`TypeOrmCardRepository` に実装する
4. **interfaceAdapter**: `CardController` に、入力チェックとレスポンスへの変換を書く
5. **infrastructure/express**: `routers.ts` でUseCaseを組み立て、URLを割り当てる
6. **確認**: `npx tsc --noEmit` で型を確認し、`curl` で動かす

## Claude関連のドキュメント

このプロジェクトでは、AIコーディングツールの [Claude Code](https://code.claude.com/docs/ja/overview) を使っています。Claudeに渡す情報や設定は、目的ごとに置き場所が分かれています。

### 全体像

現在リポジトリで共有するのは `CLAUDE.md` です。「未作成」のものは、必要になったときに追加します。

| ファイル                         | 目的                                 | 読み込まれるとき                   | Git管理 | 状態       |
| -------------------------------- | ------------------------------------ | ---------------------------------- | ------- | ---------- |
| [`CLAUDE.md`](CLAUDE.md)         | プロジェクト共通の決まりを伝える     | 毎回                               | する    | あり       |
| `CLAUDE.local.md`                | 自分だけの決まりを伝える             | 毎回                               | しない  | 各自で作成 |
| `.claude/rules/*.md`             | 決まりを話題や対象ファイル別に分ける | 毎回、または対象ファイルを扱うとき | する    | 未作成     |
| `.claude/skills/<名前>/SKILL.md` | 繰り返し行う作業の手順書(スキル)     | 説明文は常時、本文は使うときだけ   | する    | 未作成     |
| `.claude/agents/<名前>.md`       | 専門の担当者(サブエージェント)       | 仕事を任せたとき                   | する    | 未作成     |
| `.claude/settings.json`          | 共通の権限やフックを設定する         | 毎回                               | する    | 未作成     |
| `.claude/settings.local.json`    | 自分だけの権限などを設定する         | 毎回                               | しない  | 各自で作成 |

`CLAUDE.local.md` は、`.claude/` の中ではなくプロジェクトのルートに置きます。

### どれに書けばよいか

| やりたいこと                                   | 書く場所                         |
| ---------------------------------------------- | -------------------------------- |
| 毎回必ず知っておいてほしい                     | `CLAUDE.md`                      |
| 特定のファイルを触るときだけ知っておいてほしい | `.claude/rules/`                 |
| 決まった手順の作業を何度も頼む                 | スキル                           |
| 調査やレビューを、別の担当者に独立して任せたい | サブエージェント                 |
| 特定の操作を許可・禁止したい                   | `settings.json` の `permissions` |
| 特定のタイミングで、必ず処理を実行したい       | `settings.json` の `hooks`       |

> [!IMPORTANT]
> `CLAUDE.md` やスキルの文章は「お願い」であり、強制力はありません。確実に止めたい操作は `permissions` やフックで設定します。

### CLAUDE.md

**目的**: 新しく参加したメンバーに渡す「最初の説明書」です。毎回同じ説明をする手間を省きます。

| 書くべき内容                           | 書かない内容                      |
| -------------------------------------- | --------------------------------- |
| ビルドや型チェックのコマンド           | コードを読めばすぐ分かること      |
| 層の分け方など、守ってほしい設計ルール | 一度しか使わない指示              |
| コードから読み取れない注意点とその理由 | 長い作業手順(スキルに書く)        |
| 使用する言語(やりとりは日本語など)     | パスワード、APIキーなどの秘密情報 |

- 200行以内を目安にします。長いほど守られにくくなります。
- 「きれいに書く」ではなく「相対importには `.ts` を付ける」のように、守れたか確認できる形で書きます。
- 設計やコマンドを変えたら、`CLAUDE.md` も更新します。

### スキル

**目的**: 作業の手順書です。`/スキル名` で呼び出すほか、`description` の内容に合う依頼があればClaudeが自動で使います。

**書くべき内容**: いつ使うか、作業手順、完了の条件、やってはいけないこと。

**このプロジェクトでの例**: 新しいAPIを追加する、変更を確認してコミットメッセージを作る。

```markdown
---
name: add-endpoint
description: 新しいAPIエンドポイントを追加するときに使う
---

1. domainのRepository interfaceに必要なメソッドがあるか確認する
2. UseCaseを作成する
3. 必要ならTypeORMのRepositoryに実装を追加する
4. Controllerにメソッドを追加する
5. routers.tsで組み立て、URLを割り当てる
6. `npx tsc --noEmit` が成功することを確認する

DBファイルは変更しない。コミットは依頼されたときだけ行う。
```

- コミットやデプロイなど、自分のタイミングで実行したいスキルには `disable-model-invocation: true` を付けます。Claudeが自動で使わなくなります。
- `allowed-tools` は「確認なしで使えるツール」の指定です。使えるツールを制限する設定ではありません。

### サブエージェント

**目的**: 特定の仕事を任せる専門の担当者です。メインの会話とは別の場所で作業し、結果の要約だけを返すので、メインの会話が調査結果などで埋まりません。

**書くべき内容**: 担当する仕事、確認する観点、報告の形式、使ってよいツール。

**このプロジェクトでの例**: 層の依存関係が守られているかをレビューする。

```markdown
---
name: architecture-reviewer
description: クリーンアーキテクチャの依存関係が守られているかレビューする
tools: Read, Grep, Glob
---

あなたは設計レビューの担当者です。次の点を確認してください。

- domainとuseCaseが、ExpressやTypeORMをimportしていないか
- Controllerに業務ロジックが書かれていないか
- TypeORMのEntityがRepositoryの外へ漏れていないか

問題は「ファイル名:行番号」「理由」「修正案」の形で報告してください。
```

- 上の例では、`tools` を読み取り用に絞り、レビュー中にコードを変更できないようにしています。
- サブエージェントはそれまでの会話を知りません。必要な情報は依頼文に含めます。
- すぐ終わる修正や、相談しながら進める作業には向きません。

### 何を実行させて、何を実行させないか

判断の基準は、**元に戻せるか**と**影響が自分のPCの外へ及ぶか**です。以下はこのプロジェクトでの推奨方針で、まだ設定ファイルにはしていません。

| 区分         | 操作                                             | 理由                                    |
| ------------ | ------------------------------------------------ | --------------------------------------- |
| 任せる       | コードの検索・読み取り、`git status`、`git diff` | 何も変更しない                          |
| 任せる       | `npm run build`、`npx tsc --noEmit`              | 作り直せるファイルしか変わらない        |
| 確認してから | `npm install` によるパッケージの追加             | 外部のコードを取り込む                  |
| 確認してから | `git commit`、`git push`                         | 履歴に残り、`push` は他の人にも影響する |
| 確認してから | TypeORMのEntityの変更、書き込みを伴うAPIの実行   | DBのスキーマやデータが変わる            |
| 実行させない | `git push --force`                               | 他の人の履歴を消すおそれがある          |
| 実行させない | `.env` などの秘密情報の読み取り                  | 情報漏えいにつながる                    |
| 実行させない | `trello-clone.sqlite` の直接編集・削除           | データが壊れる、または失われる          |

この方針を設定にする場合の `.claude/settings.json` の例です。

```json
{
  "permissions": {
    "allow": [
      "Bash(npm run build)",
      "Bash(npx tsc --noEmit)",
      "Bash(git status)",
      "Bash(git diff *)"
    ],
    "ask": [
      "Bash(npm install *)",
      "Bash(git commit *)",
      "Bash(git push *)",
      "Edit(src/infrastructure/typeorm/entities/**)"
    ],
    "deny": [
      "Bash(git push --force *)",
      "Read(./.env)",
      "Read(./.env.*)",
      "Edit(./trello-clone.sqlite)"
    ]
  }
}
```

- `deny` → `ask` → `allow` の順に判定され、最初に一致したものが使われます。
- `Bash(...)` はコマンドの文字列で判定します。`git push origin main --force` のように書き方が変わると、上の `deny` には一致しません。設定を過信せず、実行前の確認画面でも内容を確かめてください。
- `Read` / `Edit` の禁止も、あらゆるコマンド経由の読み書きを防げるわけではありません。秘密情報はリポジトリに置かないことが基本です。

**Claudeが書いたコードも、最後は人が確認します。** 差分を読み、型チェックと動作確認をしてから取り込んでください。

### 公式ドキュメント

- [CLAUDE.mdとルール](https://code.claude.com/docs/en/memory)
- [スキル](https://code.claude.com/docs/en/skills)
- [サブエージェント](https://code.claude.com/docs/en/sub-agents)
- [権限](https://code.claude.com/docs/en/permissions)
- [フック](https://code.claude.com/docs/en/hooks-guide)

## 開発時の注意点

- **リポジトリのルートで起動する**: DBファイルの場所は、コマンドを実行した場所が基準です。別の場所で起動すると、そこに空のDBが新しく作られます。
- **DBの差分に気をつける**: `trello-clone.sqlite` はGit管理下にあります。動作確認で変わっただけなら、コミットに含めないようにします。
- **Entityの変更はDBに直接反映される**: `synchronize: true` のため、次回起動時にテーブルが自動で変わります。内容によってはデータが失われるので、先にDBファイルをコピーしておくと安全です。
- **importには `.ts` を付ける**: 相対パスのimportは `"./card.ts"` のように書きます。型だけをimportするときは `import type` を使います。
- **認証はない**: 誰でもすべての操作ができ、CORSもすべて許可しています。このままインターネットに公開しないでください。

## 困ったときは

| 症状                              | 原因と対処                                                                                                            |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `EADDRINUSE` と表示される         | ポート8888が使用中です。`lsof -i :8888` で確認し、先に起動したサーバーを止めます                                      |
| 登録したはずのデータがない        | 別のディレクトリで起動していないか確認します                                                                          |
| `POST` や `PUT` で500になる       | `Content-Type: application/json` ヘッダーと、必須項目の有無を確認します。詳しいエラーはサーバー側のターミナルに出ます |
| `Cannot find module` と表示される | `npm install` を実行したか、importのパスと `.ts` 拡張子が正しいかを確認します                                         |
