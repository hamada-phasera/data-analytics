import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(req: NextRequest) {
  try {
    const { stats, columns } = await req.json();

    const apiKey =
      process.env.GEMINI_API_KEY ||
      req.headers.get("x-api-key");

    if (!apiKey) {
      return NextResponse.json({
        insights: ["APIキーを設定するとAIインサイトが利用できます"],
        recommendations: [],
      });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const prompt = `あなたはデータ分析の専門家です。与えられた統計情報からインサイトを抽出してください。
JSON形式で回答: { "insights": ["インサイト1", "インサイト2"], "recommendations": ["推奨1"] }
JSONのみ出力し、マークダウンのコードブロックは使わないでください。

カラム: ${JSON.stringify(columns)}
統計: ${JSON.stringify(stats)}`;

    const result = await model.generateContent({
      contents: [
        { role: "user", parts: [{ text: prompt }] },
      ],
    });

    const text = result.response.text();
    if (!text) {
      return NextResponse.json({ insights: [], recommendations: [] });
    }

    try {
      const cleaned = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
      return NextResponse.json(JSON.parse(cleaned));
    } catch {
      return NextResponse.json({
        insights: [text],
        recommendations: [],
      });
    }
  } catch {
    return NextResponse.json({ insights: [], recommendations: [] });
  }
}
