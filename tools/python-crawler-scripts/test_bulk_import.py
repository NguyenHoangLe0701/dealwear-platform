import requests
import json
import time

# Cấu hình API Endpoint (Nếu chạy ở môi trường khác, thay đổi localhost thành IP VPS)
# Do bạn chạy qua Gateway (8080) nên endpoint là: 
API_URL = "http://localhost:8080/api/v1/affiliates/products/bulk-import-from-data"

# Authorization (nếu có, ví dụ JWT Token của Admin)
# Giả sử bạn đang test local không cần token khắt khe, hoặc truyền token hợp lệ vào đây
HEADERS = {
    "Content-Type": "application/json",
    # "Authorization": "Bearer YOUR_ADMIN_TOKEN_HERE" 
}

# Dữ liệu 2 sản phẩm mẫu giả lập đã được cào từ Shopee
mock_products = [
    {
        "name": "[Mẫu Test 1] Áo Thun Nam Ngắn Tay Cổ Tròn",
        "sku": "SP_TEST_001",
        "description": "Áo thun cotton thoáng mát, thấm hút mồ hôi. Hàng chính hãng.",
        "price": 120000,
        "originalPrice": 200000,
        "discount": 40,
        "commission": 5.0,
        "category": "Thời Trang Nam",
        "brand": "DealWear Basic",
        "stock": 100,
        "imageUrl": "https://cf.shopee.vn/file/example_image_1.jpg",
        "affiliateLink": "https://shopee.vn/product/12345/67890",
        "status": "active"
    },
    {
        "name": "[Mẫu Test 2] Quần Short Kaki Nam Phom Rộng",
        "sku": "SP_TEST_002",
        "description": "Quần short kaki năng động, phù hợp đi chơi, dạo phố.",
        "price": 150000,
        "originalPrice": 250000,
        "discount": 40,
        "commission": 8.0,
        "category": "Thời Trang Nam",
        "brand": "DealWear Casual",
        "stock": 50,
        "imageUrl": "https://cf.shopee.vn/file/example_image_2.jpg",
        "affiliateLink": "https://shopee.vn/product/11111/22222",
        "status": "active"
    }
]

def send_bulk_import_request(products):
    print(f"🚀 Đang gửi {len(products)} sản phẩm lên DealWear VPS...")
    try:
        response = requests.post(API_URL, headers=HEADERS, json=products, timeout=10)
        
        print(f"📥 Trạng thái phản hồi: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print("✅ Import thành công!")
            print(json.dumps(data, indent=4, ensure_ascii=False))
        else:
            print("❌ Thất bại. Thông báo lỗi:")
            try:
                print(json.dumps(response.json(), indent=4, ensure_ascii=False))
            except:
                print(response.text)
                
    except requests.exceptions.RequestException as e:
        print(f"⚠️ Lỗi kết nối đến server: {e}")

if __name__ == "__main__":
    send_bulk_import_request(mock_products)
    print("Xong!")
