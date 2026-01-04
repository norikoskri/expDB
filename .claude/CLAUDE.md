# Claude Code 開発ガイド

このファイルはClaude Code（AI）向けの開発指示書です。

---

## 現在の開発状況

### Phase 0: クラウドベースのデータ管理 - 実装完了

| タスク | 状態 |
|--------|------|
| Supabaseプロジェクト作成 | 完了 |
| experiencesテーブル作成 | 完了 |
| lib/storage/supabase.ts作成 | 完了 |
| サービス層を非同期対応に更新 | 完了 |
| 環境変数設定（ローカル） | 完了 |

### 次のステップ

#### 1. Supabaseにテストデータを追加
```sql
INSERT INTO experiences (title, content, tags, view_count, use_count)
VALUES
  (
    '30代未経験からエンジニアに転職した話',
    '私は30代で未経験からエンジニアに転職しました。最初はプログラミングスクールに3ヶ月通い、その後ポートフォリオを作成して転職活動を行いました。',
    ARRAY['転職', 'エンジニア', '未経験', '30代'],
    0, 0
  ),
  (
    '英語学習を習慣化できた方法',
    'TOEICスコアが300点から800点まで上がった私の学習法を紹介します。毎朝30分の英語学習を習慣化することがポイントでした。',
    ARRAY['英語', '学習', 'TOEIC', '習慣'],
    0, 0
  ),
  (
    '上司との人間関係で悩んだ時の対処法',
    '新しい職場で上司との関係に悩んでいました。コミュニケーションの取り方を工夫し、定期的な1on1を提案することで関係が改善しました。',
    ARRAY['上司', '人間関係', '職場', 'コミュニケーション'],
    0, 0
  );
```

#### 2. Vercel環境変数を設定
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

#### 3. 動作確認
- 複数ブラウザで同じ体験談が表示されることを確認

---

## Supabase設定情報

| 項目 | 値 |
|------|-----|
| Project ID | udvtumypnczotzhrztsp |
| URL | https://udvtumypnczotzhrztsp.supabase.co |

---

## 開発ログ

| 日付 | 内容 |
|------|------|
| 初期 | 悩み具体化チャット、体験談検索、AI相談機能を実装 |
| Vercel | GitHubリポジトリ作成、デプロイ設定 |
| 2026-01-04 | Phase 0（Supabase統合）実装完了 |

---

## つまずきポイント

| 問題 | 解決方法 |
|------|----------|
| Vercel 404エラー | Root Directoryを`Desktop/template`に設定 |
| Framework Presetエラー | 「Next.js」に変更 |
| 検索がサーバーサイドで動かない | クライアントサイドで検索を実行 |

---

## 開発時の注意事項

1. **Supabase優先**: データ取得はSupabaseを優先、フォールバックとしてlocalStorage
2. **セキュリティ**: 環境変数は`.env.local`を使用
3. **型安全**: TypeScriptの型定義を活用
4. **レスポンシブ**: PC・タブレット・スマホ対応

---

## 関連ドキュメント

- [README.md](../README.md) - プロジェクト概要（公開用）
- [docs/future-improvements.md](../docs/future-improvements.md) - 将来の改善計画（Phase 1-3）
