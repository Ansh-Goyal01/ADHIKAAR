"use client";

import { useSchemeName } from "@/lib/use-scheme-name";

/** The everyday name, in the reader's language, for server-rendered pages. */
export function SchemeName({ id }: { id: string }) {
  return useSchemeName()(id);
}
