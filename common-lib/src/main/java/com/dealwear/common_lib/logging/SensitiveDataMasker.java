package com.dealwear.common_lib.logging;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * High-performance regex utility to redact secrets (password, token, credit cards, PII)
 * before emitting logs to STDOUT / Grafana Loki.
 */
public final class SensitiveDataMasker {

    private static final Pattern SENSITIVE_PATTERN = Pattern.compile(
            "(?i)(\"?(?:password|passwd|secret|token|accessToken|refreshToken|authorization|cardNumber|cvv)\"?\\s*[:=]\\s*\")([^\"]+)(\")|" +
            "(?i)(Bearer\\s+)[A-Za-z0-9-_=]+\\.[A-Za-z0-9-_=]+\\?[A-Za-z0-9-_.+/=]*",
            Pattern.CASE_INSENSITIVE
    );

    private SensitiveDataMasker() {
        // Private constructor for utility class
    }

    public static String mask(String message) {
        if (message == null || message.isEmpty()) {
            return message;
        }

        Matcher matcher = SENSITIVE_PATTERN.matcher(message);
        if (!matcher.find()) {
            return message;
        }

        StringBuilder sb = new StringBuilder();
        matcher.reset();
        while (matcher.find()) {
            if (matcher.group(1) != null) {
                matcher.appendReplacement(sb, Matcher.quoteReplacement(matcher.group(1) + "******" + matcher.group(3)));
            } else {
                matcher.appendReplacement(sb, "Bearer ******");
            }
        }
        matcher.appendTail(sb);
        return sb.toString();
    }
}
