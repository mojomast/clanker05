export type Platform = 'twitter' | 'linkedin' | 'instagram' | 'tiktok' | 'newsletter' | 'youtube';

export interface TransformationResult {
  content: string;
  hashtags?: string[];
  additionalInfo?: string;
}

export const PLATFORM_PROMPTS: Record<Platform, string> = {
  twitter: `Transform this content for Twitter/X:
- Maximum 280 characters per tweet
- If content exceeds limit, create a thread (number each tweet 1/n, 2/n, etc.)
- Start with a compelling hook
- Extract 3-5 key points
- Use engaging, conversational tone
- Include 2-3 relevant hashtags at the end
- Add a clear call-to-action
- Format: Thread format if needed, otherwise single tweet

Return the transformed content ready to post.`,

  linkedin: `Transform this content for LinkedIn:
- Professional yet conversational tone
- Maximum 1300 characters for main post
- Start with a strong hook or question
- Extract key insights and present them clearly
- Use line breaks for readability
- Add bullet points or numbered lists where appropriate
- Include 3-5 relevant hashtags at the end
- End with a thought-provoking question or call-to-action
- Avoid overly promotional language

Return the transformed content ready to post.`,

  instagram: `Transform this content for Instagram:
- Create an engaging caption (up to 2200 characters)
- Start with a captivating first line (shown before "more")
- Focus on visual storytelling elements
- Use emojis sparingly but effectively
- Extract key points in digestible format
- Include 15-30 relevant hashtags (place at end)
- Add location tag suggestions if relevant
- End with a clear call-to-action
- Consider adding a "save this post" prompt

Return the caption with hashtags.`,

  tiktok: `Transform this content into a TikTok video script:
- Create a 30-60 second video script
- Start with a strong hook (first 3 seconds crucial)
- Structure: Hook -> Value/Story -> CTA
- Include on-screen text suggestions
- Add voiceover/script text
- Suggest visual elements or B-roll
- Include trending sound suggestions if applicable
- Add 3-5 relevant hashtags
- Clear call-to-action at the end
- Keep language casual and relatable

Format:
HOOK: [opening line]
SCRIPT: [full narration]
VISUALS: [on-screen elements]
HASHTAGS: [relevant tags]`,

  newsletter: `Transform this content for an email newsletter:
- Create an excerpt format (200-400 words)
- Start with an engaging subject line
- Write a compelling preview/teaser
- Extract 3-5 key takeaways
- Use clear formatting with headers
- Add "Read more" or link placeholder
- Include a clear call-to-action
- Add P.S. line with additional value
- Personal, direct tone

Format:
SUBJECT: [email subject line]
PREVIEW: [preview text]
CONTENT: [main content]
CTA: [call-to-action]
P.S.: [additional value]`,

  youtube: `Transform this content for YouTube:
- Create an optimized video description
- Start with a compelling first 2-3 lines (shown in search)
- Include video summary (200-300 characters)
- Add timestamp placeholders for key sections
- Include relevant tags/keywords
- Add links section placeholder
- Include subscribe CTA
- Add social media links placeholder
- Optimize for YouTube SEO

Format:
DESCRIPTION: [full description with timestamps]
TIMESTAMPS:
0:00 - [section]
[additional timestamps]
TAGS: [comma-separated tags]
CTA: [subscribe/engage prompt]`
};

export const PLATFORM_CONFIG: Record<Platform, {
  maxLength: number;
  hashtagCount: string;
  tone: string;
  features: string[];
}> = {
  twitter: {
    maxLength: 280,
    hashtagCount: '2-3',
    tone: 'Conversational, punchy',
    features: ['Thread support', 'Hooks', 'CTA']
  },
  linkedin: {
    maxLength: 1300,
    hashtagCount: '3-5',
    tone: 'Professional, thought-provoking',
    features: ['Line breaks', 'Lists', 'Questions']
  },
  instagram: {
    maxLength: 2200,
    hashtagCount: '15-30',
    tone: 'Visual, engaging',
    features: ['Emojis', 'Hashtags', 'Save prompts']
  },
  tiktok: {
    maxLength: 300,
    hashtagCount: '3-5',
    tone: 'Casual, trending',
    features: ['Video script', 'Hooks', 'Visual cues']
  },
  newsletter: {
    maxLength: 400,
    hashtagCount: '0',
    tone: 'Personal, direct',
    features: ['Subject line', 'Preview', 'P.S.']
  },
  youtube: {
    maxLength: 5000,
    hashtagCount: '5-10',
    tone: 'SEO-optimized, informative',
    features: ['Timestamps', 'Tags', 'Links']
  }
};

export function buildTransformationPrompt(content: string, platform: Platform): string {
  const platformPrompt = PLATFORM_PROMPTS[platform];
  return `${platformPrompt}

ORIGINAL CONTENT:
${content}

Transform the above content for ${platform}. Return only the transformed content ready to post.`;
}

export function validatePlatform(platform: string): platform is Platform {
  return Object.keys(PLATFORM_PROMPTS).includes(platform);
}

export function getSupportedPlatforms(): Platform[] {
  return Object.keys(PLATFORM_PROMPTS) as Platform[];
}

export function truncateToLimit(content: string, platform: string): string {
  const config = PLATFORM_CONFIG[platform as Platform];
  if (!config) return content;
  if (content.length <= config.maxLength) return content;
  return content.slice(0, config.maxLength - 3) + '...';
}

export function countHashtags(content: string): number {
  const matches = content.match(/#\w+/g);
  return matches ? matches.length : 0;
}

export function extractHashtags(content: string): string[] {
  const matches = content.match(/#\w+/g);
  return matches ? matches : [];
}
