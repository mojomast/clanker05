import OpenAI from 'openai';
import { NextRequest, NextResponse } from 'next/server';
import {
  Platform,
  buildTransformationPrompt,
  validatePlatform,
  getSupportedPlatforms,
} from '@/lib/transformations';

function getOpenAI() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error('OPENAI_API_KEY environment variable is not set');
  }
  return new OpenAI({ apiKey });
}

interface TransformRequest {
  content: string;
  platforms: string[];
}

interface TransformResponse {
  [platform: string]: string;
}

interface ErrorResponse {
  error: string;
  details?: string;
}

const RATE_LIMIT_WINDOW = 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 20;
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

function checkRateLimit(identifier: string): boolean {
  const now = Date.now();
  const record = rateLimitStore.get(identifier);

  if (!record || now > record.resetTime) {
    rateLimitStore.set(identifier, {
      count: 1,
      resetTime: now + RATE_LIMIT_WINDOW,
    });
    return true;
  }

  if (record.count >= RATE_LIMIT_MAX_REQUESTS) {
    return false;
  }

  record.count++;
  return true;
}

function getClientIdentifier(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  const ip = forwarded ? forwarded.split(',')[0] : 'unknown';
  return ip;
}

export async function POST(request: NextRequest): Promise<NextResponse<TransformResponse | ErrorResponse>> {
  try {
    const clientIp = getClientIdentifier(request);
    if (!checkRateLimit(clientIp)) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please try again later.' },
        { status: 429 }
      );
    }

    const body: TransformRequest = await request.json();
    const { content, platforms } = body;

    if (!content || typeof content !== 'string') {
      return NextResponse.json(
        { error: 'Content is required and must be a string' },
        { status: 400 }
      );
    }

    if (!platforms || !Array.isArray(platforms) || platforms.length === 0) {
      return NextResponse.json(
        { error: 'Platforms array is required' },
        { status: 400 }
      );
    }

    const invalidPlatforms = platforms.filter((p) => !validatePlatform(p));
    if (invalidPlatforms.length > 0) {
      return NextResponse.json(
        {
          error: `Invalid platforms: ${invalidPlatforms.join(', ')}. Supported: ${getSupportedPlatforms().join(', ')}`,
        },
        { status: 400 }
      );
    }

    const validPlatforms = platforms as Platform[];
    const results: TransformResponse = {};

    const openai = getOpenAI();

    const transformationPromises = validPlatforms.map(async (platform) => {
      const prompt = buildTransformationPrompt(content, platform);

      const completion = await openai.chat.completions.create({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: `You are an expert social media content strategist. Transform content to maximize engagement on each platform while maintaining the core message. Follow platform-specific best practices and character limits.`,
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 1000,
      });

      return {
        platform,
        content: completion.choices[0]?.message?.content || '',
      };
    });

    const transformations = await Promise.all(transformationPromises);

    for (const { platform, content: transformedContent } of transformations) {
      results[platform] = transformedContent;
    }

    return NextResponse.json(results);
  } catch (error) {
    console.error('Transformation error:', error);

    if (error instanceof OpenAI.APIError) {
      return NextResponse.json(
        { error: 'AI service error', details: error.message },
        { status: 502 }
      );
    }

    if (error instanceof Error) {
      return NextResponse.json(
        { error: 'Transformation failed', details: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}

export async function GET(): Promise<NextResponse> {
  return NextResponse.json({
    endpoint: '/api/transform',
    method: 'POST',
    supportedPlatforms: getSupportedPlatforms(),
    rateLimit: {
      windowMs: RATE_LIMIT_WINDOW,
      maxRequests: RATE_LIMIT_MAX_REQUESTS,
    },
  });
}
