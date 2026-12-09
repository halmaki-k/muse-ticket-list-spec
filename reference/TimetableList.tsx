/**
 * TimetableList.tsx — タイテ共通リスト（参考実装）
 *
 * 詳細モーダルとタイテ専用モーダルで共通に使う（SPEC.md §9.2）。
 * 要点：
 * - アイドル名を軸に、左右フリック／ボタンで「ステージ」と「物販」を
 *   切り替える。ラベルに「側」は付けない（場所指定と誤解されるため）
 * - ブースは専用項目としてチップ表示する。「A」「B」を組として並べない
 * - 終演後物販は時刻なしでも落とさず「終演後物販／時間未定」で出す
 * - お気に入り♡はステージ・物販どちらの行からでも切り替えられ、
 *   行全体が淡く色付く（時間順は変えない）
 * - NOW行だけ背景グライコ。NEXTに枠線強調は付けない（SPEC §10.2）
 * - 終了した組は薄く。ただし特典会が続く組は薄くしない
 *
 * 入力はパース済みの行モデルを想定する。原文タイテのパーサー自体は
 * 主催ごとの形式差が大きいため、この参考実装には含めない。
 */

import { useRef, useState } from "react";
import { NowEqualizerBackground } from "./NowEqualizerBackground";
import { normalizeIdolName } from "./actions";

export type RowState = "past" | "now" | "next" | "upcoming";

export interface TimetableRow {
  idolName: string;
  stageTime: string; // 例 "18:25–18:45"
  merchLabel: string; // 例 "並行特典会" / "終演後物販"
  merchTime: string | null; // 終演後で時刻なしなら null → 「時間未定」
  booth: string | null; // 例 "A" → チップ「ブースA」
  stageState: RowState;
  merchState: RowState;
  merchStillGoing: boolean; // ステージ終了後も特典会が続く
}

interface Props {
  rows: TimetableRow[];
  dark: boolean;
  favoriteNames: string[]; // 正規化済みお気に入り名
  onToggleFavorite: (idolName: string) => void;
}

export function TimetableList({
  rows,
  dark,
  favoriteNames,
  onToggleFavorite,
}: Props) {
  const [side, setSide] = useState<"stage" | "merch">("stage");
  const touchX = useRef<number | null>(null);

  const onTouchStart = (e: React.TouchEvent) => {
    touchX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    if (dx < -48) setSide("merch");
    if (dx > 48) setSide("stage");
    touchX.current = null;
  };

  return (
    <div onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      {/* タブ：「側」は付けない */}
      <div className="mb-2 flex gap-2">
        {(["stage", "merch"] as const).map((s) => (
          <button
            key={s}
            onClick={() => setSide(s)}
            className={
              side === s
                ? "rounded-full bg-fuchsia-600 px-4 py-1 text-sm font-bold text-white"
                : "rounded-full bg-black/5 px-4 py-1 text-sm dark:bg-white/10"
            }
          >
            {s === "stage" ? "ステージ" : "物販"}
          </button>
        ))}
      </div>

      <ul className="space-y-2">
        {rows.map((row) => {
          const state = side === "stage" ? row.stageState : row.merchState;
          const isNow = state === "now";
          const isPast =
            state === "past" && !(side === "stage" && row.merchStillGoing);
          const isFavorite = favoriteNames.includes(
            normalizeIdolName(row.idolName),
          );

          return (
            <li
              key={row.idolName}
              className={[
                "relative overflow-hidden rounded-xl border px-3.5 py-3",
                dark ? "border-white/10" : "border-black/[0.07]",
                // お気に入りは行全体を淡く色付け（時間順は不変）
                isFavorite && !isNow
                  ? dark
                    ? "bg-fuchsia-500/10"
                    : "bg-fuchsia-500/[0.07]"
                  : "",
                isPast ? "opacity-45" : "",
                // NEXTに枠線強調は付けない（SPEC §10.2）
              ].join(" ")}
            >
              {isNow && <NowEqualizerBackground dark={dark} />}
              <div className="relative z-[1] flex items-center gap-2">
                <div className="min-w-0 flex-1">
                  <div
                    className={
                      dark ? "text-xs text-white/60" : "text-xs text-black/45"
                    }
                  >
                    {side === "stage" ? (
                      row.stageTime
                    ) : (
                      <>
                        {row.merchLabel}{" "}
                        {row.merchTime ?? "時間未定"}
                        {row.booth && (
                          <span className="ml-2 rounded px-1.5 py-0.5 text-[11px] font-bold text-white bg-fuchsia-600">
                            ブース{row.booth}
                          </span>
                        )}
                      </>
                    )}
                  </div>
                  <div className="truncate text-base font-semibold">
                    {row.idolName}
                    {isNow && (
                      <span className="ml-2 rounded-full border border-pink-500/50 bg-pink-500/10 px-2 py-px text-[11px] font-bold tracking-wider text-pink-600 dark:text-pink-300">
                        NOW
                      </span>
                    )}
                    {state === "next" && (
                      <span className="ml-2 text-[11px] font-bold tracking-wider opacity-60">
                        NEXT
                      </span>
                    )}
                  </div>
                </div>
                <button
                  aria-label={`${row.idolName}をお気に入り${
                    isFavorite ? "解除" : "登録"
                  }`}
                  onClick={() => onToggleFavorite(row.idolName)}
                  className={
                    isFavorite
                      ? "text-xl leading-none text-pink-500"
                      : "text-xl leading-none opacity-30"
                  }
                >
                  {isFavorite ? "♥" : "♡"}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
