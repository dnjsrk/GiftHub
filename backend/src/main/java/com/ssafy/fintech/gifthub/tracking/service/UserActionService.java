package com.ssafy.fintech.gifthub.tracking.service;

import com.ssafy.fintech.gifthub.post.entity.Post;
import com.ssafy.fintech.gifthub.post.repository.PostRepository;
import com.ssafy.fintech.gifthub.tracking.entity.ActionType;
import com.ssafy.fintech.gifthub.tracking.entity.UserAction;
import com.ssafy.fintech.gifthub.tracking.repository.UserActionRepository;
import com.ssafy.fintech.gifthub.user.entity.User;
import com.ssafy.fintech.gifthub.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.concurrent.TimeUnit;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class UserActionService {

    private final UserActionRepository userActionRepository;
    private final UserRepository userRepository;
    private final PostRepository postRepository;
    private final RedisTemplate<String, Object> redisTemplate;

    public void trackRecommendationView(Long userId, String sessionId, Integer count, Map<String, Object> context) {
        if (userId != null) {
            User user = userRepository.findById(userId).orElse(null);
            if (user != null) {
                UserAction action = UserAction.builder()
                        .sessionId(sessionId)
                        .user(user)
                        .actionType(ActionType.RECOMMENDATION_VIEW)
                        .contextData(context)
                        .build();

                userActionRepository.save(action);

                String redisKey = "user_behavior:" + userId;
                Map<String, Object> behaviorData = Map.of(
                        "action", "recommendation_view",
                        "timestamp", LocalDateTime.now().toString(),
                        "count", count,
                        "sessionId", sessionId
                );

                String timestampKey = redisKey + ":" + System.currentTimeMillis();
                redisTemplate.opsForHash().putAll(timestampKey, behaviorData);
                redisTemplate.expire(timestampKey, 7, TimeUnit.DAYS);

                // 추천 조회 메트릭 업데이트
                updateRecommendationMetrics();

                log.info("Tracked recommendation view for user: {}, count: {}", userId, count);
            }
        }
    }

    public void trackClick(Long userId, Long postId, Map<String, Object> context) {
        if (userId != null && postId != null) {
            User user = userRepository.findById(userId).orElse(null);
            Post post = postRepository.findById(postId).orElse(null);

            if (user != null && post != null) {
                String sessionId = context.get("sessionId") != null ?
                    context.get("sessionId").toString() : generateSessionId(userId);

                UserAction action = UserAction.builder()
                        .sessionId(sessionId)
                        .user(user)
                        .actionType(ActionType.POST_CLICK)
                        .targetPost(post)
                        .contextData(context)
                        .build();

                userActionRepository.save(action);

                String redisKey = "user_behavior:" + userId;
                Map<String, Object> behaviorData = Map.of(
                        "action", "post_click",
                        "timestamp", LocalDateTime.now().toString(),
                        "postId", postId,
                        "menuId", post.getGifticon().getMenu().getId(),
                        "categoryId", post.getGifticon().getMenu().getBrand().getId(),
                        "sessionId", sessionId
                );

                redisTemplate.opsForHash().putAll(redisKey + ":" + System.currentTimeMillis(), behaviorData);
                redisTemplate.expire(redisKey + ":" + System.currentTimeMillis(), 7, TimeUnit.DAYS);

                updateCTRMetrics(userId, postId);

                log.info("Tracked click for user: {}, post: {}", userId, postId);
            }
        }
    }

    public void trackPurchase(Long userId, Long postId, Integer amount) {
        if (userId != null && postId != null) {
            User user = userRepository.findById(userId).orElse(null);
            Post post = postRepository.findById(postId).orElse(null);

            if (user != null && post != null) {
                String sessionId = generateSessionId(userId);

                Map<String, Object> context = Map.of(
                        "amount", amount,
                        "purchaseTime", LocalDateTime.now().toString()
                );

                UserAction action = UserAction.builder()
                        .sessionId(sessionId)
                        .user(user)
                        .actionType(ActionType.PURCHASE)
                        .targetPost(post)
                        .contextData(context)
                        .build();

                userActionRepository.save(action);

                String redisKey = "user_behavior:" + userId;
                Map<String, Object> behaviorData = Map.of(
                        "action", "purchase",
                        "timestamp", LocalDateTime.now().toString(),
                        "postId", postId,
                        "amount", amount,
                        "sessionId", sessionId
                );

                redisTemplate.opsForHash().putAll(redisKey + ":" + System.currentTimeMillis(), behaviorData);
                redisTemplate.expire(redisKey + ":" + System.currentTimeMillis(), 7, TimeUnit.DAYS);

                updateConversionMetrics(userId, postId, amount);

                log.info("Tracked purchase for user: {}, post: {}, amount: {}", userId, postId, amount);
            }
        }
    }

    private void updateCTRMetrics(Long userId, Long postId) {
        String dailyKey = "ctr:" + LocalDateTime.now().toLocalDate();
        redisTemplate.opsForHash().increment(dailyKey, "clicks", 1);
        redisTemplate.expire(dailyKey, 30, TimeUnit.DAYS);

        String userKey = "user_ctr:" + userId;
        redisTemplate.opsForHash().increment(userKey, "clicks", 1);
        redisTemplate.expire(userKey, 30, TimeUnit.DAYS);
    }

    private void updateConversionMetrics(Long userId, Long postId, Integer amount) {
        String dailyKey = "conversion:" + LocalDateTime.now().toLocalDate();
        redisTemplate.opsForHash().increment(dailyKey, "purchases", 1);
        redisTemplate.opsForHash().increment(dailyKey, "revenue", amount);
        redisTemplate.expire(dailyKey, 30, TimeUnit.DAYS);

        String userKey = "user_conversion:" + userId;
        redisTemplate.opsForHash().increment(userKey, "purchases", 1);
        redisTemplate.expire(userKey, 30, TimeUnit.DAYS);
    }

    private String generateSessionId(Long userId) {
        return "session_" + userId + "_" + System.currentTimeMillis();
    }

    private void updateRecommendationMetrics() {
        String dailyKey = "recommendation_metrics:" + LocalDateTime.now().toLocalDate();
        redisTemplate.opsForHash().increment(dailyKey, "views", 1);
        redisTemplate.expire(dailyKey, 30, TimeUnit.DAYS);

        // 전역 추천 조회 수 업데이트
        String globalKey = "global_metrics:recommendations";
        redisTemplate.opsForHash().increment(globalKey, "total_views", 1);
        redisTemplate.expire(globalKey, 90, TimeUnit.DAYS);
    }

    private void updateContextMetrics(String context, String actionType) {
        if (context != null && !context.isEmpty()) {
            String contextKey = "context_metrics:" + context + ":" + LocalDateTime.now().toLocalDate();
            redisTemplate.opsForHash().increment(contextKey, actionType, 1);
            redisTemplate.expire(contextKey, 30, TimeUnit.DAYS);
        }
    }

    private void updateEngagementScore(Long userId, String actionType) {
        String userEngagementKey = "user_engagement:" + userId;

        // 액션별 점수 부여
        double score = switch (actionType) {
            case "view" -> 0.1;
            case "click" -> 0.5;
            case "purchase" -> 2.0;
            default -> 0.0;
        };

        redisTemplate.opsForHash().increment(userEngagementKey, "total_score", score);
        redisTemplate.opsForHash().increment(userEngagementKey, "action_count", 1);
        redisTemplate.expire(userEngagementKey, 30, TimeUnit.DAYS);

        // 사용자 활동도 등급 업데이트
        updateUserActivityLevel(userId);
    }

    private void updateUserActivityLevel(Long userId) {
        String userEngagementKey = "user_engagement:" + userId;
        Object totalScoreObj = redisTemplate.opsForHash().get(userEngagementKey, "total_score");
        Object actionCountObj = redisTemplate.opsForHash().get(userEngagementKey, "action_count");

        if (totalScoreObj != null && actionCountObj != null) {
            double totalScore = Double.parseDouble(totalScoreObj.toString());
            int actionCount = Integer.parseInt(actionCountObj.toString());

            String activityLevel;
            if (totalScore >= 50 && actionCount >= 20) {
                activityLevel = "HIGH";
            } else if (totalScore >= 15 && actionCount >= 10) {
                activityLevel = "MEDIUM";
            } else {
                activityLevel = "LOW";
            }

            redisTemplate.opsForHash().put(userEngagementKey, "activity_level", activityLevel);
        }
    }

    public void trackRealTimeMetrics(String eventType, Map<String, Object> data) {
        String realtimeKey = "realtime_metrics:" + LocalDateTime.now().format(
                java.time.format.DateTimeFormatter.ofPattern("yyyy-MM-dd:HH"));

        redisTemplate.opsForHash().increment(realtimeKey, eventType, 1);
        redisTemplate.expire(realtimeKey, 24, TimeUnit.HOURS);

        // 추가 컨텍스트 데이터가 있으면 저장
        if (data != null && !data.isEmpty()) {
            String contextKey = realtimeKey + ":context";
            redisTemplate.opsForHash().putAll(contextKey, data);
            redisTemplate.expire(contextKey, 24, TimeUnit.HOURS);
        }
    }
}