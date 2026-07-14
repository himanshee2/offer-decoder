import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
const MODEL = "llama-3.3-70b-versatile";

export interface ExtractedOffer {
  companyName: string;
  roleTitle: string;
  ctcAnnual: number | null;
  fixedAnnual: number | null;
  variableAnnual: number | null;
  bonusAnnual: number | null;
  pfEmployerAnnual: number | null;
  gratuityAnnual: number | null;
  noticePeriodDays: number | null;
  bondMonths: number | null;
}

export interface RedFlag {
  severity: "low" | "medium" | "high";
  title: string;
  explanation: string;
}

/**
 * Strips markdown code fences that LLMs sometimes wrap JSON in, then parses.
 * If parsing still fails, we throw a clear error rather than silently
 * returning garbage — the caller decides how to surface that to the user.
 */
function parseJsonResponse<T>(raw: string): T {
  const cleaned = raw.replace(/```json|```/g, "").trim();
  return JSON.parse(cleaned) as T;
}

export async function extractOfferData(rawText: string): Promise<ExtractedOffer> {
  const completion = await groq.chat.completions.create({
    model: MODEL,
    temperature: 0, // deterministic extraction — we want facts, not creativity
    messages: [
      {
        role: "system",
        content: `You extract structured salary data from Indian job offer letters.
Respond with ONLY a raw JSON object, no markdown, no preamble, matching exactly this shape:
{
  "companyName": string,
  "roleTitle": string,
  "ctcAnnual": number|null,
  "fixedAnnual": number|null,
  "variableAnnual": number|null,
  "bonusAnnual": number|null,
  "pfEmployerAnnual": number|null,
  "gratuityAnnual": number|null,
  "noticePeriodDays": number|null,
  "bondMonths": number|null
}
All monetary values are annual figures in INR (convert lakhs to numbers, e.g. "6 LPA" -> 600000).
If a field genuinely cannot be found in the text, use null. Never invent numbers.`,
      },
      { role: "user", content: rawText },
    ],
  });

  const raw = completion.choices[0]?.message?.content ?? "{}";
  return parseJsonResponse<ExtractedOffer>(raw);
}

export async function detectRedFlags(
  rawText: string,
  extracted: ExtractedOffer
): Promise<RedFlag[]> {
  const completion = await groq.chat.completions.create({
    model: MODEL,
    temperature: 0.2,
    messages: [
      {
        role: "system",
        content: `You are a cautious career advisor reviewing Indian job offer letters for
freshers. Identify clauses that are risky, vague, or unusually unfavorable to the
candidate — e.g. long service bonds, vague "variable pay" with no clear criteria,
excessive notice periods, one-sided termination clauses, unpaid training bonds.
Do NOT invent issues that aren't supported by the text.
Respond with ONLY a raw JSON array, no markdown, matching exactly this shape:
[{ "severity": "low"|"medium"|"high", "title": string, "explanation": string }]
If there is nothing concerning, respond with an empty array [].`,
      },
      {
        role: "user",
        content: `Offer letter text:\n${rawText}\n\nExtracted data:\n${JSON.stringify(extracted)}`,
      },
    ],
  });

  const raw = completion.choices[0]?.message?.content ?? "[]";
  return parseJsonResponse<RedFlag[]>(raw);
}
