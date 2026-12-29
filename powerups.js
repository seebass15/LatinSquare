//-----------Undos and power ups---------------
//CLAUDE CAN YOU SEE
let playerState = {
    undos: Number(localStorage.getItem('latinSquareUndos') ?? 3),
    powerups: Number(localStorage.getItem('latinSquarePowerups') ?? 1)
};

// TEMPORARY: remove before release
const testUndos = new URLSearchParams(window.location.search).get('undos');
if (testUndos !== null) {
    playerState.undos = Number(testUndos);

}
// Save inventory changes to localStorage and update HUD if present
function savePlayerState() {
    localStorage.setItem('latinSquareUndos', playerState.undos);
    localStorage.setItem('latinSquarePowerups', playerState.powerups);
    updatePowerupHUD();
}



// 1. Call this right after a valid user input is successfully placed
function matrixTracker() {
    // Snapshot both the current matrix and the current tray state
    const matrixSnapshot = matrix.map(row => row.map(cell => ({ ...cell })));

    let snapshot = {matrix: matrixSnapshot};
    
    if (gameMode == 'arcade'){
        const traySnapshot = [...availNum];
        snapshot.availNum = traySnapshot;
    }

    moveHistory.push(snapshot);
}

// 2. Call this when the user clicks the Undo button
function undoMove() {
    // Arcade mode inventory check (Classic mode can skip this check)
    if (gameMode === 'arcade') {
        if (playerState.undos <= 0) {
            alert("Out of undos! Watch a quick ad to get more.");
            showAdModal(); // We'll hook this up to ads.js when we return to ads!
            return;
        }
    }

    // Check if there is actually a move history to step back into
    if (moveHistory.length == 1) {
        console.log("No moves to undo!");
        return;
    }

    
    // Pop the most recent snapshot off the stack (-1 equivalent in JS stack pop)
    const previousState = moveHistory.at(-2);
    moveHistory.pop();
    
//console.log('MOVE HISTORY ' + moveHistory[0].matrix[0][0].value);
//console.log('Global Matrix before undo '+ matrix[0][0].value);
    // Restore matrix and tray variables
    matrix = previousState.matrix.map(row => row.map(cell => ({ ...cell })));//supposed to fix a simple copy for undo error

    if(gameMode == 'arcade' && previousState.availNum){
        availNum = [...previousState.availNum];//supposed to fix a simple copy for undo error
    }
    
    // Deduct undo charge and update storage if in Arcade mode
    if (gameMode === 'arcade') {
        playerState.undos--;
        savePlayerState(); // Updates localStorage and HUD counters
    }

    if (gameMode === 'classic') {
        turnCounter++;
        updateHUD();
    }
    // Re-render the UI elements to reflect the rollback
    renderGrid();
    renderCandidates();
    //renderBoard();
    //renderTray();
    
    console.log("↩️ Undo successful. History stack length:", moveHistory.length);
}


function updatePowerupHUD() {
    const undoBtn = document.getElementById('undoBtn');
    const undoEl = document.getElementById('undoCountVal');
    const isArcade = typeof gameMode !== 'undefined' && gameMode === 'arcade';
    const hasHistory = Array.isArray(moveHistory) && moveHistory.length > 1;
//console.log(hasHistory+'should be set to 1 '+moveHistory.length);
    const remainingUndos = playerState.undos;
//console.log(remainingUndos);

    if (isArcade) {
//console.log('is arcade');
        if (undoEl) {
            undoEl.style.display = '';
            undoEl.textContent = remainingUndos;
        }
        if (undoBtn) {
            undoBtn.classList.toggle('empty-slot', remainingUndos <= 0 || !hasHistory);
        }
    } else {
        // Classic mode: unlimited undos, no numeric count shown
        if (undoEl) {
            undoEl.style.display = 'none';
            undoEl.textContent = '';
        }
        if (undoBtn) {
            undoBtn.classList.toggle('empty-slot', !hasHistory);
        }
    }
}
