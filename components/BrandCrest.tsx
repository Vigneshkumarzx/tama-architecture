import Image from "next/image";

/**
 * Gold skyline mark + white Montserrat wordmark on a dark crest.
 * The logo is bright metallic gold on transparency, so it always sits on navy.
 * `bare` drops the crest border/padding for contexts that are already dark (Navbar).
 */
export default function BrandCrest({
  size = "md",
  bare = false,
  showEst = true,
  priority = false,
  className = "",
}: {
  size?: "sm" | "md" | "lg";
  bare?: boolean;
  showEst?: boolean;
  priority?: boolean;
  className?: string;
}) {
  const mark = { sm: "h-9", md: "h-11 md:h-10 lg:h-12 xl:h-14", lg: "h-12" }[size];
  const word = {
    sm: "text-[12px] tracking-[0.12em]",
    md: "text-[13px] tracking-[0.1em] sm:text-base md:text-[13px] lg:text-lg lg:tracking-[0.12em] xl:text-xl",
    lg: "text-[14px] tracking-[0.12em]",
  }[size];

  return (
    <span
      className={`inline-flex items-center gap-3 text-white ${
        bare ? "" : "border border-gold/40 bg-navy px-4 py-2.5"
      } ${className}`}
    >
      <Image
        src="/brand/tama-mark-gold.png"
        alt=""
        width={608}
        height={471}
        priority={priority}
        className={`${mark} w-auto shrink-0 object-contain`}
      />
      <span className="flex flex-col gap-1.5">
        <span className={`font-montserrat leading-none font-extrabold whitespace-nowrap uppercase ${word}`}>
          TAMA ARCHITECTURES
        </span>
        {showEst && (
          <span className={`font-mono leading-none tracking-[0.2em] text-gold uppercase ${size === "md" ? "text-[10px] sm:text-[11px] xl:text-xs" : "text-[10px]"}`}>
            Est. 2016
          </span>
        )}
      </span>
    </span>
  );
}
