// Small shared pieces that keep text styling consistent across pages.
import type { CSSProperties, ReactNode } from "react";

// The four brand colours, with a darker shade for text on light backgrounds
// and a lighter shade for text in dark mode.
export const BRAND = {
  blue: { c: "#4285F4", text: "#174EA6", light: "#8AB4F8", rgb: "66,133,244" },
  red: { c: "#EA4335", text: "#B31412", light: "#F28B82", rgb: "234,67,53" },
  yellow: { c: "#FBBC04", text: "#8A5A00", light: "#FDE293", rgb: "251,188,4" },
  green: { c: "#34A853", text: "#0D652D", light: "#81C995", rgb: "52,168,83" },
} as const;
export type BrandColor = keyof typeof BRAND;

const vars = (color: BrandColor) =>
  ({ "--c": BRAND[color].c, "--t": BRAND[color].text, "--tl": BRAND[color].light, "--rgb": BRAND[color].rgb }) as CSSProperties;

// Small glossy pill above a heading: "● FEATURED EVENT"
export function Eyebrow({ color, children }: { color: BrandColor; children: ReactNode }) {
  return (
    <p className="eyebrow" style={vars(color)}>
      <span aria-hidden="true" className="eyebrow-dot" />
      {children}
    </p>
  );
}

// A word in a heading with a liquid highlighter stroke behind it.
export function Hl({ color, children }: { color: BrandColor; children: ReactNode }) {
  return <span className="hl" style={vars(color)}>{children}</span>;
}

// A glass panel tinted with one of the brand colours.
export function Tinted({
  color, as: Tag = "section", className = "", children, ...rest
}: { color: BrandColor; as?: "section" | "div" | "article" | "aside"; className?: string; children: ReactNode } & Record<string, unknown>) {
  return (
    <Tag className={`glass tint ${className}`} style={vars(color)} {...rest}>
      {children}
    </Tag>
  );
}

// Which brand colour belongs to each event type.
export const typeBrand: Record<string, BrandColor> = {
  Workshop: "yellow", Talk: "blue", Meetup: "blue", Hackathon: "red", "Study jam": "green",
};

// Inline style that sets the tint variables for a brand colour (for .tint / .chip / .eyebrow).
export const tintVars = vars;
