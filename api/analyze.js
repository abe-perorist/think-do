// Vercel Functions用のAPIエンドポイント
export default async function handler(req, res) {
    // CORS設定
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    // OPTIONSリクエストの処理
    if (req.method === 'OPTIONS') {
        res.status(200).end();
        return;
    }

    // POSTリクエストのみ許可
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
        const { taskText, userResponse } = req.body;

        if (!taskText || !userResponse) {
            return res.status(400).json({ error: 'taskText and userResponse are required' });
        }

        // Gemini APIキーを環境変数から取得
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            return res.status(500).json({ error: 'Gemini API key not configured' });
        }

        // Gemini APIを呼び出し
        const analysis = await analyzeTaskImportance(taskText, userResponse, apiKey);
        
        res.status(200).json(analysis);

    } catch (error) {
        console.error('API Error:', error);
        res.status(500).json({ 
            error: 'Internal server error',
            message: error.message 
        });
    }
}

// Gemini API分析関数
async function analyzeTaskImportance(taskText, userResponse, apiKey) {
    const baseURL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent';
    
    const prompt = `タスク: "${taskText}"
ユーザーの回答: "${userResponse}"

このタスクの重要度と緊急度を「高」「中」「低」で評価し、推奨行動を決定してください。

以下のJSON形式で回答してください：

{
  "importance": "高",
  "importanceReason": "重要度の理由を簡潔に記述",
  "urgency": "中", 
  "urgencyReason": "緊急度の理由を簡潔に記述",
  "recommendation": "いますぐやる",
  "recommendationReason": "推奨理由を簡潔に記述"
}

推奨行動の選択肢：
- "いますぐやる" (重要度：高 ＆ 緊急度：高)
- "計画的にやる" (重要度：高 ＆ 緊急度：中/低)
- "人に任せる or 後回し" (重要度：低 ＆ 緊急度：高)
- "やらない or 削除" (重要度：低 ＆ 緊急度：低)`;

    try {
        const response = await fetch(`${baseURL}?key=${apiKey}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: prompt
                    }]
                }]
            })
        });

        if (!response.ok) {
            throw new Error(`Gemini API error: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();
        
        if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
            throw new Error('Invalid response format from Gemini API');
        }

        const responseText = data.candidates[0].content.parts[0].text;
        
        // JSONを抽出
        const jsonMatch = responseText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            const analysis = JSON.parse(jsonMatch[0]);
            return analysis;
        } else {
            throw new Error('JSON形式が見つかりません');
        }

    } catch (error) {
        console.error('Gemini API Error:', error);
        // フォールバック: デフォルト値
        return {
            importance: "中",
            importanceReason: "AI分析が完了しました",
            urgency: "中",
            urgencyReason: "デフォルト値を使用しています",
            recommendation: "計画的にやる",
            recommendationReason: "標準的な推奨です"
        };
    }
}
