import http from 'k6/http';
import { check, sleep, group } from 'k6';
// Import thư viện tạo báo cáo trực quan
import { htmlReport } from "https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js";
import { textSummary } from "https://jslib.k6.io/k6-summary/0.0.1/index.js";

/**
 * DealWear Platform — Optimized Load Test Script
 * Cải tiến: 
 * - Sử dụng group() để phân loại báo cáo
 * - Gắn tags cho request để lọc metrics
 * - Tự động tạo báo cáo HTML (summary.html)
 */

export let options = {
    stages: [
        { duration: '1m', target: 50 },  // Ramp-up
        { duration: '3m', target: 50 },  // Steady state
        { duration: '1m', target: 100 }, // Stress test
        { duration: '1m', target: 0 },   // Ramp-down
    ],
    thresholds: {
        'http_req_duration{type:api}': ['p(95)<500'], // 95% request API phải < 500ms
        'http_req_failed': ['rate<0.01'],             // Lỗi < 1%
    },
};

const BASE_URL = 'http://localhost:8080/api';

export default function () {
    
    // --- Nhóm 1: Xem sản phẩm (Công khai) ---
    group('01_Public_Products', function () {
        let res = http.get(`${BASE_URL}/products`, { 
            tags: { type: 'api', name: 'GetProducts' } 
        });
        check(res, {
            'products status is 200': (r) => r.status === 200,
            'products body is valid': (r) => r.body && r.body.length > 0,
        });
    });

    sleep(1);

    // --- Nhóm 2: Đăng nhập ---
    let token = null;
    group('02_Auth_Login', function () {
        let payload = JSON.stringify({
            email: 'testuser@example.com',
            password: 'Password123!',
        });
        let params = { 
            headers: { 'Content-Type': 'application/json' },
            tags: { type: 'api', name: 'Login' }
        };

        let res = http.post(`${BASE_URL}/auth/login`, payload, params);
        
        let loginBody;
        try {
            loginBody = res.json();
        } catch (e) {
            loginBody = null;
        }

        let loginOk = check(res, {
            'login status is 200': (r) => r.status === 200,
            'login response has token': (r) => loginBody && loginBody.data && loginBody.data.accessToken !== undefined,
        });

        if (loginOk && loginBody && loginBody.data) {
            token = loginBody.data.accessToken;
        }
    });

    // --- Nhóm 3: Thông tin cá nhân (Yêu cầu đăng nhập) ---
    if (token) {
        group('03_Authorized_Profile', function () {
            let authParams = {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                tags: { type: 'api', name: 'GetProfile' }
            };

            let res = http.get(`${BASE_URL}/users/me`, authParams);
            check(res, {
                'profile status is 200': (r) => r.status === 200,
                'profile data is correct': (r) => r.json().data.email !== undefined,
            });
        });
    }

    sleep(2);
}

// Tạo báo cáo sau khi test kết thúc
export function handleSummary(data) {
    return {
        "summary.html": htmlReport(data), // File HTML để xem trên trình duyệt
        stdout: textSummary(data, { indent: " ", enableColors: true }), // Kết quả rút gọn trên terminal
    };
}
