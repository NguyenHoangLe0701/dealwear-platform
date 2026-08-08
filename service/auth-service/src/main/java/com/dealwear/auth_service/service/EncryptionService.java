package com.dealwear.auth_service.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.Cipher;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.security.SecureRandom;
import java.util.Base64;

/**
 * EncryptionService — Mã hoá/giải mã dữ liệu nhạy cảm bằng AES-256-GCM.
 *
 * <p>Dùng để mã hoá khoá bí mật MFA (TOTP secret) trước khi lưu vào CSDL.
 * Khoá mã hoá được lấy từ biến môi trường {@code MFA_ENCRYPTION_KEY},
 * tách biệt hoàn toàn với khoá JWT.</p>
 *
 * <p>Thuật toán: AES/GCM/NoPadding (256-bit key, 128-bit auth tag, 12-byte IV).</p>
 */
@Service
@Slf4j
public class EncryptionService {

    private static final String ALGORITHM = "AES/GCM/NoPadding";
    private static final int GCM_TAG_LENGTH = 128; // bit
    private static final int GCM_IV_LENGTH = 12;   // byte
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    @Value("${mfa.encryption.key:}")
    private String encryptionKeyBase64;

    @Value("${spring.profiles.active:dev}")
    private String activeProfile;

    @jakarta.annotation.PostConstruct
    public void validateEncryptionKey() {
        boolean isProd = "prod".equalsIgnoreCase(activeProfile) || "production".equalsIgnoreCase(activeProfile);
        if (isProd && (encryptionKeyBase64 == null || encryptionKeyBase64.isBlank())) {
            throw new IllegalStateException(
                    "NGHIÊM TRỌNG: MFA_ENCRYPTION_KEY phải được cấu hình trên môi trường Production!");
        }
    }

    /**
     * Mã hoá chuỗi văn bản thuần thành chuỗi Base64 (IV + ciphertext).
     */
    public String encrypt(String plaintext) {
        if (plaintext == null || plaintext.isBlank()) return plaintext;

        try {
            SecretKeySpec key = getKey();
            byte[] iv = new byte[GCM_IV_LENGTH];
            SECURE_RANDOM.nextBytes(iv);

            Cipher cipher = Cipher.getInstance(ALGORITHM);
            cipher.init(Cipher.ENCRYPT_MODE, key, new GCMParameterSpec(GCM_TAG_LENGTH, iv));
            byte[] encrypted = cipher.doFinal(plaintext.getBytes(java.nio.charset.StandardCharsets.UTF_8));

            // Ghép IV + ciphertext rồi encode Base64
            byte[] combined = new byte[iv.length + encrypted.length];
            System.arraycopy(iv, 0, combined, 0, iv.length);
            System.arraycopy(encrypted, 0, combined, iv.length, encrypted.length);

            return Base64.getEncoder().encodeToString(combined);
        } catch (Exception e) {
            log.error("Lỗi mã hoá dữ liệu", e);
            throw new IllegalStateException("Không thể mã hoá dữ liệu", e);
        }
    }

    /**
     * Giải mã chuỗi Base64 (IV + ciphertext) về văn bản thuần.
     */
    public String decrypt(String ciphertext) {
        if (ciphertext == null || ciphertext.isBlank()) return ciphertext;

        try {
            SecretKeySpec key = getKey();
            byte[] combined = Base64.getDecoder().decode(ciphertext);

            byte[] iv = new byte[GCM_IV_LENGTH];
            byte[] encrypted = new byte[combined.length - GCM_IV_LENGTH];
            System.arraycopy(combined, 0, iv, 0, GCM_IV_LENGTH);
            System.arraycopy(combined, GCM_IV_LENGTH, encrypted, 0, encrypted.length);

            Cipher cipher = Cipher.getInstance(ALGORITHM);
            cipher.init(Cipher.DECRYPT_MODE, key, new GCMParameterSpec(GCM_TAG_LENGTH, iv));
            byte[] decrypted = cipher.doFinal(encrypted);

            return new String(decrypted, java.nio.charset.StandardCharsets.UTF_8);
        } catch (IllegalArgumentException e) {
            // Có thể là dữ liệu cũ chưa được mã hoá — trả về nguyên bản
            log.warn("Không thể giải mã — có thể là dữ liệu cũ chưa mã hoá, trả về nguyên bản");
            return ciphertext;
        } catch (Exception e) {
            log.warn("Lỗi giải mã dữ liệu — trả về nguyên bản cho tương thích ngược", e);
            return ciphertext;
        }
    }

    private SecretKeySpec getKey() {
        String keyStr = (encryptionKeyBase64 != null && !encryptionKeyBase64.isBlank())
                ? encryptionKeyBase64
                : Base64.getEncoder().encodeToString("dealwear-mfa-dev-encryption-key!".getBytes()); // Khoá mặc định cho dev
        byte[] decodedKey = Base64.getDecoder().decode(keyStr);
        return new SecretKeySpec(decodedKey, "AES");
    }
}
