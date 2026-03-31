import { Router, type IRouter } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";
import { generateImageBuffer } from "@workspace/integrations-openai-ai-server/image";

const router: IRouter = Router();

// Generate content metadata from a prompt
router.post("/generate-metadata", async (req, res) => {
  try {
    const { prompt, type } = req.body;
    if (!prompt) return res.status(400).json({ error: "prompt is required" });

    const contentType = type || "movie";
    const systemPrompt = `You are an AI content metadata generator for a streaming platform called AI Stream. 
Given a content concept/prompt, generate detailed metadata for a ${contentType}.
Respond ONLY with valid JSON matching this exact structure:
{
  "title": "compelling title",
  "description": "2-3 sentence engaging description for the platform listing",
  "genre": "one of: Sci-Fi, Action, Drama, Thriller, Horror, Mystery, Documentary, Animation, Comedy, Romance, Fantasy, Technology",
  "rating": "one of: G, PG, PG-13, R, NR, TV-G, TV-PG, TV-14, TV-MA",
  "aiModel": "which AI model was conceptually used (e.g. Sora, Runway Gen-3, Pika Labs, Stable Diffusion)",
  "tags": ["3-5 relevant tags"],
  "thumbnailPrompt": "detailed image generation prompt for a vertical movie poster thumbnail (portrait orientation, cinematic)",
  "bannerPrompt": "detailed image generation prompt for a wide banner image (landscape orientation, cinematic, atmospheric)"
}`;

    const response = await openai.chat.completions.create({
      model: "gpt-5.2",
      max_completion_tokens: 1024,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: `Generate metadata for this ${contentType}: ${prompt}` },
      ],
    });

    const raw = response.choices[0]?.message?.content ?? "{}";
    const cleaned = raw.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
    const metadata = JSON.parse(cleaned);
    res.json(metadata);
  } catch (err) {
    req.log.error({ err }, "Error generating metadata");
    res.status(500).json({ error: "Failed to generate metadata" });
  }
});

// Generate a thumbnail or banner image
router.post("/generate-image", async (req, res) => {
  try {
    const { prompt, size } = req.body;
    if (!prompt) return res.status(400).json({ error: "prompt is required" });

    const imageSize = size === "512x512" ? "512x512" : "1024x1024";
    const buffer = await generateImageBuffer(
      `Cinematic AI-generated streaming content art. ${prompt}. Professional quality, dramatic lighting, no text overlays.`,
      imageSize,
    );
    res.json({ b64_json: buffer.toString("base64") });
  } catch (err) {
    req.log.error({ err }, "Error generating image");
    res.status(500).json({ error: "Failed to generate image" });
  }
});

export default router;
