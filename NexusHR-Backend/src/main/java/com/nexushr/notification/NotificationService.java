package com.nexushr.notification;

import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final SimpMessagingTemplate messagingTemplate;

    public void sendGlobalNotification(String message) {
        messagingTemplate.convertAndSend("/topic/notifications", message);
    }

    public void sendUserNotification(Long userId, String message) {
        messagingTemplate.convertAndSend("/queue/user/" + userId, message);
    }
}
