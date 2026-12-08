/**
 * Fixed drafting-sheet overlay: 1px vertical hairlines on the 12-column grid.
 * Shares `container-arch` with the page so every column line sits on a real
 * layout edge. Drops to 4 columns below md so lines don't crowd phones.
 */
const COLUMNS = 12;

export default function ArchitecturalGrid() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10"
    >
      <div className="container-arch h-full">
        <div className="grid h-full grid-cols-4 border-r border-ink/8 md:grid-cols-12">
          {Array.from({ length: COLUMNS }, (_, i) => (
            <div
              key={i}
              className={`h-full border-l border-ink/8 ${i >= 4 ? "hidden md:block" : ""}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
