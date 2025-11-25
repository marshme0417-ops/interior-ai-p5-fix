import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  
  const { image } = req.body;
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
  
  const prompt = `この部屋写真を見て、インテリアを素敵にする家具を5〜8個提案して。
出力は必ず以下のJSON形式で、日本語で：
{
  "furniture": [
    {"name": "ソファ", "x": 0.3, "y": 0.6, "w": 200, "h": 100, "color": "#8B4513"},
    {"name": "観葉植物", "x": 0.8, "y": 0.4, "w": 80, "h": 120, "color": "#228B22"}
  ]
}
x,yは0〜1の割合で配置場所。色は16進数。モダンで落ち着いた雰囲気にしてください。`;

  const result = await model.generateContent([
    prompt,
    { inlineData: { data: image, mimeType: "image/jpeg" }}
  ]);
  
  const text = result.response.text();
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  const json = jsonMatch ? JSON.parse(jsonMatch[0]) : {furniture: []};
  
  res.status(200).json(json);
}