// 단어 학습 플래시 카드 앱
class FlashCardApp {
    constructor() {
        this.words = [];
        this.currentWords = [];
        this.currentIndex = 0;
        this.score = {
            correct: 0,
            wrong: 0
        };
        this.sessionId = this.generateSessionId();
        this.currentWord = null;
        this.currentAnswer = null;
        this.isAnswered = false;
        this.allWords = [];
        
        this.initializeApp();
    }

    generateSessionId() {
        return 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    async initializeApp() {
        await this.loadWords();
        this.bindEvents();
        this.showScreen('startScreen');
    }

    async loadWords() {
        try {
            const response = await fetch('tables/words');
            const data = await response.json();
            this.allWords = data.data;
            console.log('단어 데이터 로드 완료:', this.allWords.length, '개');
        } catch (error) {
            console.error('단어 데이터 로드 실패:', error);
            // 백업 데이터 사용
            this.allWords = [
                {id: '1', word: 'abundant', meaning: '풍부한'},
                {id: '2', word: 'accomplish', meaning: '성취하다'},
                {id: '3', word: 'acquire', meaning: '얻다'},
                {id: '4', word: 'adapt', meaning: '적응하다'},
                {id: '5', word: 'adequate', meaning: '충분한'},
                {id: '6', word: 'advocate', meaning: '옹호하다'},
                {id: '7', word: 'aesthetic', meaning: '미학적인'},
                {id: '8', word: 'affluent', meaning: '부유한'},
                {id: '9', word: 'aggravate', meaning: '악화시키다'},
                {id: '10', word: 'alleviate', meaning: '완화시키다'},
                {id: '11', word: 'ambiguous', meaning: '모호한'},
                {id: '12', word: 'ambitious', meaning: '야망 있는'},
                {id: '13', word: 'amend', meaning: '수정하다'},
                {id: '14', word: 'analyze', meaning: '분석하다'},
                {id: '15', word: 'anticipate', meaning: '예상하다'}
            ];
        }
    }

    bindEvents() {
        // 시작 버튼
        document.getElementById('startBtn').addEventListener('click', () => this.startStudy());
        
        // 점수 보기 버튼
        document.getElementById('scoresBtn').addEventListener('click', () => this.showScores());
        
        // 다음 버튼
        document.getElementById('nextBtn').addEventListener('click', () => this.nextWord());
        
        // 재시작 버튼
        document.getElementById('restartBtn').addEventListener('click', () => this.startStudy());
        
        // 홈 버튼
        document.getElementById('homeBtn').addEventListener('click', () => this.showScreen('startScreen'));
        
        // 점수 닫기 버튼
        document.getElementById('closeScoresBtn').addEventListener('click', () => this.showScreen('startScreen'));
    }

    showScreen(screenId) {
        // 모든 화면 숨기기
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        
        // 선택한 화면 표시
        document.getElementById(screenId).classList.add('active');
    }

    startStudy() {
        // 점수 초기화
        this.score = { correct: 0, wrong: 0 };
        this.currentIndex = 0;
        this.sessionId = this.generateSessionId();
        
        // 랜덤으로 10개 단어 선택
        this.currentWords = this.shuffleArray([...this.allWords]).slice(0, 10);
        
        if (this.currentWords.length === 0) {
            alert('학습할 단어가 없습니다.');
            return;
        }
        
        // 학습 화면으로 전환
        this.showScreen('studyScreen');
        this.updateProgress();
        this.displayCurrentWord();
    }

    shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }

    displayCurrentWord() {
        if (this.currentIndex >= this.currentWords.length) {
            this.showResult();
            return;
        }

        this.currentWord = this.currentWords[this.currentIndex];
        this.isAnswered = false;
        
        // 단어 표시
        document.getElementById('currentWord').textContent = this.currentWord.word;
        document.getElementById('cardNumber').textContent = `#${this.currentIndex + 1}`;
        
        // 점수 표시 업데이트
        document.getElementById('correctCount').textContent = this.score.correct;
        document.getElementById('wrongCount').textContent = this.score.wrong;
        
        // 선택지 생성
        this.generateOptions();
        
        // 다음 버튼 비활성화
        document.getElementById('nextBtn').disabled = true;
        document.getElementById('nextBtn').innerHTML = '다음 단어 <i class="fas fa-arrow-right"></i>';
    }

    generateOptions() {
        const container = document.getElementById('optionsContainer');
        container.innerHTML = '';
        
        // 정답과 오답들을 섞어서 선택지 생성
        const correctMeaning = this.currentWord.meaning;
        const otherWords = this.allWords.filter(w => w.id !== this.currentWord.id);
        const wrongMeanings = this.shuffleArray(otherWords).slice(0, 3).map(w => w.meaning);
        
        const options = this.shuffleArray([correctMeaning, ...wrongMeanings]);
        
        options.forEach((option, index) => {
            const optionElement = document.createElement('div');
            optionElement.className = 'option';
            optionElement.textContent = option;
            optionElement.addEventListener('click', () => this.selectOption(option, optionElement));
            container.appendChild(optionElement);
        });
    }

    selectOption(selectedMeaning, element) {
        if (this.isAnswered) return;
        
        this.isAnswered = true;
        this.currentAnswer = selectedMeaning;
        
        // 모든 옵션 비활성화
        document.querySelectorAll('.option').forEach(opt => {
            opt.classList.add('disabled');
            opt.style.cursor = 'not-allowed';
        });
        
        // 선택한 옵션 표시
        element.classList.add('selected');
        
        // 정답 확인
        const isCorrect = selectedMeaning === this.currentWord.meaning;
        
        setTimeout(() => {
            if (isCorrect) {
                element.classList.remove('selected');
                element.classList.add('correct');
                this.score.correct++;
            } else {
                element.classList.remove('selected');
                element.classList.add('wrong');
                this.score.wrong++;
                
                // 정답 표시
                document.querySelectorAll('.option').forEach(opt => {
                    if (opt.textContent === this.currentWord.meaning) {
                        opt.classList.add('correct');
                    }
                });
            }
            
            // 점수 표시 업데이트
            document.getElementById('correctCount').textContent = this.score.correct;
            document.getElementById('wrongCount').textContent = this.score.wrong;
            
            // 다음 버튼 활성화
            document.getElementById('nextBtn').disabled = false;
            
            if (this.currentIndex === this.currentWords.length - 1) {
                document.getElementById('nextBtn').innerHTML = '결과 보기 <i class="fas fa-flag-checkered"></i>';
            }
        }, 1000);
    }

    nextWord() {
        if (this.currentIndex < this.currentWords.length - 1) {
            this.currentIndex++;
            this.updateProgress();
            this.displayCurrentWord();
        } else {
            this.showResult();
        }
    }

    updateProgress() {
        const progress = ((this.currentIndex + 1) / this.currentWords.length) * 100;
        document.getElementById('progressFill').style.width = progress + '%';
        document.getElementById('progressText').textContent = `${this.currentIndex + 1} / ${this.currentWords.length}`;
    }

    async showResult() {
        // 점수 저장
        await this.saveScore();
        
        // 결과 화면 표시
        document.getElementById('finalCorrect').textContent = this.score.correct;
        document.getElementById('finalWrong').textContent = this.score.wrong;
        const percentage = Math.round((this.score.correct / this.currentWords.length) * 100);
        document.getElementById('finalPercentage').textContent = percentage + '%';
        
        this.showScreen('resultScreen');
    }

    async saveScore() {
        try {
            const scoreData = {
                session_id: this.sessionId,
                date: new Date().toISOString(),
                correct_count: this.score.correct,
                total_count: this.currentWords.length,
                score: Math.round((this.score.correct / this.currentWords.length) * 100)
            };
            
            await fetch('tables/scores', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(scoreData)
            });
        } catch (error) {
            console.error('점수 저장 실패:', error);
        }
    }

    async showScores() {
        try {
            const response = await fetch('tables/scores');
            const data = await response.json();
            const scores = data.data;
            
            this.displayScores(scores);
            this.showScreen('scoresScreen');
        } catch (error) {
            console.error('점수 불러오기 실패:', error);
            this.displayScores([]);
            this.showScreen('scoresScreen');
        }
    }

    displayScores(scores) {
        const container = document.getElementById('scoresContainer');
        const noScores = document.getElementById('noScores');
        
        if (!scores || scores.length === 0) {
            container.innerHTML = '';
            noScores.style.display = 'block';
            return;
        }
        
        noScores.style.display = 'none';
        container.innerHTML = '';
        
        // 최신순으로 정렬
        const sortedScores = scores.sort((a, b) => new Date(b.date) - new Date(a.date));
        
        sortedScores.forEach(score => {
            const scoreElement = document.createElement('div');
            scoreElement.className = 'score-item-record';
            
            const date = new Date(score.date);
            const dateStr = date.toLocaleDateString('ko-KR');
            const timeStr = date.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
            
            scoreElement.innerHTML = `
                <div class="score-info">
                    <h3>${dateStr} ${timeStr}</h3>
                    <p>${score.total_count}개 중 ${score.correct_count}개 맞음</p>
                </div>
                <div class="score-result">
                    <div class="score-percentage-record">${score.score}%</div>
                    <div class="score-details">정답률</div>
                </div>
            `;
            
            container.appendChild(scoreElement);
        });
    }
}

// 앱 초기화
document.addEventListener('DOMContentLoaded', () => {
    new FlashCardApp();
});