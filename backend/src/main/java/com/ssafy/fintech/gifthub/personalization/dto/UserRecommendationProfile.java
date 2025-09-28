package com.ssafy.fintech.gifthub.personalization.dto;

import lombok.Builder;
import lombok.Getter;

import java.util.Map;

@Getter
@Builder
public class UserRecommendationProfile {

    private Long userId;

    private Map<String, Double> categoryPreferences;

    private Map<Integer, Double> timePreferences;

    private PriceSensitivity priceSensitivity;

    private Map<String, Double> weatherPreferences;

    private Map<String, Double> behaviorScores;

    private Double overallEngagement;

    private String preferredTimeSlot;

    private String topCategory;

    @Getter
    @Builder
    public static class PriceSensitivity {
        private Double averageDiscountSeekingRate;
        private String priceRange;
        private Double discountSensitivity;
        private Integer averagePurchaseAmount;
    }
}