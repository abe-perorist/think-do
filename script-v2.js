// Think-Do v2.0 - 2タブ構成版 JavaScript

class ThinkDoAppV2 {
    constructor() {
        this.recognition = null;
        this.isRecording = false;
        this.currentTranscript = '';
        this.tasks = this.loadTasks();
        this.inboxTasks = this.loadInboxTasks();
        this.currentTab = 'inbox';
        
        this.initializeApp();
        this.setupEventListeners();
        this.renderAll();
    }

    // アプリの初期化
    initializeApp() {
        // Web Speech APIの初期化
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.recognition = new SpeechRecognition();
            this.recognition.continuous = false;
            this.recognition.interimResults = false;
            this.recognition.lang = 'ja-JP';
            
            this.recognition.onresult = (event) => {
                this.currentTranscript = event.results[0][0].transcript;
                this.showTranscriptResult();
            };
            
            this.recognition.onerror = (event) => {
                console.error('音声認識エラー:', event.error);
                this.showNotification('音声認識に失敗しました', 'error');
                this.stopRecording();
            };
            
            this.recognition.onend = () => {
                this.stopRecording();
            };
        } else {
            console.warn('このブラウザは音声認識をサポートしていません');
        }
    }

    // イベントリスナーの設定
    setupEventListeners() {
        // タブナビゲーション
        document.getElementById('inboxNavBtn').addEventListener('click', () => {
            this.switchTab('inbox');
        });

        document.getElementById('todayNavBtn').addEventListener('click', () => {
            this.switchTab('today');
        });

        // 入力方法の切り替え
        document.getElementById('textTab').addEventListener('click', () => {
            this.switchToTextInput();
        });

        document.getElementById('voiceTab').addEventListener('click', () => {
            this.switchToVoiceInput();
        });

        // 録音ボタン
        document.getElementById('recordBtn').addEventListener('click', () => {
            if (this.isRecording) {
                this.stopRecording();
            } else {
                this.startRecording();
            }
        });

        // 音声入力の保存ボタン
        document.getElementById('saveBtn').addEventListener('click', () => {
            this.saveToInbox();
        });

        // 音声入力のキャンセルボタン
        document.getElementById('cancelBtn').addEventListener('click', () => {
            this.cancelTranscript();
        });

        // テキスト入力の保存ボタン
        document.getElementById('saveTextBtn').addEventListener('click', () => {
            this.saveTextToInbox();
        });

        // テキスト入力のクリアボタン
        document.getElementById('clearTextBtn').addEventListener('click', () => {
            this.clearTextInput();
        });

        // モーダル関連
        document.getElementById('closeModal').addEventListener('click', () => {
            this.closeModal();
        });

        document.getElementById('doTaskBtn').addEventListener('click', () => {
            this.addToTodayTasks();
        });

        document.getElementById('dontDoBtn').addEventListener('click', () => {
            this.removeFromInbox();
        });

        // AI分析ボタン
        document.getElementById('analyzeBtn').addEventListener('click', () => {
            this.analyzeTaskWithAI();
        });

        // モーダル外クリックで閉じる
        document.getElementById('aiModal').addEventListener('click', (e) => {
            if (e.target.id === 'aiModal') {
                this.closeModal();
            }
        });
    }

    // タブ切り替え
    switchTab(tabName) {
        this.currentTab = tabName;
        
        // タブコンテンツの切り替え
        document.getElementById('inboxTab').classList.toggle('active', tabName === 'inbox');
        document.getElementById('todayTab').classList.toggle('active', tabName === 'today');
        
        // ナビゲーションボタンの切り替え
        document.getElementById('inboxNavBtn').classList.toggle('active', tabName === 'inbox');
        document.getElementById('todayNavBtn').classList.toggle('active', tabName === 'today');
        
        // アニメーション効果
        const activeTab = document.getElementById(tabName + 'Tab');
        activeTab.classList.add('fade-in');
        setTimeout(() => {
            activeTab.classList.remove('fade-in');
        }, 300);
    }

    // 録音開始
    startRecording() {
        if (!this.recognition) {
            this.showNotification('音声認識が利用できません', 'error');
            return;
        }

        this.isRecording = true;
        this.currentTranscript = '';
        
        const recordBtn = document.getElementById('recordBtn');
        const recordingStatus = document.getElementById('recordingStatus');
        const transcriptResult = document.getElementById('transcriptResult');
        
        recordBtn.classList.add('recording');
        recordBtn.querySelector('.btn-text').textContent = '録音停止';
        recordingStatus.classList.remove('hidden');
        transcriptResult.classList.add('hidden');
        
        this.recognition.start();
        this.showNotification('録音を開始しました');
    }

    // 録音停止
    stopRecording() {
        this.isRecording = false;
        
        const recordBtn = document.getElementById('recordBtn');
        const recordingStatus = document.getElementById('recordingStatus');
        
        recordBtn.classList.remove('recording');
        recordBtn.querySelector('.btn-text').textContent = 'タップして録音';
        recordingStatus.classList.add('hidden');
        
        if (this.recognition) {
            this.recognition.stop();
        }
    }

    // 認識結果の表示
    showTranscriptResult() {
        const transcriptResult = document.getElementById('transcriptResult');
        const transcriptText = document.getElementById('transcriptText');
        
        transcriptText.textContent = this.currentTranscript;
        transcriptResult.classList.remove('hidden');
        transcriptResult.classList.add('slide-up');
    }

    // Inboxに保存
    saveToInbox() {
        if (!this.currentTranscript.trim()) {
            this.showNotification('テキストが空です', 'error');
            return;
        }

        const task = {
            id: Date.now(),
            text: this.currentTranscript.trim(),
            timestamp: new Date().toISOString(),
            status: 'pending',
            inputMethod: 'voice'
        };

        this.inboxTasks.push(task);
        this.saveInboxTasks();
        this.renderAll();
        
        this.cancelTranscript();
        this.showNotification('Inboxに保存しました');
        
        // Google Analytics イベント追跡
        if (typeof gtag !== 'undefined') {
            gtag('event', 'task_created', {
                'task_method': 'voice',
                'task_length': task.text.length
            });
        }
        
        // バッジを更新
        this.updateNavBadge();
    }

    // 認識結果をキャンセル
    cancelTranscript() {
        this.currentTranscript = '';
        document.getElementById('transcriptResult').classList.add('hidden');
    }

    // 音声入力に切り替え
    switchToVoiceInput() {
        document.getElementById('voiceTab').classList.add('active');
        document.getElementById('textTab').classList.remove('active');
        document.getElementById('voiceInputArea').classList.remove('hidden');
        document.getElementById('textInputArea').classList.add('hidden');
    }

    // テキスト入力に切り替え
    switchToTextInput() {
        document.getElementById('textTab').classList.add('active');
        document.getElementById('voiceTab').classList.remove('active');
        document.getElementById('textInputArea').classList.remove('hidden');
        document.getElementById('voiceInputArea').classList.add('hidden');
    }

    // テキスト入力をInboxに保存
    saveTextToInbox() {
        const textInput = document.getElementById('textInput');
        const text = textInput.value.trim();
        
        if (!text) {
            this.showNotification('テキストが空です', 'error');
            return;
        }

        const task = {
            id: Date.now(),
            text: text,
            timestamp: new Date().toISOString(),
            status: 'pending',
            inputMethod: 'text'
        };

        this.inboxTasks.push(task);
        this.saveInboxTasks();
        this.renderAll();
        
        this.clearTextInput();
        this.showNotification('Inboxに保存しました');
        
        // Google Analytics イベント追跡
        if (typeof gtag !== 'undefined') {
            gtag('event', 'task_created', {
                'task_method': 'text',
                'task_length': task.text.length
            });
        }
        
        // バッジを更新
        this.updateNavBadge();
    }

    // テキスト入力をクリア
    clearTextInput() {
        document.getElementById('textInput').value = '';
    }

    // 今日のタスクに追加
    addToTodayTasks() {
        const taskId = parseInt(document.getElementById('aiModal').dataset.taskId);
        const modalTaskText = document.getElementById('modalTaskText').textContent;
        
        // 新しいタスクを作成
        const task = {
            id: Date.now(),
            text: modalTaskText,
            timestamp: new Date().toISOString(),
            completed: false,
            addedDate: new Date().toISOString().split('T')[0]
        };

        // 今日のタスクに追加
        this.tasks.push(task);
        this.saveTasks();
        
        // Inboxから元のタスクを削除
        this.inboxTasks = this.inboxTasks.filter(task => task.id !== taskId);
        this.saveInboxTasks();
        
        this.renderAll();
        this.closeModal();
        this.showNotification('今日のタスクに追加しました');
        
        // Google Analytics イベント追跡
        if (typeof gtag !== 'undefined') {
            gtag('event', 'task_confirmed', {
                'action': 'do',
                'task_length': modalTaskText.length
            });
        }
        
        // Todayタブに切り替え
        this.switchTab('today');
    }

    // Inboxから削除
    removeFromInbox() {
        const taskId = parseInt(document.getElementById('aiModal').dataset.taskId);
        this.inboxTasks = this.inboxTasks.filter(task => task.id !== taskId);
        this.saveInboxTasks();
        this.renderAll();
        this.closeModal();
        this.showNotification('タスクを削除しました');
        
        // Google Analytics イベント追跡
        if (typeof gtag !== 'undefined') {
            gtag('event', 'task_confirmed', {
                'action': 'dont_do',
                'task_length': 0
            });
        }
        
        // バッジを更新
        this.updateNavBadge();
    }

    // AI確認モーダルを表示
    async showAIConfirmation(taskId) {
        const task = this.inboxTasks.find(t => t.id === taskId);
        if (!task) return;

        document.getElementById('modalTaskText').textContent = task.text;
        document.getElementById('aiModal').dataset.taskId = taskId;
        document.getElementById('aiModal').classList.remove('hidden');

        // モーダルの状態をリセット
        this.resetModalState();

        // AI質問を生成
        await this.generateAIQuestion(task.text);
    }

    // モーダルの状態をリセット
    resetModalState() {
        // 全てのエリアを非表示
        document.getElementById('aiLoading').classList.add('hidden');
        document.getElementById('aiQuestionContent').classList.add('hidden');
        document.getElementById('userResponseArea').classList.add('hidden');
        document.getElementById('aiAnalysisArea').classList.add('hidden');
        document.getElementById('finalDecisionArea').classList.add('hidden');
        
        // 入力フィールドをクリア
        document.getElementById('userResponseInput').value = '';
    }

    // AI質問を生成
    async generateAIQuestion(taskText) {
        try {
            // ローディング表示
            document.getElementById('aiLoading').classList.remove('hidden');

            // Vercel Functions APIで質問を生成
            const question = await this.generateQuestion(taskText);
            
            // 質問を表示
            document.getElementById('aiQuestionText').textContent = question;
            document.getElementById('aiLoading').classList.add('hidden');
            document.getElementById('aiQuestionContent').classList.remove('hidden');
            document.getElementById('userResponseArea').classList.remove('hidden');

        } catch (error) {
            console.error('AI質問生成エラー:', error);
            document.getElementById('aiLoading').classList.add('hidden');
            
            // フォールバック: デフォルト質問
            document.getElementById('aiQuestionText').textContent = 'なぜこのタスクをやるのですか？';
            document.getElementById('aiQuestionContent').classList.remove('hidden');
            document.getElementById('userResponseArea').classList.remove('hidden');
            
            this.showNotification('AI質問の生成に失敗しました。デフォルト質問を使用します。', 'error');
        }
    }

    // AI分析を実行
    async analyzeTaskWithAI() {
        const userResponse = document.getElementById('userResponseInput').value.trim();
        if (!userResponse) {
            this.showNotification('回答を入力してください', 'error');
            return;
        }

        const taskText = document.getElementById('modalTaskText').textContent;

        try {
            // 分析エリアを表示
            document.getElementById('aiAnalysisArea').classList.remove('hidden');
            document.querySelector('.analysis-loading').classList.remove('hidden');
            document.getElementById('analysisResult').classList.add('hidden');

            // Vercel Functions APIで分析
            const analysis = await this.analyzeTask(taskText, userResponse);
            
            // 分析結果を表示
            this.displayAnalysisResult(analysis);

            // ローディングを非表示、結果を表示
            document.querySelector('.analysis-loading').classList.add('hidden');
            document.getElementById('analysisResult').classList.remove('hidden');
            document.getElementById('finalDecisionArea').classList.remove('hidden');

        } catch (error) {
            console.error('AI分析エラー:', error);
            document.querySelector('.analysis-loading').classList.add('hidden');
            
            // エラーの詳細を表示
            let errorMessage = 'AI分析に失敗しました';
            if (error.message) {
                errorMessage += ': ' + error.message;
            }
            this.showNotification(errorMessage, 'error');
            
            // フォールバック: デフォルト分析結果を表示
            const defaultAnalysis = {
                importance: "中",
                importanceReason: "AI分析に失敗したため、デフォルト値を表示しています。",
                urgency: "中",
                urgencyReason: "標準的な評価です。",
                recommendation: "計画的にやる",
                recommendationReason: "デフォルトの推奨です。"
            };
            this.displayAnalysisResult(defaultAnalysis);
            
            document.getElementById('analysisResult').classList.remove('hidden');
            document.getElementById('finalDecisionArea').classList.remove('hidden');
        }
    }

    // 分析結果を表示
    displayAnalysisResult(analysis) {
        // 重要度の表示
        const importanceElement = document.getElementById('importanceScore');
        importanceElement.textContent = analysis.importance;
        importanceElement.className = `score-value importance-${analysis.importance}`;
        
        // 緊急度の表示
        const urgencyElement = document.getElementById('urgencyScore');
        urgencyElement.textContent = analysis.urgency;
        urgencyElement.className = `score-value urgency-${analysis.urgency}`;
        
        // 分析理由の表示
        document.getElementById('analysisReason').innerHTML = `
            <strong>重要度:</strong> ${analysis.importance} - ${analysis.importanceReason}<br>
            <strong>緊急度:</strong> ${analysis.urgency} - ${analysis.urgencyReason}
        `;
        
        // 推奨の表示
        const recommendationElement = document.getElementById('analysisRecommendation');
        const recommendationText = this.getRecommendationText(analysis.recommendation);
        recommendationElement.innerHTML = `
            <div class="recommendation-content">
                <div class="recommendation-icon">${this.getRecommendationIcon(analysis.recommendation)}</div>
                <div class="recommendation-text">
                    <strong>${recommendationText}</strong><br>
                    <span class="recommendation-reason">${analysis.recommendationReason}</span>
                </div>
            </div>
        `;
    }

    // 推奨テキストを取得
    getRecommendationText(recommendation) {
        const recommendations = {
            "いますぐやる": "🔥いますぐやる🔥",
            "計画的にやる": "⏳計画的にやる⏳",
            "人に任せる or 後回し": "🤝人に任せる or 後回し🤝",
            "やらない or 削除": "🗑️やらない or 削除🗑️"
        };
        return recommendations[recommendation] || recommendation;
    }

    // 推奨アイコンを取得
    getRecommendationIcon(recommendation) {
        const icons = {
            "いますぐやる": "🔥",
            "計画的にやる": "⏳",
            "人に任せる or 後回し": "🤝",
            "やらない or 削除": "🗑️"
        };
        return icons[recommendation] || "📋";
    }

    // Vercel Functions API: 質問生成
    async generateQuestion(taskText) {
        try {
            const response = await fetch('/api/question', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ taskText })
            });

            if (!response.ok) {
                throw new Error(`API error: ${response.status}`);
            }

            const data = await response.json();
            return data.question;

        } catch (error) {
            console.error('Question generation error:', error);
            return "なぜこのタスクをやる必要があるのですか？";
        }
    }

    // Vercel Functions API: タスク分析
    async analyzeTask(taskText, userResponse) {
        try {
            const response = await fetch('/api/analyze', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ taskText, userResponse })
            });

            if (!response.ok) {
                throw new Error(`API error: ${response.status}`);
            }

            const analysis = await response.json();
            return analysis;

        } catch (error) {
            console.error('Task analysis error:', error);
            // フォールバック: デフォルト分析結果
            return {
                importance: "中",
                importanceReason: "AI分析に失敗したため、デフォルト値を表示しています。",
                urgency: "中",
                urgencyReason: "標準的な評価です。",
                recommendation: "計画的にやる",
                recommendationReason: "デフォルトの推奨です。"
            };
        }
    }

    // モーダルを閉じる
    closeModal() {
        document.getElementById('aiModal').classList.add('hidden');
    }

    // タスクの完了/未完了を切り替え
    toggleTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            task.completed = !task.completed;
            this.saveTasks();
            this.renderAll();
            
            // Google Analytics イベント追跡
            if (typeof gtag !== 'undefined') {
                gtag('event', 'task_completed', {
                    'task_status': task.completed ? 'completed' : 'uncompleted',
                    'task_length': task.text.length
                });
            }
            
            // 完了アニメーション
            const taskElement = document.querySelector(`[data-task-id="${taskId}"]`);
            if (taskElement) {
                taskElement.classList.add('completing');
                setTimeout(() => {
                    taskElement.classList.remove('completing');
                }, 500);
            }
            
            this.showNotification(task.completed ? 'タスクを完了しました！' : 'タスクを未完了に戻しました');
        }
    }

    // タスクを削除
    deleteTask(taskId) {
        this.tasks = this.tasks.filter(task => task.id !== taskId);
        this.saveTasks();
        this.renderAll();
        this.showNotification('タスクを削除しました');
    }

    // タスクテキストを編集（Inbox用）
    editTaskText(taskId) {
        const task = this.inboxTasks.find(t => t.id === taskId);
        if (!task) return;

        const newText = prompt('タスクを編集してください:', task.text);
        if (newText !== null && newText.trim() !== '') {
            task.text = newText.trim();
            this.saveInboxTasks();
            this.renderAll();
            this.showNotification('タスクを更新しました');
        }
    }

    // 今日のタスクテキストを編集
    editTodayTaskText(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (!task) return;

        const newText = prompt('タスクを編集してください:', task.text);
        if (newText !== null && newText.trim() !== '') {
            task.text = newText.trim();
            this.saveTasks();
            this.renderAll();
            this.showNotification('タスクを更新しました');
        }
    }

    // 全画面の描画
    renderAll() {
        this.renderInboxTasks();
        this.renderTodayTasks();
        this.renderCompletedTasks();
        this.updateCounts();
        this.updateNavBadge();
    }

    // Inboxタスクの描画
    renderInboxTasks() {
        const container = document.getElementById('inboxTasks');
        
        if (this.inboxTasks.length === 0) {
            container.innerHTML = '<div class="empty-state">Inboxは空です<br>思いついたことを記録してみましょう</div>';
            return;
        }

        container.innerHTML = this.inboxTasks.map(task => `
            <div class="task-item" data-task-id="${task.id}">
                <span class="task-text" onclick="app.editTaskText(${task.id})" title="クリックして編集">${this.escapeHtml(task.text)}</span>
                <div class="task-actions">
                    <button class="task-btn edit-btn" onclick="app.showAIConfirmation(${task.id})">AI確認</button>
                </div>
            </div>
        `).join('');
    }

    // 今日のタスクの描画
    renderTodayTasks() {
        const container = document.getElementById('todayTasks');
        const todayTasks = this.tasks.filter(task => !task.completed);
        
        if (todayTasks.length === 0) {
            container.innerHTML = '<div class="empty-state">今日のタスクはありません<br>Inboxからタスクを追加しましょう</div>';
            return;
        }

        container.innerHTML = todayTasks.map(task => `
            <div class="task-item" data-task-id="${task.id}">
                <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} 
                       onchange="app.toggleTask(${task.id})">
                <span class="task-text" onclick="app.editTodayTaskText(${task.id})" title="クリックして編集">${this.escapeHtml(task.text)}</span>
                <div class="task-actions">
                    <button class="task-btn delete-btn" onclick="app.deleteTask(${task.id})">削除</button>
                </div>
            </div>
        `).join('');
    }

    // 完了したタスクの描画
    renderCompletedTasks() {
        const container = document.getElementById('completedTasks');
        const completedTasks = this.tasks.filter(task => task.completed);
        
        if (completedTasks.length === 0) {
            container.innerHTML = '<div class="empty-state">完了したタスクはありません</div>';
            return;
        }

        container.innerHTML = completedTasks.map(task => `
            <div class="task-item completed" data-task-id="${task.id}">
                <input type="checkbox" class="task-checkbox" checked 
                       onchange="app.toggleTask(${task.id})">
                <span class="task-text">${this.escapeHtml(task.text)}</span>
                <div class="task-actions">
                    <button class="task-btn delete-btn" onclick="app.deleteTask(${task.id})">削除</button>
                </div>
            </div>
        `).join('');
    }

    // カウントの更新
    updateCounts() {
        const inboxCount = this.inboxTasks.length;
        const todayCount = this.tasks.filter(task => !task.completed).length;
        const completedCount = this.tasks.filter(task => task.completed).length;
        
        document.getElementById('inboxCount').textContent = inboxCount;
        document.getElementById('todayCount').textContent = todayCount;
        document.getElementById('completedCount').textContent = `完了: ${completedCount}`;
    }

    // ナビゲーションバッジの更新
    updateNavBadge() {
        const inboxCount = this.inboxTasks.length;
        const badge = document.getElementById('inboxNavBadge');
        
        if (inboxCount > 0) {
            badge.textContent = inboxCount;
            badge.classList.remove('hidden');
        } else {
            badge.classList.add('hidden');
        }
    }

    // 通知の表示
    showNotification(message, type = 'success') {
        const notification = document.getElementById('notification');
        const notificationText = document.getElementById('notificationText');
        
        notificationText.textContent = message;
        notification.className = `notification ${type}`;
        notification.classList.remove('hidden');
        notification.classList.add('show');
        
        // Google Analytics イベント追跡
        if (typeof gtag !== 'undefined') {
            gtag('event', 'notification_shown', {
                'notification_type': type,
                'message': message
            });
        }
        
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                notification.classList.add('hidden');
            }, 300);
        }, 3000);
    }

    // HTMLエスケープ
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // ローカルストレージからタスクを読み込み
    loadTasks() {
        try {
            const saved = localStorage.getItem('thinkdo_tasks');
            return saved ? JSON.parse(saved) : [];
        } catch (error) {
            console.error('タスクの読み込みエラー:', error);
            return [];
        }
    }

    // ローカルストレージにタスクを保存
    saveTasks() {
        try {
            localStorage.setItem('thinkdo_tasks', JSON.stringify(this.tasks));
        } catch (error) {
            console.error('タスクの保存エラー:', error);
        }
    }

    // ローカルストレージからInboxタスクを読み込み
    loadInboxTasks() {
        try {
            const saved = localStorage.getItem('thinkdo_inbox');
            return saved ? JSON.parse(saved) : [];
        } catch (error) {
            console.error('Inboxタスクの読み込みエラー:', error);
            return [];
        }
    }

    // ローカルストレージにInboxタスクを保存
    saveInboxTasks() {
        try {
            localStorage.setItem('thinkdo_inbox', JSON.stringify(this.inboxTasks));
        } catch (error) {
            console.error('Inboxタスクの保存エラー:', error);
        }
    }
}

// アプリの初期化
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new ThinkDoAppV2();
    
    console.log('Think-Do v2.0 が起動しました');
    console.log('音声認識機能:', 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window ? '利用可能' : '利用不可');
    console.log('Gemini API:', window.geminiAPI ? '利用可能' : '利用不可');
});
