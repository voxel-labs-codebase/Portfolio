/**
 * Long-form case study content, keyed by project slug (the project title in
 * lowercase-with-dashes, e.g. "rf-detr-conveyor-belt-object-detection").
 *
 * The database holds the card fields (title, category, short description, metric,
 * images, video). Anything added here turns the project page into a full case study.
 * Every field is optional and sections without content are not rendered.
 * Only add numbers you have measured.
 */
export type CaseStudy = {
  client?: string;
  /** e.g. 'Pilot', 'In production', 'Research prototype' */
  stage?: string;
  timeline?: string;
  challenge?: string;
  approach?: string;
  /** Short architecture walkthrough, one step per item (camera -> model -> PLC...). */
  architecture?: string[];
  stack?: string[];
  /** Measured before/after results. */
  results?: { label: string; before?: string; after: string }[];
};

// TODO(content): fill in the 2 or 3 strongest projects with real measurements.
export const CASE_STUDIES: Record<string, CaseStudy> = {
  "facial-recognition-access-control": {
    stage: "Prototype",
    architecture: [
      "Pi Camera streams live video to a Raspberry Pi 4",
      "OpenCV grabs frames; face_recognition detects faces and computes encodings",
      "Encodings are matched against known faces built from an enrolment dataset",
      "An authorized match drives a GPIO output to unlock a door or switch a device",
      "The live view shows boxes, names and an FPS counter"
    ],
    stack: [
      "Raspberry Pi 4",
      "Pi Camera",
      "Python",
      "OpenCV",
      "face_recognition",
      "GPIO"
    ]
  },
  "3d-reconstruction-on-a-raspberry-pi-4": {
    stage: "Prototype",
    architecture: [
      "Pi Camera V2 captures an image sequence with picamera2",
      "OpenMVG extracts and matches features between images",
      "Incremental Structure from Motion recovers camera poses and a sparse point cloud",
      "OpenMVS densifies the cloud, then builds and textures a mesh",
      "Every step runs locally on the Raspberry Pi 4"
    ],
    stack: [
      "Raspberry Pi 4",
      "Pi Camera V2",
      "picamera2",
      "OpenMVG",
      "OpenMVS",
      "Python"
    ]
  },
  "virtual-mouse-with-hand-gestures": {
    stage: "Prototype",
    architecture: [
      "A webcam feeds frames to OpenCV",
      "MediaPipe tracks 21 hand landmarks per frame",
      "Rules on finger positions and distances classify the gesture",
      "PyAutoGUI turns gestures into cursor moves, clicks, scrolling and drag-and-drop",
      "An optional eye-hand fusion module refines the cursor"
    ],
    stack: [
      "Python",
      "OpenCV",
      "MediaPipe",
      "PyAutoGUI"
    ]
  },
  "inventory-analysis-and-demand-forecasting": {
    stage: "Prototype",
    architecture: [
      "Product and transaction CSVs are cleaned and aggregated",
      "ABC and velocity analysis classifies each SKU",
      "Prophet forecasts demand per SKU",
      "Forecasts and stock levels produce reorder recommendations",
      "Charts and CSV exports summarize the results for planners"
    ],
    stack: [
      "Python",
      "Prophet",
      "Jupyter"
    ]
  },
  "esp32-c3-4g-lte-pocket-router": {
    stage: "Hardware design",
    architecture: [
      "A SIM7600 modem connects to the 4G LTE network through MAIN and AUX antennas",
      "The ESP32-C3 routes traffic from the modem to its Wi-Fi access point",
      "Devices connect over 2.4 GHz through a PCB antenna",
      "A Li-ion battery with charging and regulation circuits powers the board"
    ],
    stack: [
      "ESP32-C3",
      "SIM7600",
      "PCB design",
      "PCB antennas",
      "Li-ion power"
    ]
  },
  "homelens-smart-door-camera": {
    stage: "Prototype",
    architecture: [
      "libcamera-still captures two consecutive frames",
      "The frame difference is compared with a motion threshold",
      "On motion, libcamera-vid records a short clip, converted to MP4 with ffmpeg",
      "Before and after images are emailed to the owner"
    ],
    stack: [
      "Raspberry Pi",
      "libcamera",
      "Python",
      "ffmpeg",
      "SMTP email"
    ]
  },
  "monkey-deterrence-system": {
    stage: "Prototype",
    architecture: [
      "A PIR sensor and an RCWL-0516 microwave radar detect movement",
      "The controller confirms presence and drives a high-frequency sound emitter",
      "A SIM800L GSM module sends an SMS alert to the farmer"
    ],
    stack: [
      "PIR sensor",
      "RCWL-0516",
      "SIM800L"
    ]
  },
  "pathoassist-live-microscope-image-analysis": {
    stage: "Prototype",
    architecture: [
      "OpenCV captures the live microscope camera feed",
      "Modular overlay pipelines run cell detection, cell counting and fluorescence measurement",
      "FastAPI serves results over REST and WebSocket",
      "A React and TypeScript interface tunes pipeline parameters and plots live data with Recharts"
    ],
    stack: [
      "Python",
      "OpenCV",
      "FastAPI",
      "WebSocket",
      "React",
      "TypeScript",
      "Vite",
      "Tailwind CSS",
      "Recharts"
    ]
  },
  "parameter-efficient-fine-tuning-dora-and-lora": {
    stage: "Research",
    architecture: [
      "Study 1: DoRA adapters on SmolVLM-256M, trained on a DocVQA subset (2,000 train / 300 validation)",
      "The magnitude and direction updates are analyzed against the learning pattern claimed for NLP",
      "Study 2: LoRA on Qwen2.5-0.5B with 800 template-generated tool-call requests",
      "The tuned model runs inside an agent loop and is scored on 100 held-out requests",
      "Both studies run on a free Colab T4"
    ],
    stack: [
      "PyTorch",
      "Hugging Face Transformers",
      "PEFT",
      "DoRA",
      "LoRA",
      "Google Colab"
    ]
  },
  "piguard-smart-security-camera": {
    stage: "Prototype",
    architecture: [
      "A PIR sensor triggers the Raspberry Pi service on motion",
      "The night-vision camera records a 3-minute clip to local storage",
      "The clip is sent as a Telegram alert and a buzzer sounds",
      "A web dashboard streams live video and offers remote control over WebSocket"
    ],
    stack: [
      "Raspberry Pi 4",
      "Python",
      "PIR HC-SR501",
      "Telegram Bot API",
      "WebSocket"
    ]
  },
  // 'rf-detr-conveyor-belt-object-detection': {
  //   client: 'Packaging line, FMCG manufacturer (under NDA)',
  //   stage: 'Pilot',
  //   timeline: '4 weeks proof of concept, 8 weeks pilot',
  //   challenge: 'What hurt before: manual QC, missed defects, line speed.',
  //   approach: 'What we built and why.',
  //   architecture: ['Industrial camera over the belt', 'RF-DETR on Jetson Orin', 'Reject signal to PLC', 'Dashboard'],
  //   stack: ['RF-DETR', 'PyTorch', 'TensorRT', 'Jetson Orin', 'ROS 2'],
  //   results: [
  //     { label: 'Detection accuracy', after: '94% mAP@50' },
  //     { label: 'Throughput', after: '30 FPS on edge' },
  //     { label: 'Manual QC time', before: '20 h / week', after: '6 h / week' },
  //   ],
  // },
};

export const getCaseStudy = (slug: string): CaseStudy => CASE_STUDIES[slug] ?? {};
