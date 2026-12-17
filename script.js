let model;

// Get HTML elements
const video = document.getElementById("video");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const result = document.getElementById("result");
const startBtn = document.getElementById("startBtn");

// Body connections
const connections = [
    ["left_shoulder", "right_shoulder"],
    ["left_shoulder", "left_elbow"],
    ["left_elbow", "left_wrist"],
    ["right_shoulder", "right_elbow"],
    ["right_elbow", "right_wrist"],
    ["left_shoulder", "left_hip"],
    ["right_shoulder", "right_hip"],
    ["left_hip", "right_hip"],
    ["left_hip", "left_knee"],
    ["left_knee", "left_ankle"],
    ["right_hip", "right_knee"],
    ["right_knee", "right_ankle"]
];

// Load AI Model
async function loadModel() {

    result.innerText = "Loading AI Model...";

    model = await poseDetection.createDetector(
        poseDetection.SupportedModels.MoveNet,
        {
            modelType: poseDetection.movenet.modelType.SINGLEPOSE_LIGHTNING
        }
    );

    result.innerText = "AI Model Loaded Successfully!";

}

// Start Camera
async function startCamera() {

    if (!model) {
        result.innerText = "Please wait! Model is loading...";
        return;
    }

    try {

        const stream = await navigator.mediaDevices.getUserMedia({
            video: true
        });

        video.srcObject = stream;

        video.onloadedmetadata = () => {

            video.play();

            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;

            startBtn.disabled = true;
            startBtn.innerText = "Camera Started";

            detectPose();

        };

    } catch (error) {

        console.error(error);
        result.innerText = "Unable to access webcam!";

    }

}

// Detect Human Body Pose
async function detectPose() {

    const poses = await model.estimatePoses(video);

    // Clear previous drawings
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (poses.length > 0) {

        let keypoints = poses[0].keypoints;

        // Draw body connections
        ctx.strokeStyle = "lime";
        ctx.lineWidth = 3;

        for (let line of connections) {

            let point1 = keypoints.find(p => p.name === line[0]);
            let point2 = keypoints.find(p => p.name === line[1]);

            if (point1 && point2 &&
                point1.score > 0.3 && point2.score > 0.3) {

                ctx.beginPath();

                ctx.moveTo(point1.x, point1.y);

                ctx.lineTo(point2.x, point2.y);

                ctx.stroke();

            }

        }

        // Draw body points
        for (let point of keypoints) {

            if (point.score > 0.3) {

                ctx.beginPath();

                ctx.arc(point.x, point.y, 6, 0, 2 * Math.PI);

                ctx.fillStyle = "red";

                ctx.fill();

            }

        }

        result.innerText = "Human Body Detected!";

    } else {

        result.innerText = "No Person Detected!";

    }

    // Repeat detection
    requestAnimationFrame(detectPose);

}

// Load model when page opens
loadModel();