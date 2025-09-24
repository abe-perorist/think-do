// Gemini API 統合
class GeminiAPI {
    constructor() {
        this.apiKey = 'AIzaSyDV9kCWeABFUV3nHw9lfEoucLofQbc1wZ8'; // 提供されたAPIキー
        this.baseURL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent';
        
        // APIキーをローカルストレージにも保存
        localStorage.setItem('gemini_api_key', this.apiKey);
        console.log('Gemini APIキーが設定されました');
    }

    // AI確認質問の生成
    async generateConfirmationQuestion(taskText) {
        if (!this.apiKey) {
            throw new Error('Gemini APIキーが設定されていません');
        }

        const prompt = `
あなたは生産性向上のためのAIアシスタントです。
ユーザーが記録したタスクについて、本当に実行すべきかを判断するための質問を生成してください。

タスク: "${taskText}"

以下の観点から、適切な質問を1つ生成してください：
1. なぜこのタスクをやるのか（目的・理由）
2. いつまでに完了する必要があるか（期限・緊急度）
3. このタスクをやらないとどうなるか（影響・リスク）
4. 他に優先すべきタスクはないか（優先順位）

質問は簡潔で、ユーザーが自分の価値観や優先順位を明確にできるようなものにしてください。
質問のみを返答してください（説明や補足は不要）。
`;

        try {
            const response = await fetch(`${this.baseURL}?key=${this.apiKey}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{
                            text: prompt
                        }]
                    }],
                    generationConfig: {
                        temperature: 0.7,
                        topK: 40,
                        topP: 0.95,
                        maxOutputTokens: 1024,
                    }
                })
            });

            if (!response.ok) {
                throw new Error(`API エラー: ${response.status} ${response.statusText}`);
            }

            const data = await response.json();
            
            if (data.candidates && data.candidates[0] && data.candidates[0].content) {
                return data.candidates[0].content.parts[0].text.trim();
            } else {
                throw new Error('API レスポンスの形式が正しくありません');
            }

        } catch (error) {
            console.error('Gemini API エラー:', error);
            throw error;
        }
    }

    // タスクの重要度判定
    async analyzeTaskImportance(taskText, userResponse) {
        if (!this.apiKey) {
            throw new Error('Gemini APIキーが設定されていません');
        }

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
            const response = await fetch(`${this.baseURL}?key=${this.apiKey}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{
                            text: prompt
                        }]
                    }],
                    generationConfig: {
                        temperature: 0.3,
                        topK: 40,
                        topP: 0.95,
                        maxOutputTokens: 1024,
                    }
                })
            });

            if (!response.ok) {
                throw new Error(`API エラー: ${response.status} ${response.statusText}`);
            }

            const data = await response.json();
            
            if (data.candidates && data.candidates[0] && data.candidates[0].content) {
                const responseText = data.candidates[0].content.parts[0].text.trim();
                
                // JSON形式の回答をパース
                try {
                    // レスポンスからJSON部分を抽出
                    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
                    if (jsonMatch) {
                        const analysis = JSON.parse(jsonMatch[0]);
                        return analysis;
                    } else {
                        throw new Error('JSON形式が見つかりません');
                    }
                } catch (parseError) {
                    console.error('JSON パース エラー:', parseError);
                    console.log('レスポンステキスト:', responseText);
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
            } else {
                throw new Error('API レスポンスの形式が正しくありません');
            }

        } catch (error) {
            console.error('Gemini API エラー:', error);
            throw error;
        }
    }

    // APIキーの確認
    isAPIKeySet() {
        return this.apiKey !== null && this.apiKey.trim() !== '';
    }
}

// グローバルインスタンス
window.geminiAPI = new GeminiAPI();
