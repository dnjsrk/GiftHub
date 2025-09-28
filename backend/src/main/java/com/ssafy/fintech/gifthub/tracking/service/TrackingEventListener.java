package com.ssafy.fintech.gifthub.tracking.service;

import com.ssafy.fintech.gifthub.tracking.event.PostClickEvent;
import com.ssafy.fintech.gifthub.tracking.event.RecommendationViewEvent;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.Map;

@Component
@RequiredArgsConstructor
@Slf4j
public class TrackingEventListener {

    private final UserActionService userActionService;

    @EventListener
    @Async
    public void handleRecommendationView(RecommendationViewEvent event) {
        log.debug("Processing RecommendationViewEvent for user: {}", event.getUserId());

        Map<String, Object> contextData = new HashMap<>();
        contextData.put("context", event.getContext());
        contextData.put("timestamp", event.getEventTime().toString());
        contextData.put("count", event.getCount());

        if (event.getAdditionalData() != null) {
            contextData.putAll(event.getAdditionalData());
        }

        userActionService.trackRecommendationView(
                event.getUserId(),
                event.getSessionId(),
                event.getCount(),
                contextData
        );
    }

    @EventListener
    @Async
    public void handlePostClick(PostClickEvent event) {
        log.debug("Processing PostClickEvent for user: {}, post: {}", event.getUserId(), event.getPostId());

        Map<String, Object> contextData = new HashMap<>();
        contextData.put("source", event.getSource());
        contextData.put("timestamp", event.getEventTime().toString());
        contextData.put("sessionId", event.getSessionId());

        if (event.getAdditionalData() != null) {
            contextData.putAll(event.getAdditionalData());
        }

        userActionService.trackClick(event.getUserId(), event.getPostId(), contextData);
    }
}