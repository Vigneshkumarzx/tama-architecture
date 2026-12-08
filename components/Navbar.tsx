import Link from "next/link";
import BrandCrest from "@/components/BrandCrest";

const LINKS = [
  { label: "Works", href: "/#works" },
  { label: "Practice", href: "/#practice" },
  { label: "Methodology", href: "/#methodology" },
];

/** Keep in sync with Hero (pin offset) and section scroll-margins (scroll-mt-20). */
export const NAV_HEIGHT_PX = 80;

const focusRing =
  "outline-none focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-gold";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/15 bg-navy text-white">
      <nav
        aria-label="Primary"
        className="container-arch flex h-[calc(5rem-1px)] items-center justify-between gap-4 md:gap-6"
      >
        {/* Left — gold mark + wordmark + EST. 2016 */}
        <div className="flex min-w-0 items-center">
          <Link
            href="/"
            aria-label="TAMA ARCHITECTURES — home"
            className={`shrink-0 transition-transform duration-150 active:scale-[0.98] ${focusRing}`}
          >
            <BrandCrest bare priority />
          </Link>
        </div>

        {/* Center — primary links */}
        <ul className="hidden flex-1 items-center justify-center gap-5 md:flex lg:gap-10 xl:gap-12">
          {LINKS.map(({ label, href }) => (
            <li key={href}>
              <Link
                href={href}
                className={`group relative inline-block py-1 font-montserrat text-[12px] font-bold tracking-[0.12em] whitespace-nowrap text-white/85 uppercase lg:text-sm transition-[transform,color] duration-200 ease-arch hover:text-white active:scale-[0.98] ${focusRing}`}
              >
                {label}
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-px origin-right scale-x-0 bg-gold transition-transform duration-300 ease-arch group-hover:origin-left group-hover:scale-x-100 group-focus-visible:origin-left group-focus-visible:scale-x-100"
                />
              </Link>
            </li>
          ))}
        </ul>

        {/* Right — CTA */}
        <div className="flex shrink-0 justify-end">
          <Link
            href="/#contact"
            className={`group relative inline-flex min-h-11 items-center overflow-hidden rounded-none border border-white/70 px-3 py-2 font-montserrat text-[11px] leading-none font-bold tracking-[0.12em] whitespace-nowrap text-white uppercase md:text-[12px] lg:text-[13px] transition-[transform,color,border-color] duration-300 ease-arch hover:border-gold hover:text-navy active:scale-[0.98] active:duration-150 md:px-5 md:py-3 lg:px-6 ${focusRing}`}
          >
            <span
              aria-hidden="true"
              className="absolute inset-0 origin-bottom scale-y-0 bg-gold transition-transform duration-300 ease-arch group-hover:scale-y-100"
            />
            <span className="relative">
              <span className="lg:hidden">Enquire</span>
              <span className="hidden lg:inline">Start a Project</span>
            </span>
          </Link>
        </div>
      </nav>
    </header>
  );
}
