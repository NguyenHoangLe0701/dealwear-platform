package com.dealwear.auth_service.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import ua_parser.Client;
import ua_parser.Parser;

import java.util.Map;

@Service
@Slf4j
public class DeviceService {

    private final Parser uaParser;
    private final RestTemplate restTemplate;

    public DeviceService() {
        this.uaParser = new Parser();
        this.restTemplate = new RestTemplate();
    }

    public String getDeviceName(String userAgent) {
        if (userAgent == null) return "Unknown Device";
        Client client = uaParser.parse(userAgent);
        return client.userAgent.family + " — " + client.os.family;
    }

    public String getOsName(String userAgent) {
        if (userAgent == null) return "Unknown OS";
        Client client = uaParser.parse(userAgent);
        return client.os.family + " " + client.os.major;
    }

    public String getLocation(String ipAddress) {
        if (ipAddress == null || ipAddress.equals("127.0.0.1") || ipAddress.startsWith("0:")) {
            return "Localhost (Dev)";
        }

        try {
            // Sử dụng API công khai để lấy vị trí từ IP (Production nên dùng MaxMind DB)
            String url = "http://ip-api.com/json/" + ipAddress;
            @SuppressWarnings("unchecked")
            Map<String, Object> response = restTemplate.getForObject(url, Map.class);
            
            if (response != null && "success".equals(response.get("status"))) {
                return response.get("city") + ", " + response.get("countryCode");
            }
        } catch (Exception e) {
            log.error("Failed to get location for IP: {}", ipAddress, e);
        }
        
        return "Unknown Location";
    }
}
