import { GameArt } from "@/components/play/game-art";
import { cn } from "@/lib/cn";

/**
 * A game's card, the same on Play and the home page: its moving mark on sand, its name, and its one line from a tablet
 * up. The whole card is the link, so no arrow (DESIGN.md, Words). `wide` lays it out sideways, the drawing beside the
 * words, for a pair that leads a page. Opening the game carries the mark from the card into the game's header (a view
 * transition, named as it starts: lib/view-transition-script.ts).
 */
export function GameCard({ href, slug, name, line, wide }: { href: string; slug: string; name: string; line?: string; wide?: boolean }) {
  return (
    <a
      href={href}
      className={cn(
        "group grid h-full grid-cols-[5.5rem_1fr] overflow-hidden rounded-card border border-line transition-colors hover:border-ink",
        wide ? "sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:rounded-stage" : "sm:grid-cols-1 sm:grid-rows-[auto_1fr] sm:rounded-stage",
      )}
    >
      <div className={cn("grid place-items-center bg-sand p-3 transition-colors group-hover:bg-sand-2", wide ? "sm:px-8 sm:py-6" : "sm:px-10 sm:py-7")}>
        <span className="block w-full" data-vt-name={`game-${slug}`}>
          <GameArt slug={slug} />
        </span>
      </div>
      <div className={cn("flex flex-col justify-center gap-1 p-4 sm:gap-3 sm:p-6", !wide && "sm:justify-start")}>
        <h3 className="font-display text-xl font-semibold underline-offset-4 group-hover:underline sm:text-2xl" style={{ fontVariationSettings: "'wdth' 88" }}>
          {name}
        </h3>
        {line && <p className="hidden text-ink-muted sm:block">{line}</p>}
      </div>
    </a>
  );
}
