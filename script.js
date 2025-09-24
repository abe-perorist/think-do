// Think-Do PoC版 JavaScript

class ThinkDoApp {
    constructor() {
        this.recognition = null;
        this.isRecording = false;
        this.currentTranscript = '';
        this.tasks = this.loadTasks();
        this.inboxTasks = this.loadInboxTasks();
        
        this.initializeApp();
        this.setupEventListeners();
        this.renderTasks();
        this.renderInboxTasks();
        this.updateInboxCount();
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
            this.showNotification('このブラウザは音声認識をサポートしていません', 'error');
        }
    }

    // イベントリスナーの設定
    setupEventListeners() {
        // タブ切り替え
        document.getElementById('voiceTab').addEventListener('click', () => {
            this.switchToVoiceInput();
        });

        document.getElementById('textTab').addEventListener('click', () => {
            this.switchToTextInput();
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
        recordBtn.querySelector('.btn-text').textContent = '録音開始';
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
        this.renderInboxTasks();
        this.updateInboxCount();
        
        this.cancelTranscript();
        this.showNotification('Inboxに保存しました');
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
        this.renderInboxTasks();
        this.updateInboxCount();
        
        this.clearTextInput();
        this.showNotification('Inboxに保存しました');
    }

    // テキスト入力をクリア
    clearTextInput() {
        document.getElementById('textInput').value = '';
    }

    // 今日のタスクに追加
    addToTodayTasks() {
        const modalTaskText = document.getElementById('modalTaskText').textContent;
        const task = {
            id: Date.now(),
            text: modalTaskText,
            timestamp: new Date().toISOString(),
            completed: false
        };

        this.tasks.push(task);
        this.saveTasks();
        this.renderTasks();
        this.closeModal();
        this.showNotification('今日のタスクに追加しました');
    }

    // Inboxから削除
    removeFromInbox() {
        const taskId = parseInt(document.getElementById('aiModal').dataset.taskId);
        this.inboxTasks = this.inboxTasks.filter(task => task.id !== taskId);
        this.saveInboxTasks();
        this.renderInboxTasks();
        this.updateInboxCount();
        this.closeModal();
        this.showNotification('タスクを削除しました');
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

            // Gemini APIで質問を生成
            const question = await window.geminiAPI.generateConfirmationQuestion(taskText);
            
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

            // Gemini APIで分析
            const analysis = await window.geminiAPI.analyzeTaskImportance(taskText, userResponse);
            
            // 分析結果を表示
            document.getElementById('importanceScore').textContent = analysis.importance;
            document.getElementById('urgencyScore').textContent = analysis.urgency;
            document.getElementById('analysisReason').textContent = analysis.reason;
            document.getElementById('analysisRecommendation').textContent = analysis.recommendation;

            // スコアに応じて色を変更
            this.updateScoreColors(analysis.importance, analysis.urgency);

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
            document.getElementById('importanceScore').textContent = '3';
            document.getElementById('urgencyScore').textContent = '3';
            document.getElementById('analysisReason').textContent = 'AI分析に失敗したため、デフォルト値を表示しています。';
            document.getElementById('analysisRecommendation').textContent = 'やる';
            
            document.getElementById('analysisResult').classList.remove('hidden');
            document.getElementById('finalDecisionArea').classList.remove('hidden');
        }
    }

    // スコアの色を更新
    updateScoreColors(importance, urgency) {
        const importanceElement = document.getElementById('importanceScore');
        const urgencyElement = document.getElementById('urgencyScore');

        // 重要度の色
        if (importance >= 4) {
            importanceElement.style.color = '#ff4757'; // 赤
        } else if (importance >= 3) {
            importanceElement.style.color = '#ffa726'; // オレンジ
        } else {
            importanceElement.style.color = '#2ed573'; // 緑
        }

        // 緊急度の色
        if (urgency >= 4) {
            urgencyElement.style.color = '#ff4757'; // 赤
        } else if (urgency >= 3) {
            urgencyElement.style.color = '#ffa726'; // オレンジ
        } else {
            urgencyElement.style.color = '#2ed573'; // 緑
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
            this.renderTasks();
        }
    }

    // タスクを削除
    deleteTask(taskId) {
        this.tasks = this.tasks.filter(task => task.id !== taskId);
        this.saveTasks();
        this.renderTasks();
        this.showNotification('タスクを削除しました');
    }

    // タスクリストの描画
    renderTasks() {
        const container = document.getElementById('todayTasks');
        
        if (this.tasks.length === 0) {
            container.innerHTML = '<div class="empty-state">今日のタスクはありません</div>';
            return;
        }

        container.innerHTML = this.tasks.map(task => `
            <div class="task-item ${task.completed ? 'completed' : ''}">
                <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} 
                       onchange="app.toggleTask(${task.id})">
                <span class="task-text">${this.escapeHtml(task.text)}</span>
                <div class="task-actions">
                    <button class="task-btn delete-btn" onclick="app.deleteTask(${task.id})">削除</button>
                </div>
            </div>
        `).join('');
    }

    // Inboxタスクの描画
    renderInboxTasks() {
        const container = document.getElementById('inboxTasks');
        
        if (this.inboxTasks.length === 0) {
            container.innerHTML = '<div class="empty-state">Inboxは空です</div>';
            return;
        }

        container.innerHTML = this.inboxTasks.map(task => `
            <div class="task-item">
                <span class="task-text">${this.escapeHtml(task.text)}</span>
                <div class="task-actions">
                    <span class="input-method-badge ${task.inputMethod}">${task.inputMethod === 'voice' ? '🎤' : '✏️'}</span>
                    <button class="task-btn edit-btn" onclick="app.showAIConfirmation(${task.id})">AI確認</button>
                </div>
            </div>
        `).join('');
    }

    // Inboxカウントの更新
    updateInboxCount() {
        document.getElementById('inboxCount').textContent = `(${this.inboxTasks.length})`;
    }

    // 通知の表示
    showNotification(message, type = 'success') {
        const notification = document.getElementById('notification');
        const notificationText = document.getElementById('notificationText');
        
        notificationText.textContent = message;
        notification.className = `notification ${type}`;
        notification.classList.remove('hidden');
        notification.classList.add('show');
        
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
    app = new ThinkDoApp();
    
    // デモ用の翌朝確認機能（実際は翌朝7時に実行される）
    // 開発中は手動でテストできるようにする
    console.log('Think-Do PoC版が起動しました');
    console.log('音声認識機能:', 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window ? '利用可能' : '利用不可');
    console.log('Gemini API:', window.geminiAPI ? '利用可能' : '利用不可');
});
