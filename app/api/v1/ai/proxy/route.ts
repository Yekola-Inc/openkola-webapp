import { NextRequest, NextResponse } from "next/server";
import { verifyAuth } from "@/lib/auth/auth-utils";

// This API route acts as a proxy to the HTTP AI bot server
// It allows HTTPS frontend to communicate with HTTP backend

const AI_BOT_URL = process.env.NEXT_PUBLIC_AI_BOT_URL || 'https://ai.staging.openkola.com';

export async function POST(request: NextRequest) {
  try {
    // Verify authentication
    const authResult = await verifyAuth(request);
    if (!authResult.success || !authResult.userId) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const body = await request.json();
    
    // Forward the request to the AI bot
    const response = await fetch(`${AI_BOT_URL}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...body,
        userId: authResult.userId
      })
    });

    if (!response.ok) {
      throw new Error(`AI Bot responded with status ${response.status}`);
    }

    const data = await response.json();
    return NextResponse.json(data);

  } catch (error) {
    console.error("AI Bot proxy error:", error);
    return NextResponse.json(
      { 
        error: "Failed to connect to AI service",
        message: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  // Health check endpoint
  try {
    const response = await fetch(`${AI_BOT_URL}/health`, {
      method: 'GET',
    });

    return NextResponse.json({
      status: response.ok ? 'online' : 'offline',
      botUrl: AI_BOT_URL,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    return NextResponse.json({
      status: 'offline',
      botUrl: AI_BOT_URL,
      error: error instanceof Error ? error.message : "Connection failed",
      timestamp: new Date().toISOString()
    });
  }
}