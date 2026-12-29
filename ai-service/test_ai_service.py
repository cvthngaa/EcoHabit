import pytest
import io
from PIL import Image
from unittest.mock import MagicMock, patch
from fastapi.testclient import TestClient
import main
from main import app, get_mapping, process_results

client = TestClient(app)


@pytest.fixture(autouse=True)
def mock_yolo_model_if_missing():
    if main.model is None:
        fake_model = MagicMock()
        fake_model.names = {
            0: "battery",
            1: "paper",
            2: "plastic",
            3: "metal",
            4: "glass",
        }
        fake_result = MagicMock()
        fake_result.boxes = []
        fake_model.return_value = [fake_result]
        with patch.object(main, "get_model", return_value=fake_model):
            yield
    else:
        yield

# ─── 1. TEST ÁNH XẠ LABEL VỀ 3 NHÓM RÁC ──────────────────────────────────────────

def test_mapping_recyclable_items():
    """Kiểm tra ánh xạ các loại rác tái chế (Paper, Plastic, Metal, Glass)."""
    for label, expected_vietnamese, expected_type, expected_bin in [
        ("paper", "Giấy", "PAPER", "BIN"),
        ("plastic", "Nhựa", "PLASTIC", "BIN"),
        ("metal", "Kim loại", "METAL", "BIN"),
        ("glass", "Thủy tinh", "GLASS", "BIN"),
    ]:
        res = get_mapping(label)
        assert res["displayLabel"] == expected_vietnamese
        assert res["wasteType"] == expected_type
        assert res["suggestedBin"] == expected_bin

def test_mapping_hazardous_and_ewaste():
    """Kiểm tra rác nguy hại và điện tử cần mang tới điểm thu gom (COLLECTION_POINT)."""
    battery_res = get_mapping("battery")
    assert battery_res["wasteType"] == "BATTERY"
    assert battery_res["suggestedBin"] == "COLLECTION_POINT"
    assert "điểm thu gom" in battery_res["instruction"].lower()

    ewaste_res = get_mapping("e-waste")
    assert ewaste_res["wasteType"] == "E_WASTE"
    assert ewaste_res["suggestedBin"] == "COLLECTION_POINT"

def test_mapping_textile_and_organic():
    """Kiểm tra vải / quần áo về CENTER và rác hữu cơ."""
    textile_res = get_mapping("textile")
    assert textile_res["wasteType"] == "TEXTILE"
    assert textile_res["suggestedBin"] == "CENTER"

    organic_res = get_mapping("organic")
    assert organic_res["displayLabel"] == "Rác hữu cơ"
    assert organic_res["suggestedBin"] == "BIN"

def test_mapping_roboflow_artifact_noise():
    """Kiểm tra loại bỏ nhãn nhiễu sinh ra từ Roboflow export."""
    noise_label = "This dataset was exported via roboflow.com"
    res = get_mapping(noise_label)
    assert res["displayLabel"] == "Không nhận diện được"
    assert res["wasteType"] == "OTHER"
    assert res["suggestedBin"] == "BIN"

def test_mapping_unknown_label_fallback():
    """Kiểm tra nhãn lạ fallback an toàn về rác vô cơ khác."""
    res = get_mapping("mysterious_debris")
    assert res["displayLabel"] == "Mysterious_Debris"
    assert res["wasteType"] == "OTHER"
    assert res["suggestedBin"] == "BIN"

# ─── 2. TEST TIỀN XỬ LÝ KẾT QUẢ INFERENCE (PROCESS_RESULTS) ──────────────────────

def test_process_results_empty_boxes():
    """Khi không phát hiện vật thể nào trong ảnh."""
    mock_results = [MagicMock()]
    mock_results[0].boxes = []
    
    out = process_results(mock_results)
    assert out["success"] is True
    assert out["detections"] == []

def test_process_results_with_detections():
    """Khi phát hiện vật thể, trích xuất đúng tọa độ Bounding Box và metadata."""
    mock_box = MagicMock()
    # Class id 2 tương ứng với Plastic trong best1.pt
    mock_box.cls = [2]
    mock_box.conf = [0.8523]
    mock_box.xyxyn = [MagicMock(tolist=lambda: [0.1, 0.2, 0.5, 0.6])]
    mock_box.__len__ = lambda self: 1

    mock_results = [MagicMock()]
    mock_results[0].boxes = mock_box

    out = process_results(mock_results)

    assert out["success"] is True
    assert len(out["detections"]) == 1
    det = out["detections"][0]
    assert det["label"].lower() == "plastic"
    assert det["confidence"] == 0.8523
    assert det["boundingBox"] == [0.1, 0.2, 0.5, 0.6]
    assert det["wasteType"] == "PLASTIC"
    assert det["suggestedBin"] == "BIN"

# ─── 3. TEST ENDPOINTS: /health, /predict, /predict-url ──────────────────────────

def test_health_endpoint():
    """Kiểm tra endpoint /health trả về status healthy."""
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "healthy"}

def test_predict_endpoint_valid_image():
    """Kiểm tra upload ảnh nhị phân hợp lệ lên /predict."""
    img = Image.new("RGB", (100, 100), color="green")
    img_bytes = io.BytesIO()
    img.save(img_bytes, format="JPEG")
    img_bytes.seek(0)

    response = client.post(
        "/predict",
        files={"file": ("test.jpg", img_bytes, "image/jpeg")}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is True
    assert "detections" in data

def test_predict_endpoint_corrupt_file():
    """Kiểm tra upload file rác / hỏng lên /predict trả về thông báo lỗi an toàn."""
    corrupt_bytes = io.BytesIO(b"not_a_valid_image_content")
    response = client.post(
        "/predict",
        files={"file": ("corrupt.jpg", corrupt_bytes, "image/jpeg")}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is False
    assert "Failed to process image file" in data["message"]

def test_predict_url_invalid_url():
    """Kiểm tra khi URL không tải được ảnh."""
    response = client.post(
        "/predict-url",
        json={"imageUrl": "http://invalid-non-existent-domain-xyz.com/image.jpg"}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is False
    assert "Failed to process image from URL" in data["message"]


@pytest.mark.parametrize(
    "blocked_url",
    [
        "http://127.0.0.1/secret.jpg",
        "http://localhost:3000/api/health",
        "http://169.254.169.254/latest/meta-data/",
        "file:///etc/passwd",
    ],
)
def test_predict_url_blocks_ssrf(blocked_url):
    """Kiểm tra chặn URL nội bộ / metadata / scheme nguy hiểm (SSRF)."""
    response = client.post("/predict-url", json={"imageUrl": blocked_url})
    assert response.status_code == 200
    data = response.json()
    assert data["success"] is False
    assert "Invalid or blocked image URL" in data["message"]
