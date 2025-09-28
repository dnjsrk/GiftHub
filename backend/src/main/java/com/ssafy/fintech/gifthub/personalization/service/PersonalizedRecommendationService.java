package com.ssafy.fintech.gifthub.personalization.service;

import com.ssafy.fintech.gifthub.global.common.SliceResponseDto;
import com.ssafy.fintech.gifthub.post.repository.PostRepository;
import com.ssafy.fintech.gifthub.recommendation.dto.MenuRecommendationDto;
import com.ssafy.fintech.gifthub.recommendation.dto.RecommendationRequestDto;
import com.ssafy.fintech.gifthub.recommendation.service.ContextAnalysisService;
import com.ssafy.fintech.gifthub.recommendation.service.RecommendationService;
import com.ssafy.fintech.gifthub.recommendation.service.RecommendationServiceImpl;
import com.ssafy.fintech.gifthub.tracking.event.RecommendationViewEvent;
import com.ssafy.fintech.gifthub.user.repository.UserRepository;
import com.ssafy.fintech.gifthub.weather.service.WeatherService;
import com.ssafy.fintech.gifthub.s3.service.S3Service;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.context.annotation.Primary;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Primary
@Slf4j
public class PersonalizedRecommendationService extends RecommendationServiceImpl implements RecommendationService {

    private final DynamicWeightService dynamicWeightService;
    private final ApplicationEventPublisher eventPublisher;
    private final WeatherService weatherService;

    public PersonalizedRecommendationService(PostRepository postRepository,
                                           ContextAnalysisService contextAnalysisService,
                                           UserRepository userRepository,
                                           S3Service s3Service,
                                           DynamicWeightService dynamicWeightService,
                                           ApplicationEventPublisher eventPublisher,
                                           WeatherService weatherService) {
        super(postRepository, contextAnalysisService, userRepository, s3Service);
        this.dynamicWeightService = dynamicWeightService;
        this.eventPublisher = eventPublisher;
        this.weatherService = weatherService;
    }

    @Override
    public SliceResponseDto<MenuRecommendationDto> getContextualRecommendations(
            RecommendationRequestDto request, String cursor, int limit) {

        String sessionId = generateSessionId(request.getUserId());


        String context = buildContext(request);
        Map<String, Double> personalizedWeights = dynamicWeightService
                .calculatePersonalizedWeights(request.getUserId(), context);

        SliceResponseDto<MenuRecommendationDto> recommendations =
                getRecommendationsWithPersonalizedWeights(request, cursor, limit, personalizedWeights);

        publishRecommendationEvent(request.getUserId(), sessionId, recommendations);

        return recommendations;
    }

    private SliceResponseDto<MenuRecommendationDto> getRecommendationsWithPersonalizedWeights(
            RecommendationRequestDto request, String cursor, int limit,
            Map<String, Double> personalizedWeights) {

        // 날씨 정보를 포함한 새로운 요청 DTO 생성
        String weather = weatherService.getCurrentWeather(request.getLocation());
        RecommendationRequestDto enhancedRequest = RecommendationRequestDto.builder()
                .userId(request.getUserId())
                .location(request.getLocation())
                .hour(request.getHour())
                .weather(weather)
                .brandId(request.getBrandId())
                .gender(request.getGender())
                .limit(request.getLimit())
                .build();

        SliceResponseDto<MenuRecommendationDto> baseRecommendations =
                super.getContextualRecommendations(enhancedRequest, cursor, limit);

        if (personalizedWeights.isEmpty() || request.getUserId() == null) {
            return baseRecommendations;
        }

        List<MenuRecommendationDto> personalizedRecommendations = baseRecommendations.items().stream()
                .map(recommendation -> enhanceWithPersonalization(recommendation, personalizedWeights))
                .sorted((a, b) -> Double.compare(b.getScore(), a.getScore()))
                .collect(Collectors.toList());

        return SliceResponseDto.of(baseRecommendations.cursor(), personalizedRecommendations);
    }

    private MenuRecommendationDto enhanceWithPersonalization(MenuRecommendationDto recommendation,
                                                           Map<String, Double> personalizedWeights) {
        double originalScore = recommendation.getScore();
        double personalizationBoost = calculatePersonalizationBoost(recommendation, personalizedWeights);

        double finalScore = originalScore * personalizationBoost;

        String enhancedReason = recommendation.getReason();
        if (personalizationBoost > 1.1) {
            enhancedReason += " 개인화 추천";
        }

        return MenuRecommendationDto.builder()
                .menuId(recommendation.getMenuId())
                .menuName(recommendation.getMenuName())
                .menuDescription(recommendation.getMenuDescription())
                .originalPrice(recommendation.getOriginalPrice())
                .brandName(recommendation.getBrandName())
                .imageUrl(recommendation.getImageUrl())
                .score(finalScore)
                .reason(enhancedReason)
                .postId(recommendation.getPostId())
                .actualPrice(recommendation.getActualPrice())
                .discountRate(recommendation.getDiscountRate())
                .expiresAt(recommendation.getExpiresAt())
                .sellerName(recommendation.getSellerName())
                .build();
    }

    private double calculatePersonalizationBoost(MenuRecommendationDto recommendation,
                                               Map<String, Double> personalizedWeights) {
        double boost = 1.0;

        String menuText = (recommendation.getMenuName() + " " +
                          recommendation.getMenuDescription() + " " +
                          recommendation.getBrandName()).toLowerCase();

        for (Map.Entry<String, Double> entry : personalizedWeights.entrySet()) {
            if (menuText.contains(entry.getKey().toLowerCase())) {
                boost += entry.getValue() * 0.1;
            }
        }

        return Math.min(boost, 2.0);
    }


    private String buildContext(RecommendationRequestDto request) {
        StringBuilder context = new StringBuilder();

        // 날씨 정보를 자동으로 조회
        String weather = weatherService.getCurrentWeather(request.getLocation());
        context.append("weather:").append(weather).append(",");

        if (request.getGender() != null) {
            context.append("gender:").append(request.getGender()).append(",");
        }
        if (request.getLocation() != null) {
            context.append("location:").append(request.getLocation()).append(",");
        }

        context.append("hour:").append(request.getHour());

        return context.toString();
    }

    private void publishRecommendationEvent(Long userId, String sessionId,
                                          SliceResponseDto<MenuRecommendationDto> recommendations) {
        if (userId != null) {
            Map<String, Object> additionalData = new HashMap<>();
            additionalData.put("recommendationCount", recommendations.items().size());
            additionalData.put("hasNext", recommendations.cursor() != null);

            RecommendationViewEvent event = new RecommendationViewEvent(
                    this,
                    sessionId,
                    userId,
                    recommendations.items().size(),
                    "personalized",
                    additionalData
            );

            eventPublisher.publishEvent(event);
            log.debug("Published recommendation view event for user: {}", userId);
        }
    }

    private String generateSessionId(Long userId) {
        return "session_" + (userId != null ? userId : "guest") + "_" + System.currentTimeMillis() +
               "_" + UUID.randomUUID().toString().substring(0, 8);
    }
}