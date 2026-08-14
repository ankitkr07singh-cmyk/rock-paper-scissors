/* ==========================================================
   GESTURE ARENA
   AUTOMATIC CAMERA GAMEPLAY
   Rock • Paper • Scissors
   MediaPipe Hands
========================================================== */


/* ==========================================================
   DOM
========================================================== */

const video = document.getElementById("video");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const startCameraBtn =
    document.getElementById("startCamera");

const pauseGameBtn =
    document.getElementById("pauseGame");

const cameraStatus =
    document.getElementById("cameraStatus");

const cameraMessage =
    document.getElementById("cameraMessage");

const gestureDetected =
    document.getElementById("gestureDetected");

const countdown =
    document.getElementById("countdown");

const resultOverlay =
    document.getElementById("resultOverlay");

const resultIcon =
    document.getElementById("resultIcon");

const resultTitle =
    document.getElementById("resultTitle");

const resultDetails =
    document.getElementById("resultDetails");

const overlayPlayerScore =
    document.getElementById("overlayPlayerScore");

const overlayAiScore =
    document.getElementById("overlayAiScore");

const playerMoveIcon =
    document.getElementById("playerMoveIcon");

const playerMove =
    document.getElementById("playerMove");

const aiMoveIcon =
    document.getElementById("aiMoveIcon");

const aiMove =
    document.getElementById("aiMove");

const playerScoreElement =
    document.getElementById("playerScore");

const aiScoreElement =
    document.getElementById("aiScore");

const playerHealth =
    document.getElementById("playerHealth");

const aiHealth =
    document.getElementById("aiHealth");

const roundText =
    document.getElementById("roundText");

const playerName =
    document.getElementById("playerName");

const playerDisplay =
    document.getElementById("playerDisplay");

const gameMode =
    document.getElementById("gameMode");

const winsElement =
    document.getElementById("wins");

const lossesElement =
    document.getElementById("losses");

const drawsElement =
    document.getElementById("draws");

const streakElement =
    document.getElementById("streak");

const historyList =
    document.getElementById("historyList");

const matchCount =
    document.getElementById("matchCount");

const leaderboardBtn =
    document.getElementById("leaderboardBtn");

const leaderboardModal =
    document.getElementById("leaderboardModal");

const closeLeaderboard =
    document.getElementById("closeLeaderboard");

const leaderboardList =
    document.getElementById("leaderboardList");

const clearLeaderboard =
    document.getElementById("clearLeaderboard");

const contestModal =
    document.getElementById("contestModal");

const contestIcon =
    document.getElementById("contestIcon");

const contestTitle =
    document.getElementById("contestTitle");

const contestDescription =
    document.getElementById("contestDescription");

const finalPlayerScore =
    document.getElementById("finalPlayerScore");

const finalAiScore =
    document.getElementById("finalAiScore");

const playAgain =
    document.getElementById("playAgain");

const resetBtn =
    document.getElementById("resetBtn");

const toast =
    document.getElementById("toast");


/* ==========================================================
   GAME STATE
========================================================== */

let playerScore = 0;
let aiScore = 0;

let round = 1;

let wins = 0;
let losses = 0;
let draws = 0;

let streak = 0;

let history = [];

let cameraStarted = false;

let gamePaused = false;

let currentGesture = null;

let stableGesture = null;

let stableGestureSince = 0;

let countdownRunning = false;

let resultShowing = false;

let nextRoundTimer = null;

let hands = null;

let camera = null;


/* ==========================================================
   SETTINGS
========================================================== */

const GESTURE_HOLD_TIME = 900;

const RESULT_DISPLAY_TIME = 2200;


/* ==========================================================
   CHOICES
========================================================== */

const choices = [
    "rock",
    "paper",
    "scissors"
];

const emojis = {

    rock: "✊",

    paper: "✋",

    scissors: "✌️"

};


/* ==========================================================
   PLAYER NAME
========================================================== */

const savedName =
    localStorage.getItem(
        "gestureArenaName"
    );

if (savedName) {

    playerName.value = savedName;

    playerDisplay.textContent =
        savedName;
}


playerName.addEventListener(
    "input",
    () => {

        const name =
            playerName.value.trim();

        playerDisplay.textContent =
            name || "PLAYER";

        localStorage.setItem(
            "gestureArenaName",
            name
        );

    }
);


/* ==========================================================
   AI
========================================================== */

function getAIChoice() {

    const random =
        Math.floor(
            Math.random() *
            choices.length
        );

    return choices[random];
}


/* ==========================================================
   WINNER
========================================================== */

function determineWinner(
    player,
    ai
) {

    if (player === ai) {
        return "draw";
    }

    if (
        player === "rock" &&
        ai === "scissors"
    ) {
        return "win";
    }

    if (
        player === "paper" &&
        ai === "rock"
    ) {
        return "win";
    }

    if (
        player === "scissors" &&
        ai === "paper"
    ) {
        return "win";
    }

    return "loss";
}


/* ==========================================================
   AUTOMATIC GESTURE GAME
========================================================== */

function checkStableGesture() {

    if (
        !cameraStarted ||
        gamePaused ||
        countdownRunning ||
        resultShowing
    ) {
        return;
    }

    if (!currentGesture) {

        stableGesture = null;

        stableGestureSince = 0;

        return;
    }


    /*
        New gesture detected
    */

    if (currentGesture !== stableGesture) {

        stableGesture =
            currentGesture;

        stableGestureSince =
            Date.now();

        cameraMessage.textContent =
            `${emojis[currentGesture]} ${currentGesture.toUpperCase()} DETECTED`;

        return;
    }


    /*
        Gesture has been held long enough
    */

    const heldFor =
        Date.now() -
        stableGestureSince;


    if (
        heldFor >=
        GESTURE_HOLD_TIME
    ) {

        startAutomaticRound(
            stableGesture
        );

        stableGesture = null;

        stableGestureSince = 0;
    }
}


/* ==========================================================
   AUTOMATIC ROUND
========================================================== */

function startAutomaticRound(
    playerChoice
) {

    if (
        countdownRunning ||
        resultShowing ||
        gamePaused
    ) {
        return;
    }

    countdownRunning = true;

    currentGesture = null;

    gestureDetected.textContent =
        `${emojis[playerChoice]} ${playerChoice.toUpperCase()} LOCKED`;

    cameraMessage.textContent =
        "MOVE LOCKED";

    runCountdown(
        playerChoice
    );
}


/* ==========================================================
   COUNTDOWN
========================================================== */

function runCountdown(
    playerChoice
) {

    let number = 3;

    countdown.classList.remove(
        "hidden"
    );

    countdown.textContent =
        number;

    const interval =
        setInterval(
            () => {

                number--;

                if (number <= 0) {

                    clearInterval(interval);

                    countdown.classList.add(
                        "hidden"
                    );

                    executeRound(
                        playerChoice
                    );

                    return;
                }

                countdown.textContent =
                    number;

                /*
                    Restart animation
                */

                countdown.style.animation =
                    "none";

                void countdown.offsetWidth;

                countdown.style.animation =
                    "countdownPop .8s ease";

            },
            800
        );
}


/* ==========================================================
   EXECUTE ROUND
========================================================== */

function executeRound(
    playerChoice
) {

    const aiChoice =
        getAIChoice();

    const result =
        determineWinner(
            playerChoice,
            aiChoice
        );


    /*
        Update move display
    */

    playerMoveIcon.textContent =
        emojis[playerChoice];

    playerMove.textContent =
        playerChoice.toUpperCase();

    aiMoveIcon.textContent =
        emojis[aiChoice];

    aiMove.textContent =
        aiChoice.toUpperCase();


    /*
        Update score
    */

    if (result === "win") {

        playerScore++;

        wins++;

        streak++;

    }

    else if (result === "loss") {

        aiScore++;

        losses++;

        streak = 0;

    }

    else {

        draws++;

    }


    /*
        Add history
    */

    addHistory(
        playerChoice,
        aiChoice,
        result
    );


    /*
        Update UI
    */

    updateScore();

    updateStats();

    saveGame();


    /*
        Show result ON CAMERA
    */

    showCameraResult(
        result,
        playerChoice,
        aiChoice
    );


    countdownRunning = false;

    resultShowing = true;


    /*
        Check contest
    */

    if (
        isContestFinished()
    ) {

        nextRoundTimer =
            setTimeout(
                finishContest,
                RESULT_DISPLAY_TIME
            );

    }

    else {

        nextRoundTimer =
            setTimeout(
                prepareNextRound,
                RESULT_DISPLAY_TIME
            );
    }
}


/* ==========================================================
   CAMERA RESULT OVERLAY
========================================================== */

function showCameraResult(
    result,
    player,
    ai
) {

    resultOverlay.classList.remove(
        "hidden"
    );

    resultOverlay.classList.remove(
        "result-win",
        "result-loss",
        "result-draw"
    );


    if (result === "win") {

        resultOverlay.classList.add(
            "result-win"
        );

        resultIcon.textContent =
            "🏆";

        resultTitle.textContent =
            "YOU WIN!";

        resultDetails.textContent =
            `${player.toUpperCase()} BEATS ${ai.toUpperCase()}`;

        resultTitle.style.color =
            "var(--green)";

    }

    else if (result === "loss") {

        resultOverlay.classList.add(
            "result-loss"
        );

        resultIcon.textContent =
            "💀";

        resultTitle.textContent =
            "YOU LOSE";

        resultDetails.textContent =
            `${ai.toUpperCase()} BEATS ${player.toUpperCase()}`;

        resultTitle.style.color =
            "var(--red)";

    }

    else {

        resultOverlay.classList.add(
            "result-draw"
        );

        resultIcon.textContent =
            "🤝";

        resultTitle.textContent =
            "DRAW!";

        resultDetails.textContent =
            `BOTH CHOSE ${player.toUpperCase()}`;

        resultTitle.style.color =
            "var(--yellow)";
    }


    overlayPlayerScore.textContent =
        playerScore;

    overlayAiScore.textContent =
        aiScore;
}


/* ==========================================================
   PREPARE NEXT ROUND
========================================================== */

function prepareNextRound() {

    resultOverlay.classList.add(
        "hidden"
    );

    resultShowing = false;

    round++;

    updateScore();

    currentGesture = null;

    stableGesture = null;

    stableGestureSince = 0;

    gestureDetected.textContent =
        "SHOW YOUR HAND";

    cameraMessage.textContent =
        "READY FOR NEXT ROUND";
}


/* ==========================================================
   CONTEST MODE
========================================================== */

function getTargetScore() {

    if (gameMode.value === "best5") {
        return 3;
    }

    if (gameMode.value === "best7") {
        return 4;
    }

    return null;
}


function isContestFinished() {

    const target =
        getTargetScore();

    if (!target) {
        return false;
    }

    return (
        playerScore >= target ||
        aiScore >= target
    );
}


function finishContest() {

    resultOverlay.classList.add(
        "hidden"
    );

    contestModal.classList.add(
        "active"
    );


    finalPlayerScore.textContent =
        playerScore;

    finalAiScore.textContent =
        aiScore;


    if (
        playerScore >
        aiScore
    ) {

        contestIcon.textContent =
            "🏆";

        contestTitle.textContent =
            "VICTORY!";

        contestDescription.textContent =
            "You defeated Cyber Bot!";

    }

    else {

        contestIcon.textContent =
            "🤖";

        contestTitle.textContent =
            "DEFEAT";

        contestDescription.textContent =
            "Cyber Bot won this contest.";

    }


    saveLeaderboard();

    resultShowing = true;

    countdownRunning = false;
}


/* ==========================================================
   NEW CONTEST
========================================================== */

playAgain.addEventListener(
    "click",
    () => {

        contestModal.classList.remove(
            "active"
        );

        resetMatch();

    }
);


/* ==========================================================
   RESET MATCH
========================================================== */

function resetMatch() {

    clearTimeout(nextRoundTimer);

    playerScore = 0;

    aiScore = 0;

    round = 1;

    resultShowing = false;

    countdownRunning = false;

    currentGesture = null;

    stableGesture = null;

    stableGestureSince = 0;


    resultOverlay.classList.add(
        "hidden"
    );

    countdown.classList.add(
        "hidden"
    );


    playerMoveIcon.textContent =
        "✋";

    playerMove.textContent =
        "WAITING";

    aiMoveIcon.textContent =
        "🤖";

    aiMove.textContent =
        "WAITING";


    gestureDetected.textContent =
        "SHOW YOUR HAND";

    cameraMessage.textContent =
        cameraStarted
            ? "READY"
            : "START CAMERA";


    updateScore();

}


/* ==========================================================
   MODE CHANGE
========================================================== */

gameMode.addEventListener(
    "change",
    resetMatch
);


/* ==========================================================
   SCORE
========================================================== */

function updateScore() {

    playerScoreElement.textContent =
        playerScore;

    aiScoreElement.textContent =
        aiScore;


    roundText.textContent =
        `ROUND ${round}`;


    const target =
        getTargetScore();


    if (target) {

        const playerPercent =
            Math.min(
                playerScore / target * 100,
                100
            );

        const aiPercent =
            Math.min(
                aiScore / target * 100,
                100
            );

        playerHealth.style.width =
            `${100 - playerPercent}%`;

        aiHealth.style.width =
            `${100 - aiPercent}%`;

    }

    else {

        playerHealth.style.width =
            "100%";

        aiHealth.style.width =
            "100%";

    }
}


/* ==========================================================
   STATISTICS
========================================================== */

function updateStats() {

    winsElement.textContent =
        wins;

    lossesElement.textContent =
        losses;

    drawsElement.textContent =
        draws;

    streakElement.textContent =
        streak;
}


/* ==========================================================
   HISTORY
========================================================== */

function addHistory(
    player,
    ai,
    result
) {

    history.unshift({

        player,

        ai,

        result,

        time:
            new Date().toLocaleTimeString(
                [],
                {
                    hour: "2-digit",
                    minute: "2-digit"
                }
            )

    });


    if (history.length > 10) {

        history =
            history.slice(0, 10);
    }


    renderHistory();
}


function renderHistory() {

    matchCount.textContent =
        `${history.length} ROUNDS`;


    if (!history.length) {

        historyList.innerHTML =
            `
            <div class="empty">
                No rounds played yet.
            </div>
            `;

        return;
    }


    historyList.innerHTML =
        history.map(
            (item, index) => {

                const resultClass =
                    item.result === "win"
                        ? "win"
                        : item.result === "loss"
                            ? "loss"
                            : "draw";


                const resultText =
                    item.result === "win"
                        ? "WIN"
                        : item.result === "loss"
                            ? "LOSS"
                            : "DRAW";


                return `
                    <div class="history-item">

                        <div class="icon">
                            ${emojis[item.player]}
                        </div>

                        <div>

                            <strong>
                                ${item.player.toUpperCase()}
                                vs
                                ${item.ai.toUpperCase()}
                            </strong>

                            <small>
                                Round ${index + 1}
                                • ${item.time}
                            </small>

                        </div>

                        <div
                            class="history-result ${resultClass}"
                        >
                            ${resultText}
                        </div>

                    </div>
                `;

            }
        ).join("");
}


/* ==========================================================
   MANUAL BACKUP
========================================================== */

document
    .querySelectorAll(".weapon")
    .forEach(
        button => {

            button.addEventListener(
                "click",
                () => {

                    if (
                        countdownRunning ||
                        resultShowing ||
                        gamePaused
                    ) {
                        return;
                    }


                    const choice =
                        button.dataset.choice;


                    startManualRound(
                        choice
                    );

                }
            );

        }
    );


function startManualRound(
    choice
) {

    countdownRunning = true;

    cameraMessage.textContent =
        "MANUAL MOVE LOCKED";

    runCountdown(
        choice
    );
}


/* ==========================================================
   MEDIAPIPE
========================================================== */

function initializeHands() {

    hands =
        new Hands({

            locateFile:
                file => {

                    return `
                    https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}
                    `;

                }

        });


    hands.setOptions({

        maxNumHands: 1,

        modelComplexity: 1,

        minDetectionConfidence: .65,

        minTrackingConfidence: .65

    });


    hands.onResults(
        handleHandResults
    );
}


/* ==========================================================
   HAND RESULTS
========================================================== */

function handleHandResults(
    results
) {

    if (
        !video.videoWidth ||
        !video.videoHeight
    ) {
        return;
    }


    canvas.width =
        video.videoWidth;

    canvas.height =
        video.videoHeight;


    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );


    if (
        results.multiHandLandmarks &&
        results.multiHandLandmarks.length
    ) {

        const landmarks =
            results.multiHandLandmarks[0];


        /*
            Draw hand skeleton
        */

        drawConnectors(
            ctx,
            landmarks,
            HAND_CONNECTIONS,
            {
                color: "#00f0ff",
                lineWidth: 3
            }
        );


        drawLandmarks(
            ctx,
            landmarks,
            {
                color: "#ffffff",
                lineWidth: 1,
                radius: 3
            }
        );


        currentGesture =
            detectGesture(
                landmarks
            );


        if (currentGesture) {

            gestureDetected.textContent =
                `${emojis[currentGesture]} ${currentGesture.toUpperCase()}`;

        }

        else {

            gestureDetected.textContent =
                "HAND DETECTED • UNKNOWN GESTURE";

        }

    }

    else {

        currentGesture = null;

        gestureDetected.textContent =
            "SHOW YOUR HAND";

    }
}


/* ==========================================================
   GESTURE DETECTION
========================================================== */

function detectGesture(
    landmarks
) {

    const index =
        fingerOpen(
            landmarks[8],
            landmarks[6]
        );

    const middle =
        fingerOpen(
            landmarks[12],
            landmarks[10]
        );

    const ring =
        fingerOpen(
            landmarks[16],
            landmarks[14]
        );

    const pinky =
        fingerOpen(
            landmarks[20],
            landmarks[18]
        );


    const openCount =
        [
            index,
            middle,
            ring,
            pinky
        ].filter(Boolean).length;


    /*
        ROCK
        All four fingers closed
    */

    if (
        openCount === 0
    ) {

        return "rock";
    }


    /*
        PAPER
        All four fingers open
    */

    if (
        openCount === 4
    ) {

        return "paper";
    }


    /*
        SCISSORS
        Index + middle open
        Ring + pinky closed
    */

    if (
        index &&
        middle &&
        !ring &&
        !pinky
    ) {

        return "scissors";
    }


    return null;
}


/* ==========================================================
   FINGER DETECTION
========================================================== */

function fingerOpen(
    tip,
    pip
) {

    return tip.y < pip.y;
}


/* ==========================================================
   CAMERA
========================================================== */

async function startCamera() {

    if (cameraStarted) {
        return;
    }


    try {

        initializeHands();


        camera =
            new Camera(
                video,
                {

                    onFrame:
                        async () => {

                            if (
                                hands &&
                                cameraStarted
                            ) {

                                await hands.send({
                                    image: video
                                });

                            }

                        },

                    width: 1280,

                    height: 720

                }
            );


        await camera.start();


        cameraStarted = true;


        startCameraBtn.disabled =
            true;

        pauseGameBtn.disabled =
            false;


        cameraStatus.classList.remove(
            "offline"
        );

        cameraStatus.classList.add(
            "online"
        );

        cameraStatus.innerHTML =
            `
            <span></span>
            CAMERA ONLINE
            `;


        cameraMessage.textContent =
            "SHOW YOUR HAND";


        gestureDetected.textContent =
            "SHOW YOUR HAND";


        showToast(
            "Camera ready! Show ✊ ✋ or ✌️"
        );


        /*
            Start gesture checking loop
        */

        requestAnimationFrame(
            gestureLoop
        );

    }

    catch (error) {

        console.error(
            "Camera error:",
            error
        );


        showToast(
            "Camera permission denied or unavailable."
        );

        cameraMessage.textContent =
            "CAMERA ERROR";

    }
}


startCameraBtn.addEventListener(
    "click",
    startCamera
);


/* ==========================================================
   GESTURE LOOP
========================================================== */

function gestureLoop() {

    checkStableGesture();

    requestAnimationFrame(
        gestureLoop
    );
}


/* ==========================================================
   PAUSE / RESUME
========================================================== */

pauseGameBtn.addEventListener(
    "click",
    () => {

        gamePaused =
            !gamePaused;


        if (gamePaused) {

            pauseGameBtn.textContent =
                "▶ RESUME";

            cameraMessage.textContent =
                "GAME PAUSED";

            gestureDetected.textContent =
                "GAME PAUSED";

        }

        else {

            pauseGameBtn.textContent =
                "⏸ PAUSE";

            cameraMessage.textContent =
                "SHOW YOUR HAND";

            gestureDetected.textContent =
                "SHOW YOUR HAND";

        }

    }
);


/* ==========================================================
   LEADERBOARD
========================================================== */

function getLeaderboard() {

    return JSON.parse(
        localStorage.getItem(
            "gestureArenaLeaderboard"
        )
    ) || [];

}


function saveLeaderboard() {

    const name =
        playerName.value.trim() ||
        "Anonymous";


    const leaderboard =
        getLeaderboard();


    const score =
        playerScore * 100 +
        wins * 25 +
        streak * 10;


    leaderboard.push({

        name,

        score,

        wins: playerScore,

        mode: gameMode.value,

        date:
            new Date().toLocaleDateString()

    });


    leaderboard.sort(
        (a, b) =>
            b.score - a.score
    );


    localStorage.setItem(
        "gestureArenaLeaderboard",
        JSON.stringify(
            leaderboard.slice(0, 10)
        )
    );

}


/* ==========================================================
   RENDER LEADERBOARD
========================================================== */

function renderLeaderboard() {

    const leaderboard =
        getLeaderboard();


    if (!leaderboard.length) {

        leaderboardList.innerHTML =
            `
            <div class="empty">
                No scores yet.
                Play a contest to become #1.
            </div>
            `;

        return;
    }


    leaderboardList.innerHTML =
        leaderboard.map(
            (item, index) => {

                return `
                    <div class="leaderboard-item">

                        <div class="rank">
                            #${index + 1}
                        </div>

                        <div>

                            <strong>
                                ${escapeHTML(
                                    item.name
                                )}
                            </strong>

                            <small>
                                ${item.mode.toUpperCase()}
                                • ${item.date}
                            </small>

                        </div>

                        <div class="leader-score">
                            ${item.score}
                        </div>

                    </div>
                `;

            }
        ).join("");
}


/* ==========================================================
   LEADERBOARD EVENTS
========================================================== */

leaderboardBtn.addEventListener(
    "click",
    () => {

        renderLeaderboard();

        leaderboardModal.classList.add(
            "active"
        );

    }
);


closeLeaderboard.addEventListener(
    "click",
    () => {

        leaderboardModal.classList.remove(
            "active"
        );

    }
);


leaderboardModal.addEventListener(
    "click",
    event => {

        if (
            event.target ===
            leaderboardModal
        ) {

            leaderboardModal.classList.remove(
                "active"
            );

        }

    }
);


clearLeaderboard.addEventListener(
    "click",
    () => {

        if (
            !confirm(
                "Clear leaderboard?"
            )
        ) {
            return;
        }


        localStorage.removeItem(
            "gestureArenaLeaderboard"
        );


        renderLeaderboard();

        showToast(
            "Leaderboard cleared"
        );

    }
);


/* ==========================================================
   RESET EVERYTHING
========================================================== */

resetBtn.addEventListener(
    "click",
    () => {

        if (
            !confirm(
                "Reset your statistics and current match?"
            )
        ) {
            return;
        }


        wins = 0;

        losses = 0;

        draws = 0;

        streak = 0;

        history = [];


        localStorage.removeItem(
            "gestureArenaStats"
        );

        localStorage.removeItem(
            "gestureArenaHistory"
        );


        resetMatch();

        updateStats();

        renderHistory();

        showToast(
            "Game statistics reset"
        );

    }
);


/* ==========================================================
   SAVE GAME
========================================================== */

function saveGame() {

    localStorage.setItem(
        "gestureArenaStats",

        JSON.stringify({

            wins,

            losses,

            draws,

            streak

        })
    );


    localStorage.setItem(
        "gestureArenaHistory",

        JSON.stringify(history)
    );

}


/* ==========================================================
   LOAD GAME
========================================================== */

function loadGame() {

    const stats =
        JSON.parse(
            localStorage.getItem(
                "gestureArenaStats"
            )
        );


    if (stats) {

        wins =
            stats.wins || 0;

        losses =
            stats.losses || 0;

        draws =
            stats.draws || 0;

        streak =
            stats.streak || 0;

    }


    const savedHistory =
        JSON.parse(
            localStorage.getItem(
                "gestureArenaHistory"
            )
        );


    if (savedHistory) {

        history =
            savedHistory;

    }


    updateStats();

    renderHistory();

}


/* ==========================================================
   TOAST
========================================================== */

function showToast(
    message
) {

    toast.textContent =
        message;


    toast.classList.add(
        "show"
    );


    setTimeout(
        () => {

            toast.classList.remove(
                "show"
            );

        },
        2500
    );

}


/* ==========================================================
   SECURITY
========================================================== */

function escapeHTML(
    text
) {

    return String(text)

        .replaceAll(
            "&",
            "&amp;"
        )

        .replaceAll(
            "<",
            "&lt;"
        )

        .replaceAll(
            ">",
            "&gt;"
        )

        .replaceAll(
            '"',
            "&quot;"
        )

        .replaceAll(
            "'",
            "&#039;"
        );

}


/* ==========================================================
   INITIALIZE
========================================================== */

loadGame();

updateScore();

updateStats();

renderHistory();


console.log(
    "⚡ Gesture Arena automatic gameplay initialized."
);