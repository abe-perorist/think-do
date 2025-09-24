// Vercel Functions用の質問生成APIエンドポイント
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
        const { taskText } = req.body;

        if (!taskText) {
            return res.status(400).json({ error: 'taskText is required' });
        }

        // Gemini APIキーを環境変数から取得
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            return res.status(500).json({ error: 'Gemini API key not configured' });
        }

        // Gemini APIを呼び出し
        const question = await generateConfirmationQuestion(taskText, apiKey);
        
        res.status(200).json({ question });

    } catch (error) {
        console.error('API Error:', error);
        res.status(500).json({ 
            error: 'Internal server error',
            message: error.message 
        });
    }
}

// Gemini API質問生成関数
async function generateConfirmationQuestion(taskText, apiKey) {
    const baseURL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent';
    
    const prompt = `タスク: "${taskText}"

このタスクについて、ユーザーが本当にやるべきかどうかを判断するために、1つの質問を生成してください。

質問の目的：
- タスクの重要性を確認する
- ユーザーの動機を理解する
- タスクの優先度を判断する

質問の要件：
- 簡潔で分かりやすい
- 1つの質問のみ
- ユーザーが具体的に答えられる内容
- タスクの本質を問う内容

例：
- "なぜこのタスクをやる必要があるのですか？"
- "このタスクの目的は何ですか？"
- "このタスクをやらないとどうなりますか？"

質問のみを回答してください（「質問:」などの接頭辞は不要）。`;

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

        const question = data.candidates[0].content.parts[0].text.trim();
        return question;

    } catch (error) {
        console.error('Gemini API Error:', error);
        // フォールバック: デフォルト質問
        return "なぜこのタスクをやる必要があるのですか？";
    }
}
