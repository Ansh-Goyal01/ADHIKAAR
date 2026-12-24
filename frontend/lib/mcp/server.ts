/** The MCP server: lets an AI assistant check schemes with Adhikaar's rules.
 *
 * It keeps nothing. Facts arrive in a call, are checked in memory and are gone
 * when the call returns; no part of them is logged. */

import { createMcpHandler } from "mcp-handler";
import * as z from "zod";

import { CATEGORIES } from "../schemes.ts";
import { INDIAN_STATES } from "../wizard.ts";
import { FACT_KEYS, type Facts, FactsSchema, SameFactsSchema } from "./facts.ts";
import {
  ToolInputError,
  checkSchemes,
  explainScheme,
  listSchemes,
  schemeDetails,
} from "./tools.ts";

const INSTRUCTIONS = `Adhikaar checks which Indian government welfare schemes a person can get. The verdicts come from rules written from official pages, not from you. rules_read_by_a_person says whether a person has compared a scheme's rules with its page; if it is false, only AI has, so ask the person to read the official page before they go.

How to work:
1. Call check_schemes with only what the person has told you.
2. Ask next_questions in their language, one or two at a time. Call again with every fact so far. Stop when questions_left is 0 or they have heard enough.
3. For each match, say what it gives, what to confirm first and where to apply. Use scheme_details for papers and steps.

Always:
- Never guess a fact, and never call someone eligible unless a tool says "fits" or "likely". "likely" means the points in confirm_first are still open: say them.
- The office decides, not Adhikaar. Adhikaar is not a government service.
- Never suggest changing an answer to get a different result.
- Do not ask for or send a name, phone number, Aadhaar or bank number. No tool needs one.`;

const notSure = z
  .array(z.enum(FACT_KEYS))
  .optional()
  .describe("Facts you asked about and the person does not know. They are not asked again.");

const schemeId = z.string().describe('For example "wpup". From check_schemes or list_schemes.');

/** A mistake in the call goes back as text the assistant can act on. */
function reply(work: () => unknown) {
  try {
    return { content: [{ type: "text" as const, text: JSON.stringify(work()) }] };
  } catch (error) {
    if (!(error instanceof ToolInputError)) throw error;
    return { isError: true, content: [{ type: "text" as const, text: error.message }] };
  }
}

const readOnly = (title: string) => ({
  title,
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
});

export const handleMcp = createMcpHandler(
  (server) => {
    server.registerTool(
      "check_schemes",
      {
        ...readOnly("Check schemes for a person"),
        description:
          "Checks one person against every scheme. Returns the schemes that match, what to confirm before applying, the schemes still undecided, and the most useful questions to ask next. Call it again whenever you learn something, with all facts so far.",
        inputSchema: z.strictObject({ facts: FactsSchema, not_sure: notSure }),
      },
      async ({ facts, not_sure }) => reply(() => checkSchemes({ facts: facts as Facts, not_sure })),
    );
    server.registerTool(
      "explain_scheme",
      {
        ...readOnly("Explain one result"),
        description:
          "Shows why one scheme does or does not fit: each rule, whether these facts meet it, and the official sentence with its source. Use it for “why not?” and before quoting a rule.",
        inputSchema: z.strictObject({ scheme_id: schemeId, facts: SameFactsSchema }),
      },
      async ({ scheme_id, facts }) =>
        reply(() => explainScheme({ scheme_id, facts: facts as Facts })),
    );
    server.registerTool(
      "scheme_details",
      {
        ...readOnly("How to apply for a scheme"),
        description:
          "What one scheme gives, the papers it asks for, and the official steps to apply. Says nothing about whether a person fits.",
        inputSchema: z.strictObject({ scheme_id: schemeId }),
      },
      async (args) => reply(() => schemeDetails(args)),
    );
    server.registerTool(
      "list_schemes",
      {
        ...readOnly("Find a scheme"),
        description:
          "Finds schemes by words, category or state, and says whether each is open, closed or not checked yet. Use it when the person names a scheme.",
        inputSchema: z.strictObject({
          query: z.string().max(200).optional().describe('For example "widow pension".'),
          category: z.enum(CATEGORIES as [string, ...string[]]).optional(),
          state: z
            .enum(INDIAN_STATES)
            .optional()
            .describe("The state the person lives in: leaves out other states' schemes."),
        }),
      },
      async (args) => reply(() => listSchemes(args)),
    );
  },
  { serverInfo: { name: "adhikaar", version: "1.0.0" }, instructions: INSTRUCTIONS },
);
