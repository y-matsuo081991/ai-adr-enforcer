---
title: "ADR 014: Gemini クライアントを Gemini Developer API に固定する（vertexai: false を明示）"
description: "@google/genai は vertexai オプションを省略すると、実行環境の GOOGLE_GENAI_USE_VERTEXAI / GOOGLE_GENAI_USE_ENTERPRISE が true のとき Vertex AI へ切り替わる。本 Action は Gemini API キーだけで認証する設計のため、クライアント生成を1か所にまとめ、vertexai: false を明示する決定の記録。"
status: "Accepted"
date: "2026-12-05"
---

# ADR 014: Gemini クライアントを Gemini Developer API に固定する（vertexai: false を明示）

* **ステータス:** Accepted
* **日付:** 2026-12-05

## 1. 背景と目的 (Context & Objective)

1. `LlmJudge` と `AdrRouter` は、それぞれ `new GoogleGenAI({ apiKey })` でクライアントを作っていた（v1.1.8 時点）。
2. `@google/genai` は `vertexai` オプションが省略されると、環境変数 `GOOGLE_GENAI_USE_VERTEXAI` / `GOOGLE_GENAI_USE_ENTERPRISE` を読み、`true` なら Vertex AI を使う。v1.1.8 の `dist/index.js` に同梱された SDK にも、この環境変数を読む処理がある。
3. 本 Action は入力 `gemini_api_key`（Gemini API キー）だけで認証する。導入先のワークフローやランナーにこれらの環境変数が入ると、意図しない製品（Vertex AI）への接続・課金や、認証エラーによる Fail-Open / Fail-Closed の誤作動が起きうる。

現時点で、導入先のワークフローにこれらの環境変数は設定されておらず、実害は確認されていない。本 ADR は予防策である。

## 2. 決定事項 (Decision)

1. クライアント生成を `src/utils/genaiClient.ts` の `createGenAIClient(apiKey)` に一本化し、`new GoogleGenAI({ apiKey, vertexai: false })` を返す。明示したオプションは環境変数より優先される。
2. `LlmJudge` と `AdrRouter` はこの関数経由でクライアントを作る。`src/` で `new GoogleGenAI(...)` を直接書くのは `genaiClient.ts` だけとする。
3. テスト（`src/__tests__/genaiClient.test.ts`）で、環境変数を `true` にした状態でも `vertexai: false` が渡ることと、`LlmJudge` / `AdrRouter` がこの関数経由で作られることを確認する。

## 3. 結果 (Consequences)

* **[Good]** 実行環境の環境変数によって、接続先の製品が黙って切り替わることがなくなる。
* **[Good]** クライアント生成が1か所になり、今後オプションを足すときの変更箇所が1つになる。
* **[Bad]** 将来、本 Action を Vertex AI で動かしたくなった場合は、本 ADR を置き換えて入力（例: `use_vertexai`）を新設する必要がある。
