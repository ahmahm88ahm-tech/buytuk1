import { useState, useEffect } from "react";
import { getSocialLinks, saveSocialLinks } from "../lib/social-config";
import type { SocialLink } from "../lib/social-config";
import { getSystemSettings, saveSystemSettings, type SystemSettings } from "../lib/systemSettings";
import { toast } from "./Toast";

const SOCIAL_META: Record<string, { emoji: string; label: string; placeholder: string }> = {
  facebook:  { emoji: "🟦", label: "فيسبوك",    placeholder: "https://facebook.com/..." },
  telegram:  { emoji: "✈️",  label: "تلجرام",    placeholder: "https://t.me/..."         },
  whatsapp:  { emoji: "💬",  label: "واتساب",     placeholder: "https://wa.me/..."        },
  youtube:   { emoji: "🔴",  label: "يوتيوب",    placeholder: "https://youtube.com/..."  },
  instagram: { emoji: "📸",  label: "إنستغرام",  placeholder: "https://instagram.com/..." },
};

interface Props {
  card: React.CSSProperties;
  currentUserEmail?: string;
}

export function AdminSettingsPanel({ card, currentUserEmail = '' }: Props) {
  const [tab, setTab] = useState<'social' | 'system'>('social');
  
  // Social Links State
  const [links,   setLinks]   = useState<SocialLink[]>(() => getSocialLinks());
  const [dirty,   setDirty]   = useState(false);
  const [savedOk, setSavedOk] = useState(false);

  // System Settings State
  const [settings, setSettings] = useState<SystemSettings>(() => getSystemSettings());
  const [sysDirty, setSysDirty] = useState(false);
  const [sysSavedOk, setSysSavedOk] = useState(false);
  const [isAdmin, setIsAdmin] = useState(currentUserEmail === 'ahmd@buytuk.com');

  // Social Links Handlers
  const update = (id: string, href: string) => {
    setLinks(prev => prev.map(l => l.id === id ? { ...l, href } : l));
    setDirty(true);
    setSavedOk(false);
  };

  const save = () => {
    saveSocialLinks(links);
    setDirty(false);
    setSavedOk(true);
    toast("تم حفظ روابط التواصل ✅", "success");
    setTimeout(() => setSavedOk(false), 2500);
  };

  const reset = () => {
    setLinks(getSocialLinks());
    setDirty(false);
  };

  // System Settings Handlers
  const updateSetting = (key: keyof SystemSettings, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    setSysDirty(true);
    setSysSavedOk(false);
  };

  const saveSysSettings = () => {
    if (!isAdmin) {
      toast("⚠️ صلاحيات غير كافية. مسؤول النظام فقط يمكنه تعديل البيانات الحساسة!", "error");
      return;
    }

    const success = saveSystemSettings(settings, currentUserEmail);
    if (success) {
      setSysDirty(false);
      setSysSavedOk(true);
      toast("تم حفظ الإعدادات ✅", "success");
      setTimeout(() => setSysSavedOk(false), 2500);
    } else {
      toast("❌ حدث خطأ في حفظ الإعدادات", "error");
    }
  };

  const resetSysSettings = () => {
    setSettings(getSystemSettings());
    setSysDirty(false);
  };

  const lbl: React.CSSProperties = {
    display: "block", fontSize: 12, fontWeight: 700,
    color: "var(--text-muted)", marginBottom: 6,
  };

  const input: React.CSSProperties = {
    width: "100%",
    padding: "10px 14px",
    borderRadius: 8,
    border: "1px solid var(--border)",
    background: "var(--glass-bg)",
    color: "var(--text)",
    fontFamily: "inherit",
    fontSize: 14,
    outline: "none",
    boxSizing: "border-box",
  };

  const tabBtn = (tabName: 'social' | 'system', label: string, icon: string) => ({
    padding: "10px 20px",
    background: tab === tabName ? "var(--primary)" : "transparent",
    border: tab === tabName ? "none" : "1px solid var(--border)",
    borderRadius: "var(--radius-sm)",
    color: tab === tabName ? "#fff" : "var(--text)",
    cursor: "pointer",
    fontSize: 13,
    fontWeight: 700,
    fontFamily: "inherit",
    transition: "all 0.2s",
  });

  return (
    <div className="page-flip">
      <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 6 }}>⚙️ إعدادات المنصة</h2>
      <p style={{ color: "var(--text-muted)", fontSize: 13, marginBottom: 24 }}>
        هذه الإعدادات تؤثر على جميع المستخدمين في المنصة {!isAdmin && "• (قراءة فقط)"}
      </p>

      {/* ── Tabs ── */}
      <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        <button onClick={() => setTab('social')} style={tabBtn('social', 'Social Links', '🔗')}>
          🔗 روابط التواصل
        </button>
        <button onClick={() => setTab('system')} style={tabBtn('system', 'System', '⚙️')}>
          ⚙️ البيانات الحساسة
        </button>
      </div>

      {/* ── Social Links Tab ── */}
      {tab === 'social' && (
        <div style={{ ...card, maxWidth: 600 }}>
          <h3 style={{ fontSize: 15, fontWeight: 800, marginBottom: 4, color: "var(--primary)" }}>
            🔗 روابط التواصل الاجتماعي
          </h3>
          <p style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 20 }}>
            تظهر هذه الروابط في الشريط الجانبي لجميع الأساتذة والطلاب.
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {links.map(link => {
              const meta = SOCIAL_META[link.id];
              return (
                <div key={link.id}>
                  <label style={lbl}>
                    {meta?.emoji ?? "🔗"} {meta?.label ?? link.label}
                  </label>
                  <div style={{ position: "relative" }}>
                    <input
                      type="url"
                      className="form-control"
                      value={link.href}
                      onChange={e => update(link.id, e.target.value)}
                      placeholder={meta?.placeholder ?? "https://..."}
                      style={{
                        ...input,
                        fontSize: 13,
                        direction: "ltr",
                        textAlign: "start",
                        paddingInlineEnd: 14,
                        borderColor: link.color + "66",
                      }}
                    />
                    <span style={{
                      position: "absolute",
                      top: "50%", insetInlineEnd: 12,
                      transform: "translateY(-50%)",
                      width: 10, height: 10,
                      borderRadius: "50%",
                      background: link.color,
                      pointerEvents: "none",
                    }} />
                  </div>
                </div>
              );
            })}
          </div>

          <div style={{ display: "flex", gap: 10, marginTop: 24 }}>
            <button
              onClick={save}
              disabled={!dirty}
              style={{
                padding: "10px 28px",
                background: savedOk ? "var(--success)" : dirty ? "var(--primary)" : "var(--border)",
                border: "none",
                borderRadius: "var(--radius-sm)",
                color: dirty ? "#fff" : "var(--text-muted)",
                cursor: dirty ? "pointer" : "default",
                fontSize: 14, fontWeight: 700,
                transition: "background 0.2s, color 0.2s",
              }}
            >
              {savedOk ? "✅ تم الحفظ" : "💾 حفظ الروابط"}
            </button>
            {dirty && (
              <button onClick={reset} style={{
                padding: "10px 18px",
                background: "transparent",
                border: "1px solid var(--border)",
                borderRadius: "var(--radius-sm)",
                color: "var(--text-muted)",
                cursor: "pointer",
                fontSize: 13,
              }}>
                إلغاء
              </button>
            )}
          </div>
        </div>
      )}

      {/* ── System Settings Tab ── */}
      {tab === 'system' && (
        <div style={{ ...card, maxWidth: 700 }}>
          {!isAdmin && (
            <div style={{
              padding: 12, marginBottom: 20,
              background: "rgba(239, 68, 68, 0.1)",
              border: "1px solid rgba(239, 68, 68, 0.3)",
              borderRadius: 8,
              fontSize: 13,
              color: "#dc2626",
            }}>
              🔒 هذا الجزء مخصص لمدير النظام فقط. بيانات حساسة يتم حمايتها بالكامل.
            </div>
          )}

          <h3 style={{ fontSize: 15, fontWeight: 800, marginBottom: 4, color: "var(--primary)" }}>
            🏦 بيانات البنك والدفع
          </h3>
          <p style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 20 }}>
            تُستخدم هذه البيانات في فواتير الدفع والتحويلات البنكية.
          </p>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 }}>
            <div>
              <label style={lbl}>🏛️ اسم البنك</label>
              <input
                type="text"
                disabled={!isAdmin}
                value={settings.bankName}
                onChange={e => updateSetting('bankName', e.target.value)}
                placeholder="البنك الأهلي المصري"
                style={input}
              />
            </div>
            <div>
              <label style={lbl}>📊 رقم الآيبان</label>
              <input
                type="text"
                disabled={!isAdmin}
                value={settings.bankIban}
                onChange={e => updateSetting('bankIban', e.target.value)}
                placeholder="EG64..."
                style={{...input, direction: 'ltr'}}
              />
            </div>
            <div style={{ gridColumn: "1 / -1" }}>
              <label style={lbl}>👤 اسم صاحب الحساب</label>
              <input
                type="text"
                disabled={!isAdmin}
                value={settings.bankAccountName}
                onChange={e => updateSetting('bankAccountName', e.target.value)}
                placeholder="BUYTUK ACADMU"
                style={input}
              />
            </div>
          </div>

          <h3 style={{ fontSize: 15, fontWeight: 800, marginBottom: 4, color: "var(--primary)", marginTop: 24 }}>
            📱 بيانات الدفع المحمول
          </h3>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 }}>
            <div>
              <label style={lbl}>📞 رقم فودافون كاش</label>
              <input
                type="tel"
                disabled={!isAdmin}
                value={settings.vodafoneNumber}
                onChange={e => updateSetting('vodafoneNumber', e.target.value)}
                placeholder="01010389600"
                style={{...input, direction: 'ltr'}}
              />
            </div>
            <div>
              <label style={lbl}>💬 رقم واتساب</label>
              <input
                type="tel"
                disabled={!isAdmin}
                value={settings.whatsappNumber}
                onChange={e => updateSetting('whatsappNumber', e.target.value)}
                placeholder="01010389600"
                style={{...input, direction: 'ltr'}}
              />
            </div>
          </div>

          <h3 style={{ fontSize: 15, fontWeight: 800, marginBottom: 4, color: "var(--primary)", marginTop: 24 }}>
            📧 بيانات الاتصال
          </h3>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 }}>
            <div>
              <label style={lbl}>📨 بريد المسؤول</label>
              <input
                type="email"
                disabled={!isAdmin}
                value={settings.adminEmail}
                onChange={e => updateSetting('adminEmail', e.target.value)}
                placeholder="admin@buytuk.com"
                style={{...input, direction: 'ltr'}}
              />
            </div>
            <div>
              <label style={lbl}>📞 هاتف المسؤول</label>
              <input
                type="tel"
                disabled={!isAdmin}
                value={settings.adminPhone}
                onChange={e => updateSetting('adminPhone', e.target.value)}
                placeholder="+20 100 000 0000"
                style={{...input, direction: 'ltr'}}
              />
            </div>
            <div style={{ gridColumn: "1 / -1" }}>
              <label style={lbl}>📮 بريد الدعم</label>
              <input
                type="email"
                disabled={!isAdmin}
                value={settings.supportEmail}
                onChange={e => updateSetting('supportEmail', e.target.value)}
                placeholder="support@buytuk.com"
                style={{...input, direction: 'ltr'}}
              />
            </div>
          </div>

          <h3 style={{ fontSize: 15, fontWeight: 800, marginBottom: 4, color: "var(--primary)", marginTop: 24 }}>
            🌍 معلومات عامة
          </h3>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 }}>
            <div>
              <label style={lbl}>💰 العملة</label>
              <input
                type="text"
                disabled={!isAdmin}
                value={settings.currency}
                onChange={e => updateSetting('currency', e.target.value)}
                placeholder="جنيه مصري"
                style={input}
              />
            </div>
            <div>
              <label style={lbl}>💵 رمز العملة</label>
              <input
                type="text"
                disabled={!isAdmin}
                value={settings.currencySymbol}
                onChange={e => updateSetting('currencySymbol', e.target.value)}
                placeholder="ج.م"
                style={input}
              />
            </div>
            <div>
              <label style={lbl}>🌏 الدولة</label>
              <input
                type="text"
                disabled={!isAdmin}
                value={settings.country}
                onChange={e => updateSetting('country', e.target.value)}
                placeholder="مصر"
                style={input}
              />
            </div>
            <div>
              <label style={lbl}>🏙️ المدينة</label>
              <input
                type="text"
                disabled={!isAdmin}
                value={settings.city}
                onChange={e => updateSetting('city', e.target.value)}
                placeholder="القاهرة"
                style={input}
              />
            </div>
          </div>

          {isAdmin && (
            <div style={{ display: "flex", gap: 10, marginTop: 24 }}>
              <button
                onClick={saveSysSettings}
                disabled={!sysDirty}
                style={{
                  padding: "10px 28px",
                  background: sysSavedOk ? "var(--success)" : sysDirty ? "var(--primary)" : "var(--border)",
                  border: "none",
                  borderRadius: "var(--radius-sm)",
                  color: sysDirty ? "#fff" : "var(--text-muted)",
                  cursor: sysDirty ? "pointer" : "default",
                  fontSize: 14, fontWeight: 700,
                  transition: "background 0.2s, color 0.2s",
                }}
              >
                {sysSavedOk ? "✅ تم الحفظ" : "💾 حفظ الإعدادات"}
              </button>
              {sysDirty && (
                <button onClick={resetSysSettings} style={{
                  padding: "10px 18px",
                  background: "transparent",
                  border: "1px solid var(--border)",
                  borderRadius: "var(--radius-sm)",
                  color: "var(--text-muted)",
                  cursor: "pointer",
                  fontSize: 13,
                }}>
                  إلغاء
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
