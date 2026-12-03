export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(501).json({ error: 'Server AI key not configured' });
  }

  try {
    const { mode, rawNote, context, question, snapshot } = req.body || {};
    const prompt =
      mode === 'extract'
        ? `Extract structured JSON from this founder meeting note. Return ONLY valid JSON with keys: summary (string), people (string[]), event (string), discussion_points (string[]), opportunities (string[]), suggested_next_action (string), recommended_follow_up_days (number), suggested_message (string).\nContext: ${JSON.stringify(context || {})}\nNote: ${rawNote}`
        : `You are Connect Intelligence, an AI networking assistant for founders. Answer concisely using ONLY this user activity snapshot: ${JSON.stringify(snapshot || {})}\nQuestion: ${question}`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      }
    );

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';

    if (mode === 'extract') {
      const cleaned = text.replace(/```json|```/g, '').trim();
      return res.status(200).json(JSON.parse(cleaned));
    }
    return res.status(200).json({ answer: text });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'AI request failed' });
  }
}
