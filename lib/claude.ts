import { GoogleGenerativeAI } from '@google/generative-ai';
import type { Change } from './differ';
import type { ListingSnapshot } from './scraper';

export interface Brief {
  briefText: string;
  pixiiPrompt: string;
}

let _genAI: GoogleGenerativeAI | null = null;
function getGenAI() {
  if (!_genAI) _genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
  return _genAI;
}

export async function generateBrief(change: Change, listing: ListingSnapshot): Promise<Brief> {
  if (!process.env.GEMINI_API_KEY) {
    return getMockBrief(change, listing);
  }

  try {
    const model = getGenAI().getGenerativeModel({
      model: 'gemini-1.5-flash',
      systemInstruction: `You are a Pixii creative strategist. Pixii is an AI tool for Amazon sellers that creates professional product images and A+ content in minutes.

Your job: when a competitor makes a listing change, explain the strategic threat and write a ready-to-use Pixii creative brief so the seller can respond immediately.

Be direct, punchy, and action-oriented. Talk like a growth advisor, not a copywriter.`,
    });

    const result = await model.generateContent(`A competitor just changed their Amazon listing. Here's what happened:

Product: ${listing.title}
ASIN: ${listing.asin}
Change: ${change.field}
Before: ${change.oldValue}
After: ${change.newValue}
Severity: ${change.severity}

Write:
1. THREAT (2 sentences max): Why this change matters and what it means for their sales rank
2. YOUR MOVE (1 sentence): What the seller should do right now with Pixii
3. PIXII PROMPT (ready to paste into Pixii): A specific image creation prompt they can use

Format as JSON:
{
  "briefText": "THREAT: ...\\n\\nYOUR MOVE: ...",
  "pixiiPrompt": "Create a product image that..."
}`);

    const text = result.response.text();
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]) as Brief;
    }

    return getMockBrief(change, listing);
  } catch (err) {
    console.error('[gemini] Error generating brief:', err);
    return getMockBrief(change, listing);
  }
}

function getMockBrief(change: Change, listing: ListingSnapshot): Brief {
  const fieldLower = change.field.toLowerCase();

  if (fieldLower.includes('image')) {
    return {
      briefText: `THREAT: Your competitor just switched to a lifestyle hero shot — this converts 18-35% better than white-background images and will push their CTR above yours immediately.\n\nYOUR MOVE: Use Pixii to generate a lifestyle hero image that shows your product in action before they outrank you.`,
      pixiiPrompt: `Create a high-energy lifestyle product photo for "${listing.title}". Show the product being actively used outdoors with natural lighting. Convey performance and energy. Clean composition, professional quality. Main subject centered, background softly blurred.`,
    };
  }

  if (fieldLower.includes('bullet')) {
    return {
      briefText: `THREAT: Your competitor rewrote their bullet points — likely A/B testing new benefit-led copy that converts better. This signals they have data showing what buyers respond to.\n\nYOUR MOVE: Update your A+ content with Pixii to reinforce your unique benefits visually before their new copy pulls your shared customers.`,
      pixiiPrompt: `Create an A+ content module for "${listing.title}" highlighting the top 3 product benefits with icons and clean typography. Dark background, premium feel, benefit-focused layout.`,
    };
  }

  if (fieldLower.includes('price')) {
    return {
      briefText: `THREAT: A price cut signals they're buying market share — lower price with better perceived value will shift purchase intent to them within days.\n\nYOUR MOVE: Counter with stronger visual value perception using Pixii — make your listing look worth more, not less.`,
      pixiiPrompt: `Create a premium lifestyle image for "${listing.title}" that justifies a higher price point. Show quality craftsmanship, upscale context, and aspirational use. Convey "you get what you pay for."`,
    };
  }

  return {
    briefText: `THREAT: This competitor change signals active listing optimization — they're testing what works and you need to respond.\n\nYOUR MOVE: Use Pixii to refresh your creative assets and stay competitive.`,
    pixiiPrompt: `Create a fresh, modern product image for "${listing.title}" with professional studio lighting, clean white background, and multiple angle views. High resolution, Amazon main image compliant.`,
  };
}
