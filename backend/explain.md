# AI 추천순 정렬 시스템 설계 및 구현 상세 분석

## 📋 목차

1. [시스템 개요](#시스템-개요)
2. [전체 아키텍처](#전체-아키텍처)
3. [핵심 컴포넌트 분석](#핵심-컴포넌트-분석)
4. [데이터 플로우](#데이터-플로우)
5. [알고리즘 상세](#알고리즘-상세)
6. [성능 최적화](#성능-최적화)
7. [실시간 학습 메커니즘](#실시간-학습-메커니즘)

---

## 시스템 개요

### 목적
사용자별 개인화된 실시간 추천 시스템으로, 컨텍스트(시간, 날씨, 성별 등)와 사용자 행동 패턴을 종합하여 최적의 상품을 추천

### 핵심 특징
- **2단계 추천**: 컨텍스트 기반 + 개인화 가중치
- **실시간 학습**: 5분마다 자동 가중치 최적화
- **이벤트 기반**: 비동기 사용자 행동 추적
- **고성능**: Redis 캐싱으로 응답속도 최적화

---

## 전체 아키텍처

### 레이어 구조
```
┌─────────────────────────────────────────────────────────┐
│                    API Layer                           │
│  RecommendationController.java                         │
└─────────────────────┬───────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────┐
│                Service Layer                           │
│  PersonalizedRecommendationService.java (@Primary)     │
│  └── RecommendationServiceImpl.java (extends)          │
└─────────────────────┬───────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────┐
│              Core Engine Layer                         │
│  ┌─────────────────┐  ┌─────────────────┐              │
│  │ DynamicWeight   │  │ ContextAnalysis │              │
│  │ Service         │  │ Service         │              │
│  └─────────────────┘  └─────────────────┘              │
│  ┌─────────────────┐  ┌─────────────────┐              │
│  │ UserProfile     │  │ TrackingEvent   │              │
│  │ Service         │  │ Listener        │              │
│  └─────────────────┘  └─────────────────┘              │
└─────────────────────┬───────────────────────────────────┘
                      │
┌─────────────────────▼───────────────────────────────────┐
│              Data Layer                                │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐     │
│  │   MySQL     │  │   Redis     │  │  Events     │     │
│  │ (영구저장)    │  │ (캐싱)        │ │ (실시간)      │     │
│  └─────────────┘  └─────────────┘  └─────────────┘     │
└─────────────────────────────────────────────────────────┘
```

### 마이크로서비스 패턴
- **추천 엔진**: 독립적인 추천 로직
- **사용자 추적**: 비동기 이벤트 처리
- **캐시 레이어**: Redis를 통한 성능 최적화
- **스케줄러**: 자동 가중치 업데이트

---

## 핵심 컴포넌트 분석

### 1. PersonalizedRecommendationService
**파일**: `src/main/java/com/ssafy/fintech/gifthub/personalization/service/PersonalizedRecommendationService.java`

**역할**: 메인 추천 서비스 (`@Primary` 어노테이션으로 기본 구현체)

**핵심 메서드**:
```java
// 라인 42-58: 컨텍스트 기반 개인화 추천
public SliceResponseDto<MenuRecommendationDto> getContextualRecommendations(
    RecommendationRequestDto request, String cursor, int limit))
```

**처리 절차**:
1. **세션 ID 생성** (라인 45): 사용자별 추천 세션 추적
2. **컨텍스트 구성** (라인 48): 날씨, 성별, 위치, 시간 정보 통합
3. **개인화 가중치 계산** (라인 49-50): DynamicWeightService 호출
4. **기본 추천 + 개인화 적용** (라인 52-53): 부모 클래스 결과에 개인화 레이어 추가
5. **이벤트 발행** (라인 55): 추천 조회 이벤트 발행

**개인화 로직** (라인 79-105):
- 원본 점수에 개인화 부스트 적용
- 최대 2배까지 점수 증폭 (라인 122)
- 개인화 적용시 "개인화 추천" 라벨 추가

### 2. DynamicWeightService
**파일**: `src/main/java/com/ssafy/fintech/gifthub/personalization/service/DynamicWeightService.java`

**역할**: 동적 가중치 계산 및 실시간 최적화

**핵심 메서드**:
```java
// 라인 26-53: 개인화 가중치 계산
public Map<String, Double> calculatePersonalizedWeights(Long userId, String context)
```

**가중치 계산 절차**:
1. **기본 컨텍스트 가중치** (라인 27): 시간, 날씨, 성별 기반
2. **캐시 확인** (라인 33-40): Redis에서 30분 캐시 조회
3. **사용자 프로파일 로딩** (라인 42-45): UserProfileService에서 개인 데이터
4. **개인화 적용** (라인 47): 4단계 개인화 프로세스

**4단계 개인화 프로세스** (라인 60-67):
```java
applyCategoryPersonalization(personalizedWeights, profile.getCategoryPreferences());
applyTimePersonalization(personalizedWeights, profile.getTimePreferences());
applyPricePersonalization(personalizedWeights, profile.getPriceSensitivity());
applyEngagementBoost(personalizedWeights, profile.getOverallEngagement());
```

**실시간 학습 스케줄러** (라인 173-189):
- `@Scheduled(fixedRate = 300000)`: 5분마다 실행
- 글로벌 가중치 분석 및 자동 조정

### 3. ContextAnalysisService
**파일**: `src/main/java/com/ssafy/fintech/gifthub/recommendation/service/ContextAnalysisService.java`

**역할**: 컨텍스트별 기본 가중치 제공

**시간대별 가중치** (라인 19-36):
- **아침 (6-10시)**: 커피 1.5, 베이커리 1.3, 샌드위치 1.2
- **점심 (11-15시)**: 한식 1.4, 중식 1.3, 양식 1.3, 일식 1.2
- **오후 (15-18시)**: 커피 1.3, 디저트 1.4, 음료 1.2
- **저녁 (기타)**: 치킨 1.4, 피자 1.3, 야식 1.5

**날씨별 가중치** (라인 47-65):
- **비**: 따뜻한 1.3, 커피 1.2, 차 1.4
- **더위**: 차가운 1.4, 아이스크림 1.5, 음료 1.3
- **추위**: 따뜻한 1.4, 국물 1.3, 찌개 1.2

**성별별 가중치** (라인 75-83):
- **여성**: 디저트 1.2, 샐러드 1.3, 음료 1.2
- **남성**: 치킨 1.2, 피자 1.2, 고기 1.3

### 4. UserProfileService
**파일**: `src/main/java/com/ssafy/fintech/gifthub/personalization/service/UserProfileService.java`

**역할**: 사용자별 개인화 프로파일 생성

**프로파일 구성 요소**:
- **카테고리 선호도** (라인 51-75): 30일간 브랜드별 상호작용 분석
- **시간대 선호도** (라인 77-99): 시간대별 활동 패턴 분석
- **가격 민감도** (라인 101-145): 구매 패턴 기반 가격 성향 분석
- **행동 점수** (라인 176-192): 클릭률, 구매율 계산
- **전체 참여도** (라인 194-201): 30일간 액션 수 기반

**캐싱 전략** (라인 34-48):
- Redis 1시간 캐시
- 캐시 히트시 즉시 반환

---

## 데이터 플로우

### 추천 요청 플로우
```
1. API 요청 (RecommendationController)
   ↓
2. 현재 시간 자동 설정 + 요청 DTO 구성
   ↓
3. PersonalizedRecommendationService.getContextualRecommendations()
   ↓
4. 컨텍스트 문자열 생성 ("weather:rain,gender:female,hour:14")
   ↓
5. DynamicWeightService.calculatePersonalizedWeights()
   ├─ Redis 캐시 확인 (키: "personalized_weights:{userId}:{context}")
   ├─ UserProfileService.getUserProfile() (캐시 미스시)
   ├─ ContextAnalysisService에서 기본 가중치 조회
   └─ 4단계 개인화 적용
   ↓
6. RecommendationServiceImpl.getContextualRecommendations() (부모 호출)
   ├─ PostRepository에서 기본 데이터 조회
   ├─ 컨텍스트 가중치 적용하여 점수 계산
   └─ 커서 페이지네이션 처리
   ↓
7. 개인화 부스트 적용 (최대 2배 증폭)
   ↓
8. RecommendationViewEvent 발행 (비동기)
   ↓
9. 정렬된 추천 결과 반환
```

### 이벤트 처리 플로우
```
1. 사용자 액션 발생 (추천 조회, 클릭 등)
   ↓
2. 이벤트 발행 (ApplicationEventPublisher)
   ↓
3. TrackingEventListener.handleRecommendationView() (@Async)
   ↓
4. UserActionService.trackRecommendationView()
   ↓
5. UserAction 엔티티 저장 (MySQL)
   ↓
6. Redis 분석 데이터 업데이트
```

### 실시간 학습 플로우
```
1. @Scheduled 트리거 (5분마다)
   ↓
2. DynamicWeightService.updateGlobalWeights()
   ↓
3. Redis에서 일일 분석 데이터 조회
   ↓
4. 4가지 분석 실행:
   ├─ analyzeGlobalCTR() - 전역 클릭률 분석
   ├─ analyzeCategoryPerformance() - 카테고리별 성과
   ├─ analyzeTimeBasedTrends() - 시간대별 트렌드
   └─ optimizeContextWeights() - 컨텍스트 가중치 최적화
   ↓
5. 성과 기반 가중치 자동 조정
   ├─ CTR 5% 미만 → 다양성 부스트
   ├─ CTR 15% 이상 → 현재 전략 강화
   ├─ 고성과 카테고리 → 가중치 증가
   └─ 저성과 카테고리 → 가중치 감소
   ↓
6. 조정된 가중치 Redis 저장 (7일 TTL)
```

---

## 알고리즘 상세

### 최종 점수 계산 공식
```
최종점수 = 기본점수 × 컨텍스트점수 × 거래점수 × 개인화부스트

여기서:
- 기본점수 = 1.0 (기준점)
- 컨텍스트점수 = 시간가중치 + 날씨가중치 + 성별가중치의 누적
- 거래점수 = 할인율보너스 × 유효기간조정 × 최신등록보너스
- 개인화부스트 = min(개인화계수, 2.0) (최대 2배 제한)
```

### 개인화 부스트 계산 (PersonalizedRecommendationService:108-123)
```java
double boost = 1.0;
String menuText = (메뉴명 + 설명 + 브랜드명).toLowerCase();

for (Map.Entry<String, Double> entry : personalizedWeights.entrySet()) {
    if (menuText.contains(entry.getKey().toLowerCase())) {
        boost += entry.getValue() * 0.1;  // 가중치의 10%만큼 부스트
    }
}

return Math.min(boost, 2.0);  // 최대 2배 제한
```

### 카테고리 개인화 (DynamicWeightService:71-94)
```java
// 사용자의 최대 선호도를 기준으로 정규화
double maxPreference = categoryPreferences.values().stream()
    .mapToDouble(Double::doubleValue)
    .max().orElse(0.0);

// 각 카테고리별 상대적 선호도 계산
double preferenceStrength = preference / maxPreference;

// 50%까지 부스트 적용
double boost = 1.0 + (preferenceStrength * 0.5);
weights.put(key, originalWeight * boost);
```

### 시간 개인화 (DynamicWeightService:96-113)
```java
int currentHour = LocalDateTime.now().getHour();
double currentHourPreference = timePreferences.getOrDefault(currentHour, 0.1);

// 최대 시간 선호도 대비 현재 시간 선호도 비율
double timePersonalizationFactor = 1.0 + (currentHourPreference / maxTimePreference * 0.3);

// 모든 가중치에 시간 개인화 적용
weights.replaceAll((k, v) -> v * timePersonalizationFactor);
```

### CTR 기반 자동 조정 (DynamicWeightService:227-231)
```java
double ctr = clicks / views;

if (ctr < 0.05) {  // 5% 미만
    adjustLowCTRWeights();     // 다양성 1.2배 부스트
} else if (ctr > 0.15) {  // 15% 이상
    reinforceHighCTRWeights();  // 현재 전략 1.1배 강화
}
```

---

## 성능 최적화

### 캐싱 전략

**1. 개인화 가중치 캐싱**
- **키**: `"personalized_weights:{userId}:{context}"`
- **TTL**: 30분
- **효과**: 동일 컨텍스트 재요청시 즉시 응답

**2. 사용자 프로파일 캐싱**
- **키**: `"user_profile:{userId}"`
- **TTL**: 1시간
- **효과**: 프로파일 재계산 방지

**3. 가중치 조정 결과 캐싱**
- **키**: `"category_weights:{category}"`, `"time_weights:{hour}"`
- **TTL**: 7일
- **효과**: 실시간 학습 결과 지속성

### 데이터베이스 최적화

**페이지네이션 전략**:
```java
// 5배 더 많은 데이터를 가져와서 정확한 추천 순서 보장
int fetchLimit = Math.max(limit * 5, 100);

// 추천 점수 기반 정렬 후 커서 페이지네이션
List<MenuRecommendationDto> sorted = postSlice.stream()
    .map(post -> calculateScore(post, weights))
    .sorted((a, b) -> Double.compare(b.getScore(), a.getScore()))
    .toList();
```

**커서 토큰 구조**:
```java
// 점수와 ID를 함께 인코딩하여 정확한 페이지네이션
String cursor = CursorTokenUtil.encodeRecommendation(score, postId);
```

### 비동기 처리

**이벤트 기반 추적**:
```java
@EventListener
@Async
public void handleRecommendationView(RecommendationViewEvent event) {
    // 메인 추천 로직과 분리된 비동기 처리
    userActionService.trackRecommendationView(...);
}
```

---

## 실시간 학습 메커니즘

### 학습 데이터 수집

**1. 사용자 액션 추적**
- 추천 조회: `RecommendationViewEvent`
- 클릭: `PostClickEvent`
- 구매: `PaymentServiceImpl`에서 액션 생성

**2. 성과 지표 계산**
```java
// CTR 계산
double ctr = views > 0 ? clicks / views : 0.0;

// 카테고리별 성과
double categoryPerformance = categoryClicks / categoryViews;

// 시간대별 참여도
double timeEngagement = hourlyActions / totalActions;
```

### 자동 조정 로직

**1. 글로벌 CTR 기반 조정**
```java
if (ctr < 0.05) {
    // 클릭률이 낮으면 추천 다양성 증가
    redisTemplate.opsForValue().set("weight_adjustments:diversity", "1.2");
} else if (ctr > 0.15) {
    // 클릭률이 높으면 현재 전략 강화
    redisTemplate.opsForValue().set("weight_adjustments:reinforcement", "1.1");
}
```

**2. 카테고리 성과 기반 조정**
```java
if (performance > 0.1) {
    increaseCategoryWeight(category, 0.1);  // 10% 증가
} else if (performance < 0.02) {
    decreaseCategoryWeight(category, 0.05); // 5% 감소
}
```

**3. 컨텍스트 최적화**
```java
// 상위 5개 고성과 컨텍스트 강화
contextPerformance.entrySet().stream()
    .sorted(Map.Entry.<String, Double>comparingByValue().reversed())
    .limit(5)
    .forEach(entry -> {
        if (performance > 0.08) {
            redisTemplate.opsForHash().increment(weightKey, "boost", 0.1);
        }
    });
```

### 학습 결과 반영

**1. 즉시 반영**
- Redis를 통한 실시간 가중치 조정
- 다음 추천 요청부터 바로 적용

**2. 점진적 적용**
- 급격한 변화 방지를 위한 제한된 조정폭
- 7일 TTL로 자연스러운 가중치 감쇠

**3. A/B 테스트 지원**
- 조정 전후 성과 비교
- 통계적 유의성 검증 가능

---

## 확장성 고려사항

### 마이크로서비스 아키텍처
- 추천 엔진 독립 배포 가능
- 다른 서비스와 느슨한 결합
- 이벤트 기반 통신으로 확장성 확보

### 수평 확장 지원
- Redis 클러스터링 가능
- 상태 비저장 서비스 설계
- 로드 밸런싱 친화적 구조

### 다른 도메인 확장
- 상품 추천 → 콘텐츠 추천
- 브랜드별 맞춤 추천
- 크로스 플랫폼 개인화

이 시스템은 **이론적 설계가 아닌 실제 프로덕션 레벨의 구현체**로, 즉시 운영 환경에 투입 가능한 수준입니다.