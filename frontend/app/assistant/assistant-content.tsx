"use client";

import * as React from "react";

import { OutLink } from "@/components/assess/scheme-row";
import { Closing } from "@/components/site/closing";
import { Container } from "@/components/site/container";
import { PageHead } from "@/components/site/page-head";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { useT } from "@/lib/i18n";
import { MCP_URL, SCHEME_COUNT } from "@/lib/site";

const CLAUDE = "https://claude.ai/customize/connectors";
const CHATGPT = "https://chatgpt.com/plugins";

function Part({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section
      aria-labelledby={id}
      className="grid gap-x-10 gap-y-3 border-t-[1.5px] border-foreground pt-4 sm:grid-cols-[15rem_minmax(0,1fr)]"
    >
      <h2 id={id} className="display text-2xl">
        {title}
      </h2>
      <div className="flex max-w-[60ch] flex-col gap-3 text-lg leading-snug">{children}</div>
    </section>
  );
}

/** How to add the MCP server to an assistant, in words for someone who never has. */
export function AssistantContent() {
  const t = useT();
  const toast = useToast();
  const a = (key: string) => t(`marketing.assistant.${key}`, { schemeCount: SCHEME_COUNT });

  async function copy() {
    try {
      await navigator.clipboard.writeText(MCP_URL);
      toast(a("copied"));
    } catch {
      toast(MCP_URL);
    }
  }

  return (
    <>
      <PageHead title={a("title")} className="max-w-4xl">
        <p>{a("intro")}</p>
      </PageHead>
      <Container className="flex max-w-4xl flex-col gap-12 py-12">
        <div className="flex flex-wrap items-center gap-3 rounded-lg bg-secondary p-5">
          <code className="min-w-0 flex-1 basis-72 text-lg break-all" translate="no">
            {MCP_URL}
          </code>
          <Button onClick={copy}>{a("copy")}</Button>
        </div>
        <Part id="claude" title="Claude">
          <p>{a("claudeSteps")}</p>
          <OutLink href={CLAUDE}>{a("openConnectors")}</OutLink>
        </Part>
        <Part id="chatgpt" title="ChatGPT">
          <p>{a("chatgptSteps")}</p>
          <OutLink href={CHATGPT}>{a("openPlugins")}</OutLink>
        </Part>
        <Part id="ask" title={a("askTitle")}>
          <ul className="flex flex-col gap-2">
            {["ask1", "ask2", "ask3"].map((key) => (
              <li key={key} className="border-b border-border pb-2">
                “{a(key)}”
              </li>
            ))}
          </ul>
        </Part>
        <Part id="who-decides" title={a("decidesTitle")}>
          <p>{a("decidesBody")}</p>
        </Part>
        <Part id="privacy" title={a("privacyTitle")}>
          <p>{a("privacyBody")}</p>
        </Part>
        <Closing text={a("closing")} href="/check" action={t("marketing.home.ctaCheck")} />
      </Container>
    </>
  );
}
