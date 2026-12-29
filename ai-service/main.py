import os
import io
import socket
import ipaddress
import urllib.parse
import urllib.request
from typing import Optional
from PIL import Image
from fastapi import FastAPI, UploadFile, File, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from ultralytics import YOLO

app = FastAPI()

_cors_origins_env = os.getenv("CORS_ORIGINS", "").strip()
_cors_origins = [o.strip() for o in _cors_origins_env.split(",") if o.strip()] if _cors_origins_env else ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=_cors_origins,
    allow_credentials=_cors_origins != ["*"],
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type", "X-AI-Service-Key"],
)

DEFAULT_MODEL_PATH = os.getenv("MODEL_PATH", "best1.pt")
MAX_IMAGE_BYTES = int(os.getenv("MAX_IMAGE_BYTES", str(10 * 1024 * 1024)))
AI_SERVICE_API_KEY = os.getenv("AI_SERVICE_API_KEY", "").strip()
URL_FETCH_TIMEOUT_SECONDS = int(os.getenv("URL_FETCH_TIMEOUT_SECONDS", "10"))

model = YOLO(DEFAULT_MODEL_PATH) if os.path.exists(DEFAULT_MODEL_PATH) else None


def get_model():
    global model
    if model is None:
        model = YOLO(DEFAULT_MODEL_PATH)
    return model


def verify_api_key(x_ai_service_key: Optional[str]):
    if AI_SERVICE_API_KEY and x_ai_service_key != AI_SERVICE_API_KEY:
        raise HTTPException(status_code=401, detail="Unauthorized AI service request.")


def validate_public_http_url(raw_url: str):
    parsed = urllib.parse.urlparse(raw_url)
    if parsed.scheme not in ("http", "https") or not parsed.hostname:
        raise ValueError("Invalid URL scheme or host.")

    hostname = parsed.hostname
    if hostname.lower() in ("localhost", "localhost.localdomain"):
        raise ValueError("Blocked local hostname.")

    addr_info = socket.getaddrinfo(hostname, None)
    for info in addr_info:
        ip_str = info[4][0]
        ip = ipaddress.ip_address(ip_str)
        if (
            ip.is_private
            or ip.is_loopback
            or ip.is_link_local
            or ip.is_multicast
            or ip.is_reserved
            or ip.is_unspecified
        ):
            raise ValueError("Blocked non-public IP address.")

class PredictUrlRequest(BaseModel):
    imageUrl: str


def get_mapping(label: str):
    label_lower = label.lower()


    mapping = {
        "battery": ("Pin", "BATTERY", "COLLECTION_POINT", "Pin chứa hóa chất độc hại, cần mang tới điểm thu gom."),
        "paper": ("Giấy", "PAPER", "BIN", "Giữ giấy khô ráo để tái chế tốt nhất."),
        "plastic": ("Nhựa", "PLASTIC", "BIN", "Đổ hết nước, làm sạch trước khi tái chế."),
        "metal": ("Kim loại", "METAL", "BIN", "Thu gom vào thùng rác tái chế."),
        "glass": ("Thủy tinh", "GLASS", "BIN", "Tránh làm vỡ, cẩn thận khi vứt vào thùng rác tái chế."),
        "organic": ("Rác hữu cơ", "OTHER", "BIN", "Dùng để ủ phân xanh trồng cây hoặc làm thức ăn gia súc."),
        "e-waste": ("Rác điện tử", "E_WASTE", "COLLECTION_POINT", "Mang tới điểm thu gom rác điện tử để xử lý đúng cách."),
        "textile": ("Vải/Quần áo", "TEXTILE", "CENTER", "Có thể quyên góp nếu còn dùng được, hoặc mang tới trung tâm xử lý."),
        "other": ("Rác tổng hợp", "OTHER", "BIN", "Rác không thể tái chế, bỏ vào thùng rác thường."),
    }

    if "this dataset was exported" in label_lower or "roboflow" in label_lower:
        return {
            "displayLabel": "Không nhận diện được",
            "wasteType": "OTHER",
            "suggestedBin": "BIN",
            "instruction": "Chụp rõ hơn hoặc thử góc khác nhé."
        }

    if label_lower in mapping:
        v = mapping[label_lower]
        return {
            "displayLabel": v[0],
            "wasteType": v[1],
            "suggestedBin": v[2],
            "instruction": v[3],
        }
        
    return {
        "displayLabel": label.title(),
        "wasteType": "OTHER",
        "suggestedBin": "BIN",
        "instruction": "Chưa rõ phân loại, mặc định bỏ rác vô cơ.",
    }

def process_results(results):
    boxes = results[0].boxes
    if boxes is None or len(boxes) == 0:
        return {
            "success": True,
            "detections": []
        }

    detections = []
    active_model = get_model()
    for i in range(len(boxes)):
        cls_id = int(boxes.cls[i])
        conf = float(boxes.conf[i])
        label = active_model.names[cls_id]
        
        # Tọa độ hộp bao chuẩn hóa [x_min, y_min, x_max, y_max]
        bbox = boxes.xyxyn[i].tolist()
        
        mapping_info = get_mapping(label)
        detections.append({
            "label": label,
            "confidence": round(conf, 4),
            "modelName": "YOLOv8",
            "modelVersion": "best1",
            "boundingBox": bbox,
            **mapping_info
        })

    return {
        "success": True,
        "detections": detections
    }

@app.get("/health")
async def health():
    return {"status": "healthy"}

@app.post("/predict")
async def predict_file(
    file: UploadFile = File(...),
    x_ai_service_key: Optional[str] = Header(default=None),
):
    verify_api_key(x_ai_service_key)
    try:
        contents = await file.read(MAX_IMAGE_BYTES + 1)
        if len(contents) > MAX_IMAGE_BYTES:
            return {"success": False, "message": "Image file exceeds maximum allowed size."}
        img = Image.open(io.BytesIO(contents)).convert("RGB")
        results = get_model()(img, conf=0.45)
        return process_results(results)
    except Exception:
        return {"success": False, "message": "Failed to process image file."}

@app.post("/predict-url")
async def predict_url(
    req: PredictUrlRequest,
    x_ai_service_key: Optional[str] = Header(default=None),
):
    verify_api_key(x_ai_service_key)
    try:
        validate_public_http_url(req.imageUrl)
        req_http = urllib.request.Request(req.imageUrl, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req_http, timeout=URL_FETCH_TIMEOUT_SECONDS) as response:
            img_data = response.read(MAX_IMAGE_BYTES + 1)
        if len(img_data) > MAX_IMAGE_BYTES:
            return {"success": False, "message": "Image from URL exceeds maximum allowed size."}
        img = Image.open(io.BytesIO(img_data)).convert("RGB")
        results = get_model()(img, conf=0.45)
        return process_results(results)
    except ValueError:
        return {"success": False, "message": "Invalid or blocked image URL."}
    except Exception:
        return {"success": False, "message": "Failed to process image from URL."}