import time
from locust import HttpUser, task, between

class DealWearUser(HttpUser):
    # Thời gian chờ giữa các task (từ 1 đến 5 giây)
    wait_time = between(1, 5)

    @task(1)
    def health_check(self):
        """Kiểm tra sức khỏe Gateway"""
        self.client.get("/actuator/health")

    @task(3)
    def view_products(self):
        """Giả lập lướt xem sản phẩm (truy cập qua Gateway)"""
        self.client.get("/product-service/api/products")

    @task(2)
    def auth_flow(self):
        """Giả lập luồng đăng nhập (Thao tác nặng)"""
        payload = {
            "email": "testuser@example.com",
            "password": "password123"
        }
        with self.client.post("/auth-service/api/auth/login", json=payload, catch_response=True) as response:
            if response.status_code == 200:
                response.success()
            else:
                response.failure(f"Login failed with status {response.status_code}")

# Hướng dẫn chạy:
# 1. Cài đặt locust: pip install locust
# 2. Chạy lệnh: locust -f tests/stress/locustfile.py --host http://localhost:8080
