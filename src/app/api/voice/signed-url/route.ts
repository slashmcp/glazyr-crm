import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function GET() {
  try {
    const apiKey = process.env.ELEVENLABS_API_KEY;
    const agentId = process.env.ELEVENLABS_AGENT_ID;

    if (!apiKey) {
      return NextResponse.json(
        { error: 'ELEVENLABS_API_KEY is not configured on the server.' },
        { status: 500 }
      );
    }

    if (!agentId) {
      return NextResponse.json(
        { error: 'ELEVENLABS_AGENT_ID is not configured on the server.' },
        { status: 500 }
      );
    }

    // Call ElevenLabs signed-url generation endpoint
    const response = await fetch(
      `https://api.elevenlabs.io/v1/convai/conversation/get_signed_url?agent_id=${agentId}`,
      {
        method: 'GET',
        headers: {
          'xi-api-key': apiKey,
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('ElevenLabs API returned error:', errorText);
      return NextResponse.json(
        { error: `ElevenLabs API error: ${response.statusText}`, details: errorText },
        { status: response.status }
      );
    }

    const data = await response.json();
    
    // Check if url is present in response
    if (!data.url) {
      return NextResponse.json(
        { error: 'ElevenLabs did not return a signed URL.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ url: data.url });
  } catch (error: any) {
    console.error('ElevenLabs Signed URL handler error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
