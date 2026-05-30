package com.nexushr.notification;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender emailSender;

    public void sendSimpleEmail(String to, String subject, String text) {
        log.info("======================================================");
        log.info("PREPARING TO SEND EMAIL");
        log.info("To: {}", to);
        log.info("Subject: {}", subject);
        log.info("Body:\n{}", text);
        log.info("======================================================");

        SimpleMailMessage message = new SimpleMailMessage(); 
        message.setFrom("nexushr.noreply@gmail.com");
        message.setTo(to); 
        message.setSubject(subject); 
        message.setText(text);
        
        try {
            emailSender.send(message);
            log.info("Email sent successfully to {}", to);
        } catch (Exception e) {
            log.error("Failed to send real email (Mock Mode): {}", e.getMessage());
        }
    }
}
