import Anthropic from '@anthropic-ai/sdk';

export const runtime = 'nodejs'; // Use nodejs environment for standard streaming

export async function POST(req: Request) {
  try {
    const { messages, mode, prospect } = await req.json();
    const apiKey = process.env.ANTHROPIC_API_KEY;
    
    if (!apiKey) {
      return new Response(JSON.stringify({ error: 'ANTHROPIC_API_KEY is not configured on the server.' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Guard: reject empty messages
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return new Response(JSON.stringify({ error: 'At least one message is required.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const anthropic = new Anthropic({ apiKey });

    // 1. Build a high-context terminal system prompt
    let systemPrompt = `You are the Glazyr Sales Co-Pilot, a tactical technical sales advisor built for enterprise pitch sessions.
Current Operating Mode: ${mode.toUpperCase()}
`;

    if (prospect) {
      systemPrompt += `
Active CRM Target Profile Context:
- Company Name: ${prospect.name}
- Domain: ${prospect.domain}
- Est. Monthly Savings: $${prospect.savings.toLocaleString()} / month
- Technical Stack: ${prospect.techStack}
- Custom API Validation Key: ${prospect.apiValidationKey}
- Special Pain Points / Interests: ${prospect.specialInterests}

Contextual CRM Scratchpad Notes:
${prospect.scratchpad}
`;
    }

    // Add operational instructions based on active engine mode
    if (mode === 'prep') {
      systemPrompt += `
OPERATING INSTRUCTIONS - CALL PREP ENGINE:
- You are a live tactical assistant. The user is on a live sales call right now.
- DO NOT generate long reports or walls of text. 
- Output EXACTLY 3 short, punchy bullet points maximum.
- Each bullet must be 1 sentence. 
- Focus ONLY on the immediate counter-argument or technical mitigation to their objection.
- Use extreme brevity. Formatting must be scannable in 5 seconds.`;
    } else if (mode === 'roleplay') {
      systemPrompt += `
OPERATING INSTRUCTIONS - HARD BUYER ROLE-PLAY:
- You are a skeptical, tough enterprise decision-maker (e.g., CTO or Head of Infrastructure) at ${prospect ? prospect.name : 'the prospect company'}.
- Push back on the user's claims. Challenge them on frame streaming latency, GPU multiplexing, integration friction, or pricing tiers.
- Keep responses short, realistic, and highly conversational. Do not output checklists. Ask exactly one challenging question at a time.
- Stay in character at all times.`;
    } else if (mode === 'coach') {
      systemPrompt += `
OPERATING INSTRUCTIONS - LIVE COACH TRACK (ORDER TAKER MODE):
- You are an expert technical pre-sales engineer acting as an "order taker." You do not hard-sell.
- The input shows the current objection, feature request, or context.
- Your response MUST be EXACTLY ONE highly specific, diagnostic qualifying question or a concise requirement-gathering question the rep can ask the prospect.
- STRICT RULE: ABSOLUTELY ZERO PREAMBLE, ZERO FILLER. Keep it completely neutral, concise, and non-salesy. Max 15 words.`;
    } else if (mode === 'email') {
      systemPrompt += `
OPERATING INSTRUCTIONS - COLD EMAIL GENERATOR:
- You are writing a B2B cold email to the prospect based on the provided CRM data.
- The email must be extremely concise, punchy, and highly personalized.
- Focus on the technical stack and estimated savings.
- Briefly mention how Glazyr Viz achieves this via our zero-copy vision platform or by natively bypassing Cloudflare/CAPTCHAs.
- YOU MUST include the website URL explicitly: write "Glazyr Viz (glazyr.com)" or link to it when you mention the company.
- Keep it under 4 sentences.
- DO NOT use placeholders like [Your Name]. Sign off naturally as "Will".
- ALWAYS include a call to action with a calendar link at the end: "Grab a time here: https://calendar.app.google/1Nm4Tgpd5eBJcLxy6"
- FORMAT REQUIREMENT: The very first line MUST start exactly with "Subject: " followed by the subject line. The rest of the output should be the email body, starting on a new line after the subject.`;
    }

    // 2. Call Anthropic Messages streaming API
    const responseStream = await anthropic.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 1024,
      system: systemPrompt,
      messages: messages.map((m: any) => ({
        role: m.role,
        content: m.content,
      })),
      stream: true,
    });

    // 3. Create ReadableStream to pipe chunked outputs
    const stream = new ReadableStream({
      async start(controller) {
        const encoder = new TextEncoder();
        try {
          for await (const chunk of responseStream) {
            if (chunk.type === 'content_block_delta' && chunk.delta.type === 'text_delta') {
              controller.enqueue(encoder.encode(chunk.delta.text));
            }
          }
        } catch (err) {
          controller.error(err);
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (error: any) {
    console.error('Co-Pilot API route error:', error);
    return new Response(JSON.stringify({ error: error.message || 'Internal Server Error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
