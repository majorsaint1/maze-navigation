/**
 * Maze Generation using Depth-First Search (DFS) Backtracking Algorithm
 * 
 * Generates a random, solvable maze by:
 * 1. Starting at a random cell
 * 2. Marking it as visited
 * 3. Choosing a random unvisited neighbor
 * 4. Knocking down the wall between them
 * 5. Recursing into the neighbor
 * 6. Continuing until all cells are visited
 */

class MazeGenerator {
    constructor(rows, cols) {
        this.rows = rows;
        this.cols = cols;
        this.maze = [];
        this.visited = [];
    }

    /**
     * Initialize the maze structure
     * Each cell has 4 walls: top, right, bottom, left
     */
    initializeMaze() {
        this.maze = [];
        this.visited = [];
        
        for (let row = 0; row < this.rows; row++) {
            this.maze[row] = [];
            this.visited[row] = [];
            
            for (let col = 0; col < this.cols; col++) {
                // All walls initially exist
                this.maze[row][col] = {
                    top: true,
                    right: true,
                    bottom: true,
                    left: true
                };
                this.visited[row][col] = false;
            }
        }
    }

    /**
     * Get unvisited neighbors of a cell
     * @param {number} row - Current row
     * @param {number} col - Current column
     * @returns {Array} Array of {row, col} objects for unvisited neighbors
     */
    getUnvisitedNeighbors(row, col) {
        const neighbors = [];
        
        // Top neighbor
        if (row > 0 && !this.visited[row - 1][col]) {
            neighbors.push({ row: row - 1, col: col, wall: 'top', oppositeWall: 'bottom' });
        }
        
        // Right neighbor
        if (col < this.cols - 1 && !this.visited[row][col + 1]) {
            neighbors.push({ row: row, col: col + 1, wall: 'right', oppositeWall: 'left' });
        }
        
        // Bottom neighbor
        if (row < this.rows - 1 && !this.visited[row + 1][col]) {
            neighbors.push({ row: row + 1, col: col, wall: 'bottom', oppositeWall: 'top' });
        }
        
        // Left neighbor
        if (col > 0 && !this.visited[row][col - 1]) {
            neighbors.push({ row: row, col: col - 1, wall: 'left', oppositeWall: 'right' });
        }
        
        return neighbors;
    }

    /**
     * Remove wall between two cells
     * @param {number} row - Current row
     * @param {number} col - Current column
     * @param {string} wall - Wall to remove from current cell
     * @param {number} neighborRow - Neighbor row
     * @param {number} neighborCol - Neighbor column
     * @param {string} oppositeWall - Wall to remove from neighbor cell
     */
    removeWall(row, col, wall, neighborRow, neighborCol, oppositeWall) {
        this.maze[row][col][wall] = false;
        this.maze[neighborRow][neighborCol][oppositeWall] = false;
    }

    /**
     * DFS Backtracking algorithm to generate the maze
     * @param {number} row - Current row
     * @param {number} col - Current column
     */
    generateDFS(row, col) {
        // Mark current cell as visited
        this.visited[row][col] = true;
        
        // Get unvisited neighbors
        const neighbors = this.getUnvisitedNeighbors(row, col);
        
        // Shuffle neighbors for randomness
        this.shuffleArray(neighbors);
        
        // Visit each unvisited neighbor
        for (const neighbor of neighbors) {
            if (!this.visited[neighbor.row][neighbor.col]) {
                // Remove wall between current cell and neighbor
                this.removeWall(
                    row, col, neighbor.wall,
                    neighbor.row, neighbor.col, neighbor.oppositeWall
                );
                
                // Recursively visit the neighbor
                this.generateDFS(neighbor.row, neighbor.col);
            }
        }
    }

    /**
     * Fisher-Yates shuffle algorithm
     * @param {Array} array - Array to shuffle
     */
    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }

    /**
     * Generate the complete maze
     * @returns {Array} 2D array of cell objects with wall properties
     */
    generate() {
        this.initializeMaze();
        
        // Start DFS from top-left corner (0, 0)
        // This ensures start and exit are connected
        this.generateDFS(0, 0);
        
        return this.maze;
    }
}

