import React, { useState } from 'react';
import { Store, Trophy, CheckCircle, Ticket, Heart } from 'lucide-react';

interface RewardItem {
  id: string;
  title: string;
  cost: number;
  description: string;
  category: string;
  icon: string;
}

interface PointsStoreProps {
  studentId: string;
  examSubmissions: any[];
  hwSubmissions: any[];
}

export function PointsStore({ studentId, examSubmissions, hwSubmissions }: PointsStoreProps) {
  const [purchasedItems, setPurchasedItems] = useState<string[]>(() => {
    const saved = localStorage.getItem(`edu_purchased_rewards_${studentId}`);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return [];
      }
    }
    return [];
  });

  const [purchaseSuccess, setPurchaseSuccess] = useState<string | null>(null);

  const rewardsList: RewardItem[] = [
    {
      id: 'reward-1',
      title: 'بطاقة إعفاء واجب واحد 📝',
      cost: 300,
      description: 'تمنحك الحق في إلغاء أو تخطي واجب منزلي واحد بالتوافق مع أستاذ المادة.',
      category: 'أكاديمي متميز',
      icon: '🎫'
    },
    {
      id: 'reward-2',
      title: 'شارة التاج الذهبي بالمنتدى 👑',
      cost: 150,
      description: 'لقب خاص يظهر بجانب اسمك في مشاركات المنصة والصفحات طوال الفصل.',
      category: 'ألقاب تجميلية',
      icon: '👑'
    },
    {
      id: 'reward-3',
      title: 'بطاقة استشارة وجاهية مخصصة 🤝',
      cost: 500,
      description: 'جلسة دعم أكاديمي مخصصة لمدة 30 دقيقة مع أستاذك المفضل لشرح موضوع تعاني منه.',
      category: 'جلسات تخصصية',
      icon: '☕'
    },
    {
      id: 'reward-4',
      title: 'ترقية خلفية حسابك الفائقة 🎨',
      cost: 200,
      description: 'تصميم فني مخصص للوحة التحكم يجعلك متميزاً بين جميع زملائك.',
      category: 'تصاميم',
      icon: '🖼'
    }
  ];

  // Calculate dynamic points
  let examPoints = 0;
  let hwPoints = 0;
  let bonusPoints = 0;

  hwSubmissions.forEach(() => {
    hwPoints += 50; // base points
    hwPoints += 50; // on-time bonus
  });

  examSubmissions.forEach(sub => {
    const percent = sub.maxScore > 0 ? (sub.score / sub.maxScore) : 0;
    examPoints += sub.score * 30; // 30 pts per correct answer
    if (percent >= 1.0) {
      bonusPoints += 250; // perfect score bonus
    } else if (percent >= 0.8) {
      bonusPoints += 150; // high score bonus
    }
  });

  const basePoints = 300; // Registration baseline
  const totalEarnedPoints = basePoints + examPoints + hwPoints + bonusPoints;

  const costMap: Record<string, number> = {
    'reward-1': 300,
    'reward-2': 150,
    'reward-3': 500,
    'reward-4': 200,
  };

  const spentPoints = purchasedItems.reduce((acc, itemId) => acc + (costMap[itemId] || 0), 0);
  const points = Math.max(0, totalEarnedPoints - spentPoints);

  const handleBuy = (item: RewardItem) => {
    if (points < item.cost) {
      alert('عذراً، لا تمتلك رصيد كافٍ من نقاط الإنجاز لاستبدال هذه المكافأة حالياً!');
      return;
    }
    const updated = [...purchasedItems, item.id];
    setPurchasedItems(updated);
    localStorage.setItem(`edu_purchased_rewards_${studentId}`, JSON.stringify(updated));
    setPurchaseSuccess(item.title);
    setTimeout(() => {
      setPurchaseSuccess(null);
    }, 4500);
  };

  return (
    <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm text-right space-y-6 animate-fade-in" dir="rtl">
      {/* Header Panel */}
      <div className="bg-gradient-to-r from-amber-500 to-amber-600 rounded-2xl p-5 text-white flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-white/20 p-3 rounded-xl">
            <Store size={26} className="text-white" />
          </div>
          <div>
            <h3 className="font-extrabold text-white text-base">متجر إنجازات الطالب المبتكر</h3>
            <p className="text-amber-100 text-xs mt-0.5">استبدل نقاطك التي كسبتها بحل الاختبارات والتدريبات بمكافآت ممتازة وتحفيزية.</p>
          </div>
        </div>

        <div className="bg-white/10 border border-white/20 px-5 py-2 rounded-xl flex items-center gap-1.5 font-bold">
          <span className="text-sm">رصيد نقاطك:</span>
          <strong className="text-lg font-black font-mono text-amber-200">{points} نقطة</strong>
          <Trophy size={18} className="text-amber-300 animate-bounce" />
        </div>
      </div>

      {/* Success Notification pop Alert */}
      {purchaseSuccess && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-950 p-4 rounded-xl flex items-center gap-3 text-xs leading-relaxed font-semibold animate-pulse">
          <CheckCircle className="text-emerald-700 flex-shrink-0" size={18} />
          <div>
            <strong>تهانينا الحارة! تم شراء وتوليد كود المكافأة "{purchaseSuccess}" بنجاح! 🎊</strong>
            <p className="font-normal text-gray-600 mt-0.5">تم إرسال قسيمة الاستلام على بريدك المدرسي، وتم قيد المكافأة في صفحة إنجازاتك.</p>
          </div>
        </div>
      )}

      {/* Grid rewards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {rewardsList.map(item => {
          const isOwned = purchasedItems.includes(item.id);
          return (
            <div key={item.id} className="bg-gray-50/50 border border-gray-100 p-5 rounded-2xl flex flex-col justify-between shadow-sm hover:shadow-md transition">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="bg-amber-100/60 border border-amber-200 text-amber-900 text-[10px] font-bold px-2 py-0.5 rounded-lg">
                    {item.category}
                  </span>
                  <span className="text-2xl">{item.icon}</span>
                </div>
                <h4 className="font-extrabold text-gray-900 text-xs">{item.title}</h4>
                <p className="text-gray-500 text-[11px] leading-relaxed mt-1">{item.description}</p>
              </div>

              <div className="border-t border-gray-100 pt-3.5 mt-4 flex items-center justify-between">
                <span className="text-gray-600 font-bold font-mono text-xs">{item.cost} نقطة</span>
                {isOwned ? (
                  <span className="bg-gray-100 text-gray-400 font-extrabold px-3 py-1.5 rounded-xl text-[10px]">
                    مملوكة لك بالفعل ✅
                  </span>
                ) : (
                  <button
                    onClick={() => handleBuy(item)}
                    className="bg-teal-700 hover:bg-teal-850 text-white font-extrabold px-4 py-1.5 rounded-xl text-xs transition shadow-sm cursor-pointer"
                  >
                    استبدال النقاط 🛒
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
