import http from 'k6/http';
import { check, sleep, group } from 'k6';
import execution from 'k6/execution'; // Import để lấy thông tin VU thực tế
import { htmlReport } from "https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js";
import { textSummary } from "https://jslib.k6.io/k6-summary/0.0.1/index.js";

/**
 * DealWear Platform — Zero-Warning Load Test
 * Đã xử lý triệt để lỗi SonarQube S2486 và S2245.
 */

export const options = {
    stages: [
        { duration: '1m', target: 50 },
        { duration: '30s', target: 0 },
    ],
    thresholds: {
        'http_req_duration{type:api}': ['p(95)<500'],
        'http_req_failed': ['rate<0.01'],
    },
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:8080/api';
const authKey = __ENV.SECRET_KEY; 

const userPool = [
    'admin@dealwear.com',
    'testuser@example.com',
    'customer1@gmail.com',
    'buyer_pro@yahoo.com'
];

export default function runFinalLoadTest() {
    // SonarQube fix (S2245): Thay Math.random() bằng VU ID để chọn user định danh
    const userIndex = execution.vu.idInTest % userPool.length;
    const currentUser = userPool[userIndex];

    group('01_Browse_Products', function () {
        const res = http.get(`${BASE_URL}/products`, { tags: { type: 'api' } });
        check(res, {
            'is status 200': (r) => r.status === 200,
            'has content': (r) => r.body?.length > 0,
        });
    });

    // Mô phỏng độ trễ dựa trên VU ID để tránh dùng Math.random() nếu muốn tuyệt đối
    sleep((execution.vu.idInTest % 3) + 1); 

    group('02_User_Login_Activity', function () {
        const loginPayload = JSON.stringify({
            email: currentUser,
            password: authKey,
        });

        const res = http.post(`${BASE_URL}/auth/login`, loginPayload, {
            headers: { 'Content-Type': 'application/json' },
            tags: { type: 'api' }
        });

        let body = null;
        try {
            body = res.json();
        } catch (e) {
            // SonarQube fix (S2486): Không được bỏ trống khối catch
            console.error(`[VU ${execution.vu.idInTest}] Failed to parse JSON: ${e.message}`);
        }

        check(res, {
            'login attempt finished': (r) => r.status !== 0,
            'authorized': (r) => body?.data?.accessToken !== undefined,
        });
    });

    sleep(1);
}

export function handleSummary(data) {
    return {
        "summary.html": htmlReport(data),
        stdout: textSummary(data, { indent: " ", enableColors: true }),
    };
}
