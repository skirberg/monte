// The site's icons and the brand tile, read from the brand kit. scripts/brand-kit.mjs draws them from
// components/brand/kit/mark.svg (the curve from components/brand/logo-art.ts) and components/brand/kit/brand.tokens.json,
// and writes app/icon.svg, public/favicon.ico and the app icons as its targets, so the site and the kit cannot differ.
// `npm run brand` runs it first, then scripts/make-brand.tsx, which lists these files in kit.json and copies them into
// the kit download. Only the avatars (iconPng) are still drawn here.
import { readFileSync } from "node:fs";
import { ImageResponse } from "next/og";
import * as React from "react";

import { markSvg } from "@/components/brand/logo";
import { hex, tokens } from "./lib/tokens";

/*
  One drawing for every icon: the mark from components/brand/logo.tsx (the bell curve), reversed: the curve in
  paper on a clay tile (DESIGN.md, "Mark"). The curve is wide and short, so on a paper tile it filled under half the
  tile's height and all but vanished on a home screen; a clay square holds its own next to other apps' icons, and
  reads on light and dark tab bars alike, so the tab icon (app/icon.svg) is the same tile.
  The curve's middle sits a little below the tile's middle: a shape that is heavy at the bottom looks high when
  centred by its box.
*/
const KIT = "public/brand/kit";
const light = tokens("light");
const PAPER = hex(light.paper), CLAY = hex(light.clay);
const inner = (color: string) => markSvg(color).replace(/^<svg[^>]*>|<\/svg>$/g, "");
/** The curve at `s` of the tile's width, in paper, its middle a little below the tile's. */
const curve = (s: number) => `<g transform="translate(${256 - 256 * s} ${256 - 256 * s + 14}) scale(${s})">${inner(PAPER)}</g>`;
/** A full clay square (the platform rounds the corners) with the curve at `s`. */
const mark = (s: number) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="${CLAY}"/>${curve(s)}</svg>`;
/** The rounded clay tile for the tab icon: the brand kit's favicon, byte for byte. */
export const tile = () => readFileSync(`${KIT}/web/icon.svg`, "utf8");

/** A square clay icon at `size` px with the curve at `scale` of its width: the avatars, at 0.66 so a circle crop never cuts its tails. */
export async function iconPng(size: number, scale: number) {
  const src = `data:image/svg+xml;base64,${Buffer.from(mark(scale)).toString("base64")}`;
  const res = new ImageResponse(
    React.createElement(
      "div",
      { style: { width: "100%", height: "100%", display: "flex", background: CLAY } },
      React.createElement("img", { src, width: size, height: size }),
    ),
    { width: size, height: size },
  );
  return Buffer.from(await res.arrayBuffer());
}

/** Every icon the site serves, as repo path to bytes: the brand kit's targets, read from the kit itself. */
export function icons() {
  const kit = JSON.parse(readFileSync("components/brand/kit/brand.tokens.json", "utf8")).$extensions["com.skirberg.brand-kit"];
  return new Map<string, Buffer>(Object.entries(kit.targets as Record<string, string>).map(([to, from]) => [to, readFileSync(`${KIT}/${from}`)]));
}

/** The 1024 app icon: the kit's default tile. */
export const icon1024 = () => readFileSync(`${KIT}/icon/monte-icon-default.png`);
