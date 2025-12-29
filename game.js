/**
 * Main Game Logic
 * Handles player movement, collision detection, rendering, and game loop
 */

class MazeGame {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        
        // Maze configuration
        this.rows = 20;
        this.cols = 20;
        
        // Player configuration
        this.playerRow = 0;
        this.playerCol = 0;
        
        // Exit position (bottom-right)
        this.exitRow = this.rows - 1;
        this.exitCol = this.cols - 1;
        
        // Game state
        this.maze = null;
        this.gameWon = false;
        this.keys = {};
        this.moves = 0;
        
        // Player image
        this.playerImage = new Image();
        this.playerImageLoaded = false;
        
        // Setup resize handler
        this.setupResizeHandler();
        
        // Initialize
        this.updateDimensions();
        this.loadPlayerImage();
        this.init();
    }

    /**
     * Load the player image
     */
    loadPlayerImage() {
        this.playerImage.onload = () => {
            this.playerImageLoaded = true;
        };
        
        this.playerImage.onerror = () => {
            console.error('Failed to load player image: pix.webp');
            // Fallback: continue without image (will draw square)
            this.playerImageLoaded = false;
        };
        
        this.playerImage.src = 'pix.webp';
    }

    /**
     * Update canvas dimensions and recalculate cell sizes
     */
    updateDimensions() {
        const wrapper = this.canvas.parentElement;
        const size = Math.min(wrapper.clientWidth, wrapper.clientHeight);
        
        // Set canvas size to match display size
        this.canvas.width = size;
        this.canvas.height = size;
        
        // Recalculate cell dimensions
        this.cellWidth = this.canvas.width / this.cols;
        this.cellHeight = this.canvas.height / this.rows;
        this.playerSize = Math.min(this.cellWidth, this.cellHeight) * 0.85;
    }

    /**
     * Setup window resize handler
     */
    setupResizeHandler() {
        let resizeTimeout;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => {
                this.updateDimensions();
            }, 100);
        });
    }

    /**
     * Initialize the game
     */
    init() {
        // Generate new maze
        const generator = new MazeGenerator(this.rows, this.cols);
        this.maze = generator.generate();
        
        // Reset player position
        this.playerRow = 0;
        this.playerCol = 0;
        this.gameWon = false;
        this.moves = 0;
        this.updateScoreboard();
        
        // Setup event listeners
        this.setupEventListeners();
        
        // Start game loop
        this.gameLoop();
    }

    /**
     * Setup keyboard event listeners
     */
    setupEventListeners() {
        document.addEventListener('keydown', (e) => {
            this.keys[e.key.toLowerCase()] = true;
            this.handleInput();
        });
        
        document.addEventListener('keyup', (e) => {
            this.keys[e.key.toLowerCase()] = false;
        });
    }

    /**
     * Handle player input
     */
    handleInput() {
        if (this.gameWon) return;
        
        let newRow = this.playerRow;
        let newCol = this.playerCol;
        
        // Arrow keys or WASD
        if (this.keys['arrowup'] || this.keys['w']) {
            newRow = Math.max(0, this.playerRow - 1);
        } else if (this.keys['arrowdown'] || this.keys['s']) {
            newRow = Math.min(this.rows - 1, this.playerRow + 1);
        } else if (this.keys['arrowleft'] || this.keys['a']) {
            newCol = Math.max(0, this.playerCol - 1);
        } else if (this.keys['arrowright'] || this.keys['d']) {
            newCol = Math.min(this.cols - 1, this.playerCol + 1);
        }
        
        // Check if move is valid (no wall blocking)
        if (this.canMove(this.playerRow, this.playerCol, newRow, newCol)) {
            this.playerRow = newRow;
            this.playerCol = newCol;
            this.moves++;
            this.updateScoreboard();
            
            // Check win condition
            if (this.playerRow === this.exitRow && this.playerCol === this.exitCol) {
                this.gameWon = true;
                this.showWinMessage();
            }
        }
    }

    /**
     * Check if player can move from current position to new position
     * @param {number} fromRow - Current row
     * @param {number} fromCol - Current column
     * @param {number} toRow - Target row
     * @param {number} toCol - Target column
     * @returns {boolean} True if move is valid
     */
    canMove(fromRow, fromCol, toRow, toCol) {
        // Same position
        if (fromRow === toRow && fromCol === toCol) {
            return false;
        }
        
        const cell = this.maze[fromRow][fromCol];
        
        // Moving up
        if (toRow < fromRow) {
            return !cell.top;
        }
        
        // Moving down
        if (toRow > fromRow) {
            return !cell.bottom;
        }
        
        // Moving left
        if (toCol < fromCol) {
            return !cell.left;
        }
        
        // Moving right
        if (toCol > fromCol) {
            return !cell.right;
        }
        
        return false;
    }

    /**
     * Draw the maze
     */
    drawMaze() {
        this.ctx.fillStyle = '#0a0a0a';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.ctx.strokeStyle = '#22c55e';
        this.ctx.lineWidth = 2;
        
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                const cell = this.maze[row][col];
                const x = col * this.cellWidth;
                const y = row * this.cellHeight;
                
                // Draw walls
                this.ctx.beginPath();
                
                if (cell.top) {
                    this.ctx.moveTo(x, y);
                    this.ctx.lineTo(x + this.cellWidth, y);
                }
                
                if (cell.right) {
                    this.ctx.moveTo(x + this.cellWidth, y);
                    this.ctx.lineTo(x + this.cellWidth, y + this.cellHeight);
                }
                
                if (cell.bottom) {
                    this.ctx.moveTo(x + this.cellWidth, y + this.cellHeight);
                    this.ctx.lineTo(x, y + this.cellHeight);
                }
                
                if (cell.left) {
                    this.ctx.moveTo(x, y + this.cellHeight);
                    this.ctx.lineTo(x, y);
                }
                
                this.ctx.stroke();
            }
        }
        
        // Highlight exit cell (bottom-right)
        const exitX = this.exitCol * this.cellWidth;
        const exitY = this.exitRow * this.cellHeight;
        this.ctx.fillStyle = '#dc2626'; // Red
        this.ctx.fillRect(exitX + 2, exitY + 2, this.cellWidth - 4, this.cellHeight - 4);
    }

    /**
     * Draw the player
     */
    drawPlayer() {
        const x = this.playerCol * this.cellWidth + (this.cellWidth - this.playerSize) / 2;
        const y = this.playerRow * this.cellHeight + (this.cellHeight - this.playerSize) / 2;
        
        if (this.playerImageLoaded && this.playerImage.complete) {
            // Draw the player image
            this.ctx.drawImage(
                this.playerImage,
                x,
                y,
                this.playerSize,
                this.playerSize
            );
        } else {
            // Fallback: draw red square if image not loaded
            this.ctx.fillStyle = '#FF0000';
            this.ctx.fillRect(x, y, this.playerSize, this.playerSize);
        }
    }

    /**
     * Render the game
     */
    render() {
        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw maze
        this.drawMaze();
        
        // Draw player
        this.drawPlayer();
    }

    /**
     * Show win message and restart button
     */
    showWinMessage() {
        const winMessage = document.getElementById('win-message');
        const finalMoves = document.getElementById('final-moves');
        const restartBtn = document.getElementById('restart-btn');
        
        if (winMessage) {
            winMessage.style.display = 'block';
        }
        
        if (finalMoves) {
            finalMoves.textContent = `Completed in ${this.moves} move${this.moves !== 1 ? 's' : ''}!`;
        }
        
        if (restartBtn) {
            restartBtn.style.display = 'block';
        }
    }

    /**
     * Hide win message and restart button
     */
    hideWinMessage() {
        const winMessage = document.getElementById('win-message');
        const restartBtn = document.getElementById('restart-btn');
        
        if (winMessage) {
            winMessage.style.display = 'none';
        }
        
        if (restartBtn) {
            restartBtn.style.display = 'none';
        }
    }

    /**
     * Update the scoreboard display
     */
    updateScoreboard() {
        const scoreboard = document.getElementById('scoreboard');
        if (scoreboard) {
            scoreboard.textContent = `Moves: ${this.moves}`;
        }
    }

    /**
     * Restart the game
     */
    restart() {
        this.hideWinMessage();
        this.updateDimensions();
        this.init();
    }

    /**
     * Main game loop using requestAnimationFrame
     */
    gameLoop() {
        this.render();
        requestAnimationFrame(() => this.gameLoop());
    }
}

// Initialize game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.game = new MazeGame('game-canvas');
    
    // Setup restart button
    const restartBtn = document.getElementById('restart-btn');
    if (restartBtn) {
        restartBtn.addEventListener('click', () => {
            window.game.restart();
        });
    }
});

