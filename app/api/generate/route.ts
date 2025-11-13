import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { generateShortsContent } from '../../../lib/generator';

const InputSchema = z.object({
  topic: z.string().min(3),
  audience: z.string().optional().default('General'),
  tone: z.string().optional().default('Energetic'),
  durationSeconds: z.number().int().min(10).max(59),
  language: z.string().optional().default('English'),
});

export async function POST(req: NextRequest) {
  try {
    const json = await req.json();
    const input = InputSchema.parse(json);

    // Try OpenAI if key exists; otherwise fallback
    const apiKey = process.env.OPENAI_API_KEY;
    if (apiKey) {
      try {
        const openAiResult = await generateViaOpenAI(apiKey, input);
        if (openAiResult) {
          return NextResponse.json(openAiResult);
        }
      } catch {
        // fall through to mock
      }
    }

    const result = generateShortsContent(input);
    return NextResponse.json(result);
  } catch (err: any) {
    return new NextResponse(err?.message || 'Bad Request', { status: 400 });
  }
}

async function generateViaOpenAI(apiKey: string, input: z.infer<typeof InputSchema>) {
  const system = `You are a world-class short-form content strategist for YouTube Shorts. Produce highly structured JSON only.`;
  const user = `Create a viral YouTube Short plan in JSON for the following:
Topic: ${input.topic}
Audience: ${input.audience}
Tone: ${input.tone}
DurationSeconds: ${input.durationSeconds}
Language: ${input.language}

Constraints:
- Return strictly valid JSON matching this TypeScript type (no comments, no markdown):
{
  "hook": string,
  "titleOptions": string[],
  "description": string,
  "hashtags": string[],
  "scriptSegments": { "start": number, "end": number, "text": string, "onScreenText?": string, "broll?": string, "sfx?": string }[],
  "captionsSrt": string,
  "thumbnailConcept": string,
  "bgmPrompt": string,
  "cta": string,
  "timelineBeats": { "t": number, "label": string }[]
}
- Ensure segment times cover 0 to DurationSeconds, are contiguous, and non-overlapping
- captionsSrt must be valid SRT with numeric indices starting at 1
- Optimize for retention: strong hook, frequent cuts, pattern interrupts, and CTA`;

  const body = {
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
    temperature: 0.9,
    response_format: { type: 'json_object' },
  } as const;

  const resp = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
    // 30s timeout is fine in serverless
  });

  if (!resp.ok) return null;
  const data = await resp.json();
  const content = data?.choices?.[0]?.message?.content;
  if (!content) return null;
  try {
    return JSON.parse(content);
  } catch {
    return null;
  }
}
