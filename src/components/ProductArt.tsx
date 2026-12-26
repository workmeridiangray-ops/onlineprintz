import { EXTRA_ART, extraArt, type ExtraArt } from "@/lib/art-extra";
import type { Product } from "@/lib/types";

// Brand-styled product illustrations so the catalog looks finished before real photography exists.
// Swap for real product photos later by adding an `image` field to the product.

const G = ({ id }: { id: string }) => (
  <defs>
    <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#00C2FF" />
      <stop offset="0.5" stopColor="#087FF5" />
      <stop offset="1" stopColor="#0A3FAE" />
    </linearGradient>
  </defs>
);

const Mark = ({ x, y, s, fill }: { x: number; y: number; s: number; fill: string }) => (
  <image
    href={fill === "#fff" ? "/brand/mark-white.png" : "/brand/mark.png"}
    x={x}
    y={y}
    width={40 * s}
    height={35 * s}
    preserveAspectRatio="xMidYMid meet"
  />
);

export function ProductArt({ art, slug, className = "" }: { art: Product["art"]; slug: string; className?: string }) {
  const gid = `g-${slug}`;
  const common = { className: `w-full h-full ${className}`, viewBox: "0 0 320 220", role: "img" as const, "aria-hidden": true };
  if (art in EXTRA_ART)
    return (
      <svg {...common}>
        <G id={gid} />
        <g dangerouslySetInnerHTML={{ __html: extraArt(art as ExtraArt, gid) }} />
      </svg>
    );
  switch (art) {
    case "card":
      return (
        <svg {...common}>
          <G id={gid} />
          <rect x="64" y="58" width="180" height="104" rx="10" fill="#071B3A" transform="rotate(-8 154 110)" />
          <rect x="84" y="62" width="180" height="104" rx="10" fill="#fff" stroke="#E3E9F1" transform="rotate(4 174 114)" />
          <g transform="rotate(4 174 114)">
            <Mark x={104} y={86} s={0.9} fill={`url(#${gid})`} />
            <rect x="158" y="94" width="78" height="8" rx="4" fill="#071B3A" />
            <rect x="158" y="110" width="56" height="6" rx="3" fill="#AEBBCB" />
            <rect x="104" y="140" width="132" height="4" rx="2" fill="#E3E9F1" />
          </g>
        </svg>
      );
    case "sticker":
      return (
        <svg {...common}>
          <G id={gid} />
          <circle cx="122" cy="104" r="58" fill={`url(#${gid})`} />
          <circle cx="122" cy="104" r="58" fill="none" stroke="#fff" strokeWidth="6" />
          <Mark x={102} y={80} s={1} fill="#fff" />
          <rect x="176" y="96" width="96" height="76" rx="22" fill="#071B3A" stroke="#fff" strokeWidth="6" transform="rotate(10 224 134)" />
          <circle cx="226" cy="132" r="14" fill="#00C2FF" />
        </svg>
      );
    case "flyer":
      return (
        <svg {...common}>
          <G id={gid} />
          <rect x="92" y="28" width="118" height="168" rx="6" fill="#fff" stroke="#E3E9F1" transform="rotate(-6 151 112)" />
          <rect x="120" y="22" width="118" height="168" rx="6" fill="#fff" stroke="#E3E9F1" />
          <rect x="120" y="22" width="118" height="74" rx="6" fill={`url(#${gid})`} />
          <Mark x={160} y={42} s={0.75} fill="#fff" />
          <rect x="134" y="110" width="80" height="8" rx="4" fill="#071B3A" />
          <rect x="134" y="126" width="90" height="5" rx="2.5" fill="#AEBBCB" />
          <rect x="134" y="138" width="70" height="5" rx="2.5" fill="#AEBBCB" />
          <rect x="134" y="164" width="44" height="14" rx="7" fill="#087FF5" />
        </svg>
      );
    case "book":
      return (
        <svg {...common}>
          <G id={gid} />
          <rect x="96" y="38" width="112" height="150" rx="4" fill="#0D2A55" />
          <rect x="108" y="30" width="112" height="150" rx="4" fill={`url(#${gid})`} />
          <rect x="108" y="30" width="10" height="150" fill="#071B3A" opacity="0.35" />
          <Mark x={146} y={60} s={0.9} fill="#fff" />
          <rect x="132" y="128" width="68" height="7" rx="3.5" fill="#fff" />
          <rect x="140" y="142" width="52" height="5" rx="2.5" fill="#fff" opacity="0.7" />
          <path d="M220 34 h6 v150 h-112 v-4 h106 z" fill="#F5F8FC" stroke="#E3E9F1" />
        </svg>
      );
    case "box":
      return (
        <svg {...common}>
          <G id={gid} />
          <path d="M160 40 L238 74 L160 108 L82 74 Z" fill="#0D2A55" />
          <path d="M82 74 L160 108 L160 186 L82 152 Z" fill="#071B3A" />
          <path d="M238 74 L160 108 L160 186 L238 152 Z" fill={`url(#${gid})`} />
          <Mark x={184} y={112} s={0.75} fill="#fff" />
        </svg>
      );
    case "banner":
      return (
        <svg {...common}>
          <G id={gid} />
          <rect x="112" y="22" width="96" height="164" rx="4" fill={`url(#${gid})`} />
          <Mark x={140} y={46} s={0.9} fill="#fff" />
          <rect x="126" y="112" width="68" height="8" rx="4" fill="#fff" />
          <rect x="132" y="128" width="56" height="5" rx="2.5" fill="#fff" opacity="0.7" />
          <rect x="104" y="186" width="112" height="10" rx="3" fill="#071B3A" />
          <rect x="157" y="16" width="6" height="8" fill="#071B3A" />
        </svg>
      );
    case "letter":
    default:
      return (
        <svg {...common}>
          <G id={gid} />
          <rect x="70" y="96" width="150" height="90" rx="6" fill="#071B3A" transform="rotate(-6 145 141)" />
          <path d="M70 96 l75 48 l75 -48" fill="none" stroke="#0D2A55" strokeWidth="2" transform="rotate(-6 145 141)" />
          <rect x="128" y="24" width="112" height="152" rx="4" fill="#fff" stroke="#E3E9F1" />
          <Mark x={142} y={36} s={0.55} fill={`url(#${gid})`} />
          <rect x="172" y="42" width="52" height="6" rx="3" fill="#071B3A" />
          {[74, 86, 98, 110, 122].map((y) => (
            <rect key={y} x="142" y={y} width={y === 122 ? 50 : 84} height="4" rx="2" fill="#E3E9F1" />
          ))}
          <rect x="128" y="168" width="112" height="8" fill={`url(#${gid})`} />
        </svg>
      );
  }
}
