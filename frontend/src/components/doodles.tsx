type P = { className?: string };

const base = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 3,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export function WrenchDoodle({ className }: P) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <path
        {...base}
        d="M41 8a12 12 0 0 0-9.4 19.4L12 47a5 5 0 0 0 7 7l19.6-19.6A12 12 0 0 0 55 20l-8 8-7-7 8-8a12 12 0 0 0-7-5Z"
      />
    </svg>
  );
}

export function PinDoodle({ className }: P) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <path {...base} d="M32 6c-9 0-16 7-16 16 0 12 16 30 16 30s16-18 16-30c0-9-7-16-16-16Z" />
      <circle {...base} cx="32" cy="22" r="6" />
    </svg>
  );
}

export function CheckDoodle({ className }: P) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <circle {...base} cx="32" cy="32" r="24" />
      <path {...base} d="M20 33l9 9 16-20" />
    </svg>
  );
}

export function BubbleDoodle({ className }: P) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <path {...base} d="M10 14h44v30H30L16 56V44h-6z" />
      <path {...base} d="M22 26h20M22 34h12" />
    </svg>
  );
}

export function CameraDoodle({ className }: P) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <path {...base} d="M8 20h10l5-7h18l5 7h10v32H8z" />
      <circle {...base} cx="32" cy="36" r="9" />
    </svg>
  );
}

export function CityDoodle({ className }: P) {
  return (
    <svg viewBox="0 0 320 180" className={className} aria-hidden="true">
      <path {...base} d="M6 160h308" />
      <path {...base} d="M24 160V96h44v64" />
      <path {...base} d="M34 110h8M52 110h8M34 128h8M52 128h8M34 146h8M52 146h8" />
      <path {...base} d="M80 160V60h50v100" />
      <path {...base} d="M92 76h10M110 76h10M92 96h10M110 96h10M92 116h10M110 116h10M92 136h10M110 136h10" />
      <path {...base} d="M142 160V110h38v50" />
      <path {...base} d="M152 124h8M164 124h8M152 142h8M164 142h8" />
      <path {...base} d="M192 160V78h44v82" />
      <path {...base} d="M204 92h8M220 92h8M204 112h8M220 112h8M204 132h8M220 132h8" />
      <path {...base} d="M248 160v-38h30v38" />
      <path {...base} d="M248 122l15-14 15 14" />
      <path {...base} d="M258 138h10v22h-10z" />
      <circle {...base} cx="290" cy="34" r="14" />
      <path {...base} d="M290 6v6M290 56v6M262 34h6M312 34h6" />
      <path {...base} d="M20 44c6-8 18-8 24 0 10-6 22 2 20 12H16c-4-6-2-12 4-12Z" />
    </svg>
  );
}

export function MapDoodle({ className }: P) {
  return (
    <svg viewBox="0 0 320 200" className={className} aria-hidden="true">
      <path {...base} d="M6 6h308v188H6z" />
      <path {...base} d="M6 70h308M6 138h308M96 6v188M212 6v188" />
      <path {...base} d="M40 40h30v18H40zM240 96h44v26h-44zM120 152h56v26h-56z" />
      <path {...base} d="M150 60c-8 0-14 6-14 14 0 10 14 26 14 26s14-16 14-26c0-8-6-14-14-14Z" />
      <circle {...base} cx="150" cy="74" r="5" />
    </svg>
  );
}
