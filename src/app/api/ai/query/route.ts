import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(req: NextRequest) {
  try {
    const { query, datasetId, columns, sampleRows, stats } = await req.json();

    const apiKey =
      process.env.GEMINI_API_KEY ||
      req.headers.get("x-api-key");

    if (!apiKey) {
      return NextResponse.json(
        {
          type: "insight",
          text: "APIキーが設定されていません。設定ページからGemini APIキーを設定してください。",
        },
        { status: 200 },
      );
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const systemPrompt = `あなたはデータ分析アシスタントです。ユーザーのデータセットに関する質問に答えます。

データセットID: ${datasetId}
カラム情報: ${JSON.stringify(columns || [])}
サンプルデータ（最初の5行）: ${JSON.stringify((sampleRows || []).slice(0, 5))}
統計サマリー: ${JSON.stringify(stats || {})}

以下のJSON形式で回答してください:
{
  "type": "insight" | "chart" | "anomaly" | "prediction",
  "text": "ユーザーへの回答テキスト（日本語）",
  "chartConfig": { "type": "bar|line|pie|area", "xAxis": "カラム名", "yAxis": ["カラム名"] } (チャート推奨時のみ),
  "data": [] (追加データがある場合)
}

回答は常にJSON形式で返してください。JSONのみ出力し、マークダウンのコードブロックは使わないでください。`;

    const result = await model.generateContent({
      contents: [
        { role: "user", parts: [{ text: `${systemPrompt}\n\nユーザーの質問: ${query}` }] },
      ],
    });

    const text = result.response.text();
    if (!text) {
      return NextResponse.json({
        type: "insight",
        text: "回答を生成できませんでした。",
      });
    }

    try {
      const cleaned = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
      const parsed = JSON.parse(cleaned);
      return NextResponse.json(parsed);
    } catch {
      return NextResponse.json({
        type: "insight",
        text: text,
      });
    }
  } catch (error) {
    console.error("AI query error:", error);
    return NextResponse.json(
      {
        type: "insight",
        text: "エラーが発生しました。APIキーの設定を確認してください。",
      },
      { status: 200 },
    );
  }
}
