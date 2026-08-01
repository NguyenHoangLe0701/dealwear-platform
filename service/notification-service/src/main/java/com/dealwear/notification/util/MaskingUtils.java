package com.dealwear.notification.util;

public class MaskingUtils {

    private MaskingUtils() {
        throw new UnsupportedOperationException("Utility class");
    }

    public static String maskEmail(String email) {
        if (email == null || !email.contains("@")) {
            return email;
        }
        String[] parts = email.split("@");
        String name = parts[0];
        String domain = parts[1];
        
        if (name.length() <= 2) {
            return "***@" + domain;
        }
        
        return name.substring(0, 2) + "****" + name.substring(name.length() - 1) + "@" + domain;
    }

    public static String maskPhone(String phone) {
        if (phone == null || phone.length() < 7) {
            return phone;
        }
        return phone.substring(0, 3) + "****" + phone.substring(phone.length() - 3);
    }
    
    public static String maskRecipient(String recipient) {
        if (recipient == null) return null;
        if (recipient.contains("@")) {
            return maskEmail(recipient);
        }
        return maskPhone(recipient);
    }
}
