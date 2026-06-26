import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';
import * as ort from 'onnxruntime-web';

export type FaceStatus = 'valid' | 'multiple' | 'none' | 'partial' | 'looking_away' | 'pending';

export interface FaceState {
  status: FaceStatus;
  box: { left: number; top: number; width: number; height: number };
}

export interface DetectedBoundingBox {
  x: number;
  y: number;
  w: number;
  h: number;
  classId: number;
  className: string;
  score: number;
}

const COCO_CLASSES = [
  'person', 'bicycle', 'car', 'motorcycle', 'airplane', 'bus', 'train', 'truck', 'boat',
  'traffic light', 'fire hydrant', 'stop sign', 'parking meter', 'bench', 'bird', 'cat', 'dog',
  'horse', 'sheep', 'cow', 'elephant', 'bear', 'zebra', 'giraffe', 'backpack', 'umbrella',
  'handbag', 'tie', 'suitcase', 'frisbee', 'skis', 'snowboard', 'sports ball', 'kite',
  'baseball bat', 'baseball glove', 'skateboard', 'surfboard', 'tennis racket', 'bottle',
  'wine glass', 'cup', 'fork', 'knife', 'spoon', 'bowl', 'banana', 'apple', 'sandwich', 'orange',
  'broccoli', 'carrot', 'hot dog', 'pizza', 'donut', 'cake', 'chair', 'couch', 'potted plant',
  'bed', 'dining table', 'toilet', 'tv', 'laptop', 'mouse', 'remote', 'keyboard', 'cell phone',
  'microwave', 'oven', 'toaster', 'sink', 'refrigerator', 'book', 'clock', 'vase', 'scissors',
  'teddy bear', 'hair drier', 'toothbrush'
];

// Violation thresholds for specific classes
const VIOLATION_THRESHOLDS: Record<string, number> = {
  'person': 0.70,
  'cell phone': 0.60,
};
const DEFAULT_VISUALIZATION_THRESHOLD = 0.50;

function checkWebGPUSupport(): boolean {
  return 'gpu' in navigator;
}

class AIService {
  private faceLandmarker: FaceLandmarker | null = null;
  private objectDetector: ort.InferenceSession | null = null;
  private isInitialized = false;
  private isRunning = false;
  private videoElement: HTMLVideoElement | null = null;

  private faceTimer: number | null = null;
  private objectTimer: number | null = null;

  private currentFaceState: FaceState = {
    status: 'pending',
    box: { left: 0, top: 0, width: 100, height: 100 },
  };

  private currentDetectedObjects: string[] = [];
  private currentDetectedBoxes: DetectedBoundingBox[] = [];
  
  // Create a reusable canvas for YOLO preprocessing
  private objectCanvas: HTMLCanvasElement;
  private objectCtx: CanvasRenderingContext2D | null;

  constructor() {
    this.objectCanvas = document.createElement('canvas');
    this.objectCanvas.width = 640;
    this.objectCanvas.height = 640;
    this.objectCtx = this.objectCanvas.getContext('2d', { willReadFrequently: true });
    
    // Set ONNX WASM paths to reliable CDN matching installed version to avoid 404 errors
    ort.env.wasm.wasmPaths = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.27.0/dist/';
  }

  // Browser Compatibility Check
  private checkCompatibility(): boolean {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) return false;
      if (typeof WebAssembly !== 'object') return false;
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return false;
      return true;
    } catch (err) {
      return false;
    }
  }

  public async initialize(): Promise<boolean> {
    if (this.isInitialized) return true;

    const isCompatible = this.checkCompatibility();
    if (!isCompatible) {
      console.warn("AI Services: Browser incompatible with advanced models. Falling back.");
      return false;
    }

    try {
      // 1. Load MediaPipe Face Landmarker
      const vision = await FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm'
      );
      this.faceLandmarker = await FaceLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
          delegate: 'CPU',
        },
        runningMode: 'VIDEO',
        numFaces: 2,
        minFaceDetectionConfidence: 0.5,
        minFacePresenceConfidence: 0.5,
        outputFaceBlendshapes: false,
      });

      // 2. Load YOLOv8n via ONNX Runtime Web as a singleton
      if (!this.objectDetector) {
        let success = false;
        if (checkWebGPUSupport()) {
          try {
            console.log(`Loading YOLOv8n with provider: webgpu`);
            this.objectDetector = await ort.InferenceSession.create('/models/yolov8n.onnx', {
              executionProviders: ['webgpu'],
            });
            success = true;
          } catch (err) {
            console.warn("YOLO webgpu inference failed, falling back to wasm:", err);
          }
        }
        
        if (!success) {
          try {
            console.log(`Loading YOLOv8n with provider: wasm`);
            this.objectDetector = await ort.InferenceSession.create('/models/yolov8n.onnx', {
              executionProviders: ['wasm'],
            });
            success = true;
          } catch (err) {
            console.error("YOLO wasm inference failed. Disabling object detection:", err);
            this.objectDetector = null; // Ensure it's null on total failure
          }
        }

        // 3. Model Warm-up (Dummy Inference)
        if (success && this.objectDetector) {
          try {
            const dummyInput = new Float32Array(1 * 3 * 640 * 640);
            const tensor = new ort.Tensor('float32', dummyInput, [1, 3, 640, 640]);
            await this.objectDetector.run({ images: tensor });
          } catch (err) {
            console.warn("YOLO dummy inference failed, might affect initial latency:", err);
          }
        }
      }

      this.isInitialized = true;
      return true;
    } catch (err) {
      console.error('Failed to initialize AI Services:', err);
      return false;
    }
  }

  private preprocessImage(video: HTMLVideoElement): ort.Tensor | null {
    if (!this.objectCtx) return null;
    
    // Draw video frame to 640x640 canvas
    this.objectCtx.drawImage(video, 0, 0, 640, 640);
    const imageData = this.objectCtx.getImageData(0, 0, 640, 640);
    const { data, width, height } = imageData;
    
    // Convert to Float32Array [1, 3, 640, 640] normalized to [0, 1]
    const float32Data = new Float32Array(1 * 3 * width * height);
    for (let i = 0; i < width * height; i++) {
      float32Data[i] = data[i * 4] / 255.0; // R
      float32Data[width * height + i] = data[i * 4 + 1] / 255.0; // G
      float32Data[2 * width * height + i] = data[i * 4 + 2] / 255.0; // B
    }
    
    return new ort.Tensor('float32', float32Data, [1, 3, width, height]);
  }

  private postprocessYolov8(outputTensor: ort.Tensor): { objects: string[], boxes: DetectedBoundingBox[] } {
    const data = outputTensor.data as Float32Array;
    // Output shape is [1, 84, 8400] -> flattened to 1D
    const numBoxes = 8400;
    
    let boxes: DetectedBoundingBox[] = [];

    // The tensor is structured as: [batch][attribute][box_index]
    // data[attribute * numBoxes + box_index]
    for (let i = 0; i < numBoxes; i++) {
      let maxClassScore = -1;
      let classId = -1;

      // Extract class scores for all 80 classes
      for (let c = 0; c < 80; c++) {
        const score = data[(4 + c) * numBoxes + i];
        if (score > maxClassScore) {
          maxClassScore = score;
          classId = c;
        }
      }

      if (classId !== -1 && maxClassScore >= DEFAULT_VISUALIZATION_THRESHOLD) {
        // Extract box
        const x = data[0 * numBoxes + i];
        const y = data[1 * numBoxes + i];
        const w = data[2 * numBoxes + i];
        const h = data[3 * numBoxes + i];
        
        boxes.push({ x, y, w, h, classId, className: COCO_CLASSES[classId], score: maxClassScore });
      }
    }

    // Apply Non-Maximum Suppression (NMS)
    boxes = boxes.sort((a, b) => b.score - a.score);
    const nmsBoxes: DetectedBoundingBox[] = [];
    const iouThreshold = 0.45;

    for (const box of boxes) {
      let keep = true;
      for (const nmsBox of nmsBoxes) {
        if (box.classId === nmsBox.classId) {
          // Calculate IoU
          const x1 = Math.max(box.x - box.w / 2, nmsBox.x - nmsBox.w / 2);
          const y1 = Math.max(box.y - box.h / 2, nmsBox.y - nmsBox.h / 2);
          const x2 = Math.min(box.x + box.w / 2, nmsBox.x + nmsBox.w / 2);
          const y2 = Math.min(box.y + box.h / 2, nmsBox.y + nmsBox.h / 2);
          
          const intersectionArea = Math.max(0, x2 - x1) * Math.max(0, y2 - y1);
          const boxArea = box.w * box.h;
          const nmsBoxArea = nmsBox.w * nmsBox.h;
          const unionArea = boxArea + nmsBoxArea - intersectionArea;
          
          if (intersectionArea / unionArea > iouThreshold) {
            keep = false;
            break;
          }
        }
      }
      if (keep) {
        nmsBoxes.push(box);
      }
    }

    // Convert retained boxes to detected class names for violation logic
    const currentFrameNames = new Set<string>();
    let personCount = 0;

    for (const box of nmsBoxes) {
      const className = box.className;
      const threshold = VIOLATION_THRESHOLDS[className];
      
      // If it's a tracked violation class, ensure it meets the stricter threshold
      if (threshold !== undefined) {
        if (box.score >= threshold) {
          if (className === 'person') {
            personCount++;
          } else {
            currentFrameNames.add(className);
          }
        }
      }
    }

    if (personCount >= 2) {
      currentFrameNames.add('person');
    }

    return { objects: Array.from(currentFrameNames), boxes: nmsBoxes };
  }

  public start(video: HTMLVideoElement) {
    if (!this.isInitialized || this.isRunning) return;
    this.videoElement = video;
    this.isRunning = true;

    // Face detection loop (~120-150ms)
    this.faceTimer = window.setInterval(async () => {
      if (!this.isRunning || !this.videoElement || this.videoElement.readyState < 2) return;
      if (!this.faceLandmarker) return;

      const nowInMs = performance.now();
      try {
        const results = this.faceLandmarker.detectForVideo(this.videoElement, nowInMs);
        if (!results.faceLandmarks || results.faceLandmarks.length === 0) {
          this.currentFaceState = { status: 'none', box: { left: 0, top: 0, width: 100, height: 100 } };
        } else if (results.faceLandmarks.length > 1) {
          this.currentFaceState = { status: 'multiple', box: { left: 0, top: 0, width: 100, height: 100 } };
        } else {
          const landmarks = results.faceLandmarks[0];
          // Determine bounding box from landmarks
          const xCoords = landmarks.map((l) => l.x);
          const yCoords = landmarks.map((l) => l.y);
          const xMin = Math.min(...xCoords);
          const xMax = Math.max(...xCoords);
          const yMin = Math.min(...yCoords);
          const yMax = Math.max(...yCoords);
          const box = {
            left: xMin * 100,
            top: yMin * 100,
            width: (xMax - xMin) * 100,
            height: (yMax - yMin) * 100,
          };

          // Partial Face Check (nose, eyes, chin visibility)
          const isPartial = landmarks.some((l) => l.x < 0 || l.x > 1 || l.y < 0 || l.y > 1);

          // Head Pose (Yaw) calculation
          const leftEyeOuter = landmarks[33];
          const rightEyeOuter = landmarks[263];
          const nose = landmarks[1];
          const eyeDist = rightEyeOuter.x - leftEyeOuter.x;
          let yawApprox = 0.5;
          if (eyeDist > 0) {
            yawApprox = (nose.x - leftEyeOuter.x) / eyeDist;
          }
          const isLookingAway = yawApprox < 0.25 || yawApprox > 0.75;

          if (isPartial) {
            this.currentFaceState = { status: 'partial', box };
          } else if (isLookingAway) {
            this.currentFaceState = { status: 'looking_away', box };
          } else {
            this.currentFaceState = { status: 'valid', box };
          }
        }
      } catch (e) {
        console.warn('Face landmarker error', e);
      }
    }, 150);

    // YOLOv8 Object detection loop (~1 FPS)
    if (this.objectDetector) {
      this.objectTimer = window.setInterval(async () => {
        if (!this.isRunning || !this.videoElement || this.videoElement.readyState < 2) return;
        if (!this.objectDetector) return;

        try {
          const inputTensor = this.preprocessImage(this.videoElement);
          if (!inputTensor) return;

          const results = await this.objectDetector.run({ images: inputTensor });
          const outputTensor = results[this.objectDetector.outputNames[0]]; // usually 'output0'

          const { objects, boxes } = this.postprocessYolov8(outputTensor);
          this.currentDetectedObjects = objects;
          this.currentDetectedBoxes = boxes;
          console.log(`[YOLOv8] Detected objects:`, objects, 'Boxes:', boxes);
        } catch (e) {
          console.warn('YOLOv8 Object detection error', e);
        }
      }, 1000); // 1 FPS
    }
  }

  public stop() {
    this.isRunning = false;
    if (this.faceTimer) {
      clearInterval(this.faceTimer);
      this.faceTimer = null;
    }
    if (this.objectTimer) {
      clearInterval(this.objectTimer);
      this.objectTimer = null;
    }
    this.currentFaceState = { status: 'pending', box: { left: 0, top: 0, width: 100, height: 100 } };
    this.currentDetectedObjects = [];
    this.currentDetectedBoxes = [];
  }

  // Notice we don't dispose the ONNX model (singleton behavior as requested)
  // We only close MediaPipe which cannot be safely reused sometimes, though we could keep it.
  public dispose() {
    this.stop();
    if (this.faceLandmarker) {
      this.faceLandmarker.close();
      this.faceLandmarker = null;
    }
    // YOLO stays loaded for the next interview
  }

  public getFaceState(): FaceState {
    return this.currentFaceState;
  }

  public getDetectedObjects(): string[] {
    return this.currentDetectedObjects;
  }

  public getDetectedBoxes(): DetectedBoundingBox[] {
    return this.currentDetectedBoxes;
  }
}

export const aiServices = new AIService();
