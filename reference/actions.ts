/**
 * actions.ts — 参考コンポーネント用の型スタブ
 *
 * 実装先のスペースが公開するサーバーアクションへの依存を、この1ファイルに
 * 集約するための見本。各アクションの契約（入力・出力・挙動）は
 * actions-contract.md が正であり、このファイルは型の置き場所にすぎない。
 *
 * ASSISTANT_NAME は画面内のアシスタント表記の単一参照（SPEC.md §13）。
 * GMAIL_MP_ID は元メールリンク用（SPEC.md §5）。どちらも実装環境の値に
 * 置き換えること。
 */

export const ASSISTANT_NAME = "{{ASSISTANT_NAME}}";

/**
 * GmailモバイルWeb UIの <mp-id>。利用者ごとに異なる。
 * スマホのブラウザでGmailを開き、任意のメールを開いたときのURL
 * /mail/mu/mp/<mp-id>/#cv/... から取得して設定する。
 */
export const GMAIL_MP_ID = "{{GMAIL_MP_ID}}";

/** 元メールリンク（モバイルWeb UI形式）。SPEC.md §5 参照。 */
export function gmailMessageUrl(gmailMessageId: string): string {
  return `https://mail.google.com/mail/mu/mp/${GMAIL_MP_ID}/#cv/all/${gmailMessageId}`;
}

export interface Ticket {
  id: number;
  eventName: string;
  startsAt: string; // ISO日時
  venue: string;
  site: string;
  amountYen: number | null;
  seat: string | null;
  orderNumber: string | null;
  note: string | null;
  pageUrl: string | null;
  gmailMessageId: string | null;
  mailUrl: string | null;
  timetableManual: string | null;
  timetableAuto: string | null;
  timetableSourceUrl: string | null;
  timetableStatus: string | null;
}

export interface Venue {
  name: string;
  drinkFeeYen: number | null; // null は「未確認」表示。推測しない
  nearestStation: string | null;
  travelMinutesFromHome: number | null;
}

export interface SavedPlace {
  id: number;
  spotName: string;
  nearestStation: string;
  minutesToStation: number;
}

export interface FavoriteIdol {
  name: string;
  normalizedName: string;
}

/** お気に入り照合用の正規化：空白と記号を除去する（SPEC.md §11）。 */
export function normalizeIdolName(name: string): string {
  return name.replace(/[\s　]/g, "").replace(/[^\p{L}\p{N}]/gu, "");
}

/**
 * サーバーアクションの呼び出し口。実装ではスペースのアクション基盤
 * （invoke 相当）に接続する。ここでは型のみを宣言する。
 */
export interface Actions {
  listTickets(args: {
    scope: "upcoming" | "finished";
    limit?: 10 | 30 | 50 | 100;
    year?: number;
  }): Promise<{ tickets: Ticket[]; total: number }>;
  importtickets(args: { tickets: Partial<Ticket>[] }): Promise<{
    added: number;
    skipped: number;
  }>;
  setTicketMailSource(args: {
    ticketId: number;
    gmailMessageId?: string | null;
    mailUrl?: string | null;
  }): Promise<{ ok: true }>;
  requesttimetablefetch(args: { ticketId: number }): Promise<{
    requestId: number;
  }>;
  listFavoriteIdols(): Promise<{ favorites: FavoriteIdol[] }>;
  toggleFavoriteIdol(args: { name: string }): Promise<{
    favorites: FavoriteIdol[];
  }>;
}
