#!/bin/bash

# GiftHub 모니터링 시스템 배포 스크립트
# 사용법: ./monitoring-deploy.sh

echo "📊 GiftHub 모니터링 시스템 배포를 시작합니다..."

# 색상 코드
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[1;34m'
NC='\033[0m'

# 에러 발생시 중단
set -e

echo -e "${YELLOW}🔄 모니터링 시스템 배포 중...${NC}"
docker-compose -f docker-compose.monitoring.yml down
docker-compose -f docker-compose.monitoring.yml up -d

echo -e "${GREEN}✅ 모니터링 시스템 배포 완료!${NC}"
echo -e "${GREEN}📊 컨테이너 상태:${NC}"
docker-compose -f docker-compose.monitoring.yml ps

echo ""
echo -e "${GREEN}🌟 GiftHub 모니터링 시스템이 성공적으로 배포되었습니다!${NC}"
echo -e "${BLUE}🔗 접속 정보:${NC}"
echo "  📈 Prometheus: http://localhost:9090"
echo "  📊 Grafana:    http://localhost:3000 (admin/admin)"
echo ""
echo -e "${BLUE}📋 로그 확인:${NC}"
echo "  docker logs -f gifthub-prometheus"
echo "  docker logs -f gifthub-grafana"