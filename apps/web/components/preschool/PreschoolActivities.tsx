"use client";

import { useEffect, useMemo, useState } from "react";
import { ColoringIllustration, CountingIcon, ShapeSvg } from "@/components/art/OriginalIllustrations";
import { chime, pop, speak } from "@/lib/audio";
import {
  buildWordHuntGrid,
  COLOR_SORT_ITEMS,
  COUNT_MATCH_PUZZLES,
  CUT_PLACE_BOARDS,
  PRESCHOOL_COLORING_TEMPLATES,
  PRESCHOOL_COLORS_DATA,
  WORD_HUNT_BANKS,
  WORD_HUNT_CARDS,
  WORD_HUNT_THEMES,
  type CutPlacePiece,
  type CutPlaceTheme,
  type PreschoolColoringId,
  type PreschoolShapeId,
  type PreschoolWordHuntTheme,
} from "@/lib/preschoolData";
import {
  isPreschoolRtl,
  LPreschool,
  preschoolScriptClass,
  tPreschool,
  type PreschoolLang,
} from "@/lib/preschoolI18n";
import { useSettings } from "@/store";

export function PreschoolShapeSvg({
  shape,
  color = "#4DA8DA",
  size = 64,
  outlineOnly = false,
  className = "",
}: {
  shape: PreschoolShapeId;
  color?: string;
  size?: number;
  outlineOnly?: boolean;
  className?: string;
}) {
  if (
    shape === "circle" ||
    shape === "square" ||
    shape === "triangle" ||
    shape === "star" ||
    shape === "heart"
  ) {
    return (
      <ShapeSvg
        shape={shape}
        color={color}
        size={size}
        outlineOnly={outlineOnly}
        className={className}
      />
    );
  }

  const fill = outlineOnly ? "#FFFFFF" : color;
  const stroke = outlineOnly ? "#9CA3AF" : "#2B2B2B";
  const dash = outlineOnly ? "5 4" : undefined;
  const props = {
    xmlns: "http://www.w3.org/2000/svg",
    viewBox: "0 0 80 80",
    width: size,
    height: size,
    className,
    "aria-hidden": true as const,
  };

  if (shape === "oval") {
    return (
      <svg {...props}>
        <ellipse
          cx="40"
          cy="40"
          rx="30"
          ry="20"
          fill={fill}
          stroke={stroke}
          strokeWidth="3.5"
          strokeDasharray={dash}
        />
      </svg>
    );
  }
  if (shape === "rectangle") {
    return (
      <svg {...props}>
        <rect
          x="10"
          y="20"
          width="60"
          height="40"
          rx="6"
          fill={fill}
          stroke={stroke}
          strokeWidth="3.5"
          strokeDasharray={dash}
        />
      </svg>
    );
  }
  // diamond
  return (
    <svg {...props}>
      <polygon
        points="40,10 66,40 40,70 14,40"
        fill={fill}
        stroke={stroke}
        strokeWidth="3.5"
        strokeLinejoin="round"
        strokeDasharray={dash}
      />
    </svg>
  );
}

function CutPlaceAnimalSvg({
  kind,
  size = 56,
  ghost = false,
}: {
  kind: "cat" | "fish" | "bird" | "duck";
  size?: number;
  ghost?: boolean;
}) {
  const stroke = ghost ? "#9CA3AF" : "#2B2B2B";
  const dash = ghost ? "4 3" : undefined;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      width={size}
      height={size}
      aria-hidden="true"
    >
      {kind === "cat" && (
        <g>
          <polygon
            points="14,22 20,8 28,20"
            fill={ghost ? "#F9FAFB" : "#F4A261"}
            stroke={stroke}
            strokeWidth="2.5"
            strokeDasharray={dash}
            strokeLinejoin="round"
          />
          <polygon
            points="50,22 44,8 36,20"
            fill={ghost ? "#F9FAFB" : "#F4A261"}
            stroke={stroke}
            strokeWidth="2.5"
            strokeDasharray={dash}
            strokeLinejoin="round"
          />
          <circle
            cx="32"
            cy="36"
            r="19"
            fill={ghost ? "#F9FAFB" : "#F9E5C9"}
            stroke={stroke}
            strokeWidth="2.5"
            strokeDasharray={dash}
          />
          {!ghost && (
            <>
              <circle cx="25" cy="33" r="2.5" fill="#2B2B2B" />
              <circle cx="39" cy="33" r="2.5" fill="#2B2B2B" />
              <polygon points="32,38 29,41 35,41" fill="#E76F51" />
            </>
          )}
        </g>
      )}
      {kind === "fish" && (
        <g>
          <polygon
            points="18,32 6,20 6,44"
            fill={ghost ? "#F9FAFB" : "#F4A261"}
            stroke={stroke}
            strokeWidth="2.5"
            strokeDasharray={dash}
            strokeLinejoin="round"
          />
          <path
            d="M18 32 C26 16 48 16 56 32 C48 48 26 48 18 32 Z"
            fill={ghost ? "#F9FAFB" : "#4DA8DA"}
            stroke={stroke}
            strokeWidth="2.5"
            strokeDasharray={dash}
          />
          {!ghost && <circle cx="46" cy="29" r="2.8" fill="#2B2B2B" />}
        </g>
      )}
      {kind === "bird" && (
        <g>
          <circle
            cx="30"
            cy="36"
            r="16"
            fill={ghost ? "#F9FAFB" : "#7FA99B"}
            stroke={stroke}
            strokeWidth="2.5"
            strokeDasharray={dash}
          />
          <circle
            cx="42"
            cy="22"
            r="10"
            fill={ghost ? "#F9FAFB" : "#7FA99B"}
            stroke={stroke}
            strokeWidth="2.5"
            strokeDasharray={dash}
          />
          <polygon
            points="51,21 60,24 51,27"
            fill={ghost ? "#F9FAFB" : "#F4C430"}
            stroke={stroke}
            strokeWidth="2"
            strokeDasharray={dash}
            strokeLinejoin="round"
          />
          {!ghost && <circle cx="44" cy="20" r="2" fill="#2B2B2B" />}
        </g>
      )}
      {kind === "duck" && (
        <g>
          <ellipse
            cx="28"
            cy="40"
            rx="18"
            ry="13"
            fill={ghost ? "#F9FAFB" : "#F4C430"}
            stroke={stroke}
            strokeWidth="2.5"
            strokeDasharray={dash}
          />
          <circle
            cx="42"
            cy="24"
            r="10"
            fill={ghost ? "#F9FAFB" : "#F4C430"}
            stroke={stroke}
            strokeWidth="2.5"
            strokeDasharray={dash}
          />
          <ellipse
            cx="53"
            cy="26"
            rx="6"
            ry="3.5"
            fill={ghost ? "#F9FAFB" : "#F77F00"}
            stroke={stroke}
            strokeWidth="2"
            strokeDasharray={dash}
          />
          {!ghost && <circle cx="44" cy="21" r="2" fill="#2B2B2B" />}
        </g>
      )}
    </svg>
  );
}

// ---------- 1. COUNT & MATCH ACTIVITY ----------

export function CountMatchActivity({
  lang,
  onStar,
}: {
  lang: PreschoolLang;
  onStar?: (activityId: string) => void;
}) {
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const [status, setStatus] = useState<"idle" | "correct" | "retry">("idle");
  const sound = useSettings((s) => s.sound);

  const puzzle = COUNT_MATCH_PUZZLES[puzzleIdx % COUNT_MATCH_PUZZLES.length];
  const promptText = tPreschool("countMatchPrompt", lang);

  const handlePick = (num: number) => {
    if (num === puzzle.count) {
      setStatus("correct");
      if (sound) chime(true);
      speak(String(puzzle.count), lang);
      onStar?.(puzzle.id);
    } else {
      setStatus("retry");
      if (sound) chime(false);
    }
  };

  const handleNext = () => {
    setPuzzleIdx((i) => (i + 1) % COUNT_MATCH_PUZZLES.length);
    setStatus("idle");
  };

  return (
    <div className="card space-y-5 max-w-2xl">
      <div className="flex items-center justify-between gap-3">
        <h2 className={`text-lg font-bold text-text ${preschoolScriptClass(promptText)}`}>
          {promptText}
        </h2>
        <span className="text-xs font-semibold text-muted shrink-0">
          {(puzzleIdx % COUNT_MATCH_PUZZLES.length) + 1} / {COUNT_MATCH_PUZZLES.length}
        </span>
      </div>

      <div
        aria-label={`${puzzle.count} ${puzzle.icon}`}
        className="flex flex-wrap items-center justify-center gap-4 bg-bg rounded-3xl p-6 min-h-[120px]"
      >
        {Array.from({ length: puzzle.count }, (_, idx) => (
          <div
            key={idx}
            className="w-14 h-14 rounded-2xl bg-surface shadow-sm ring-1 ring-text/10 flex items-center justify-center"
          >
            <CountingIcon type={puzzle.icon} size={34} />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {puzzle.choices.map((choice) => (
          <button
            key={choice}
            type="button"
            onClick={() => handlePick(choice)}
            className={`min-h-[56px] rounded-2xl text-2xl font-extrabold transition duration-gentle active:scale-95 ${
              status === "correct" && choice === puzzle.count
                ? "bg-primary text-white shadow-md"
                : "bg-surface text-text ring-1 ring-text/15 hover:bg-bg"
            }`}
          >
            {choice}
          </button>
        ))}
      </div>

      {status === "retry" && (
        <p
          role="status"
          className={`text-sm font-medium text-[#B36A2E] bg-[#FFF5E8] rounded-2xl px-4 py-2.5 ${preschoolScriptClass(tPreschool("tryAgain", lang))}`}
        >
          {tPreschool("tryAgain", lang)}
        </p>
      )}

      {status === "correct" && (
        <div role="status" className="flex flex-wrap items-center justify-between gap-3 bg-[#E8F3EE] rounded-2xl px-4 py-3">
          <p className={`text-sm font-bold text-primary-dark ${preschoolScriptClass(tPreschool("greatJob", lang))}`}>
            🎉 {tPreschool("greatJob", lang)} ({puzzle.count})
          </p>
          <button
            type="button"
            onClick={handleNext}
            className="btn-primary min-h-[48px] px-5 text-sm"
          >
            {tPreschool("next", lang)} →
          </button>
        </div>
      )}
    </div>
  );
}

// ---------- 2. COLOR SORT GAME ----------

export function ColorSortActivity({
  lang,
  onStar,
}: {
  lang: PreschoolLang;
  onStar?: (activityId: string) => void;
}) {
  const [itemIdx, setItemIdx] = useState(0);
  const [status, setStatus] = useState<"idle" | "correct" | "retry">("idle");
  const sound = useSettings((s) => s.sound);

  const item = COLOR_SORT_ITEMS[itemIdx % COLOR_SORT_ITEMS.length];
  const targetColor = PRESCHOOL_COLORS_DATA.find((c) => c.id === item.colorId) ?? PRESCHOOL_COLORS_DATA[0];
  const decoyColor = PRESCHOOL_COLORS_DATA.find((c) => c.id === item.decoyColorId) ?? PRESCHOOL_COLORS_DATA[1];

  const baskets = itemIdx % 2 === 0 ? [targetColor, decoyColor] : [decoyColor, targetColor];
  const itemLabel = LPreschool(item.label, lang);
  const promptText = tPreschool("colorSortPrompt", lang);

  const handleBasketPick = (pickedId: string) => {
    if (pickedId === item.colorId) {
      setStatus("correct");
      if (sound) chime(true);
      speak(`${itemLabel}, ${LPreschool(targetColor.name, lang)}`, lang);
      onStar?.(item.id);
    } else {
      setStatus("retry");
      if (sound) chime(false);
    }
  };

  const handleNext = () => {
    setItemIdx((i) => (i + 1) % COLOR_SORT_ITEMS.length);
    setStatus("idle");
  };

  return (
    <div className="card space-y-5 max-w-2xl">
      <div className="flex items-center justify-between gap-3">
        <h2 className={`text-lg font-bold text-text ${preschoolScriptClass(promptText)}`}>
          {promptText}
        </h2>
        <span className="text-xs font-semibold text-muted shrink-0">
          {(itemIdx % COLOR_SORT_ITEMS.length) + 1} / {COLOR_SORT_ITEMS.length}
        </span>
      </div>

      <div className="flex flex-col items-center justify-center gap-2 bg-bg rounded-3xl p-6">
        <span className="text-6xl" aria-hidden>
          {item.emoji}
        </span>
        <p className={`text-xl font-extrabold text-text ${preschoolScriptClass(itemLabel)}`}>
          {itemLabel}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {baskets.map((col) => {
          const colorName = LPreschool(col.name, lang);
          const matched = status === "correct" && col.id === item.colorId;
          return (
            <button
              key={col.id}
              type="button"
              onClick={() => handleBasketPick(col.id)}
              className={`min-h-[72px] rounded-3xl p-4 flex items-center justify-center gap-3 transition duration-gentle active:scale-95 ${
                matched
                  ? "ring-4 ring-primary bg-[#E8F3EE]"
                  : "bg-surface ring-2 ring-text/10 hover:bg-bg"
              }`}
            >
              <span
                className="w-10 h-10 rounded-full shrink-0 ring-2 ring-black/15"
                style={{ backgroundColor: col.hex }}
                aria-hidden
              />
              <span className={`text-lg font-bold text-text ${preschoolScriptClass(colorName)}`}>
                {colorName}
              </span>
            </button>
          );
        })}
      </div>

      {status === "retry" && (
        <p
          role="status"
          className={`text-sm font-medium text-[#B36A2E] bg-[#FFF5E8] rounded-2xl px-4 py-2.5 ${preschoolScriptClass(tPreschool("tryAgain", lang))}`}
        >
          {tPreschool("tryAgain", lang)}
        </p>
      )}

      {status === "correct" && (
        <div role="status" className="flex flex-wrap items-center justify-between gap-3 bg-[#E8F3EE] rounded-2xl px-4 py-3">
          <p className={`text-sm font-bold text-primary-dark ${preschoolScriptClass(tPreschool("greatJob", lang))}`}>
            🌟 {tPreschool("greatJob", lang)} · {LPreschool(targetColor.name, lang)}
          </p>
          <button
            type="button"
            onClick={handleNext}
            className="btn-primary min-h-[48px] px-5 text-sm"
          >
            {tPreschool("next", lang)} →
          </button>
        </div>
      )}
    </div>
  );
}

// ---------- 3. TAP TO COLOR ACTIVITY ----------

export function TapToColorActivity({
  lang,
  activeId,
  onSelectTemplate,
  onStar,
}: {
  lang: PreschoolLang;
  activeId?: PreschoolColoringId;
  onSelectTemplate?: (id: PreschoolColoringId) => void;
  onStar?: (activityId: string) => void;
}) {
  const [localTemplateId, setLocalTemplateId] = useState<PreschoolColoringId>("rocket");
  const templateId = activeId ?? localTemplateId;
  const setTemplateId = (id: PreschoolColoringId) => {
    setLocalTemplateId(id);
    onSelectTemplate?.(id);
  };

  const [selectedColor, setSelectedColor] = useState(PRESCHOOL_COLORS_DATA[0].hex);
  const [fillsByTemplate, setFillsByTemplate] = useState<
    Record<string, Record<string, string>>
  >({});
  const sound = useSettings((s) => s.sound);

  const activeMeta =
    PRESCHOOL_COLORING_TEMPLATES.find((t) => t.id === templateId) ??
    PRESCHOOL_COLORING_TEMPLATES[0];
  const currentFills = fillsByTemplate[templateId] ?? {};

  const handleRegionClick = (region: string) => {
    setFillsByTemplate((prev) => ({
      ...prev,
      [templateId]: {
        ...(prev[templateId] ?? {}),
        [region]: selectedColor,
      },
    }));
    if (sound) pop();
    onStar?.(`color-art-${templateId}`);
  };

  const handleReset = () => {
    setFillsByTemplate((prev) => ({
      ...prev,
      [templateId]: {},
    }));
  };

  return (
    <div className="space-y-4">
      {/* Template Picker */}
      <div className="flex flex-wrap gap-2">
        {PRESCHOOL_COLORING_TEMPLATES.map((tpl) => {
          const active = tpl.id === templateId;
          const title = LPreschool(tpl.title, lang);
          return (
            <button
              key={tpl.id}
              type="button"
              onClick={() => setTemplateId(tpl.id)}
              aria-pressed={active}
              className={`min-h-[48px] px-4 rounded-2xl text-sm font-semibold transition duration-gentle inline-flex items-center gap-2 ${
                active
                  ? "bg-primary text-white shadow-sm"
                  : "bg-surface text-text ring-1 ring-text/10 hover:bg-bg"
              }`}
            >
              <span aria-hidden>{tpl.emoji}</span>
              <span className={preschoolScriptClass(title)}>{title}</span>
            </button>
          );
        })}
      </div>

      <div className="card grid grid-cols-1 md:grid-cols-[1fr_auto] gap-6 items-center">
        <div className="max-w-[340px] w-full mx-auto rounded-3xl bg-white ring-1 ring-text/10 p-3 shadow-sm">
          <ColoringIllustration
            id={templateId}
            regionColors={currentFills}
            onRegionClick={handleRegionClick}
          />
        </div>

        <div className="space-y-4 max-w-sm mx-auto w-full">
          <div className="space-y-1">
            <h2 className={`text-xl font-bold text-text ${preschoolScriptClass(LPreschool(activeMeta.title, lang))}`}>
              {activeMeta.emoji} {LPreschool(activeMeta.title, lang)}
            </h2>
            <p className={`text-sm text-muted ${preschoolScriptClass(LPreschool(activeMeta.prompt, lang))}`}>
              {LPreschool(activeMeta.prompt, lang)}
            </p>
            <p className={`text-xs font-semibold text-primary-dark ${preschoolScriptClass(tPreschool("tapRegion", lang))}`}>
              {tPreschool("tapRegion", lang)}
            </p>
          </div>

          {/* 8-Color Kid Palette */}
          <div className="grid grid-cols-4 gap-2.5">
            {PRESCHOOL_COLORS_DATA.map((col) => {
              const label = LPreschool(col.name, lang);
              const selected = selectedColor === col.hex;
              return (
                <button
                  key={col.id}
                  type="button"
                  aria-label={label}
                  aria-pressed={selected}
                  onClick={() => setSelectedColor(col.hex)}
                  className={`min-h-[48px] rounded-2xl p-2 flex flex-col items-center justify-center gap-1 transition duration-gentle active:scale-95 ${
                    selected
                      ? "ring-4 ring-text/35 bg-bg font-bold"
                      : "ring-1 ring-text/10 bg-surface hover:bg-bg"
                  }`}
                >
                  <span
                    className="w-7 h-7 rounded-full ring-1 ring-black/15"
                    style={{ backgroundColor: col.hex }}
                  />
                  <span className={`text-[11px] text-text truncate max-w-full ${preschoolScriptClass(label)}`}>
                    {label}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="min-h-[48px] px-5 rounded-2xl bg-bg text-text text-sm font-bold ring-1 ring-text/15 hover:bg-text/5 w-full"
          >
            🔄 {tPreschool("reset", lang)}
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------- 4. CUT & PLACE 2x2 PUZZLE ACTIVITY ----------

function renderPieceVisual(piece: CutPlacePiece, ghost = false) {
  if (
    piece.visualKey === "cat" ||
    piece.visualKey === "fish" ||
    piece.visualKey === "bird" ||
    piece.visualKey === "duck"
  ) {
    return <CutPlaceAnimalSvg kind={piece.visualKey} size={62} ghost={ghost} />;
  }
  return (
    <PreschoolShapeSvg
      shape={piece.visualKey}
      color={piece.color}
      size={64}
      outlineOnly={ghost}
    />
  );
}

export function CutPlacePuzzleActivity({
  lang,
  theme: controlledTheme,
  onSelectTheme,
  onStar,
}: {
  lang: PreschoolLang;
  theme?: CutPlaceTheme;
  onSelectTheme?: (theme: CutPlaceTheme) => void;
  onStar?: (activityId: string) => void;
}) {
  const [localTheme, setLocalTheme] = useState<CutPlaceTheme>("shapes");
  const theme = controlledTheme ?? localTheme;

  const [selectedPieceId, setSelectedPieceId] = useState<string | null>(null);
  const [placedIds, setPlacedIds] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<"idle" | "pick-first" | "retry" | "done">("idle");
  const sound = useSettings((s) => s.sound);

  const board = CUT_PLACE_BOARDS.find((b) => b.id === theme) ?? CUT_PLACE_BOARDS[0];
  const trayPieces = board.trayOrder.map((idx) => board.pieces[idx]);
  const allPlaced = placedIds.length === board.pieces.length;

  const switchTheme = (nextTheme: CutPlaceTheme) => {
    setLocalTheme(nextTheme);
    onSelectTheme?.(nextTheme);
    setSelectedPieceId(null);
    setPlacedIds([]);
    setFeedback("idle");
  };

  const handleSlotTap = (slotPiece: CutPlacePiece) => {
    if (placedIds.includes(slotPiece.id)) return;
    if (!selectedPieceId) {
      setFeedback("pick-first");
      return;
    }
    if (selectedPieceId === slotPiece.id) {
      const nextPlaced = [...placedIds, slotPiece.id];
      setPlacedIds(nextPlaced);
      setSelectedPieceId(null);
      if (nextPlaced.length === board.pieces.length) {
        setFeedback("done");
        if (sound) chime(true);
      } else {
        setFeedback("idle");
        if (sound) pop();
      }
      speak(LPreschool(slotPiece.label, lang), lang);
      onStar?.(slotPiece.id);
    } else {
      setFeedback("retry");
      if (sound) chime(false);
    }
  };

  const handleReset = () => {
    setSelectedPieceId(null);
    setPlacedIds([]);
    setFeedback("idle");
  };

  return (
    <div className="space-y-4 max-w-2xl">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {CUT_PLACE_BOARDS.map((b) => {
            const active = b.id === theme;
            const title = LPreschool(b.title, lang);
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => switchTheme(b.id)}
                aria-pressed={active}
                className={`min-h-[48px] px-4 rounded-2xl text-sm font-semibold transition duration-gentle ${
                  active
                    ? "bg-primary text-white shadow-sm"
                    : "bg-surface text-text ring-1 ring-text/10 hover:bg-bg"
                }`}
              >
                <span className={preschoolScriptClass(title)}>{title}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="min-h-[48px] px-4 rounded-2xl bg-surface text-text text-sm font-semibold ring-1 ring-text/10 hover:bg-bg"
        >
          🔄 {tPreschool("reset", lang)}
        </button>
      </div>

      <div className="card space-y-5">
        <p className={`text-sm font-semibold text-muted ${preschoolScriptClass(tPreschool("cutPlacePrompt", lang))}`}>
          {tPreschool("cutPlacePrompt", lang)}
        </p>

        {/* Top 2x2 Target Slots */}
        <div className="grid grid-cols-2 gap-3.5">
          {board.pieces.map((piece) => {
            const placed = placedIds.includes(piece.id);
            const label = LPreschool(piece.label, lang);
            return (
              <button
                key={piece.id}
                type="button"
                onClick={() => handleSlotTap(piece)}
                aria-label={`${label} slot`}
                className={`min-h-[128px] rounded-3xl p-4 flex flex-col items-center justify-center gap-2 transition duration-gentle ${
                  placed
                    ? "bg-[#E8F3EE] ring-2 ring-primary"
                    : "bg-bg border-2 border-dashed border-primary/50 hover:border-primary"
                }`}
              >
                <span className={`text-sm font-bold text-text ${preschoolScriptClass(label)}`}>
                  {label}
                </span>
                {renderPieceVisual(piece, !placed)}
                {!placed && (
                  <span className={`text-[11px] text-muted ${preschoolScriptClass(tPreschool("glueHere", lang))}`}>
                    {tPreschool("glueHere", lang)}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Dashed Scissor Divider */}
        <div className="flex items-center gap-3 py-1">
          <div className="flex-1 border-t-2 border-dashed border-text/25" />
          <span className={`text-xs font-bold text-muted px-2 ${preschoolScriptClass(tPreschool("cutHere", lang))}`}>
            ✂ {tPreschool("cutHere", lang)}
          </span>
          <div className="flex-1 border-t-2 border-dashed border-text/25" />
        </div>

        {/* Bottom Scissor Tray */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {trayPieces.map((piece) => {
            const placed = placedIds.includes(piece.id);
            const selected = selectedPieceId === piece.id;
            const label = LPreschool(piece.label, lang);
            return (
              <button
                key={piece.id}
                type="button"
                disabled={placed}
                onClick={() => {
                  setSelectedPieceId(piece.id);
                  setFeedback("idle");
                  if (sound) pop();
                }}
                aria-label={label}
                aria-pressed={selected}
                className={`min-h-[104px] rounded-2xl p-3 flex flex-col items-center justify-center gap-1.5 border-2 border-dashed transition duration-gentle ${
                  placed
                    ? "opacity-30 border-text/15 bg-bg cursor-default"
                    : selected
                      ? "border-primary bg-[#E8F3EE] ring-2 ring-primary scale-105"
                      : "border-text/30 bg-surface hover:bg-bg active:scale-95"
                }`}
              >
                {renderPieceVisual(piece, false)}
                <span className={`text-xs font-bold text-text ${preschoolScriptClass(label)}`}>
                  {label}
                </span>
              </button>
            );
          })}
        </div>

        {feedback === "pick-first" && (
          <p
            role="status"
            className={`text-sm font-medium text-[#B36A2E] bg-[#FFF5E8] rounded-2xl px-4 py-2.5 ${preschoolScriptClass(tPreschool("pickPieceHint", lang))}`}
          >
            {tPreschool("pickPieceHint", lang)}
          </p>
        )}
        {feedback === "retry" && (
          <p
            role="status"
            className={`text-sm font-medium text-[#B36A2E] bg-[#FFF5E8] rounded-2xl px-4 py-2.5 ${preschoolScriptClass(tPreschool("tryAgain", lang))}`}
          >
            {tPreschool("tryAgain", lang)}
          </p>
        )}
        {(feedback === "done" || allPlaced) && (
          <div role="status" className="flex flex-wrap items-center justify-between gap-3 bg-[#E8F3EE] rounded-2xl px-4 py-3">
            <p className={`text-sm font-bold text-primary-dark ${preschoolScriptClass(tPreschool("greatJob", lang))}`}>
              🎉 {tPreschool("greatJob", lang)}
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="btn-primary min-h-[48px] px-5 text-sm"
            >
              🔄 {tPreschool("reset", lang)}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ---------- 5. 6x6 GRAPHEME-SAFE WORD HUNT ACTIVITY ----------

export function WordHuntActivity({
  lang,
  theme: controlledTheme,
  onSelectTheme,
  onStar,
}: {
  lang: PreschoolLang;
  theme?: PreschoolWordHuntTheme;
  onSelectTheme?: (theme: PreschoolWordHuntTheme) => void;
  onStar?: (activityId: string) => void;
}) {
  const [localTheme, setLocalTheme] = useState<PreschoolWordHuntTheme>("animals");
  const theme = controlledTheme ?? localTheme;

  const [selectedCells, setSelectedCells] = useState<string[]>([]);
  const [foundWords, setFoundWords] = useState<string[]>([]);
  const [foundCells, setFoundCells] = useState<string[]>([]);
  const [hintCell, setHintCell] = useState<string | null>(null);
  const sound = useSettings((s) => s.sound);
  const rtl = isPreschoolRtl(lang);

  const cards = WORD_HUNT_CARDS[theme][lang];
  const puzzle = useMemo(
    () => buildWordHuntGrid(WORD_HUNT_BANKS[theme][lang], lang, 6),
    [theme, lang],
  );

  useEffect(() => {
    setSelectedCells([]);
    setFoundWords([]);
    setFoundCells([]);
    setHintCell(null);
  }, [lang]);

  const switchTheme = (nextTheme: PreschoolWordHuntTheme) => {
    setLocalTheme(nextTheme);
    onSelectTheme?.(nextTheme);
    setSelectedCells([]);
    setFoundWords([]);
    setFoundCells([]);
    setHintCell(null);
  };

  const handleReset = () => {
    setSelectedCells([]);
    setFoundWords([]);
    setFoundCells([]);
    setHintCell(null);
  };

  const handleCellTap = (r: number, c: number) => {
    const key = `${r},${c}`;
    const nextSelected = selectedCells.includes(key)
      ? selectedCells.filter((k) => k !== key)
      : [...selectedCells, key];

    if (sound) pop();

    // Check if any unfound word now has all of its cells selected (or already found via overlap)
    const selectedSet = new Set(nextSelected);
    const foundSet = new Set(foundCells);
    const newlyFound = puzzle.placements.filter(
      (p) =>
        !foundWords.includes(p.word) &&
        p.cells.some((cellKey) => selectedSet.has(cellKey)) &&
        p.cells.every((cellKey) => selectedSet.has(cellKey) || foundSet.has(cellKey)),
    );

    if (newlyFound.length > 0) {
      const addedWords = newlyFound.map((p) => p.word);
      const addedCells = newlyFound.flatMap((p) => p.cells);
      const consumed = new Set(addedCells);
      setFoundWords((prev) => Array.from(new Set([...prev, ...addedWords])));
      setFoundCells((prev) => Array.from(new Set([...prev, ...addedCells])));
      setSelectedCells(nextSelected.filter((k) => !consumed.has(k)));
      setHintCell(null);
      if (sound) chime(true);
      speak(addedWords[0], lang);
      for (const w of addedWords) {
        onStar?.(`wh-${theme}-${w}`);
      }
    } else {
      setSelectedCells(nextSelected);
    }
  };

  const handleHint = () => {
    const target = puzzle.placements.find((p) => !foundWords.includes(p.word));
    if (!target || target.cells.length === 0) return;
    setHintCell(target.cells[0]);
    if (sound) pop();
  };

  const foundCount = cards.filter((c) => foundWords.includes(c.word)).length;
  const allFound = cards.length > 0 && cards.every((c) => foundWords.includes(c.word));

  return (
    <div className="space-y-4">
      {/* Theme Pills & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {WORD_HUNT_THEMES.map((th) => {
            const active = th.id === theme;
            const label = LPreschool(th.label, lang);
            return (
              <button
                key={th.id}
                type="button"
                onClick={() => switchTheme(th.id)}
                aria-pressed={active}
                className={`min-h-[48px] px-4 rounded-2xl text-sm font-semibold transition duration-gentle inline-flex items-center gap-2 ${
                  active
                    ? "bg-primary text-white shadow-sm"
                    : "bg-surface text-text ring-1 ring-text/10 hover:bg-bg"
                }`}
              >
                <span aria-hidden>{th.emoji}</span>
                <span className={preschoolScriptClass(label)}>{label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleHint}
            disabled={allFound}
            className="min-h-[48px] px-4 rounded-2xl bg-[#FFFBEB] text-[#92400E] text-sm font-bold ring-1 ring-[#D4A373]/50 hover:bg-[#FEF3C7] disabled:opacity-40"
          >
            💡 {tPreschool("hint", lang)}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="min-h-[48px] px-4 rounded-2xl bg-surface text-text text-sm font-semibold ring-1 ring-text/10 hover:bg-bg"
          >
            🔄 {tPreschool("reset", lang)}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[auto_1fr] gap-5 items-start">
        {/* 6x6 Grid */}
        <div className="card space-y-3">
          <p className={`text-sm font-semibold text-muted ${preschoolScriptClass(tPreschool("wordHuntPrompt", lang))}`}>
            {tPreschool("wordHuntPrompt", lang)}
          </p>
          <div
            dir="ltr"
            role="grid"
            aria-label={tPreschool("tabWordHunt", lang)}
            className="grid grid-cols-6 gap-2 max-w-[348px] mx-auto"
          >
            {puzzle.grid.map((row, r) =>
              row.map((grapheme, c) => {
                const key = `${r},${c}`;
                const isFound = foundCells.includes(key);
                const isSelected = selectedCells.includes(key);
                const isHint = hintCell === key;
                return (
                  <button
                    key={key}
                    type="button"
                    data-cell={key}
                    data-selected={isSelected ? "true" : "false"}
                    data-found={isFound ? "true" : "false"}
                    aria-pressed={isSelected || isFound}
                    onClick={() => handleCellTap(r, c)}
                    className={`min-h-[48px] min-w-[48px] rounded-xl text-xl font-bold flex items-center justify-center transition duration-gentle active:scale-95 ${
                      isSelected
                        ? isFound
                          ? "bg-primary text-white ring-2 ring-[#F59E0B] shadow-sm"
                          : "bg-primary text-white shadow-sm"
                        : isFound
                          ? "bg-[#D1FAE5] text-primary-dark ring-2 ring-primary"
                          : isHint
                            ? "bg-[#FEF3C7] text-[#92400E] ring-2 ring-[#D4A373] animate-pulse"
                            : "bg-bg text-text ring-1 ring-text/10 hover:bg-text/5"
                    } ${preschoolScriptClass(grapheme)}`}
                  >
                    {grapheme}
                  </button>
                );
              }),
            )}
          </div>
        </div>

        {/* Word Bank Cards */}
        <div className="card space-y-3" dir={rtl ? "rtl" : "ltr"}>
          <div className="flex items-center justify-between gap-2">
            <h2 className={`text-lg font-bold text-text ${preschoolScriptClass(tPreschool("wordBank", lang))}`}>
              {tPreschool("wordBank", lang)}
            </h2>
            <span className="text-xs font-bold text-muted">
              {foundCount} / {cards.length}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {cards.map((card) => {
              const found = foundWords.includes(card.word);
              return (
                <div
                  key={card.word}
                  className={`rounded-2xl p-3 flex items-center justify-between gap-3 ring-1 transition duration-gentle ${
                    found
                      ? "bg-[#E8F3EE] ring-primary"
                      : "bg-bg ring-text/10"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-2xl shrink-0" aria-hidden>
                      {card.emoji}
                    </span>
                    <span
                      className={`text-base font-bold truncate ${
                        found ? "line-through text-primary-dark" : "text-text"
                      } ${preschoolScriptClass(card.word)}`}
                    >
                      {card.word}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => speak(card.word, lang)}
                    aria-label={`${tPreschool("hear", lang)} ${card.word}`}
                    className="min-h-[48px] px-3.5 rounded-xl bg-surface text-text text-xs font-bold ring-1 ring-text/15 hover:bg-primary hover:text-white transition duration-gentle shrink-0 inline-flex items-center gap-1"
                  >
                    <span aria-hidden>🔊</span>
                    <span className={preschoolScriptClass(tPreschool("hear", lang))}>
                      {tPreschool("hear", lang)}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>

          {allFound && (
            <div role="status" className="bg-[#E8F3EE] rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <p className={`text-sm font-bold text-primary-dark ${preschoolScriptClass(tPreschool("foundAllWords", lang))}`}>
                🌟 {tPreschool("foundAllWords", lang)}
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="btn-primary min-h-[48px] px-4 text-sm"
              >
                🔄 {tPreschool("reset", lang)}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
