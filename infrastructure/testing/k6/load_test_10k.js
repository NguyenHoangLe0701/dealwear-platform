import http from 'k6/http';
import { check, sleep, group } from 'k6';
import { Counter, Rate, Trend } from 'k6/metrics';

// ═══ Metrics Custom ═══
const totalRequests = new Counter('total_requests');
const errorRate = new Rate('error_rate');
const waitingTime = new Trend('waiting_time_trend');

// ═══ Configurations ═══
export const options = {
    // Kịch bản: Tăng dần từ 0 lên 10,000 users trong 5 phút, duy trì 20 phút, rồi giảm dần.
    stages: [
        { duration: '5m', target: 2000 },  // Ramp-up to 2k
        { duration: '5m', target: 10000 }, // Ramp-up to 10k
        { duration: '20m', target: 10000 },// Stay at 10k for 20m
        { duration: '5m', target: 0 },     // Ramp-down to 0
    ],
    thresholds: {
        http_req_duration: ['p(95)<500'], // 95% request phải dưới 500ms
        error_rate: ['rate<0.01'],        // Tỉ lệ lỗi phải dưới 1%
    },
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost'; // Thường là API Gateway

// ═══ Test Scenario ═══
export default function () {
    group('User Journey: Săn Deal', function () {
        
        // 1. Home Page
        let homeRes = http.get(`${BASE_URL}/api/products/featured`);
        check(homeRes, {
            'Home status is 200': (r) => r.status === 200,
            'Has featured products': (r) => r.json().length > 0,
        });
        errorRate.add(homeRes.status !== 200);
        sleep(Math.random() * 3 + 1); // Nghỉ 1-4s giả lập người dùng lướt

        // 2. Search Product
        let searchRes = http.get(`${BASE_URL}/api/products/search?keyword=Áo thun`);
        check(searchRes, {
            'Search status is 200': (r) => r.status === 200,
        });
        errorRate.add(searchRes.status !== 200);
        sleep(Math.random() * 5 + 2);

        // 3. View Detail
        // Giả sử lấy ID từ kết quả search
        const products = searchRes.json();
        if (products && products.length > 0) {
            const productId = products[0].id;
            let detailRes = http.get(`${BASE_URL}/api/products/${productId}`);
            check(detailRes, {
                'Detail status is 200': (r) => r.status === 200,
            });
            errorRate.add(detailRes.status !== 200);
        }
        sleep(Math.random() * 10 + 5);

        // 4. Click Affiliate (Mua ngay)
        let clickRes = http.post(`${BASE_URL}/api/affiliate/click`, JSON.stringify({
            productId: 'test-id',
            source: 'k6-load-test'
        }), { headers: { 'Content-Type': 'application/json' } });
        
        check(clickRes, {
            'Click recorded (201)': (r) => r.status === 201,
        });
        errorRate.add(clickRes.status !== 201);
    });
}
