class PongGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        
        // UI Elements
        this.startMenu = document.getElementById('startMenu');
        this.gameOverlay = document.getElementById('gameOverlay');
        this.endScreen = document.getElementById('endScreen');
        this.playerCustomizationScreen = document.getElementById('playerCustomizationScreen');
        this.pauseScreen = document.getElementById('pauseScreen');
        this.player1ScoreElement = document.getElementById('player1Score');
        this.player2ScoreElement = document.getElementById('player2Score');
        this.player1NameElement = document.getElementById('player1Name');
        this.player2NameElement = document.getElementById('player2Name');
        this.gameModeElement = document.getElementById('gameMode');
        this.winnerTextElement = document.getElementById('winnerText');
        
        // Set canvas size to window size
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
        
        // Game state
        this.gameState = 'menu'; // 'menu', 'playerCustomization', 'humanVsHuman', 'humanVsMachine', 'paused', 'gameOver'
        this.gameMode = null;
        this.winner = null;
        this.isPaused = false;
        
        // Player customization
        this.player1Name = 'Player 1';
        this.player2Name = 'Player 2';
        this.player1Side = 'left';
        this.player2Side = 'right';
        
        // Music system
        this.isMuted = false;
        this.backgroundMusic = null;
        this.musicGainNode = null;
        
        // Configuration
        this.gameSpeed = 'medium'; // 'slow', 'medium', 'fast'
        this.aiDifficulty = 'medium'; // 'easy', 'medium', 'hard'
        
        // Paddle properties
        this.paddleWidth = 20;
        this.paddleHeight = 100;
        this.paddleSpeed = 8;
        
        // Ball properties
        this.ballSize = 15;
        this.baseBallSpeed = 6; // Base speed, will be modified by game speed setting
        this.ballSpeed = 6;
        
        // Speed configurations
        this.speedSettings = {
            slow: { ballSpeed: 4, paddleSpeed: 6 },
            medium: { ballSpeed: 6, paddleSpeed: 8 },
            fast: { ballSpeed: 8, paddleSpeed: 10 }
        };
        
        // AI configurations
        this.aiSettings = {
            easy: { speed: 3, delay: 0.3, prediction: 10 },
            medium: { speed: 5, delay: 0.15, prediction: 20 },
            hard: { speed: 7, delay: 0.05, prediction: 35 }
        };
        
        // AI properties (will be updated based on difficulty)
        this.aiSpeed = 5;
        this.aiDelay = 0.1;
        this.aiPrediction = 20;
        this.aiTargetY = 0;
        
        // Scores
        this.player1Score = 0;
        this.player2Score = 0;
        this.winningScore = 5;
        
        // Visual effects
        this.ballTrail = [];
        this.maxTrailLength = 15;
        
        // Sound system
        this.audioContext = null;
        this.sounds = {};
        this.initializeSounds();
        
        // Controls
        this.keys = {};
        this.setupControls();
        this.setupMenuButtons();
        
        // Initialize game objects
        this.initializeGameObjects();
        
        // Show start menu
        this.showMenu();
        
        // Start game loop
        this.gameLoop();
    }
    
    resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        
        // Reinitialize game objects when canvas size changes
        if (this.paddle1) {
            this.initializeGameObjects();
        }
    }
    
    initializeGameObjects() {
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;
        
        // Player 1 paddle (left side)
        this.paddle1 = {
            x: 50,
            y: centerY - this.paddleHeight / 2,
            width: this.paddleWidth,
            height: this.paddleHeight,
            speed: this.paddleSpeed
        };
        
        // Player 2 paddle (right side)
        this.paddle2 = {
            x: this.canvas.width - 50 - this.paddleWidth,
            y: centerY - this.paddleHeight / 2,
            width: this.paddleWidth,
            height: this.paddleHeight,
            speed: this.paddleSpeed
        };
        
        // Ball
        this.ball = {
            x: centerX,
            y: centerY,
            size: this.ballSize,
            vx: this.ballSpeed * (Math.random() > 0.5 ? 1 : -1),
            vy: this.ballSpeed * (Math.random() - 0.5)
        };
        
        // Reset AI target
        this.aiTargetY = this.paddle2.y + this.paddle2.height / 2;
    }
    
    initializeSounds() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.createSounds();
            this.createBackgroundMusic();
        } catch (error) {
            console.log('Audio not supported:', error);
        }
    }
    
    createBackgroundMusic() {
        if (!this.audioContext) return;
        
        // Create a simple background music loop
        this.musicGainNode = this.audioContext.createGain();
        this.musicGainNode.connect(this.audioContext.destination);
        this.musicGainNode.gain.setValueAtTime(0.1, this.audioContext.currentTime);
        
        this.startBackgroundMusic();
    }
    
    startBackgroundMusic() {
        if (!this.audioContext || this.isMuted) return;
        
        const playMusicLoop = () => {
            if (this.isMuted) return;
            
            // Create a simple chord progression
            const chords = [
                [261.63, 329.63, 392.00], // C major
                [293.66, 369.99, 440.00], // D minor
                [329.63, 415.30, 493.88], // E minor
                [349.23, 440.00, 523.25]  // F major
            ];
            
            chords.forEach((chord, chordIndex) => {
                chord.forEach((freq, noteIndex) => {
                    setTimeout(() => {
                        if (this.isMuted) return;
                        
                        const oscillator = this.audioContext.createOscillator();
                        const gainNode = this.audioContext.createGain();
                        
                        oscillator.connect(gainNode);
                        gainNode.connect(this.musicGainNode);
                        
                        oscillator.frequency.setValueAtTime(freq, this.audioContext.currentTime);
                        oscillator.type = 'sine';
                        
                        gainNode.gain.setValueAtTime(0.03, this.audioContext.currentTime);
                        gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 1.5);
                        
                        oscillator.start(this.audioContext.currentTime);
                        oscillator.stop(this.audioContext.currentTime + 1.5);
                    }, chordIndex * 1500 + noteIndex * 50);
                });
            });
            
            // Loop the music
            setTimeout(playMusicLoop, 6000);
        };
        
        playMusicLoop();
    }
    
    toggleMusic() {
        this.isMuted = !this.isMuted;
        const muteBtn = document.getElementById('muteBtn');
        
        if (this.isMuted) {
            if (this.musicGainNode) {
                this.musicGainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
            }
            muteBtn.textContent = '🔇 Music: OFF';
        } else {
            if (this.musicGainNode) {
                this.musicGainNode.gain.setValueAtTime(0.1, this.audioContext.currentTime);
            }
            muteBtn.textContent = '🔊 Music: ON';
            if (this.audioContext && this.audioContext.state === 'suspended') {
                this.audioContext.resume();
            }
        }
    }
    
    createSounds() {
        // Create bounce sound (paddle/wall hit)
        this.sounds.bounce = this.createTone(220, 0.1, 'square');
        
        // Create score sound
        this.sounds.score = this.createTone(440, 0.3, 'sine');
        
        // Create win sound
        this.sounds.win = this.createWinSound();
        
        // Create lose sound  
        this.sounds.lose = this.createLoseSound();
    }
    
    createTone(frequency, duration, type = 'sine') {
        return () => {
            if (!this.audioContext) return;
            
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
            oscillator.type = type;
            
            gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + duration);
        };
    }
    
    createWinSound() {
        return () => {
            if (!this.audioContext) return;
            
            const frequencies = [523.25, 659.25, 783.99, 1046.50]; // C, E, G, C
            frequencies.forEach((freq, index) => {
                setTimeout(() => {
                    const oscillator = this.audioContext.createOscillator();
                    const gainNode = this.audioContext.createGain();
                    
                    oscillator.connect(gainNode);
                    gainNode.connect(this.audioContext.destination);
                    
                    oscillator.frequency.setValueAtTime(freq, this.audioContext.currentTime);
                    oscillator.type = 'sine';
                    
                    gainNode.gain.setValueAtTime(0.2, this.audioContext.currentTime);
                    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.5);
                    
                    oscillator.start(this.audioContext.currentTime);
                    oscillator.stop(this.audioContext.currentTime + 0.5);
                }, index * 150);
            });
        };
    }
    
    createLoseSound() {
        return () => {
            if (!this.audioContext) return;
            
            const frequencies = [440, 415.30, 392, 369.99]; // A, G#, G, F#
            frequencies.forEach((freq, index) => {
                setTimeout(() => {
                    const oscillator = this.audioContext.createOscillator();
                    const gainNode = this.audioContext.createGain();
                    
                    oscillator.connect(gainNode);
                    gainNode.connect(this.audioContext.destination);
                    
                    oscillator.frequency.setValueAtTime(freq, this.audioContext.currentTime);
                    oscillator.type = 'sawtooth';
                    
                    gainNode.gain.setValueAtTime(0.2, this.audioContext.currentTime);
                    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.4);
                    
                    oscillator.start(this.audioContext.currentTime);
                    oscillator.stop(this.audioContext.currentTime + 0.4);
                }, index * 200);
            });
        };
    }
    
    playSound(soundName) {
        if (this.sounds[soundName]) {
            this.sounds[soundName]();
        }
    }
    
    setupControls() {
        document.addEventListener('keydown', (e) => {
            this.keys[e.key] = true;
        });
        
        document.addEventListener('keyup', (e) => {
            this.keys[e.key] = false;
        });
    }
    
    setupMenuButtons() {
        // Game mode buttons
        document.getElementById('humanVsHumanBtn').addEventListener('click', () => {
            this.enableAudio();
            this.showPlayerCustomization();
        });
        
        document.getElementById('humanVsMachineBtn').addEventListener('click', () => {
            this.enableAudio();
            this.updateConfiguration();
            this.startGame('humanVsMachine');
        });
        
        // Music toggle button
        document.getElementById('muteBtn').addEventListener('click', () => {
            this.enableAudio();
            this.toggleMusic();
        });
        
        // Player customization buttons
        document.getElementById('startCustomGameBtn').addEventListener('click', () => {
            this.getPlayerCustomization();
            this.updateConfiguration();
            this.startGame('humanVsHuman');
        });
        
        document.getElementById('backToMenuBtn').addEventListener('click', () => {
            this.hidePlayerCustomization();
            this.showMenu();
        });
        
        // Pause button
        document.getElementById('pauseBtn').addEventListener('click', () => {
            this.pauseGame();
        });
        
        // Pause screen buttons
        document.getElementById('continueGameBtn').addEventListener('click', () => {
            this.resumeGame();
        });
        
        document.getElementById('returnToMenuFromPauseBtn').addEventListener('click', () => {
            this.returnToMenuFromPause();
        });
        
        document.getElementById('startNewGameBtn').addEventListener('click', () => {
            this.startNewGameFromPause();
        });
        
        // End screen buttons
        document.getElementById('returnToMenuBtn').addEventListener('click', () => {
            this.returnToMenu();
        });
        
        document.getElementById('playAgainBtn').addEventListener('click', () => {
            this.updateConfiguration();
            if (this.gameMode === 'humanVsHuman') {
                this.startGame('humanVsHuman');
            } else {
                this.startGame(this.gameMode);
            }
        });
        
        // Configuration change handlers
        this.setupConfigurationHandlers();
        
        // Player customization validation
        this.setupPlayerCustomizationValidation();
    }
    
    enableAudio() {
        if (this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
    }
    
    setupPlayerCustomizationValidation() {
        // Ensure players can't select the same side
        const player1Radios = document.querySelectorAll('input[name="player1Side"]');
        const player2Radios = document.querySelectorAll('input[name="player2Side"]');
        
        player1Radios.forEach(radio => {
            radio.addEventListener('change', () => {
                if (radio.checked) {
                    player2Radios.forEach(p2Radio => {
                        if (p2Radio.value === radio.value) {
                            p2Radio.checked = false;
                        } else {
                            p2Radio.checked = true;
                        }
                    });
                }
            });
        });
        
        player2Radios.forEach(radio => {
            radio.addEventListener('change', () => {
                if (radio.checked) {
                    player1Radios.forEach(p1Radio => {
                        if (p1Radio.value === radio.value) {
                            p1Radio.checked = false;
                        } else {
                            p1Radio.checked = true;
                        }
                    });
                }
            });
        });
    }
    
    showPlayerCustomization() {
        this.hideMenu();
        this.playerCustomizationScreen.classList.remove('hidden');
    }
    
    hidePlayerCustomization() {
        this.playerCustomizationScreen.classList.add('hidden');
    }
    
    getPlayerCustomization() {
        // Get player names
        this.player1Name = document.getElementById('player1NameInput').value.trim() || 'Player 1';
        this.player2Name = document.getElementById('player2NameInput').value.trim() || 'Player 2';
        
        // Get player sides
        const player1SideRadios = document.querySelectorAll('input[name="player1Side"]');
        const player2SideRadios = document.querySelectorAll('input[name="player2Side"]');
        
        player1SideRadios.forEach(radio => {
            if (radio.checked) this.player1Side = radio.value;
        });
        
        player2SideRadios.forEach(radio => {
            if (radio.checked) this.player2Side = radio.value;
        });
        
        this.hidePlayerCustomization();
    }
    
    pauseGame() {
        if (this.gameState === 'humanVsHuman' || this.gameState === 'humanVsMachine') {
            this.gameState = 'paused';
            this.isPaused = true;
            this.pauseScreen.classList.remove('hidden');
        }
    }
    
    resumeGame() {
        this.isPaused = false;
        this.pauseScreen.classList.add('hidden');
        this.gameState = this.gameMode;
    }
    
    returnToMenuFromPause() {
        this.isPaused = false;
        this.pauseScreen.classList.add('hidden');
        this.hideGameOverlay();
        this.returnToMenu();
    }
    
    startNewGameFromPause() {
        this.isPaused = false;
        this.pauseScreen.classList.add('hidden');
        this.player1Score = 0;
        this.player2Score = 0;
        this.initializeGameObjects();
        this.gameState = this.gameMode;
    }
    
    setupConfigurationHandlers() {
        // Show/hide AI difficulty based on selected mode
        const humanVsHumanBtn = document.getElementById('humanVsHumanBtn');
        const humanVsMachineBtn = document.getElementById('humanVsMachineBtn');
        const aiDifficultyGroup = document.getElementById('aiDifficultyGroup');
        
        // Initially hide AI difficulty
        aiDifficultyGroup.classList.remove('visible');
        
        humanVsHumanBtn.addEventListener('mouseenter', () => {
            aiDifficultyGroup.classList.remove('visible');
        });
        
        humanVsMachineBtn.addEventListener('mouseenter', () => {
            aiDifficultyGroup.classList.add('visible');
        });
        
        // Also show AI difficulty when the button is focused or clicked
        humanVsMachineBtn.addEventListener('focus', () => {
            aiDifficultyGroup.classList.add('visible');
        });
    }
    
    updateConfiguration() {
        // Get selected speed
        const speedRadios = document.querySelectorAll('input[name="speed"]');
        for (const radio of speedRadios) {
            if (radio.checked) {
                this.gameSpeed = radio.value;
                break;
            }
        }
        
        // Get selected AI difficulty
        const aiRadios = document.querySelectorAll('input[name="aiDifficulty"]');
        for (const radio of aiRadios) {
            if (radio.checked) {
                this.aiDifficulty = radio.value;
                break;
            }
        }
        
        // Apply speed settings
        const speedConfig = this.speedSettings[this.gameSpeed];
        this.ballSpeed = speedConfig.ballSpeed;
        this.baseBallSpeed = speedConfig.ballSpeed;
        this.paddleSpeed = speedConfig.paddleSpeed;
        
        // Update paddle speeds
        if (this.paddle1) {
            this.paddle1.speed = this.paddleSpeed;
            this.paddle2.speed = this.paddleSpeed;
        }
        
        // Apply AI difficulty settings
        const aiConfig = this.aiSettings[this.aiDifficulty];
        this.aiSpeed = aiConfig.speed;
        this.aiDelay = aiConfig.delay;
        this.aiPrediction = aiConfig.prediction;
    }
    
    startGame(mode) {
        this.gameMode = mode;
        this.gameState = mode;
        this.player1Score = 0;
        this.player2Score = 0;
        
        // Apply current configuration before initializing game objects
        this.updateConfiguration();
        this.initializeGameObjects();
        
        // Update UI
        this.hideMenu();
        this.showGameOverlay();
        this.updateGameModeDisplay();
    }
    
    returnToMenu() {
        this.gameState = 'menu';
        this.gameMode = null;
        this.hideEndScreen();
        this.hideGameOverlay();
        this.showMenu();
    }
    
    showMenu() {
        this.startMenu.classList.remove('hidden');
    }
    
    hideMenu() {
        this.startMenu.classList.add('hidden');
    }
    
    showGameOverlay() {
        this.gameOverlay.classList.remove('hidden');
    }
    
    hideGameOverlay() {
        this.gameOverlay.classList.add('hidden');
    }
    
    showEndScreen() {
        this.endScreen.classList.remove('hidden');
    }
    
    hideEndScreen() {
        this.endScreen.classList.add('hidden');
    }
    
    updateGameModeDisplay() {
        if (this.gameMode === 'humanVsHuman') {
            this.gameModeElement.textContent = 'Human vs Human';
        } else if (this.gameMode === 'humanVsMachine') {
            this.gameModeElement.textContent = 'Human vs Machine';
        }
    }
    
    handleInput() {
        if (this.gameMode === 'humanVsHuman') {
            // Handle player controls based on side selection
            if (this.player1Side === 'left') {
                // Player 1 controls left paddle with Arrow keys
                if (this.keys['ArrowUp'] && this.paddle1.y > 0) {
                    this.paddle1.y -= this.paddle1.speed;
                }
                if (this.keys['ArrowDown'] && this.paddle1.y < this.canvas.height - this.paddle1.height) {
                    this.paddle1.y += this.paddle1.speed;
                }
                
                // Player 2 controls right paddle with T/B keys
                if ((this.keys['t'] || this.keys['T']) && this.paddle2.y > 0) {
                    this.paddle2.y -= this.paddle2.speed;
                }
                if ((this.keys['b'] || this.keys['B']) && this.paddle2.y < this.canvas.height - this.paddle2.height) {
                    this.paddle2.y += this.paddle2.speed;
                }
            } else {
                // Player 1 controls right paddle with Arrow keys
                if (this.keys['ArrowUp'] && this.paddle2.y > 0) {
                    this.paddle2.y -= this.paddle2.speed;
                }
                if (this.keys['ArrowDown'] && this.paddle2.y < this.canvas.height - this.paddle2.height) {
                    this.paddle2.y += this.paddle2.speed;
                }
                
                // Player 2 controls left paddle with T/B keys
                if ((this.keys['t'] || this.keys['T']) && this.paddle1.y > 0) {
                    this.paddle1.y -= this.paddle1.speed;
                }
                if ((this.keys['b'] || this.keys['B']) && this.paddle1.y < this.canvas.height - this.paddle1.height) {
                    this.paddle1.y += this.paddle1.speed;
                }
            }
        } else {
            // Human vs Machine or other modes - Player 1 always controls left paddle
            if (this.keys['ArrowUp'] && this.paddle1.y > 0) {
                this.paddle1.y -= this.paddle1.speed;
            }
            if (this.keys['ArrowDown'] && this.paddle1.y < this.canvas.height - this.paddle1.height) {
                this.paddle1.y += this.paddle1.speed;
            }
        }
    }
    
    updateAI() {
        if (this.gameMode !== 'humanVsMachine') return;
        
        // AI follows the ball with configurable delay and prediction
        const ballCenterY = this.ball.y;
        const paddleCenterY = this.paddle2.y + this.paddle2.height / 2;
        
        // Add prediction based on ball velocity and AI difficulty
        const prediction = this.ball.vy * this.aiPrediction;
        this.aiTargetY = ballCenterY + prediction;
        
        // Add delay to AI reaction based on difficulty
        const targetDiff = this.aiTargetY - paddleCenterY;
        const moveDistance = targetDiff * this.aiDelay;
        
        // Move AI paddle towards target with configurable speed limit
        if (Math.abs(moveDistance) > this.aiSpeed) {
            if (moveDistance > 0) {
                this.paddle2.y += this.aiSpeed;
            } else {
                this.paddle2.y -= this.aiSpeed;
            }
        } else {
            this.paddle2.y += moveDistance;
        }
        
        // Keep AI paddle within bounds
        if (this.paddle2.y < 0) {
            this.paddle2.y = 0;
        }
        if (this.paddle2.y > this.canvas.height - this.paddle2.height) {
            this.paddle2.y = this.canvas.height - this.paddle2.height;
        }
    }
    
    updateBall() {
        // Add current ball position to trail
        this.ballTrail.push({ x: this.ball.x, y: this.ball.y });
        if (this.ballTrail.length > this.maxTrailLength) {
            this.ballTrail.shift();
        }
        
        // Move ball
        this.ball.x += this.ball.vx;
        this.ball.y += this.ball.vy;
        
        // Ball collision with top and bottom walls
        if (this.ball.y <= this.ball.size || this.ball.y >= this.canvas.height - this.ball.size) {
            this.ball.vy = -this.ball.vy;
            this.playSound('bounce');
        }
        
        // Ball collision with paddles
        this.checkPaddleCollision();
        
        // Ball goes out of bounds (scoring)
        if (this.ball.x < 0) {
            this.player2Score++;
            this.playSound('score');
            this.resetBall();
        } else if (this.ball.x > this.canvas.width) {
            this.player1Score++;
            this.playSound('score');
            this.resetBall();
        }
        
        // Check for game over
        if (this.player1Score >= this.winningScore || this.player2Score >= this.winningScore) {
            this.gameState = 'gameOver';
            
            if (this.gameMode === 'humanVsHuman') {
                // Determine winner based on player sides
                if (this.player1Score >= this.winningScore) {
                    // Left paddle won
                    this.winner = this.player1Side === 'left' ? this.player1Name : this.player2Name;
                } else {
                    // Right paddle won
                    this.winner = this.player1Side === 'left' ? this.player2Name : this.player1Name;
                }
            } else {
                // Human vs Machine
                if (this.player1Score >= this.winningScore) {
                    this.winner = 'Player 1';
                } else {
                    this.winner = 'Machine';
                }
            }
            
            // Play win/lose sound
            if (this.player1Score >= this.winningScore) {
                this.playSound('win');
            } else {
                this.playSound(this.gameMode === 'humanVsMachine' ? 'lose' : 'win');
            }
            
            this.showGameOver();
        }
    }
    
    checkPaddleCollision() {
        // Check collision with paddle 1
        if (this.ball.x - this.ball.size <= this.paddle1.x + this.paddle1.width &&
            this.ball.x + this.ball.size >= this.paddle1.x &&
            this.ball.y - this.ball.size <= this.paddle1.y + this.paddle1.height &&
            this.ball.y + this.ball.size >= this.paddle1.y &&
            this.ball.vx < 0) {
            
            this.ball.vx = -this.ball.vx;
            // Add some randomness to the ball direction based on where it hits the paddle
            const hitPos = (this.ball.y - this.paddle1.y) / this.paddle1.height;
            this.ball.vy = this.ballSpeed * (hitPos - 0.5) * 2;
            this.playSound('bounce');
        }
        
        // Check collision with paddle 2
        if (this.ball.x + this.ball.size >= this.paddle2.x &&
            this.ball.x - this.ball.size <= this.paddle2.x + this.paddle2.width &&
            this.ball.y - this.ball.size <= this.paddle2.y + this.paddle2.height &&
            this.ball.y + this.ball.size >= this.paddle2.y &&
            this.ball.vx > 0) {
            
            this.ball.vx = -this.ball.vx;
            // Add some randomness to the ball direction based on where it hits the paddle
            const hitPos = (this.ball.y - this.paddle2.y) / this.paddle2.height;
            this.ball.vy = this.ballSpeed * (hitPos - 0.5) * 2;
            this.playSound('bounce');
        }
    }
    
    resetBall() {
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;
        
        this.ball.x = centerX;
        this.ball.y = centerY;
        this.ball.vx = this.ballSpeed * (Math.random() > 0.5 ? 1 : -1);
        this.ball.vy = this.ballSpeed * (Math.random() - 0.5);
        
        // Clear ball trail
        this.ballTrail = [];
    }
    
    showGameOver() {
        this.hideGameOverlay();
        this.winnerTextElement.textContent = `${this.winner} Wins!`;
        this.showEndScreen();
    }
    
    render() {
        // Create gradient background
        const gradient = this.ctx.createLinearGradient(0, 0, this.canvas.width, this.canvas.height);
        gradient.addColorStop(0, '#000428');
        gradient.addColorStop(0.5, '#004e92');
        gradient.addColorStop(1, '#000428');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Only draw game elements if we're in a playing state
        if (this.gameState === 'humanVsHuman' || this.gameState === 'humanVsMachine') {
            // Draw center line with glow effect
            this.ctx.strokeStyle = '#00d4ff';
            this.ctx.lineWidth = 3;
            this.ctx.setLineDash([10, 10]);
            this.ctx.shadowColor = '#00d4ff';
            this.ctx.shadowBlur = 10;
            this.ctx.beginPath();
            this.ctx.moveTo(this.canvas.width / 2, 0);
            this.ctx.lineTo(this.canvas.width / 2, this.canvas.height);
            this.ctx.stroke();
            this.ctx.setLineDash([]);
            this.ctx.shadowBlur = 0;
            
            // Draw ball trail
            this.drawBallTrail();
            
            // Draw paddles with colors and glow effects
            this.drawPaddle1();
            this.drawPaddle2();
            
            // Draw ball with glow effect
            this.drawBall();
        }
        
        // Update score display
        this.player1ScoreElement.textContent = this.player1Score;
        this.player2ScoreElement.textContent = this.player2Score;
        
        // Update player names
        if (this.gameMode === 'humanVsHuman') {
            const leftPlayerName = this.player1Side === 'left' ? this.player1Name : this.player2Name;
            const rightPlayerName = this.player1Side === 'left' ? this.player2Name : this.player1Name;
            this.player1NameElement.textContent = leftPlayerName;
            this.player2NameElement.textContent = rightPlayerName;
        } else {
            this.player1NameElement.textContent = 'Player 1';
            this.player2NameElement.textContent = this.gameMode === 'humanVsMachine' ? 'Machine' : 'Player 2';
        }
    }
    
    drawBallTrail() {
        if (this.ballTrail.length < 2) return;
        
        for (let i = 0; i < this.ballTrail.length - 1; i++) {
            const alpha = (i + 1) / this.ballTrail.length;
            const size = alpha * this.ball.size * 0.8;
            
            this.ctx.save();
            this.ctx.globalAlpha = alpha * 0.6;
            this.ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
            this.ctx.shadowColor = '#ffffff';
            this.ctx.shadowBlur = size;
            
            this.ctx.beginPath();
            this.ctx.arc(this.ballTrail[i].x, this.ballTrail[i].y, size, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.restore();
        }
    }
    
    drawPaddle1() {
        // Player 1 paddle (left) - Blue gradient
        const gradient = this.ctx.createLinearGradient(
            this.paddle1.x, this.paddle1.y,
            this.paddle1.x + this.paddle1.width, this.paddle1.y + this.paddle1.height
        );
        gradient.addColorStop(0, '#00d4ff');
        gradient.addColorStop(0.5, '#0099cc');
        gradient.addColorStop(1, '#006699');
        
        this.ctx.save();
        this.ctx.fillStyle = gradient;
        this.ctx.shadowColor = '#00d4ff';
        this.ctx.shadowBlur = 15;
        this.ctx.fillRect(this.paddle1.x, this.paddle1.y, this.paddle1.width, this.paddle1.height);
        
        // Add border
        this.ctx.strokeStyle = '#ffffff';
        this.ctx.lineWidth = 2;
        this.ctx.shadowBlur = 5;
        this.ctx.strokeRect(this.paddle1.x, this.paddle1.y, this.paddle1.width, this.paddle1.height);
        this.ctx.restore();
    }
    
    drawPaddle2() {
        // Player 2/AI paddle (right) - Red gradient
        const gradient = this.ctx.createLinearGradient(
            this.paddle2.x, this.paddle2.y,
            this.paddle2.x + this.paddle2.width, this.paddle2.y + this.paddle2.height
        );
        gradient.addColorStop(0, '#ff6b6b');
        gradient.addColorStop(0.5, '#ee5a24');
        gradient.addColorStop(1, '#c44569');
        
        this.ctx.save();
        this.ctx.fillStyle = gradient;
        this.ctx.shadowColor = '#ff6b6b';
        this.ctx.shadowBlur = 15;
        this.ctx.fillRect(this.paddle2.x, this.paddle2.y, this.paddle2.width, this.paddle2.height);
        
        // Add border
        this.ctx.strokeStyle = '#ffffff';
        this.ctx.lineWidth = 2;
        this.ctx.shadowBlur = 5;
        this.ctx.strokeRect(this.paddle2.x, this.paddle2.y, this.paddle2.width, this.paddle2.height);
        this.ctx.restore();
    }
    
    drawBall() {
        // Ball with radial gradient and glow
        const gradient = this.ctx.createRadialGradient(
            this.ball.x, this.ball.y, 0,
            this.ball.x, this.ball.y, this.ball.size
        );
        gradient.addColorStop(0, '#ffffff');
        gradient.addColorStop(0.7, '#00d4ff');
        gradient.addColorStop(1, '#0066cc');
        
        this.ctx.save();
        this.ctx.fillStyle = gradient;
        this.ctx.shadowColor = '#ffffff';
        this.ctx.shadowBlur = 20;
        
        this.ctx.beginPath();
        this.ctx.arc(this.ball.x, this.ball.y, this.ball.size, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Add bright center
        this.ctx.fillStyle = '#ffffff';
        this.ctx.shadowBlur = 5;
        this.ctx.beginPath();
        this.ctx.arc(this.ball.x, this.ball.y, this.ball.size * 0.3, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.restore();
    }
    
    gameLoop() {
        if ((this.gameState === 'humanVsHuman' || this.gameState === 'humanVsMachine') && !this.isPaused) {
            this.handleInput();
            this.updateAI();
            this.updateBall();
        }
        
        this.render();
        requestAnimationFrame(() => this.gameLoop());
    }
}

// Initialize game when page loads
window.addEventListener('load', () => {
    new PongGame();
});