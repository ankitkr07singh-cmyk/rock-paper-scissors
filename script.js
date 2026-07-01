const videoElement = document.querySelector(".input_video");
const canvasElement = document.querySelector(".output_canvas");
const canvasCtx = canvasElement.getContext("2d");

const playerMove = document.getElementById("playerMove");
const computerMove = document.getElementById("computerMove");
const result = document.getElementById("result");

const options = ["rock", "paper", "scissors"];

function getComputerChoice() {
    return options[Math.floor(Math.random() * 3)];
}

function determineWinner(player, computer) {
    if (player === computer) return "draw";

    if (
        (player === "rock" && computer === "scissors") ||
        (player === "paper" && computer === "rock") ||
        (player === "scissors" && computer === "paper")
    ) {
        return "win";
    }

    return "lose";
}

function detectGesture(landmarks) {
    const tips = [8, 12, 16, 20];
    let fingers = 0;

    for (const tip of tips) {
        if (landmarks[tip].y < landmarks[tip - 2].y) {
            fingers++;
        }
    }

    if (fingers === 0) return "rock";
    if (fingers === 2) return "scissors";
    if (fingers >= 4) return "paper";

    return null;
}

let lastGesture = "";
let cooldown = false;

function onResults(results) {
    canvasElement.width = results.image.width;
    canvasElement.height = results.image.height;

    canvasCtx.save();
    canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height);

    canvasCtx.drawImage(
        results.image,
        0,
        0,
        canvasElement.width,
        canvasElement.height
    );

    if (results.multiHandLandmarks.length) {
        const landmarks = results.multiHandLandmarks[0];

        drawConnectors(canvasCtx, landmarks, HAND_CONNECTIONS);
        drawLandmarks(canvasCtx, landmarks);

        const gesture = detectGesture(landmarks);

        if (gesture && gesture !== lastGesture && !cooldown) {
            cooldown = true;
            lastGesture = gesture;

            const computer = getComputerChoice();
            const gameResult = determineWinner(gesture, computer);

            playerMove.textContent = `Your Move: ${gesture}`;
            computerMove.textContent = `Computer: ${computer}`;

            if (gameResult === "win") {
                result.textContent = "🎉 You Win!";
                confetti();
            } else if (gameResult === "lose") {
                result.textContent = "😢 You Lose!";
            } else {
                result.textContent = "🤝 Draw!";
            }

            setTimeout(() => {
                cooldown = false;
            }, 2000);
        }
    }

    canvasCtx.restore();
}

const hands = new Hands({
    locateFile: file =>
        `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
});

hands.setOptions({
    maxNumHands: 1,
    modelComplexity: 1,
    minDetectionConfidence: 0.7,
    minTrackingConfidence: 0.7
});

hands.onResults(onResults);

const camera = new Camera(videoElement, {
    onFrame: async () => {
        await hands.send({ image: videoElement });
    },
    width: 640,
    height: 480
});

camera.start();