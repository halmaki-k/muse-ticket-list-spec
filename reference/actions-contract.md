# サーバーアクション契約一覧

チケット一覧スペースが公開するサーバーアクションの契約を定義する。
クライアント（アプリ画面）とチャット側エージェントは、この契約を通じて
のみチケット一覧を操作する。型表記は TypeScript 風の擬似表記。

共通の型：

```ts
interface Ticket {
  id: number;
  eventName: string;
  startsAt: string;            // ISO日時
  venue: string;
  site: string;                // 予約サイト名
  amountYen: number | null;    // メールに無い場合は null
  seat: string | null;
  orderNumber: string | null;
  note: string | null;
  pageUrl: string | null;
  gmailMessageId: string | null;
  mailUrl: string | null;      // モバイルWeb UI形式（SPEC §5）
  timetableManual: string | null;
  timetableAuto: string | null;
  timetableSourceUrl: string | null;
  timetableStatus: string | null;
}
```

---

## チケットの取得・登録

| アクション | 入力 | 出力 | 挙動・注意 |
| --- | --- | --- | --- |
| `listtickets` | `{ scope: "upcoming" \| "finished", limit?: 10 \| 30 \| 50 \| 100, year?: number }` | `{ tickets: Ticket[], total: number }` | upcoming は公演が近い順、finished は直近に終わった順。finished は limit（初期値30）または year で絞る。**「全部」取得は用意しない**（SPEC §6）。 |
| `addticket` | チケット項目一式（eventName / startsAt / venue / site / amountYen / seat / orderNumber / note / pageUrl / gmailMessageId / mailUrl） | `{ created: boolean, id: number }` | 1件登録する。**重複判定**：予約サイト＋公演名（空白をすべて除去して比較）＋開始日時、または注文番号一致の場合は新規作成せず `created: false` と既存 id を返す。空の注文番号は一致扱いしない（SPEC §4.3）。 |
| `importtickets` | `{ tickets: チケット項目の配列 }` | `{ added: number, skipped: number }` | 一括登録。各要素に addticket と同じ重複判定を適用し、重複は skipped として数える。既存チケットを上書きしない。定期ジョブの取り込みはこのアクションを使う。 |
| `setTicketMailSource` | `{ ticketId: number, gmailMessageId?: string \| null, mailUrl?: string \| null }` | `{ ok: true }` | 既存チケットへ元メール情報を後から登録・解除する。mailUrl はモバイルWeb UI形式 `https://mail.google.com/mail/mu/mp/<mp-id>/#cv/all/<メッセージID>` にする（SPEC §5）。 |
| `deleteticket` | `{ ticketId: number }` | `{ ok: true }` | 1件削除する。重複の後始末など、明示的な指示がある場合のみ使う。通常運用では削除しない。 |

## タイテ

| アクション | 入力 | 出力 | 挙動・注意 |
| --- | --- | --- | --- |
| `requesttimetablefetch` | `{ ticketId: number }` | `{ requestId: number }` | タイテ自動取り込みを非同期に起動する。取り込み担当はイベントページ本文に加え**カルーセル画像の1〜2枚目まで**を開いて画像内の文字を読む（3枚目以降は読まない）。見つかれば原文と出典URLを保存し、無ければ「見つかりませんでした」と状態を記録する（SPEC §9.1）。完了まで数十秒〜1分以上かかる場合がある。 |
| `settimetablemanual` | `{ ticketId: number, text: string \| null }` | `{ ok: true }` | 手動タイテを登録・解除する。手動タイテは自動タイテより優先表示される。 |
| `getfetchrequest` | `{ requestId: number }` | `{ status: string, result: string \| null }` | 取り込みリクエストの状態確認。 |

## 会場・保存した場所

| アクション | 入力 | 出力 | 挙動・注意 |
| --- | --- | --- | --- |
| `listvenues` / `upsertvenue` | `{ name, drinkFeeYen?, nearestStation?, travelMinutesFromHome? }` | `{ venues: Venue[] }` / `{ ok: true }` | 会場マスタ（SPEC §2.2）。**手動登録が自動取得より優先**され、自動取得で手動値を上書きしない。ドリンク代不明は null のまま「未確認」表示。 |
| `listsavedplaces` / `addsavedplace` / `deletesavedplace` | `{ spotName, nearestStation, minutesToStation }` 等 | `{ places: SavedPlace[] }` 等 | 保存した場所は「スポット名・最寄駅・移動時間」の3つ組。同一スポットに複数駅の登録可（SPEC §2.3）。 |

## お気に入り

| アクション | 入力 | 出力 | 挙動・注意 |
| --- | --- | --- | --- |
| `listFavoriteIdols` | なし | `{ favorites: { name: string, normalizedName: string }[] }` | 現在のお気に入り一覧。アシスタントが記憶・Feed同期に使う。 |
| `toggleFavoriteIdol` | `{ name: string }` | `{ favorites: [...] }` | 登録／解除を切り替える。照合は記号・空白を除去した正規化名で行い、表記揺れで別登録にならない（SPEC §11）。変更のたびに変更履歴を記録し、AI／Feed同期タスクを即時起動する。同期完了が確認できない場合は履歴の syncStatus を pending のまま残し、正直に扱う。 |

## 移動時間

| アクション | 入力 | 出力 | 挙動・注意 |
| --- | --- | --- | --- |
| `requesttravelplan` | `{ ticketId: number, origin: 保存した場所 \| 現在地 \| 場所入力, targetTime: string }` | `{ requestId: number }` | 移動時間検索を非同期に起動する。targetTime のデフォルトは開演10分前で、タイテの出演時間も指定できる。結果は区間明細（出発駅・時刻 → 路線 → 到着駅・時刻、乗換／直通、徒歩区間込み合計）としてチケットに保存される（SPEC §8）。日本国内の電車区間は Google Routes TRANSIT が使えないため、ジョルダン公式等の経路検索手段に接続すること。 |
