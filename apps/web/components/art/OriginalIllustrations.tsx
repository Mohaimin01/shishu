"use client";

import type React from "react";
import type { BasicShape, ColoringTemplateId, CountingIconType } from "@/lib/hubData";
import type { HubSubjectId } from "@/lib/hubStore";

type ColoringProps = {
  id: ColoringTemplateId;
  regionColors?: Record<string, string>;
  onRegionClick?: (regionId: string) => void;
  className?: string;
  svgRef?: React.Ref<SVGSVGElement>;
};

export function ColoringIllustration({
  id,
  regionColors = {},
  onRegionClick,
  className = "w-full h-auto",
  svgRef,
}: ColoringProps) {
  const fillOf = (region: string) => regionColors[region] || "#FFFFFF";
  const interactive = (region: string) =>
    onRegionClick
      ? {
          onClick: () => onRegionClick(region),
          style: { cursor: "pointer" },
          role: "button" as const,
          tabIndex: 0,
          "aria-label": `color ${region}`,
          onKeyDown: (e: React.KeyboardEvent) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onRegionClick(region);
            }
          },
        }
      : {};

  if (id === "rocket") {
    return (
      <svg
        ref={svgRef}
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 320 320"
        className={className}
        aria-label="Space Rocket illustration"
      >
        <rect x="0" y="0" width="320" height="320" fill="#FFFFFF" />
        {/* Background stars */}
        <path d="M46 58 L50 68 L60 70 L52 77 L54 88 L46 82 L38 88 L40 77 L32 70 L42 68 Z" fill="#FFFFFF" stroke="#2B2B2B" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M268 74 L271 82 L279 84 L273 89 L275 97 L268 93 L261 97 L263 89 L257 84 L265 82 Z" fill="#FFFFFF" stroke="#2B2B2B" strokeWidth="2.5" strokeLinejoin="round" />
        <circle cx="72" cy="236" r="6" fill="#FFFFFF" stroke="#2B2B2B" strokeWidth="2.5" />
        <circle cx="256" cy="212" r="8" fill="#FFFFFF" stroke="#2B2B2B" strokeWidth="2.5" />
        {/* Flame */}
        <path
          d="M138 228 C132 256 146 286 160 296 C174 286 188 256 182 228 Z"
          fill={fillOf("flame")}
          stroke="#2B2B2B"
          strokeWidth="3.5"
          strokeLinejoin="round"
          {...interactive("flame")}
        />
        {/* Left & Right Wings */}
        <path
          d="M116 176 C84 188 74 218 82 240 L118 222 Z"
          fill={fillOf("wingLeft")}
          stroke="#2B2B2B"
          strokeWidth="3.5"
          strokeLinejoin="round"
          {...interactive("wingLeft")}
        />
        <path
          d="M204 176 C236 188 246 218 238 240 L202 222 Z"
          fill={fillOf("wingRight")}
          stroke="#2B2B2B"
          strokeWidth="3.5"
          strokeLinejoin="round"
          {...interactive("wingRight")}
        />
        {/* Rocket Body */}
        <path
          d="M120 96 C112 138 112 190 124 228 L196 228 C208 190 208 138 200 96 Z"
          fill={fillOf("body")}
          stroke="#2B2B2B"
          strokeWidth="3.5"
          strokeLinejoin="round"
          {...interactive("body")}
        />
        {/* Nose Cone */}
        <path
          d="M160 30 C138 52 124 74 120 96 L200 96 C196 74 182 52 160 30 Z"
          fill={fillOf("nose")}
          stroke="#2B2B2B"
          strokeWidth="3.5"
          strokeLinejoin="round"
          {...interactive("nose")}
        />
        {/* Porthole Window */}
        <circle
          cx="160"
          cy="152"
          r="26"
          fill={fillOf("window")}
          stroke="#2B2B2B"
          strokeWidth="3.5"
          {...interactive("window")}
        />
        <circle cx="160" cy="152" r="16" fill="none" stroke="#2B2B2B" strokeWidth="2.5" pointerEvents="none" />
      </svg>
    );
  }

  if (id === "elephant") {
    return (
      <svg
        ref={svgRef}
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 320 320"
        className={className}
        aria-label="Friendly Elephant illustration"
      >
        <rect x="0" y="0" width="320" height="320" fill="#FFFFFF" />
        {/* Body & Legs */}
        <path
          d="M72 152 C72 108 116 96 154 98 C190 100 208 122 208 158 L208 258 L174 258 L174 214 L126 214 L126 258 L92 258 L92 204 C78 194 72 174 72 152 Z"
          fill={fillOf("body")}
          stroke="#2B2B2B"
          strokeWidth="3.5"
          strokeLinejoin="round"
          {...interactive("body")}
        />
        {/* Tail */}
        <path d="M72 164 C52 172 48 192 56 206" fill="none" stroke="#2B2B2B" strokeWidth="3.5" strokeLinecap="round" />
        {/* Decorative Blanket */}
        <path
          d="M108 102 C128 98 156 100 170 112 L168 158 C148 164 124 162 108 154 Z"
          fill={fillOf("blanket")}
          stroke="#2B2B2B"
          strokeWidth="3.5"
          strokeLinejoin="round"
          {...interactive("blanket")}
        />
        {/* Head */}
        <circle
          cx="216"
          cy="134"
          r="44"
          fill={fillOf("head")}
          stroke="#2B2B2B"
          strokeWidth="3.5"
          {...interactive("head")}
        />
        {/* Trunk */}
        <path
          d="M250 132 C278 140 286 176 266 196 C254 208 236 198 242 184 C246 176 256 180 258 172 C262 160 252 154 242 152 Z"
          fill={fillOf("trunk")}
          stroke="#2B2B2B"
          strokeWidth="3.5"
          strokeLinejoin="round"
          {...interactive("trunk")}
        />
        {/* Big Ear */}
        <path
          d="M196 104 C162 96 146 130 160 162 C172 186 202 182 206 154 C208 134 206 112 196 104 Z"
          fill={fillOf("ear")}
          stroke="#2B2B2B"
          strokeWidth="3.5"
          strokeLinejoin="round"
          {...interactive("ear")}
        />
        {/* Eye & Smile */}
        <circle cx="232" cy="124" r="4.5" fill="#2B2B2B" pointerEvents="none" />
        <path d="M228 144 Q238 152 246 144" fill="none" stroke="#2B2B2B" strokeWidth="3" strokeLinecap="round" pointerEvents="none" />
        {/* Ground line */}
        <line x1="36" y1="260" x2="284" y2="260" stroke="#2B2B2B" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }

  if (id === "sun") {
    return (
      <svg
        ref={svgRef}
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 320 320"
        className={className}
        aria-label="Smiling Sun illustration"
      >
        <rect x="0" y="0" width="320" height="320" fill="#FFFFFF" />
        {/* Sun Rays */}
        <g fill={fillOf("rays")} stroke="#2B2B2B" strokeWidth="3.5" strokeLinejoin="round" {...interactive("rays")}>
          <polygon points="160,26 146,56 174,56" />
          <polygon points="160,278 146,248 174,248" />
          <polygon points="34,152 64,138 64,166" />
          <polygon points="286,152 256,138 256,166" />
          <polygon points="72,64 102,76 82,96" />
          <polygon points="248,64 218,76 238,96" />
          <polygon points="72,240 102,228 82,208" />
          <polygon points="248,240 218,228 238,208" />
        </g>
        {/* Sun Core */}
        <circle
          cx="160"
          cy="152"
          r="76"
          fill={fillOf("core")}
          stroke="#2B2B2B"
          strokeWidth="3.5"
          {...interactive("core")}
        />
        {/* Smiling Face */}
        <circle cx="136" cy="140" r="5" fill="#2B2B2B" pointerEvents="none" />
        <circle cx="184" cy="140" r="5" fill="#2B2B2B" pointerEvents="none" />
        <path d="M134 166 Q160 190 186 166" fill="none" stroke="#2B2B2B" strokeWidth="4" strokeLinecap="round" pointerEvents="none" />
        {/* Left Cloud */}
        <path
          d="M32 254 C24 254 20 242 28 236 C26 222 44 212 58 220 C68 208 92 214 94 232 C106 234 108 254 94 254 Z"
          fill={fillOf("cloudLeft")}
          stroke="#2B2B2B"
          strokeWidth="3.5"
          strokeLinejoin="round"
          {...interactive("cloudLeft")}
        />
        {/* Right Cloud */}
        <path
          d="M214 246 C206 246 202 234 210 228 C210 216 226 206 240 214 C250 202 272 208 274 226 C286 228 288 246 274 246 Z"
          fill={fillOf("cloudRight")}
          stroke="#2B2B2B"
          strokeWidth="3.5"
          strokeLinejoin="round"
          {...interactive("cloudRight")}
        />
      </svg>
    );
  }

  if (id === "sailboat") {
    return (
      <svg
        ref={svgRef}
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 320 320"
        className={className}
        aria-label="River Sailboat illustration"
      >
        <rect x="0" y="0" width="320" height="320" fill="#FFFFFF" />
        {/* Mast */}
        <line x1="158" y1="48" x2="158" y2="210" stroke="#2B2B2B" strokeWidth="4.5" strokeLinecap="round" />
        {/* Flag */}
        <polygon
          points="158,48 202,62 158,76"
          fill={fillOf("flag")}
          stroke="#2B2B2B"
          strokeWidth="3.5"
          strokeLinejoin="round"
          {...interactive("flag")}
        />
        {/* Main Sail */}
        <path
          d="M154 84 L154 198 L76 198 C98 148 122 112 154 84 Z"
          fill={fillOf("sailMain")}
          stroke="#2B2B2B"
          strokeWidth="3.5"
          strokeLinejoin="round"
          {...interactive("sailMain")}
        />
        {/* Front Sail */}
        <path
          d="M164 96 L164 198 L234 198 C218 156 194 122 164 96 Z"
          fill={fillOf("sailFront")}
          stroke="#2B2B2B"
          strokeWidth="3.5"
          strokeLinejoin="round"
          {...interactive("sailFront")}
        />
        {/* Boat Hull */}
        <path
          d="M58 210 L262 210 L234 252 L86 252 Z"
          fill={fillOf("hull")}
          stroke="#2B2B2B"
          strokeWidth="3.5"
          strokeLinejoin="round"
          {...interactive("hull")}
        />
        {/* Water Wave */}
        <path
          d="M28 262 Q58 248 88 262 T148 262 T208 262 T268 262 L292 262 L292 292 L28 292 Z"
          fill={fillOf("wave")}
          stroke="#2B2B2B"
          strokeWidth="3.5"
          strokeLinejoin="round"
          {...interactive("wave")}
        />
      </svg>
    );
  }

  if (id === "butterfly") {
    return (
      <svg
        ref={svgRef}
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 320 320"
        className={className}
        aria-label="Garden Butterfly illustration"
      >
        <rect x="0" y="0" width="320" height="320" fill="#FFFFFF" />
        {/* Top Wings */}
        <g fill={fillOf("wingTop")} stroke="#2B2B2B" strokeWidth="3.5" strokeLinejoin="round" {...interactive("wingTop")}>
          <path d="M150 132 C108 64 38 66 44 126 C48 164 102 172 150 156 Z" />
          <path d="M170 132 C212 64 282 66 276 126 C272 164 218 172 170 156 Z" />
        </g>
        {/* Bottom Wings */}
        <g fill={fillOf("wingBottom")} stroke="#2B2B2B" strokeWidth="3.5" strokeLinejoin="round" {...interactive("wingBottom")}>
          <path d="M150 166 C106 168 62 196 76 238 C90 272 140 248 152 196 Z" />
          <path d="M170 166 C214 168 258 196 244 238 C230 272 180 248 168 196 Z" />
        </g>
        {/* Wing Spots */}
        <g fill={fillOf("spots")} stroke="#2B2B2B" strokeWidth="3" {...interactive("spots")}>
          <circle cx="88" cy="116" r="18" />
          <circle cx="232" cy="116" r="18" />
          <circle cx="106" cy="216" r="12" />
          <circle cx="214" cy="216" r="12" />
        </g>
        {/* Body */}
        <rect
          x="148"
          y="108"
          width="24"
          height="112"
          rx="12"
          fill={fillOf("body")}
          stroke="#2B2B2B"
          strokeWidth="3.5"
          {...interactive("body")}
        />
        <circle cx="160" cy="96" r="16" fill={fillOf("body")} stroke="#2B2B2B" strokeWidth="3.5" {...interactive("body")} />
        {/* Antennae */}
        <path d="M152 82 C142 56 126 50 116 56" fill="none" stroke="#2B2B2B" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M168 82 C178 56 194 50 204 56" fill="none" stroke="#2B2B2B" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="154" cy="94" r="2.5" fill="#2B2B2B" pointerEvents="none" />
        <circle cx="166" cy="94" r="2.5" fill="#2B2B2B" pointerEvents="none" />
      </svg>
    );
  }

  // "garden" — Flower Garden
  return (
    <svg
      ref={svgRef}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 320 320"
      className={className}
      aria-label="Flower Garden illustration"
    >
      <rect x="0" y="0" width="320" height="320" fill="#FFFFFF" />
      {/* Stem */}
      <rect
        x="152"
        y="138"
        width="16"
        height="92"
        rx="6"
        fill={fillOf("stem")}
        stroke="#2B2B2B"
        strokeWidth="3.5"
        {...interactive("stem")}
      />
      {/* Left Leaf */}
      <path
        d="M152 186 C116 164 88 182 96 206 C106 226 138 214 152 198 Z"
        fill={fillOf("leafLeft")}
        stroke="#2B2B2B"
        strokeWidth="3.5"
        strokeLinejoin="round"
        {...interactive("leafLeft")}
      />
      {/* Right Leaf */}
      <path
        d="M168 176 C204 154 232 172 224 196 C214 216 182 204 168 188 Z"
        fill={fillOf("leafRight")}
        stroke="#2B2B2B"
        strokeWidth="3.5"
        strokeLinejoin="round"
        {...interactive("leafRight")}
      />
      {/* Petals */}
      <g fill={fillOf("petals")} stroke="#2B2B2B" strokeWidth="3.5" {...interactive("petals")}>
        <circle cx="160" cy="64" r="26" />
        <circle cx="204" cy="90" r="26" />
        <circle cx="192" cy="134" r="26" />
        <circle cx="128" cy="134" r="26" />
        <circle cx="116" cy="90" r="26" />
      </g>
      {/* Flower Center */}
      <circle
        cx="160"
        cy="102"
        r="28"
        fill={fillOf("center")}
        stroke="#2B2B2B"
        strokeWidth="3.5"
        {...interactive("center")}
      />
      {/* Cute Pot */}
      <path
        d="M112 228 L208 228 L196 286 L124 286 Z"
        fill={fillOf("pot")}
        stroke="#2B2B2B"
        strokeWidth="3.5"
        strokeLinejoin="round"
        {...interactive("pot")}
      />
      <rect
        x="104"
        y="218"
        width="112"
        height="18"
        rx="6"
        fill={fillOf("pot")}
        stroke="#2B2B2B"
        strokeWidth="3.5"
        {...interactive("pot")}
      />
    </svg>
  );
}

export function SubjectEmblem({
  subject,
  className = "w-14 h-14",
}: {
  subject: HubSubjectId;
  className?: string;
}) {
  if (subject === "preschool") {
    return (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" className={className} aria-hidden="true">
        <rect x="6" y="18" width="24" height="24" rx="5" fill="#F4C430" stroke="#2B2B2B" strokeWidth="2.5" />
        <rect x="34" y="24" width="24" height="24" rx="5" fill="#6B9080" stroke="#2B2B2B" strokeWidth="2.5" />
        <polygon points="32,6 44,24 20,24" fill="#E76F51" stroke="#2B2B2B" strokeWidth="2.5" strokeLinejoin="round" />
        <text x="18" y="35" textAnchor="middle" fontSize="13" fontWeight="800" fill="#2B2B2B">A</text>
        <text x="46" y="41" textAnchor="middle" fontSize="13" fontWeight="800" fill="#FFFFFF">১</text>
      </svg>
    );
  }
  if (subject === "languages") {
    return (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" className={className} aria-hidden="true">
        <path d="M8 14 C8 10 12 8 16 8 L38 8 C42 8 46 10 46 14 L46 32 C46 36 42 38 38 38 L22 38 L14 46 L14 38 C10 38 8 36 8 32 Z" fill="#2A9D8F" stroke="#2B2B2B" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M24 26 L52 26 C55 26 58 29 58 32 L58 46 C58 49 55 52 52 52 L48 52 L48 58 L40 52 L24 52 C21 52 18 49 18 46 L18 32 C18 29 21 26 24 26 Z" fill="#F4A261" stroke="#2B2B2B" strokeWidth="2.5" strokeLinejoin="round" />
        <text x="27" y="26" textAnchor="middle" fontSize="13" fontWeight="800" fill="#FFFFFF">অ</text>
        <text x="38" y="44" textAnchor="middle" fontSize="13" fontWeight="800" fill="#2B2B2B">Aa</text>
      </svg>
    );
  }
  if (subject === "science") {
    return (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" className={className} aria-hidden="true">
        <circle cx="32" cy="32" r="14" fill="#4DA8DA" stroke="#2B2B2B" strokeWidth="2.5" />
        <ellipse cx="32" cy="32" rx="26" ry="9" transform="rotate(-22 32 32)" fill="none" stroke="#F4C430" strokeWidth="3.5" />
        <circle cx="52" cy="20" r="4" fill="#E76F51" stroke="#2B2B2B" strokeWidth="2" />
        <circle cx="14" cy="48" r="3" fill="#7FE3A8" stroke="#2B2B2B" strokeWidth="2" />
      </svg>
    );
  }
  if (subject === "arts") {
    return (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" className={className} aria-hidden="true">
        <path d="M32 10 C18 10 8 20 8 33 C8 46 18 54 30 54 C35 54 38 50 36 46 C34 42 38 38 42 38 L48 38 C54 38 58 32 56 26 C53 16 44 10 32 10 Z" fill="#F9E5C9" stroke="#2B2B2B" strokeWidth="2.5" />
        <circle cx="20" cy="26" r="4.5" fill="#E63946" />
        <circle cx="31" cy="20" r="4.5" fill="#F4C430" />
        <circle cx="43" cy="24" r="4.5" fill="#2A9D8F" />
        <circle cx="20" cy="38" r="4.5" fill="#8338EC" />
      </svg>
    );
  }
  if (subject === "business") {
    return (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" className={className} aria-hidden="true">
        <rect x="16" y="18" width="32" height="36" rx="9" fill="#E8F3EE" stroke="#2B2B2B" strokeWidth="2.5" />
        <rect x="22" y="11" width="20" height="8" rx="3" fill="#D4A373" stroke="#2B2B2B" strokeWidth="2.5" />
        <circle cx="32" cy="36" r="10" fill="#F4C430" stroke="#2B2B2B" strokeWidth="2.5" />
        <text x="32" y="40" textAnchor="middle" fontSize="12" fontWeight="800" fill="#2B2B2B">$</text>
      </svg>
    );
  }
  // printables
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect x="14" y="8" width="36" height="48" rx="4" fill="#FFFFFF" stroke="#2B2B2B" strokeWidth="2.5" />
      <line x1="22" y1="20" x2="42" y2="20" stroke="#6B9080" strokeWidth="3" strokeLinecap="round" />
      <line x1="22" y1="30" x2="42" y2="30" stroke="#D4A373" strokeWidth="3" strokeDasharray="4 3" strokeLinecap="round" />
      <line x1="22" y1="40" x2="36" y2="40" stroke="#2A9D8F" strokeWidth="3" strokeLinecap="round" />
      <circle cx="42" cy="44" r="7" fill="#E76F51" stroke="#2B2B2B" strokeWidth="2" />
    </svg>
  );
}

export function CountingIcon({
  type,
  size = 28,
  className = "",
}: {
  type: CountingIconType;
  size?: number;
  className?: string;
}) {
  const props = {
    xmlns: "http://www.w3.org/2000/svg",
    viewBox: "0 0 32 32",
    width: size,
    height: size,
    className,
    "aria-hidden": true as const,
  };

  if (type === "star") {
    return (
      <svg {...props}>
        <polygon points="16,3 19.8,11.2 28.8,12.2 22.1,18.4 24,27.2 16,22.8 8,27.2 9.9,18.4 3.2,12.2 12.2,11.2" fill="#F4C430" stroke="#2B2B2B" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    );
  }
  if (type === "apple") {
    return (
      <svg {...props}>
        <path d="M16 9 C11 7 6 11 6 17 C6 23 11 28 16 27 C21 28 26 23 26 17 C26 11 21 7 16 9 Z" fill="#E63946" stroke="#2B2B2B" strokeWidth="2" />
        <path d="M16 9 L17 4" stroke="#2B2B2B" strokeWidth="2" strokeLinecap="round" />
        <path d="M17 6 C21 4 23 6 21 9 C19 9 17 8 17 6 Z" fill="#3A9D5D" stroke="#2B2B2B" strokeWidth="1.5" />
      </svg>
    );
  }
  if (type === "leaf") {
    return (
      <svg {...props}>
        <path d="M7 25 C7 14 14 6 26 6 C26 18 18 25 7 25 Z" fill="#3A9D5D" stroke="#2B2B2B" strokeWidth="2" strokeLinejoin="round" />
        <path d="M6 26 L20 12" stroke="#2B2B2B" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (type === "fish") {
    return (
      <svg {...props}>
        <path d="M10 16 C14 10 22 10 27 16 C22 22 14 22 10 16 Z" fill="#4DA8DA" stroke="#2B2B2B" strokeWidth="2" />
        <polygon points="10,16 4,11 4,21" fill="#F4A261" stroke="#2B2B2B" strokeWidth="2" strokeLinejoin="round" />
        <circle cx="22" cy="15" r="1.5" fill="#2B2B2B" />
      </svg>
    );
  }
  if (type === "pencil") {
    return (
      <svg {...props}>
        <polygon points="6,26 11,24 25,10 22,7 8,21" fill="#F4C430" stroke="#2B2B2B" strokeWidth="2" strokeLinejoin="round" />
        <polygon points="6,26 8,21 11,24" fill="#D4A373" stroke="#2B2B2B" strokeWidth="1.5" />
      </svg>
    );
  }
  // flower
  return (
    <svg {...props}>
      <circle cx="16" cy="9" r="4.5" fill="#EC7D88" stroke="#2B2B2B" strokeWidth="1.8" />
      <circle cx="22.5" cy="14" r="4.5" fill="#EC7D88" stroke="#2B2B2B" strokeWidth="1.8" />
      <circle cx="20" cy="21.5" r="4.5" fill="#EC7D88" stroke="#2B2B2B" strokeWidth="1.8" />
      <circle cx="12" cy="21.5" r="4.5" fill="#EC7D88" stroke="#2B2B2B" strokeWidth="1.8" />
      <circle cx="9.5" cy="14" r="4.5" fill="#EC7D88" stroke="#2B2B2B" strokeWidth="1.8" />
      <circle cx="16" cy="16" r="4.5" fill="#F4C430" stroke="#2B2B2B" strokeWidth="1.8" />
    </svg>
  );
}

export function ShapeSvg({
  shape,
  color = "#4DA8DA",
  size = 64,
  outlineOnly = false,
  className = "",
}: {
  shape: BasicShape["id"];
  color?: string;
  size?: number;
  outlineOnly?: boolean;
  className?: string;
}) {
  const fill = outlineOnly ? "#FFFFFF" : color;
  const props = {
    xmlns: "http://www.w3.org/2000/svg",
    viewBox: "0 0 80 80",
    width: size,
    height: size,
    className,
    "aria-hidden": true as const,
  };

  if (shape === "circle") {
    return (
      <svg {...props}>
        <circle cx="40" cy="40" r="28" fill={fill} stroke="#2B2B2B" strokeWidth="3.5" />
      </svg>
    );
  }
  if (shape === "square") {
    return (
      <svg {...props}>
        <rect x="14" y="14" width="52" height="52" rx="6" fill={fill} stroke="#2B2B2B" strokeWidth="3.5" />
      </svg>
    );
  }
  if (shape === "triangle") {
    return (
      <svg {...props}>
        <polygon points="40,12 68,64 12,64" fill={fill} stroke="#2B2B2B" strokeWidth="3.5" strokeLinejoin="round" />
      </svg>
    );
  }
  if (shape === "star") {
    return (
      <svg {...props}>
        <polygon
          points="40,10 48.5,28 68,30.5 53.8,44 57.5,64 40,54.5 22.5,64 26.2,44 12,30.5 31.5,28"
          fill={fill}
          stroke="#2B2B2B"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (shape === "heart") {
    return (
      <svg {...props}>
        <path
          d="M40 66 C20 52 10 38 12 24 C14 14 26 10 34 18 C37 21 39 24 40 26 C41 24 43 21 46 18 C54 10 66 14 68 24 C70 38 60 52 40 66 Z"
          fill={fill}
          stroke="#2B2B2B"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  // hexagon
  return (
    <svg {...props}>
      <polygon
        points="40,10 65,24 65,54 40,68 15,54 15,24"
        fill={fill}
        stroke="#2B2B2B"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}
