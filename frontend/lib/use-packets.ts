"use client";

import * as React from "react";

import type { SchemeResult } from "@/lib/types";

type Packet = Pick<
  SchemeResult,
  "document_guide_keys" | "application_modes" | "document_items"
>;
type Packets = Record<string, Packet>;

let loaded: Packets | null = null;

/** Adds each scheme's documents and application steps. They are the heaviest
 * data on the site, so they arrive after the verdicts are on screen. Until
 * `ready`, say nothing about documents: empty would read as "none needed". */
export function useWithPackets(results: SchemeResult[]): { results: SchemeResult[]; ready: boolean } {
  const [packets, setPackets] = React.useState(loaded);
  React.useEffect(() => {
    if (packets) return;
    let current = true;
    import("./data/packets.json").then((module) => {
      loaded = module.default as unknown as Packets;
      if (current) setPackets(loaded);
    });
    return () => {
      current = false;
    };
  }, [packets]);
  return React.useMemo(
    () => ({
      ready: packets !== null,
      results: packets
        ? results.map((result) => ({ ...result, ...packets[result.scheme_id] }))
        : results,
    }),
    [results, packets],
  );
}
