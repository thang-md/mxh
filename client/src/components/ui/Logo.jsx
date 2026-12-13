import logoSvg from "../../assets/logo.svg?raw";
import logoGlyphSvg from "../../assets/logo-glyph.svg?raw";
import { cn } from "../../utils/cn.js";

export default function Logo({ wordmark = true, className = "", color }) {
  const svg = wordmark ? logoSvg : logoGlyphSvg;

  return (
    <span
      className={cn(
        "mxh-logo inline-block shrink-0 text-brand-600 dark:text-brand-400",
        wordmark ? "aspect-[35/8]" : "aspect-square",
        className
      )}
      style={color ? { color } : undefined}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
