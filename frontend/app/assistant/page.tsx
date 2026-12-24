import type { Metadata } from "next";

import { AssistantContent } from "./assistant-content";

export const metadata: Metadata = {
  title: "Ask your AI assistant",
  description:
    "Add Adhikaar to Claude, ChatGPT or another assistant and ask about government schemes in your own language. The rules decide, not the assistant.",
};

export default function AssistantPage() {
  return <AssistantContent />;
}
