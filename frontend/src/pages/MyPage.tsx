import { useState, useEffect } from 'react';
import man from '@/assets/mypage/man.png';
import coin from '@/assets/mypage/coin.png';
import MyFavoriteModal, {
  type Gifticon,
} from '@/components/mypage/MyFavoriteModal';
import Button from '@/components/common/Button';
import {
  fetchUserProfile,
  fetchFork,
  fetchUserBalance,
  logoutUser,
  deleteUser,
  type UserProfile,
  type Fork,
  type UserBalance,
} from '@/api/mypage';

const MyPage = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [fork, setFork] = useState<Fork[]>([]);
  const [userBalance, setUserBalance] = useState<UserBalance | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 페이지 스크롤 완전 비활성화
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  // API 데이터 로드
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);

        const [profile, fork, balance] = await Promise.all([
          fetchUserProfile(),
          fetchFork(),
          fetchUserBalance(),
        ]);

        setUserProfile(profile);
        setFork(fork);
        setUserBalance(balance);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : '데이터를 불러오는데 실패했습니다.',
        );
        console.error('Failed to load data:', err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const handleItemClick = (g: Gifticon) => {
    console.log('go detail:', g.id);
  };

  const handleLogout = async () => {
    try {
      await logoutUser();
      console.log('로그아웃 성공');
    } catch (err) {
      console.error('로그아웃 실패:', err);
      setError('로그아웃에 실패했습니다.');
    }
  };

  const handleDelete = async () => {
    try {
      await deleteUser();
      console.log('탈퇴 성공');
    } catch (err) {
      console.error('탈퇴 실패:', err);
      setError('탈퇴에 실패했습니다.');
    }
  };

  // 로딩 상태
  if (loading) {
    return (
      <div className="h-screen bg-[var(--primary)] flex items-center justify-center">
        <div className="text-white text-lg">로딩 중...</div>
      </div>
    );
  }

  // 에러 상태
  if (error) {
    return (
      <div className="h-screen bg-[var(--primary)] flex items-center justify-center">
        <div className="text-white text-center">
          <div className="text-lg mb-2">오류가 발생했습니다</div>
          <div className="text-sm">{error}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-[var(--primary)] overflow-hidden">
      <div className="bg-[var(--primary)] px-2 pt-16 pb-8 relative h-[50vh] flex items-center">
        <div className="flex items-center gap-2 w-full">
          {/* 캐릭터 */}
          <div className="flex-shrink-0">
            <img
              src={man}
              alt="캐릭터"
              className="w-[220px]  mt-20 object-contain"
            />
          </div>

          {/* 우측 섹션 */}
          <div className="flex flex-col items-center text-white flex-1 mr-10 mt-10">
            <div className="text-sm mb-2">
              {userProfile?.nickname || '사용자'}님의 잔여 금액
            </div>
            <div className="flex items-center gap-3">
              <img src={coin} alt="코인" className="w-[30px]" />
              <div className="text-3xl font-bold">
                {userBalance?.balance || 0}
              </div>
            </div>
            <div className="pt-8">
              <div className="pb-3">
                <Button
                  variant="tertiary"
                  size="m"
                  className="w-[140px]"
                  onClick={handleLogout}
                >
                  로그아웃
                </Button>
              </div>
              <div>
                <Button
                  variant="tertiary"
                  size="m"
                  className="w-[140px]"
                  onClick={handleDelete}
                >
                  탈퇴하기
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 하단 모달 */}
      <MyFavoriteModal
        open={isModalOpen}
        setOpen={setIsModalOpen}
        items={fork}
        title="찔러보기 한 상품"
        onItemClick={handleItemClick}
      />
    </div>
  );
};

export default MyPage;
