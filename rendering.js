// ==================== UI STATE ====================

// ==================== INITIALIZATION ====================
function initGame(n) {
    const urlParams = new URLSearchParams(window.location.search);
    gameMode = urlParams.get('mode') || 'arcade';

    updateHUD();//unsure where to call?
    if (gameMode === 'classic') {
        console.log("🧩 Initializing Classic Mode...");
        // Generate a guaranteed solvable puzzle matrix with pre-filled clues
        matrix = generateClassicPuzzle(n);
        console.log(matrix);
        // Permanent toolbar: numbers 1 through n (do not spend/deplete them)
        //availNums = [];
        for (let i = 1; i <= n; i++) availNum.push(i);
        
    } else {
        console.log("🎮 Initializing Arcade Mode...");
        // Standard random survival matrix
        matrix = createRandomMatrix(n);
        
        // Rotating consumable batch
        availNum = newAvailNums();
    }

    renderGrid();
    renderCandidates();
//console.log('tracking history');
    matrixTracker();
}

// Automatically trigger on page load
window.addEventListener('DOMContentLoaded', () => {
    initGame(4);
});

// ==================== DOM RENDERERS ====================
function renderGrid() {
    const gridContainer = document.getElementById('gridBoard');
    gridContainer.innerHTML = '';

    // --- DYNAMIC GRID SIZING ---
    const n = matrix.length;
    gridContainer.style.gridTemplateColumns = `repeat(${n}, 1fr)`;
    gridContainer.style.gridTemplateRows = `repeat(${n}, 1fr)`;

    
    for (let r = 0; r < matrix.length; r++) {
        for (let c = 0; c < matrix[r].length; c++) {
            const cellObj = matrix[r][c];
            const cellEl = document.createElement('div');
            
            // Base class
            let className = `cell ${cellObj.value !== 0 ? 'filled' : ''}`;

            // Apply ice visual classes based on durability
            if (gameMode == 'arcade' && cellObj.value !== 0) {
                if (cellObj.durability === 2) {
                    className += ' hp-2';
                } else if (cellObj.durability >= 3) {
                    className += ' hp-3';
                }
            }

            cellEl.className = className;
            
            if (cellObj.value === 0) {
                cellEl.textContent = '';
                cellEl.addEventListener('click', () => handleCellClick(r, c));
            } else {
                // Display the number
                cellEl.textContent = cellObj.value;

                // Add visual ice/snowflake indicators for durable blocks
                if (cellObj.durability === 2) {
                    const badge = document.createElement('span');
                    badge.className = 'ice-badge';
                    badge.textContent = '❄️'; // Light frost
                    cellEl.appendChild(badge);
                } else if (cellObj.durability >= 3) {
                    const badge = document.createElement('span');
                    badge.className = 'ice-badge';
                    badge.textContent = '🧊'; // Fully frozen ice cube
                    cellEl.appendChild(badge);
                }
            }

            gridContainer.appendChild(cellEl);
        }
    }
}

function createUndoTrayButton() {
    const btn = document.createElement('button');
    btn.id = 'undoBtn';
    btn.type = 'button';
    btn.className = 'candidate-btn undo-btn';
    btn.setAttribute('aria-label', 'Undo move');
    btn.addEventListener('click', undoMove);

    const icon = document.createElement('span');
    icon.className = 'undo-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.innerHTML = '&#8630;';

    const badge = document.createElement('span');
    badge.id = 'undoCountVal';
    badge.className = 'undo-badge';

    btn.appendChild(icon);
    btn.appendChild(badge);
    return btn;
}

function renderCandidates() {
    const tray = document.getElementById('candidatesTray');
    if (!tray) return;

    tray.innerHTML = '';
    tray.appendChild(createUndoTrayButton());

     availNum.forEach((num, index) => {
        const btn = document.createElement('button');
        
        // Added `num === 0` here so it recognizes used slots!
        if (num === null || num === undefined || num === 0) {
            btn.className = 'candidate-btn empty-slot';
            btn.textContent = '-';
            btn.disabled = true;
        } else {
            btn.className = `candidate-btn ${selectedCandidateIndex === index ? 'selected' : ''}`;
            btn.textContent = num;
            btn.addEventListener('click', () => handleCandidateSelect(index));
        }
         tray.appendChild(btn);
     });
                      
    if (typeof updatePowerupHUD === 'function') {
        updatePowerupHUD();
    }
}

// ==================== EVENT HANDLERS ====================
function handleCellClick(r, c) {
    if (selectedCandidateIndex === null) {
        setStatus("Please select a candidate number first!");
        return;
    }

    const chosenNum = availNum[selectedCandidateIndex];
    const inputChoice = [chosenNum, r, c];

    // Call engine function (returns matrix on success, or undefined/falsy on failure)
    const resultMatrix = UserInput(inputChoice, availNum);

    // If UserInput returned the matrix, the move was successful!
    if (resultMatrix) {
        selectedCandidateIndex = null;
        renderGrid();
        renderCandidates();

        // Check if the tray got refilled (every item is 0 or fresh pool generated)
        if (availNum.every(item => item === 0)) {
            setStatus("Cleared choices! Generated new candidate numbers.", true);
        } else {
            setStatus("Valid move!", true);
        }
    } else {
        setStatus("Illegal move or number not available.");
    }
}

function handleCellClick(r, c) {
    if (selectedCandidateIndex === null) {
        setStatus("Please select a candidate number first!");
        return;
    }

    const chosenNum = availNum[selectedCandidateIndex];
    const inputChoice = [chosenNum, r, c];

    // Call engine function
    const resultMatrix = UserInput(inputChoice, availNum);

    if (resultMatrix) {
        // Successful move
        selectedCandidateIndex = null;
        renderGrid();
        renderCandidates();

        if (availNum.every(item => item === 0)) {
            setStatus("Cleared choices! Generated new candidate numbers.", true);
        } else {
            setStatus("Valid move!", true);
        }
    } else {
        // Failed move: Now the UI will actually tell you why!
        setStatus("Illegal move! Cell conflicts with row/column.");
    }
}

function setStatus(msg, isSuccess = false) {
    const statusEl = document.getElementById('statusMessage');
    statusEl.textContent = msg;
    statusEl.className = `status-message ${isSuccess ? 'success' : ''}`;
}


function updateHUD() {
    const labelEl = document.getElementById('scoreBadgeLabel');
    const valueEl = document.getElementById('scoreBadgeValue');

    if (gameMode === 'classic') {
        if (labelEl) labelEl.textContent = "Turns:";
        if (valueEl) valueEl.textContent = turnCounter;
    } else {
        if (labelEl) labelEl.textContent = "Score:";
        if (valueEl) valueEl.textContent = score;
    }
}


// ==================== EVENT HANDLERS ====================
function handleCandidateSelect(index) {
    if (availNum[index] === null || availNum[index] === undefined || availNum[index] === 0) return;
    selectedCandidateIndex = index;
    renderCandidates();
    setStatus(`Selected number ${availNum[index]}. Now tap an empty cell.`, true);
}

// ==================== GAME OVER'S ====================
// Classic Mode Win Trigger & Modal
function showClassicVictoryModal(turnsTaken, bestTurns, isNewRecord) {
    const modal = document.getElementById('classicVictoryModal');
    if (!modal) return;
    
    document.getElementById('classicTurnsVal').textContent = turnsTaken;
    document.getElementById('classicBestVal').textContent = bestTurns;
    
    const badge = document.getElementById('classicNewRecordBadge');
    if (badge) {
        badge.style.display = isNewRecord ? 'inline-block' : 'none';
    }
    
    modal.style.display = 'flex';
}

// Arcade Mode Game Over Trigger & Modal
function showGameOverModal() {
    const modal = document.getElementById('gameOverModal');
    if (!modal) return;

    let frozen = false;

if (gameMode === 'arcade') {
    for (let r = 0; r < matrix.length; r++) {
        for (let c = 0; c < matrix[r].length; c++) {
            const cell = matrix[r][c];

            if (cell.value !== 0 && cell.durability > 3) {
                frozen = true;
            }
        }
    }
}

const message = modal.querySelector('.modal-content p');

if (frozen) {
    message.textContent = 'A cell froze solid!';
} else {
    message.textContent = 'No legal moves left!';
}

    
    
    // Grab the elements inside your modal's stats box
    const stat1Label = document.getElementById('gameOverStat1Label');
    const stat1Val = document.getElementById('gameOverStat1Val');
    const stat2Label = document.getElementById('gameOverStat2Label');
    const stat2Val = document.getElementById('gameOverStat2Val');

    if (gameMode === 'classic') {
        // Classic Deadlock: Show turns spent before getting stuck
        stat1Label.textContent = "Turns Played:";
        stat1Val.textContent = turnCounter;
        
        stat2Label.textContent = "Status:";
        stat2Val.textContent = "Deadlocked / Unfinished";
    } else {
        // Arcade Mode: Show score and high score
        stat1Label.textContent = "Final Score:";
        stat1Val.textContent = typeof score !== 'undefined' ? score : 0;
        
        stat2Label.textContent = "High Score:";
        stat2Val.textContent = typeof highScore !== 'undefined' ? highScore : 0;
    }

    modal.style.display = 'flex';
}

function restartGame() {
    // Reset matrix back to initial state (or a fresh blank/preset state)
    matrix = createRandomMatrix(4)
    turnCounter = 0;

    updateHUD();//unsure where to call?
    
    // Hide modal
    const modal = document.getElementById('gameOverModal');
    if (modal) {
        modal.style.display = 'none';
    }

    // Re-initialize game
    initGame();
}
