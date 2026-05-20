package com.dealwear.common;

import org.jasypt.encryption.pbe.StandardPBEStringEncryptor;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertNotNull;

class JasyptManualTest {
    
    @Test
    void generatePasswords() {
        StandardPBEStringEncryptor encryptor = new StandardPBEStringEncryptor();
        encryptor.setPassword("k44XoJmCIXP5hI3AzCNUU9WtgNyjQ9KK");
        encryptor.setAlgorithm("PBEWITHHMACSHA512ANDAES_256");
        encryptor.setIvGenerator(new org.jasypt.iv.RandomIvGenerator());
        
        System.out.println("DB_PASSWORD: ENC(" + encryptor.encrypt("DealWear@2026UTHTeam") + ")");
        System.out.println("REDIS_PASSWORD: ENC(" + encryptor.encrypt("dealwear") + ")");
        System.out.println("MAIL_PASSWORD: ENC(" + encryptor.encrypt("kiwqssdvartzezyz") + ")");
        System.out.println("POSTGRES_PASSWORD: ENC(" + encryptor.encrypt("postgres") + ")");
        
        assertNotNull(encryptor.encrypt("test"));
    }
}
