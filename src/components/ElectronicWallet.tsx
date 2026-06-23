import React, { useState, useEffect } from 'react';
import { 
  Wallet, 
  CreditCard, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Plus, 
  DollarSign, 
  CheckCircle, 
  AlertCircle, 
  Clock, 
  X, 
  ShieldCheck, 
  Sparkles,
  Info
} from 'lucide-react';

interface Transaction {
  id: string;
  type: 'deposit' | 'payment_fees' | 'payment_activity';
  title: string;
  amount: number;
  date: string;
  status: 'completed' | 'pending';
  reference: string;
}

interface ElectronicWalletProps {
  studentId: string;
  studentName: string;
}

export function ElectronicWallet({ studentId, studentName }: ElectronicWalletProps) {
  // Persistence key
  const storageKey = `edu_wallet_state_${studentId}`;

  // Read initial states from cache or use defaults
  const [balance, setBalance] = useState<number>(() => {
    const saved = localStorage.getItem(`${storageKey}_balance`);
    return saved ? parseFloat(saved) : 1250.00; // Default baseline balance 1,250 SAR
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem(`${storageKey}_transactions`);
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { }
    }
    return [
      {
        id: 'tx-1',
        type: 'deposit',
        title: 'شحن رصيد المحفظة عبر ولي الأمر (مدى)',
        amount: 1500.00,
        date: '2026-06-15 10:30',
        status: 'completed',
        reference: 'TXN-9847192'
      },
      {
        id: 'tx-2',
        type: 'payment_fees',
        title: 'سداد الرسوم الدراسية - القسط الأول للفصل الأول',
        amount: 250.00,
        date: '2026-06-16 14:15',
        status: 'completed',
        reference: 'TXN-5612849'
      }
    ];
  });

  // Filter state
  const [filterType, setFilterType] = useState<string>('all');

  // Interactive Form States
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentType, setPaymentType] = useState<'fees' | 'activity'>('fees');

  // Input states
  const [depositAmount, setDepositAmount] = useState('');
  const [creditCardNum, setCreditCardNum] = useState('');
  const [creditCardName, setCreditCardName] = useState('');
  const [creditCardExpiry, setCreditCardExpiry] = useState('');
  const [creditCardCvv, setCreditCardCvv] = useState('');
  
  // Quick payment option states
  const [schoolFeeItem, setSchoolFeeItem] = useState('first_installment');
  const [activityItem, setActivityItem] = useState('sport_club');

  // Feedback notifications
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Sync to database/local cache on alterations
  useEffect(() => {
    localStorage.setItem(`${storageKey}_balance`, balance.toString());
  }, [balance, storageKey]);

  useEffect(() => {
    localStorage.setItem(`${storageKey}_transactions`, JSON.stringify(transactions));
  }, [transactions, storageKey]);

  // Handle auto-timed success prompt
  const showFeedback = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 4500);
  };

  // 1. Action: Deposit
  const handleDeposit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(depositAmount);
    if (!amount || amount <= 0) {
      showFeedback('الرجاء إدخال مبلغ صحيح لشحن المحفظة.', 'error');
      return;
    }

    // Check basic CVV / card simple simulation validation
    if (creditCardNum.replace(/\s/g, '').length < 16) {
      showFeedback('تفاصيل بطاقة الدفع غير مكتملة، يرجى كتابة الـ 16 رقماً بالكامل.', 'error');
      return;
    }

    setBalance(prev => prev + amount);
    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      type: 'deposit',
      title: 'شحن رصيد فوري للمحفظة الإلكترونية',
      amount: amount,
      date: new Date().toISOString().replace('T', ' ').substring(0, 16),
      status: 'completed',
      reference: `TXN-${Math.floor(1000000 + Math.random() * 9000000)}`
    };

    setTransactions(prev => [newTx, ...prev]);
    setShowDepositModal(false);
    setDepositAmount('');
    setCreditCardNum('');
    setCreditCardName('');
    setCreditCardExpiry('');
    setCreditCardCvv('');
    showFeedback(`تم بنجاح إيداع مبلغ ${amount.toFixed(2)} ريال سعودي بمحفظتك الأكاديمية!`);
  };

  // 2. Action: Payment
  const handleQuickPayment = (e: React.FormEvent) => {
    e.preventDefault();
    
    let title = '';
    let amount = 0;

    if (paymentType === 'fees') {
      if (schoolFeeItem === 'first_installment') {
        title = 'سداد الرسوم الدراسية - القسط الثاني للفصل الثاني';
        amount = 500.00;
      } else if (schoolFeeItem === 'books') {
        title = 'شراء وتوصيل الكتب الدراسية والمنهجية الفائقة';
        amount = 180.00;
      } else {
        title = 'رسوم باص المدرسة والنقل التعليمي المباشر';
        amount = 350.00;
      }
    } else {
      if (activityItem === 'sport_club') {
        title = 'الاشتراك في النادي الرياضي والسباحة الترفيهية';
        amount = 120.00;
      } else if (activityItem === 'robotics') {
        title = 'ورشة برمجة الروبوت والذكاء الاصطناعي الأسبوعية';
        amount = 200.00;
      } else {
        title = 'الرحلة المدرسية الاستكشافية لواحة الملك سلمان للعلوم';
        amount = 75.00;
      }
    }

    if (balance < amount) {
      showFeedback('عذراً! رصيدك الحالي في المحفظة لا يكفي لإتمام هذه العملية. يرجى شحن الرصيد أولاً.', 'error');
      return;
    }

    setBalance(prev => prev - amount);
    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      type: paymentType === 'fees' ? 'payment_fees' : 'payment_activity',
      title: title,
      amount: amount,
      date: new Date().toISOString().replace('T', ' ').substring(0, 16),
      status: 'completed',
      reference: `TXN-${Math.floor(1000000 + Math.random() * 9000000)}`
    };

    setTransactions(prev => [newTx, ...prev]);
    setShowPaymentModal(false);
    showFeedback(`تم بنجاح دفع مبلغ ${amount.toFixed(2)} ريال سعودي مقابل [${title}]. تم التقييد بنظام المدرسة الفائقة!`);
  };

  // Format Card Number
  const formatCardNum = (val: string) => {
    const cleaned = val.replace(/\D/g, '');
    const matches = cleaned.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];

    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }

    if (parts.length > 0) {
      return parts.join(' ');
    } else {
      return cleaned;
    }
  };

  const filteredTransactions = transactions.filter(t => {
    if (filterType === 'all') return true;
    if (filterType === 'deposit') return t.type === 'deposit';
    if (filterType === 'payments') return t.type === 'payment_fees' || t.type === 'payment_activity';
    return true;
  });

  return (
    <div className="space-y-6 text-right animate-fade-in" id="electronic-wallet-section">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b pb-4">
        <div>
          <h3 className="font-extrabold text-teal-950 text-base flex items-center gap-2 justify-end">
            <span>المحفظة الإلكترونية لولي الأمر والطالب</span>
            <Wallet className="text-teal-600" size={20} />
          </h3>
          <p className="text-gray-500 text-xs mt-1">
            إدارة رصيد مقصف المدرسة، سداد الأقساط والأنشطة اللامنهجية، ومتابعة سجل الدفع الآمن فورا.
          </p>
        </div>
        
        {/* Safe Badge */}
        <span className="bg-emerald-50 border border-emerald-250 text-emerald-800 text-[10px] px-3 py-1 rounded-xl font-bold flex items-center gap-1.5 self-end md:self-auto">
          <ShieldCheck size={12} />
          الدفع اللاسلكي الآمن مفعل ومشفر SSL
        </span>
      </div>

      {notification && (
        <div 
          className={`p-4 rounded-xl text-xs font-bold flex items-center gap-2 border shadow-sm transition-all duration-350 justify-between ${
            notification.type === 'success' 
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900' 
              : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
          id="wallet-notification"
        >
          <div className="flex items-center gap-2">
            {notification.type === 'success' ? <CheckCircle size={15} /> : <AlertCircle size={15} />}
            <span>{notification.message}</span>
          </div>
          <button onClick={() => setNotification(null)} className="text-gray-400 hover:text-gray-600">
            <X size={14} />
          </button>
        </div>
      )}

      {/* Main Grid: Card & Quick Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Visa styled card and Balance detail */}
        <div className="lg:col-span-1 bg-gradient-to-br from-teal-800 via-teal-900 to-slate-900 text-white rounded-3xl p-6 shadow-xl relative overflow-hidden flex flex-col justify-between min-h-[220px]">
          {/* BG Design details */}
          <div className="absolute top-0 left-0 w-36 h-36 bg-teal-600/10 rounded-full blur-3xl -ml-16 -mt-16" />
          <div className="absolute bottom-0 right-0 w-44 h-44 bg-teal-500/10 rounded-full blur-3xl -mr-16 -mb-16" />
          
          <div className="flex justify-between items-start z-10">
            <div>
              <span className="text-teal-300 text-[10px] block font-extrabold uppercase tracking-wide">البطاقة المدرسية الرقمية</span>
              <strong className="text-base font-black tracking-tight">{studentName}</strong>
            </div>
            {/* Visa/Mada Badge */}
            <div className="bg-white/10 px-2.5 py-1 rounded-lg text-[9px] font-bold border border-white/15">
              مدى / المدرسة الفائقة
            </div>
          </div>

          <div className="my-5 z-10">
            <span className="text-teal-200/80 text-xs block mb-0.5">الرصيد المتاح حالياً</span>
            <div className="flex items-baseline gap-1.5 justify-start">
              <strong className="text-3xl font-black font-mono tracking-tight text-white">
                {balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </strong>
              <span className="text-xs font-black text-teal-300">ريال سعودي</span>
            </div>
          </div>

          <div className="flex justify-between items-center z-10 text-[10px] font-mono text-teal-200/70 border-t border-white/10 pt-3">
            <span>رقم المحفظة: **** {studentId ? studentId.substring(0, 4) : '3948'}</span>
            <span className="bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full font-bold">نشط</span>
          </div>
        </div>

        {/* Quick actions Panel */}
        <div className="lg:col-span-2 bg-slate-50 border border-slate-100 p-6 rounded-3xl shadow-xs flex flex-col justify-between">
          <div className="space-y-4">
            <h4 className="font-bold text-gray-900 text-sm flex items-center gap-1.5 justify-end">
              <span>الإجراءات المالية السريعة لأولياء الأمور</span>
              <Sparkles className="text-amber-500" size={14} />
            </h4>
            <p className="text-gray-500 text-xs leading-relaxed">
              يمكن لولي الأمر أو الطالب شحن رصيد المحفظة عبر بوابة مدى المشفرة، أو إجراء المدفوعات الفورية للمصروفات، باص المدرسة، أو الرحلات في بضع ثوانٍ.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
            <button
              onClick={() => setShowDepositModal(true)}
              className="bg-teal-700 hover:bg-teal-850 text-white font-bold p-4 rounded-2xl text-xs flex items-center justify-between transition cursor-pointer shadow-sm group"
              id="top-up-wallet-btn"
            >
              <div className="bg-teal-600/30 p-2 rounded-xl group-hover:scale-110 transition">
                <ArrowUpRight size={16} />
              </div>
              <div className="text-right">
                <strong className="block font-extrabold text-white text-xs">إيداع وشحن الرصيد 💳</strong>
                <span className="text-[10px] text-teal-200 block font-normal mt-0.5">عبر البطاقات الائتمانية أو مدى</span>
              </div>
            </button>

            <button
              onClick={() => {
                setPaymentType('fees');
                setShowPaymentModal(true);
              }}
              className="bg-white hover:bg-slate-50 border text-slate-800 font-bold p-4 rounded-2xl text-xs flex items-center justify-between transition cursor-pointer shadow-sm group"
              id="pay-fees-btn"
            >
              <div className="bg-indigo-50 text-indigo-700 p-2 rounded-xl group-hover:scale-110 transition">
                <ArrowDownLeft size={16} />
              </div>
              <div className="text-right">
                <strong className="block font-black text-slate-900 text-xs">سداد الرسوم والأنشطة 🔍</strong>
                <span className="text-[10px] text-gray-400 block font-normal mt-0.5">أقساط المنهج وباص الطلاب والرحلات</span>
              </div>
            </button>
          </div>
        </div>

      </div>

      {/* Info warning */}
      <div className="bg-amber-50/50 border border-amber-100 p-4 rounded-2xl flex items-start gap-3 text-right">
        <Info className="text-amber-600 shrink-0 mt-0.5" size={16} />
        <div className="text-xs text-amber-955 leading-relaxed font-semibold">
          <strong>💡 ملحوظة تقنية لولي الأمر:</strong> المحفظة الإلكترونية مخصصة للتجربة والربط التفاعلي، ويتم تحديث الرصيد وحساب المعاملات محلياً وفورياً ومطابقاً للائحة الحسابات الرسمية بوزارة التعليم لترتيب الميزانيات.
        </div>
      </div>

      {/* Middle Grid: Transactions History with Filter */}
      <div className="bg-white border rounded-3xl overflow-hidden shadow-xs">
        <div className="bg-slate-50 border-b p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <strong className="text-xs font-black text-teal-950 flex items-center gap-1.5">
            <span>📋 سجل العمليات والمحفوضات المالية الأخير</span>
          </strong>

          {/* Filter options */}
          <div className="flex flex-wrap gap-1.5 self-end">
            {[
              { id: 'all', label: 'الكل' },
              { id: 'deposit', label: 'عمليات الشحن والوارد 📥' },
              { id: 'payments', label: 'المدفوعات والمصروفات 📤' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setFilterType(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition cursor-pointer ${
                  filterType === tab.id 
                    ? 'bg-teal-700 text-white shadow-xs' 
                    : 'bg-white hover:bg-gray-100 text-gray-600 border'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Transaction entries table */}
        {filteredTransactions.length === 0 ? (
          <div className="p-8 text-center text-gray-400 text-xs">
            لا توجد تطابقات لعمليات مالية في سجل المفلتر حالياً.
          </div>
        ) : (
          <div className="divide-y text-xs">
            {filteredTransactions.map(tx => (
              <div 
                key={tx.id} 
                className="p-4 hover:bg-slate-50/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-right transition"
                id={`transaction-item-${tx.id}`}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-2xl ${
                    tx.type === 'deposit' 
                      ? 'bg-emerald-50 text-emerald-700' 
                      : tx.type === 'payment_fees' 
                        ? 'bg-indigo-50 text-indigo-700' 
                        : 'bg-amber-50 text-amber-700'
                  }`}>
                    {tx.type === 'deposit' ? <ArrowUpRight size={18} /> : <ArrowDownLeft size={18} />}
                  </div>

                  <div>
                    <strong className="text-slate-900 block font-extrabold pr-0.5">{tx.title}</strong>
                    <div className="flex flex-wrap items-center gap-2 mt-1 text-[10px] text-gray-400">
                      <span className="font-mono text-gray-500 font-bold">{tx.reference}</span>
                      <span>•</span>
                      <span className="flex items-center gap-1 font-mono">{tx.date} <Clock size={10} /></span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4 self-end sm:self-auto">
                  <div className="text-left leading-tight">
                    <strong className={`text-sm font-black font-mono block ${
                      tx.type === 'deposit' ? 'text-emerald-600' : 'text-slate-900'
                    }`}>
                      {tx.type === 'deposit' ? '+' : '-'}{tx.amount.toFixed(2)} ر.س
                    </strong>
                    <span className="text-[10px] text-gray-400 font-semibold block mt-0.5">الحالة: مكتملة ✅</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* MODAL 1: DEPOSIT / TOP UP */}
      {showDepositModal && (
        <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center p-4 z-50 animate-fade-in" id="deposit-modal">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 text-right space-y-4 shadow-2xl relative border">
            <div className="flex justify-between items-center border-b pb-3">
              <strong className="text-teal-950 font-black text-sm flex items-center gap-1.5">
                <CreditCard size={18} className="text-teal-600" />
                <span>بوابة إيداع رصيد فوري لمحفظتك</span>
              </strong>
              <button 
                onClick={() => setShowDepositModal(false)}
                className="text-gray-400 hover:text-gray-650 bg-gray-50 p-1.5 rounded-full cursor-pointer"
                id="close-deposit-modal"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleDeposit} className="space-y-4">
              
              <div className="space-y-1">
                <label className="block text-gray-700 text-xs font-bold">مبلغ الشحن المطلوب (ريال سعودي) *</label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-gray-400 text-xs font-bold font-mono">ر.س</span>
                  <input
                    type="number"
                    required
                    min="10"
                    max="10000"
                    placeholder="250"
                    value={depositAmount}
                    onChange={e => setDepositAmount(e.target.value)}
                    className="w-full bg-slate-50 border border-gray-300 rounded-xl py-2 pl-12 pr-3.5 text-xs focus:outline-teal-600 font-mono text-left"
                    id="deposit-amount-input"
                  />
                </div>
                <span className="text-[10px] text-gray-400 block mt-0.5">الحد الأدنى للشحن هو 10 ريال والحد الأقصى للعملية 10,000 ريال.</span>
              </div>

              {/* Grid card details */}
              <div className="bg-slate-100 p-4 rounded-2xl space-y-3">
                <span className="text-[10px] text-gray-500 block font-bold">💳 تفاصيل بطاقة الدفع (مدى / فيزا)</span>
                
                <div className="space-y-1">
                  <input
                    type="text"
                    required
                    maxLength={19}
                    placeholder="رقم البطاقة المكون من 16 خانة"
                    value={creditCardNum}
                    onChange={e => setCreditCardNum(formatCardNum(e.target.value))}
                    className="w-full bg-white border border-gray-350 rounded-xl p-2.5 text-xs text-left font-mono focus:outline-teal-600"
                    id="card-number-input"
                  />
                </div>

                <div className="space-y-1">
                  <input
                    type="text"
                    required
                    placeholder="اسم صاحب البطاقة الافتراضية"
                    value={creditCardName}
                    onChange={e => setCreditCardName(e.target.value)}
                    className="w-full bg-white border border-gray-350 rounded-xl p-2.5 text-xs text-right focus:outline-teal-600 font-bold"
                    id="card-name-input"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <input
                      type="text"
                      required
                      maxLength={5}
                      placeholder="الشهر/السنة (MM/YY)"
                      value={creditCardExpiry}
                      onChange={e => setCreditCardExpiry(e.target.value)}
                      className="w-full bg-white border border-gray-355 rounded-xl p-2.5 text-xs text-center font-mono focus:outline-teal-600"
                      id="card-expiry-input"
                    />
                  </div>
                  <div className="space-y-1">
                    <input
                      type="password"
                      required
                      maxLength={3}
                      placeholder="رمز الأمان (CVV)"
                      value={creditCardCvv}
                      onChange={e => setCreditCardCvv(e.target.value.replace(/\D/g, ''))}
                      className="w-full bg-white border border-gray-355 rounded-xl p-2.5 text-xs text-center font-mono focus:outline-teal-600"
                      id="card-cvv-input"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-emerald-50 text-[10px] text-emerald-800 p-3 rounded-xl border border-emerald-150 leading-relaxed font-bold">
                🔒 يتم التوجيه عبر خوادم بنك التنمية التعليمي والمدفوعات آمنة تماماً ولا يتم حفظ تفاصيل البطاقة.
              </div>

              <div className="flex justify-end gap-2.5 pt-2 border-t">
                <button
                  type="button"
                  onClick={() => setShowDepositModal(false)}
                  className="bg-white border text-gray-500 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                  id="cancel-deposit-btn"
                >
                  إلغاء الإيداع
                </button>
                <button
                  type="submit"
                  className="bg-teal-700 hover:bg-teal-850 text-white font-bold px-5 py-2.5 rounded-xl text-xs cursor-pointer shadow-md"
                  id="submit-deposit-btn"
                >
                  تأكيد الشحن وإضافة الرصيد
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: QUICK PAYMENT */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center p-4 z-50 animate-fade-in" id="payment-modal">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 text-right space-y-4 shadow-2xl relative border">
            <div className="flex justify-between items-center border-b pb-3">
              <strong className="text-teal-950 font-black text-sm flex items-center gap-1.5">
                <ArrowDownLeft size={18} className="text-teal-600" />
                <span>سداد الرسوم والأنشطة فورا من رصيدك</span>
              </strong>
              <button 
                onClick={() => setShowPaymentModal(false)}
                className="text-gray-400 hover:text-gray-650 bg-gray-50 p-1.5 rounded-full cursor-pointer"
                id="close-payment-modal"
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex bg-gray-100 p-1 rounded-xl mb-3">
              <button
                type="button"
                onClick={() => setPaymentType('fees')}
                className={`w-1/2 text-center py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                  paymentType === 'fees' ? 'bg-white text-teal-800 shadow-xs' : 'text-gray-500'
                }`}
              >
                الرسوم المدرسية والأقساط 📚
              </button>
              <button
                type="button"
                onClick={() => setPaymentType('activity')}
                className={`w-1/2 text-center py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                  paymentType === 'activity' ? 'bg-white text-teal-800 shadow-xs' : 'text-gray-500'
                }`}
              >
                الأنشطة والرحلات اللامنهجية 🚀
              </button>
            </div>

            <form onSubmit={handleQuickPayment} className="space-y-4">
              
              {paymentType === 'fees' ? (
                <div className="space-y-3">
                  <label className="block text-gray-700 text-xs font-bold">اختر البند الدراسي المراد سداده:</label>
                  
                  <div className="space-y-2">
                    {[
                      { id: 'first_installment', name: 'القسط الثاني للفصل الثاني', amount: '500.00 ر.س' },
                      { id: 'books', name: 'شراء وتوصيل الكتب الفائقة', amount: '180.00 ر.س' },
                      { id: 'bus_fee', name: 'باص المدرسة والنقل التعليمي', amount: '350.00 ر.س' }
                    ].map(fee => (
                      <label 
                        key={fee.id} 
                        className={`flex justify-between items-center p-3 border rounded-xl text-xs font-bold cursor-pointer transition ${
                          schoolFeeItem === fee.id ? 'border-teal-600 bg-teal-50/40 text-teal-950' : 'hover:bg-slate-50'
                        }`}
                        onClick={() => setSchoolFeeItem(fee.id)}
                      >
                        <span className="font-mono text-teal-800">{fee.amount}</span>
                        <div className="flex items-center gap-2">
                          <span>{fee.name}</span>
                          <input 
                            type="radio" 
                            name="schoolFeeItem" 
                            checked={schoolFeeItem === fee.id}
                            onChange={() => setSchoolFeeItem(fee.id)}
                            className="accent-teal-700 cursor-pointer"
                          />
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <label className="block text-gray-700 text-xs font-bold">اختر النشاط اللامنهجي المراد السداد له:</label>
                  
                  <div className="space-y-2">
                    {[
                      { id: 'sport_club', name: 'النادي الرياضي والسباحة', amount: '120.00 ر.س' },
                      { id: 'robotics', name: 'ورشة برمجة الروبوت والذكاء الاصطناعي', amount: '200.00 ر.س' },
                      { id: 'trip_science', name: 'رحلة واحة الملك سلمان للعلوم', amount: '75.00 ر.س' }
                    ].map(act => (
                      <label 
                        key={act.id} 
                        className={`flex justify-between items-center p-3 border rounded-xl text-xs font-bold cursor-pointer transition ${
                          activityItem === act.id ? 'border-teal-600 bg-teal-50/40 text-teal-950' : 'hover:bg-slate-50'
                        }`}
                        onClick={() => setActivityItem(act.id)}
                      >
                        <span className="font-mono text-teal-800">{act.amount}</span>
                        <div className="flex items-center gap-2">
                          <span>{act.name}</span>
                          <input 
                            type="radio" 
                            name="activityItem" 
                            checked={activityItem === act.id} 
                            onChange={() => setActivityItem(act.id)}
                            className="accent-teal-700 cursor-pointer"
                          />
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Wallet Info Check */}
              <div className="bg-slate-50 p-3 rounded-xl border flex justify-between items-center text-xs font-bold">
                <span className="font-mono text-teal-800">{balance.toFixed(2)} ر.س</span>
                <span className="text-gray-550 font-normal">رصيدك الحالي بالمحفظة:</span>
              </div>

              <div className="flex justify-end gap-2.5 pt-2 border-t">
                <button
                  type="button"
                  onClick={() => setShowPaymentModal(false)}
                  className="bg-white border text-gray-500 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                  id="cancel-payment-btn"
                >
                  إلغاء الدفع
                </button>
                <button
                  type="submit"
                  className="bg-teal-700 hover:bg-teal-850 text-white font-bold px-5 py-2.5 rounded-xl text-xs cursor-pointer shadow-md"
                  id="confirm-payment-btn"
                >
                  تأكيد سداد المبلغ فورا
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
