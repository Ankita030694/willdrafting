"use client";

import React, { useState, useEffect } from "react";
import WizardButton from "./button";

import {
  WillDraftingState,
  PersonContact,
} from "@/lib/willDraftingStore";
import AppleSwitch from "@/components/dashboard/AppleSwitch";
import {
  Scale,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  User,
  UserCheck,
  Plus,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Award,
} from "lucide-react";
import AudioAssistantButton from "@/components/ui/AudioAssistantButton";
import LanguageToggle from "@/components/ui/LanguageToggle";
import { useLanguage } from "@/context/LanguageContext";
import { sanitizeMobileInput, isValidMobile, MOBILE_ERROR_MSG } from "@/lib/validation";
import { sanitizeNameInput, normalizeEmail } from "@/lib/inputSanitizers";
import { useWillStore } from "@/lib/useWillStore";
import InfoTooltip from "@/components/wizard/InfoTooltip";

interface Step6ExecutorsProps {
  state?: WillDraftingState;
  onUpdate?: (updater: (prev: WillDraftingState) => WillDraftingState) => void;
  onNext: () => void;
  onBack: () => void;
  lang?: "en" | "hi";
  onChangeLang?: (lang: "en" | "hi") => void;
}

export default function Step6Executors({
  state: propState,
  onUpdate: propOnUpdate,
  onNext,
  onBack,
  lang: propLang,
  onChangeLang: propOnChangeLang,
}: Step6ExecutorsProps) {
  const storeState = useWillStore((s) => s.state);
  const storeUpdateState = useWillStore((s) => s.updateState);
  const state = propState || storeState;
  const onUpdate = propOnUpdate || storeUpdateState;

  const context = useLanguage();
  const currentLang = propLang || context.lang || "en";
  const isHi = currentLang === "hi";
  const handleToggleLang = propOnChangeLang || context.setLang;
  // Existing primary executor (strictly no autofill)
  const defaultPrimary: PersonContact = state.executorPrimary?.name ? state.executorPrimary : {
    name: "",
    relationship: "",
    phone: "",
    email: "",
    address: "",
  };

  // Existing alternate executor
  const existingAlternate = state.executorAlternate?.name ? state.executorAlternate : null;
  const [hasAlternate, setHasAlternate] = useState(!!existingAlternate);

  const [primary, setPrimary] = useState<PersonContact>(defaultPrimary);
  const [alternate, setAlternate] = useState<PersonContact>(
    existingAlternate || {
      name: "",
      relationship: "",
      phone: "",
      email: "",
      address: "",
    }
  );

  // Optional third in line (e.g. spouse, then son, then daughter). An empty name means "none".
  // Read straight from the saved state, so it needs no local copy to keep in step.
  const second: PersonContact = state.executorSecondAlternate || { name: "", relationship: "", phone: "", email: "", address: "" };

  useEffect(() => {
    if (state.executorPrimary) setPrimary(state.executorPrimary);
    if (state.executorAlternate) {
      setAlternate(state.executorAlternate);
      // Only ever switch the section ON from saved data. Switching it off here closed the section
      // again the moment someone opened it, because the name is still empty at that point.
      if (state.executorAlternate.name) setHasAlternate(true);
    }
  }, [state.executorPrimary, state.executorAlternate]);

  const [errorMsg, setErrorMsg] = useState("");

  const patchPrimary = (patch: Partial<PersonContact>) => {
    setPrimary((prev) => {
      const next = { ...prev, ...patch };
      onUpdate((statePrev) => ({
        ...statePrev,
        executorPrimary: next,
      }));
      return next;
    });
  };

  const patchAlternate = (patch: Partial<PersonContact>) => {
    setAlternate((prev) => {
      const next = { ...prev, ...patch };
      onUpdate((statePrev) => ({
        ...statePrev,
        executorAlternate: next,
      }));
      return next;
    });
  };

  const patchSecond = (patch: Partial<PersonContact>) => {
    onUpdate((statePrev) => ({
      ...statePrev,
      executorSecondAlternate: {
        ...(statePrev.executorSecondAlternate || { name: "", relationship: "", phone: "", email: "", address: "" }),
        ...patch,
      },
    }));
  };

  const handleToggleAlternate = (checked: boolean) => {
    setHasAlternate(checked);
    if (!checked) {
      onUpdate((statePrev) => ({
        ...statePrev,
        executorAlternate: { name: "", relationship: "", phone: "", email: "", address: "" },
        executorSecondAlternate: { name: "", relationship: "", phone: "", email: "", address: "" },
      }));
    } else {
      onUpdate((statePrev) => ({
        ...statePrev,
        executorAlternate: alternate,
      }));
    }
  };

  const adultFamily = state.familyMembers.filter((f) => !f.isMinor);

  const resolveFamilyAddress = (addr?: string) => {
    if (!addr) return "";
    if (addr === "Same as your address (Will creator)") {
      return [state.testator.address, state.testator.city, state.testator.state, state.testator.pincode]
        .filter(Boolean)
        .join(", ");
    }
    return addr;
  };

  const handleSelectPrimaryFromFamily = (f: typeof state.familyMembers[0]) => {
    const resolvedAddr = resolveFamilyAddress(f.address);
    patchPrimary({
      name: f.name,
      relationship: f.relationship === "other" && f.customRelationship ? f.customRelationship : f.relationship,
      phone: f.phone || primary.phone,
      email: f.email || primary.email,
      address: resolvedAddr || primary.address,
    });
  };

  const handleSelectAlternateFromFamily = (f: typeof state.familyMembers[0]) => {
    const resolvedAddr = resolveFamilyAddress(f.address);
    patchAlternate({
      name: f.name,
      relationship: f.relationship === "other" && f.customRelationship ? f.customRelationship : f.relationship,
      phone: f.phone || alternate.phone,
      email: f.email || alternate.email,
      address: resolvedAddr || alternate.address,
    });
  };

  const handleSelectSecondFromFamily = (f: typeof state.familyMembers[0]) => {
    const resolvedAddr = resolveFamilyAddress(f.address);
    patchSecond({
      name: f.name,
      relationship: f.relationship === "other" && f.customRelationship ? f.customRelationship : f.relationship,
      phone: f.phone || "",
      email: f.email || "",
      address: resolvedAddr || "",
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!primary.name.trim()) {
      setErrorMsg("Please provide the full legal name of your Primary Executor.");
      return;
    }
    if (primary.phone && !isValidMobile(primary.phone)) {
      setErrorMsg(isHi ? "मोबाइल नंबर में ठीक 10 अंक होने चाहिए।" : MOBILE_ERROR_MSG);
      return;
    }

    if (hasAlternate && !alternate.name.trim()) {
      setErrorMsg("Please provide the full legal name of your Alternate Executor or disable the alternate toggle.");
      return;
    }
    if (hasAlternate && alternate.phone && !isValidMobile(alternate.phone)) {
      setErrorMsg(isHi ? "मोबाइल नंबर में ठीक 10 अंक होने चाहिए।" : MOBILE_ERROR_MSG);
      return;
    }

    if (hasAlternate && primary.name.trim().toLowerCase() === alternate.name.trim().toLowerCase()) {
      setErrorMsg("The Alternate Executor must be a distinct individual from the Primary Executor.");
      return;
    }

    const hasSecond = hasAlternate && Boolean(second.name.trim());
    if (hasSecond) {
      const secondName = second.name.trim().toLowerCase();
      if (secondName === primary.name.trim().toLowerCase() || secondName === alternate.name.trim().toLowerCase()) {
        setErrorMsg(
          isHi
            ? "दूसरा वैकल्पिक एग्जीक्यूटर ऊपर चुने गए दोनों व्यक्तियों से अलग होना चाहिए।"
            : "The Second Alternate Executor must be a different person from the Primary and Alternate Executors."
        );
        return;
      }
    }

    onUpdate((prev: WillDraftingState) => ({
      ...prev,
      executorPrimary: primary,
      executorAlternate: hasAlternate ? alternate : { name: "", relationship: "", phone: "", email: "", address: "" },
      executorSecondAlternate: hasSecond ? second : { name: "", relationship: "", phone: "", email: "", address: "" },
    }));

    onNext();
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "1.25rem",
        width: "100%",
      }}
    >
      {/* Header */}
      <div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", marginBottom: "0.35rem" }}>
          <div className="wizard-step-header-meta" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <LanguageToggle size="sm" currentLang={currentLang} onToggle={handleToggleLang} />
            <AudioAssistantButton
              textToSpeak="Who will be the executor of your will? An executor is your trusted manager, like your spouse, brother, or friend, who ensures your instructions are carried out after you. Tap any family member or enter their name."
              label={isHi ? "सुनें 🔊" : "Listen 🔊"}
            />
            <span style={{ fontSize: "0.75rem", color: "var(--color-slate)" }}>
              {isHi ? "कोर्ट प्रोबेट (वसीयत का आधिकारिक अदालती प्रमाणीकरण)" : "Court Probate (Official court certification of your Will)"}
            </span>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "baseline", gap: "0.65rem", flexWrap: "wrap" }}>
          <h2 style={{ fontSize: "1.45rem", fontWeight: 800, color: "var(--color-navy)", margin: 0, letterSpacing: "-0.02em" }}>
            {isHi ? "वसीयत प्रबंधक एवं निष्पादक नियुक्त करें" : "Appoint your Executor (The person responsible for carrying out your Will)"}
          </h2>
        </div>
      </div>

      {errorMsg && (
        <div
          style={{
            padding: "0.6rem 1rem",
            backgroundColor: "rgba(225, 29, 72, 0.08)",
            border: "1px solid #FDA4AF",
            color: "#BE123C",
            borderRadius: "12px",
            fontSize: "0.825rem",
            fontWeight: 600,
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
          }}
        >
          <AlertCircle size={16} />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Single Unified Full-Width Form Container matching Step 2 About You */}
      <form
        onSubmit={handleSubmit}
        className="w-full flex-1 min-h-0 flex flex-col gap-4 overflow-x-hidden"
      >
        <div className="w-full flex-1 min-h-0 overflow-y-auto overflow-x-hidden bg-white rounded-[20px] border border-[#172228]/10 p-4 sm:p-6 lg:px-8 lg:py-6 shadow-sm flex flex-col gap-7">
          {/* Primary Executor Section */}
          <div className="flex flex-col gap-5 w-full min-w-0">
            <div className="flex flex-wrap justify-between items-center gap-3 pb-3 border-b border-[#E5E7EB]">
              <div className="flex items-center gap-2.5">
                <div
                  style={{
                    width: "32px",
                    height: "32px",
                    borderRadius: "8px",
                    backgroundColor: "rgba(198, 83, 120, 0.12)",
                    color: "var(--color-gold)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Award size={18} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: "1.02rem", fontWeight: 700, color: "var(--color-navy)" }}>
                    {isHi ? "प्राथमिक एग्जीक्यूटर (वसीयत लागू कराने वाला मुख्य व्यक्ति)" : "Primary Executor (The person responsible for carrying out your Will)"}
                  </h3>
                  <span style={{ fontSize: "0.75rem", color: "var(--color-slate)" }}>
                    {isHi ? "वसीयत की शर्तों को कानूनी रूप से पूरा करने वाला मुख्य प्रबंधक" : "First in line to administer estate and distribute assets"}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Quick 1-click select chips */}
                {adultFamily.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-bold tracking-[0.12em] uppercase text-[#6B7280] mr-1">
                      Quick Select:
                    </span>
                    {adultFamily.map((f) => {
                      const isSel = primary.name === f.name;
                      return (
                        <button
                          type="button"
                          key={f.id}
                          onClick={() => handleSelectPrimaryFromFamily(f)}
                          style={{
                            padding: "0.22rem 0.6rem",
                            borderRadius: "999px",
                            border: isSel ? "1.5px solid var(--color-gold)" : "1px solid #E5E7EB",
                            backgroundColor: isSel ? "rgba(198, 83, 120, 0.1)" : "rgba(23, 34, 40, 0.03)",
                            cursor: "pointer",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "0.3rem",
                            fontSize: "0.73rem",
                            fontWeight: isSel ? 700 : 500,
                            color: isSel ? "var(--color-gold)" : "var(--color-navy)",
                          }}
                        >
                          <span>{f.name}</span>
                          <span style={{ fontSize: "0.66rem", color: "var(--color-slate)" }}>
                            ({f.relationship})
                          </span>
                          {isSel && <CheckCircle2 size={12} color="var(--color-gold)" />}
                        </button>
                      );
                    })}
                  </div>
                )}

                <span
                  style={{
                    fontSize: "0.7rem",
                    fontWeight: 700,
                    padding: "0.15rem 0.55rem",
                    borderRadius: "999px",
                    backgroundColor: "rgba(124, 148, 115, 0.15)",
                    color: "var(--color-sage)",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.25rem",
                  }}
                >
                  <CheckCircle2 size={11} /> Required
                </span>
              </div>
            </div>

            {/* Primary Executor Fields (2 per row on desktop, 1 on mobile) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6 items-end w-full min-w-0">
              <div className="flex flex-col min-w-0 w-full">
                <label className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#6B7280] mb-1.5 inline-flex items-center">
                  <span>{isHi ? "पूर्ण कानूनी नाम *" : "Full Legal Name *"}</span>
                  <InfoTooltip
                    text="Enter the full legal name of your Primary Executor (as per their PAN/Aadhaar). Under Sections 2(c) and 222 of the Indian Succession Act, 1925, the Executor is the trusted adult (18+) who carries out your Will—collecting assets, paying dues, obtaining probate if required, and transferring wealth to your beneficiaries. Yes, a beneficiary (like your adult spouse or child) can also be your Executor."
                    hindiText="अपने प्राथमिक निष्पादक (Executor) का पूरा कानूनी नाम (पैन/आधार के अनुसार) दर्ज करें। भारतीय उत्तराधिकार अधिनियम, 1925 की धारा 2(c) और 222 के तहत, निष्पादक वह विश्वसनीय वयस्क (18+) व्यक्ति है जो आपकी वसीयत को लागू करता है। हाँ, कोई लाभार्थी (जैसे जीवनसाथी या वयस्क संतान) भी निष्पादक हो सकता है।"
                  />
                </label>
                <input
                  type="text"
                  required
                  value={primary.name}
                  onChange={(e) => patchPrimary({ name: sanitizeNameInput(e.target.value) })}
                  placeholder="e.g., Sunita Sharma"
                  className="w-full bg-transparent border-0 border-b border-[#D1D5DB] focus:border-[#111827] focus:ring-0 px-0 py-2 text-[15px] text-[#111827] placeholder:text-[#9CA3AF] placeholder:font-light outline-none transition-colors rounded-none shadow-none"
                  style={{
                    borderTop: "none",
                    borderLeft: "none",
                    borderRight: "none",
                    borderRadius: 0,
                    paddingLeft: 0,
                    paddingRight: 0,
                    backgroundColor: "transparent",
                  }}
                />
              </div>

              <div className="flex flex-col min-w-0 w-full">
                <label className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#6B7280] mb-1.5 inline-flex items-center">
                  <span>{isHi ? "संबंध *" : "Relationship *"}</span>
                  <InfoTooltip
                    text="Specify how the Primary Executor is related to you (e.g., 'Spouse', 'Son', 'Brother', 'Chartered Accountant', 'Family Lawyer', or 'Trusted Friend')."
                    hindiText="बताएं कि प्राथमिक निष्पादक आपसे कैसे संबंधित हैं (जैसे, 'जीवनसाथी', 'बेटा', 'भाई', 'चार्टर्ड अकाउंटेंट', 'पारिवारिक वकील', या 'विश्वसनीय मित्र')।"
                  />
                </label>
                <input
                  type="text"
                  required
                  value={primary.relationship}
                  onChange={(e) => patchPrimary({ relationship: sanitizeNameInput(e.target.value) })}
                  placeholder="e.g., Spouse / Adult Son"
                  className="w-full bg-transparent border-0 border-b border-[#D1D5DB] focus:border-[#111827] focus:ring-0 px-0 py-2 text-[15px] text-[#111827] placeholder:text-[#9CA3AF] placeholder:font-light outline-none transition-colors rounded-none shadow-none"
                  style={{
                    borderTop: "none",
                    borderLeft: "none",
                    borderRight: "none",
                    borderRadius: 0,
                    paddingLeft: 0,
                    paddingRight: 0,
                    backgroundColor: "transparent",
                  }}
                />
              </div>

              <div className="flex flex-col min-w-0 w-full">
                <label className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#6B7280] mb-1.5 inline-flex items-center">
                  <span>{isHi ? "मोबाइल नंबर" : "Mobile Phone"}</span>
                  <InfoTooltip
                    text="Enter the Primary Executor's 10-digit mobile number so your family and legal authorities can contact them immediately when needed."
                    hindiText="प्राथमिक निष्पादक का 10-अंकों का मोबाइल नंबर दर्ज करें ताकि आवश्यकता पड़ने पर आपका परिवार और कानूनी अधिकारी उनसे तुरंत संपर्क कर सकें।"
                  />
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={10}
                  value={primary.phone || ""}
                  onChange={(e) => patchPrimary({ phone: sanitizeMobileInput(e.target.value) })}
                  placeholder="10-digit mobile number"
                  className="w-full bg-transparent border-0 border-b border-[#D1D5DB] focus:border-[#111827] focus:ring-0 px-0 py-2 text-[15px] text-[#111827] placeholder:text-[#9CA3AF] placeholder:font-light outline-none transition-colors rounded-none shadow-none"
                  style={{
                    borderTop: "none",
                    borderLeft: "none",
                    borderRight: "none",
                    borderRadius: 0,
                    paddingLeft: 0,
                    paddingRight: 0,
                    backgroundColor: "transparent",
                  }}
                />
              </div>

              <div className="flex flex-col min-w-0 w-full">
                <label className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#6B7280] mb-1.5 inline-flex items-center">
                  <span>{isHi ? "ईमेल पता" : "Email Address"}</span>
                  <InfoTooltip
                    text="Enter the Primary Executor's email address for official correspondence and digital vault notifications."
                    hindiText="आधिकारिक पत्राचार और सूचनाओं के लिए प्राथमिक निष्पादक का ईमेल पता दर्ज करें।"
                  />
                </label>
                <input
                  type="email"
                  value={primary.email || ""}
                  onChange={(e) => patchPrimary({ email: normalizeEmail(e.target.value) })}
                  placeholder="executor@example.com"
                  className="w-full bg-transparent border-0 border-b border-[#D1D5DB] focus:border-[#111827] focus:ring-0 px-0 py-2 text-[15px] text-[#111827] placeholder:text-[#9CA3AF] placeholder:font-light outline-none transition-colors rounded-none shadow-none"
                  style={{
                    borderTop: "none",
                    borderLeft: "none",
                    borderRight: "none",
                    borderRadius: 0,
                    paddingLeft: 0,
                    paddingRight: 0,
                    backgroundColor: "transparent",
                  }}
                />
              </div>

              <div className="flex flex-col min-w-0 w-full md:col-span-2">
                <label className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#6B7280] mb-1.5 inline-flex items-center">
                  <span>{isHi ? "आवासीय पता (ऐच्छिक)" : "Residential Address (Optional)"}</span>
                  <InfoTooltip
                    text="Enter the Executor's complete residential address. Courts require the Executor's address when filing for Probate or Letters of Administration."
                    hindiText="निष्पादक का पूरा आवासीय पता दर्ज करें। प्रोबेट या प्रशासन पत्र (Letters of Administration) के लिए आवेदन करते समय न्यायालयों को निष्पादक के पते की आवश्यकता होती है।"
                  />
                </label>
                <input
                  type="text"
                  value={primary.address || ""}
                  onChange={(e) => patchPrimary({ address: e.target.value })}
                  placeholder="e.g., A-402, Green Glen Layout, Bengaluru"
                  className="w-full bg-transparent border-0 border-b border-[#D1D5DB] focus:border-[#111827] focus:ring-0 px-0 py-2 text-[15px] text-[#111827] placeholder:text-[#9CA3AF] placeholder:font-light outline-none transition-colors rounded-none shadow-none"
                  style={{
                    borderTop: "none",
                    borderLeft: "none",
                    borderRight: "none",
                    borderRadius: 0,
                    paddingLeft: 0,
                    paddingRight: 0,
                    backgroundColor: "transparent",
                  }}
                />
              </div>
            </div>
          </div>

          {/* Alternate / Backup Executor Section */}
          <div className="flex flex-col gap-5 w-full min-w-0 pt-2 border-t border-[#E5E7EB]">
            <div className="flex flex-wrap justify-between items-center gap-3">
              <div className="flex items-center gap-2.5">
                <div
                  style={{
                    width: "32px",
                    height: "32px",
                    borderRadius: "8px",
                    backgroundColor: "rgba(59, 81, 115, 0.1)",
                    color: "var(--color-slate)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <UserCheck size={18} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: "1.02rem", fontWeight: 700, color: "var(--color-navy)", display: "inline-flex", alignItems: "center" }}>
                    <span>{isHi ? "वैकल्पिक एग्जीक्यूटर (मुख्य प्रबंधक के असमर्थ होने पर बैकअप)" : "Alternate / Backup Executor (Steps in if primary executor is unable to act)"}</span>
                    <InfoTooltip
                      text="Strongly Recommended: Switch ON to name a substitute Executor who will automatically step in if your Primary Executor passes away before you, moves abroad, or is unable/unwilling to act."
                      hindiText="अत्यंत अनुशंसित: एक वैकल्पिक निष्पादक नियुक्त करने के लिए इसे चालू (ON) करें, जो प्राथमिक निष्पादक के असमर्थ या अनुपलब्ध होने की स्थिति में स्वतः कार्यभार संभाल लेगा।"
                    />
                  </h3>
                  <span style={{ fontSize: "0.75rem", color: "var(--color-slate)", display: "block" }}>
                    {isHi ? "यदि प्राथमिक एग्जीक्यूटर पहले गुजर जाएं या कार्यभार न संभाल पाएं" : "Guarantees continuous estate management without court delay"}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {hasAlternate && adultFamily.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-bold tracking-[0.12em] uppercase text-[#6B7280] mr-1">
                      Quick Select:
                    </span>
                    {adultFamily
                      .filter((f) => f.name !== primary.name)
                      .map((f) => {
                        const isSel = alternate.name === f.name;
                        return (
                          <button
                            type="button"
                            key={f.id}
                            onClick={() => handleSelectAlternateFromFamily(f)}
                            style={{
                              padding: "0.22rem 0.6rem",
                              borderRadius: "999px",
                              border: isSel ? "1.5px solid var(--color-gold)" : "1px solid #E5E7EB",
                              backgroundColor: isSel ? "rgba(198, 83, 120, 0.1)" : "rgba(23, 34, 40, 0.03)",
                              cursor: "pointer",
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "0.3rem",
                              fontSize: "0.73rem",
                              fontWeight: isSel ? 700 : 500,
                              color: isSel ? "var(--color-gold)" : "var(--color-navy)",
                            }}
                          >
                            <span>{f.name}</span>
                            <span style={{ fontSize: "0.66rem", color: "var(--color-slate)" }}>
                              ({f.relationship})
                            </span>
                            {isSel && <CheckCircle2 size={12} color="var(--color-gold)" />}
                          </button>
                        );
                      })}
                  </div>
                )}

                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <span style={{ fontSize: "0.75rem", fontWeight: 600, color: hasAlternate ? "var(--color-navy)" : "var(--color-slate)" }}>
                    {hasAlternate ? "Enabled" : "Disabled"}
                  </span>
                  <AppleSwitch checked={hasAlternate} onChange={handleToggleAlternate} />
                </div>
              </div>
            </div>

            {!hasAlternate ? (
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "1rem",
                  padding: "1rem 1.25rem",
                  backgroundColor: "#FAFAFA",
                  borderRadius: "14px",
                  border: "1.5px dashed rgba(27, 42, 74, 0.12)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                  <div
                    style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "50%",
                      backgroundColor: "rgba(198, 83, 120, 0.12)",
                      color: "var(--color-gold)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <Plus size={18} />
                  </div>
                  <div>
                    <h4 style={{ margin: 0, fontSize: "0.9rem", fontWeight: 700, color: "var(--color-navy)" }}>
                      No Alternate Executor Appointed
                    </h4>
                    <p style={{ margin: "0.15rem 0 0", fontSize: "0.76rem", color: "var(--color-slate)" }}>
                      An alternate prevents court administration delay if your primary executor predeceases or cannot serve.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleAlternate(true)}
                  style={{
                    padding: "0.45rem 1rem",
                    borderRadius: "999px",
                    border: "1.5px solid var(--color-navy)",
                    backgroundColor: "#FFFFFF",
                    color: "var(--color-navy)",
                    fontSize: "0.78rem",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  + Add Backup Executor
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6 items-end w-full min-w-0">
                <div className="flex flex-col min-w-0 w-full">
                  <label className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#6B7280] mb-1.5 inline-flex items-center">
                    <span>{isHi ? "पूर्ण कानूनी नाम *" : "Full Legal Name *"}</span>
                    <InfoTooltip
                      text="Enter the full legal name of your Backup Executor. This must be a different adult from your Primary Executor."
                      hindiText="अपने वैकल्पिक (Backup) निष्पादक का पूरा कानूनी नाम दर्ज करें। यह आपके प्राथमिक निष्पादक से भिन्न वयस्क व्यक्ति होना चाहिए।"
                    />
                  </label>
                  <input
                    type="text"
                    required={hasAlternate}
                    value={alternate.name}
                    onChange={(e) => patchAlternate({ name: sanitizeNameInput(e.target.value) })}
                    placeholder="e.g., Rajesh Sharma"
                    className="w-full bg-transparent border-0 border-b border-[#D1D5DB] focus:border-[#111827] focus:ring-0 px-0 py-2 text-[15px] text-[#111827] placeholder:text-[#9CA3AF] placeholder:font-light outline-none transition-colors rounded-none shadow-none"
                    style={{
                      borderTop: "none",
                      borderLeft: "none",
                      borderRight: "none",
                      borderRadius: 0,
                      paddingLeft: 0,
                      paddingRight: 0,
                      backgroundColor: "transparent",
                    }}
                  />
                </div>

                <div className="flex flex-col min-w-0 w-full">
                  <label className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#6B7280] mb-1.5 inline-flex items-center">
                    <span>{isHi ? "संबंध *" : "Relationship *"}</span>
                    <InfoTooltip
                      text="Specify your relationship with the Backup Executor (e.g., 'Brother', 'Sister', 'Family Friend')."
                      hindiText="वैकल्पिक निष्पादक के साथ अपना संबंध लिखें (जैसे, 'भाई', 'बहन', 'पारिवारिक मित्र')।"
                    />
                  </label>
                  <input
                    type="text"
                    required={hasAlternate}
                    value={alternate.relationship}
                    onChange={(e) => patchAlternate({ relationship: sanitizeNameInput(e.target.value) })}
                    placeholder="e.g., Brother / Friend"
                    className="w-full bg-transparent border-0 border-b border-[#D1D5DB] focus:border-[#111827] focus:ring-0 px-0 py-2 text-[15px] text-[#111827] placeholder:text-[#9CA3AF] placeholder:font-light outline-none transition-colors rounded-none shadow-none"
                    style={{
                      borderTop: "none",
                      borderLeft: "none",
                      borderRight: "none",
                      borderRadius: 0,
                      paddingLeft: 0,
                      paddingRight: 0,
                      backgroundColor: "transparent",
                    }}
                  />
                </div>

                <div className="flex flex-col min-w-0 w-full">
                  <label className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#6B7280] mb-1.5 inline-flex items-center">
                    <span>{isHi ? "मोबाइल नंबर" : "Mobile Phone"}</span>
                    <InfoTooltip
                      text="Provide the 10-digit mobile number of your Backup Executor so they can be contacted if called upon to act."
                      hindiText="अपने वैकल्पिक निष्पादक का 10-अंकों का मोबाइल नंबर दर्ज करें ताकि आवश्यकता पड़ने पर उनसे संपर्क किया जा सके।"
                    />
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={10}
                    value={alternate.phone || ""}
                    onChange={(e) => patchAlternate({ phone: sanitizeMobileInput(e.target.value) })}
                    placeholder="10-digit mobile number"
                    className="w-full bg-transparent border-0 border-b border-[#D1D5DB] focus:border-[#111827] focus:ring-0 px-0 py-2 text-[15px] text-[#111827] placeholder:text-[#9CA3AF] placeholder:font-light outline-none transition-colors rounded-none shadow-none"
                    style={{
                      borderTop: "none",
                      borderLeft: "none",
                      borderRight: "none",
                      borderRadius: 0,
                      paddingLeft: 0,
                      paddingRight: 0,
                      backgroundColor: "transparent",
                    }}
                  />
                </div>

                <div className="flex flex-col min-w-0 w-full">
                  <label className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#6B7280] mb-1.5 inline-flex items-center">
                    <span>{isHi ? "ईमेल पता" : "Email Address"}</span>
                    <InfoTooltip
                      text="Provide the email address of your Backup Executor for official notifications."
                      hindiText="आधिकारिक सूचनाओं के लिए वैकल्पिक निष्पादक का ईमेल पता दर्ज करें।"
                    />
                  </label>
                  <input
                    type="email"
                    value={alternate.email || ""}
                    onChange={(e) => patchAlternate({ email: normalizeEmail(e.target.value) })}
                    placeholder="alternate@example.com"
                    className="w-full bg-transparent border-0 border-b border-[#D1D5DB] focus:border-[#111827] focus:ring-0 px-0 py-2 text-[15px] text-[#111827] placeholder:text-[#9CA3AF] placeholder:font-light outline-none transition-colors rounded-none shadow-none"
                    style={{
                      borderTop: "none",
                      borderLeft: "none",
                      borderRight: "none",
                      borderRadius: 0,
                      paddingLeft: 0,
                      paddingRight: 0,
                      backgroundColor: "transparent",
                    }}
                  />
                </div>

                <div className="flex flex-col min-w-0 w-full md:col-span-2">
                  <label className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#6B7280] mb-1.5 inline-flex items-center">
                    <span>{isHi ? "आवासीय पता (ऐच्छिक)" : "Residential Address (Optional)"}</span>
                    <InfoTooltip
                      text="Provide the residential address of your Backup Executor for court probate verification."
                      hindiText="न्यायालय प्रोबेट सत्यापन के लिए वैकल्पिक निष्पादक का आवासीय पता दर्ज करें।"
                    />
                  </label>
                  <input
                    type="text"
                    value={alternate.address || ""}
                    onChange={(e) => patchAlternate({ address: e.target.value })}
                    placeholder="e.g., Delhi, NCR"
                    className="w-full bg-transparent border-0 border-b border-[#D1D5DB] focus:border-[#111827] focus:ring-0 px-0 py-2 text-[15px] text-[#111827] placeholder:text-[#9CA3AF] placeholder:font-light outline-none transition-colors rounded-none shadow-none"
                    style={{
                      borderTop: "none",
                      borderLeft: "none",
                      borderRight: "none",
                      borderRadius: 0,
                      paddingLeft: 0,
                      paddingRight: 0,
                      backgroundColor: "transparent",
                    }}
                  />
                </div>

                {/* Optional third in line */}
                <div className="md:col-span-2 w-full min-w-0" style={{ borderTop: "1px dashed #D1D5DB", paddingTop: "1.1rem" }}>
                  <div className="flex flex-wrap items-center justify-between gap-2" style={{ marginBottom: "0.9rem" }}>
                    <div>
                      <div style={{ fontSize: "0.9rem", fontWeight: 700, color: "var(--color-navy)" }} className="inline-flex items-center">
                        <span>{isHi ? "दूसरा वैकल्पिक एग्जीक्यूटर (ऐच्छिक)" : "Second Alternate Executor (Optional)"}</span>
                        <InfoTooltip
                          text="Optional third person in the order. They act only if both your Primary Executor and your Alternate Executor are unable or unwilling to act. Leave blank if you do not need one."
                          hindiText="क्रम में तीसरा व्यक्ति (ऐच्छिक)। ये तभी कार्य करेंगे जब आपके प्राथमिक और वैकल्पिक, दोनों एग्जीक्यूटर कार्य करने में असमर्थ या अनिच्छुक हों। आवश्यकता न हो तो खाली छोड़ दें।"
                        />
                      </div>
                      <span style={{ fontSize: "0.75rem", color: "var(--color-slate)", display: "block" }}>
                        {isHi
                          ? "तभी कार्य करेंगे जब ऊपर के दोनों व्यक्ति कार्य न कर सकें।"
                          : "Acts only if both people above cannot. Leave blank if not needed."}
                      </span>
                    </div>
                    {adultFamily.filter((f) => f.name !== primary.name && f.name !== alternate.name).length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] font-bold tracking-[0.12em] uppercase text-[#6B7280] mr-1">Quick Select:</span>
                        {adultFamily
                          .filter((f) => f.name !== primary.name && f.name !== alternate.name)
                          .map((f) => {
                            const isSel = second.name === f.name;
                            return (
                              <button
                                type="button"
                                key={f.id}
                                onClick={() => handleSelectSecondFromFamily(f)}
                                style={{
                                  padding: "0.22rem 0.6rem",
                                  borderRadius: "999px",
                                  border: isSel ? "1.5px solid var(--color-gold)" : "1px solid #E5E7EB",
                                  backgroundColor: isSel ? "rgba(198, 83, 120, 0.1)" : "rgba(23, 34, 40, 0.03)",
                                  cursor: "pointer",
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "0.3rem",
                                  fontSize: "0.73rem",
                                  fontWeight: isSel ? 700 : 500,
                                  color: isSel ? "var(--color-gold)" : "var(--color-navy)",
                                }}
                              >
                                <span>{f.name}</span>
                                <span style={{ fontSize: "0.66rem", color: "var(--color-slate)" }}>({f.relationship})</span>
                                {isSel && <CheckCircle2 size={12} color="var(--color-gold)" />}
                              </button>
                            );
                          })}
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6 items-end w-full min-w-0">
                    <div className="flex flex-col min-w-0 w-full">
                      <label htmlFor="exec-second-name" className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#6B7280] mb-1.5 inline-flex items-center">
                        {isHi ? "पूर्ण कानूनी नाम" : "Full Legal Name"}
                      </label>
                      <input
                        id="exec-second-name"
                        type="text"
                        value={second.name}
                        onChange={(e) => patchSecond({ name: sanitizeNameInput(e.target.value) })}
                        placeholder="e.g., Anita Sharma"
                        className="w-full bg-transparent border-0 border-b border-[#D1D5DB] focus:border-[#111827] focus:ring-0 px-0 py-2 text-[15px] text-[#111827] placeholder:text-[#9CA3AF] placeholder:font-light outline-none transition-colors rounded-none shadow-none"
                        style={{
                          borderTop: "none",
                          borderLeft: "none",
                          borderRight: "none",
                          borderRadius: 0,
                          paddingLeft: 0,
                          paddingRight: 0,
                          backgroundColor: "transparent",
                        }}
                      />
                    </div>
                    <div className="flex flex-col min-w-0 w-full">
                      <label htmlFor="exec-second-relationship" className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#6B7280] mb-1.5 inline-flex items-center">
                        {isHi ? "संबंध" : "Relationship"}
                      </label>
                      <input
                        id="exec-second-relationship"
                        type="text"
                        value={second.relationship}
                        onChange={(e) => patchSecond({ relationship: sanitizeNameInput(e.target.value) })}
                        placeholder="e.g., Daughter"
                        className="w-full bg-transparent border-0 border-b border-[#D1D5DB] focus:border-[#111827] focus:ring-0 px-0 py-2 text-[15px] text-[#111827] placeholder:text-[#9CA3AF] placeholder:font-light outline-none transition-colors rounded-none shadow-none"
                        style={{
                          borderTop: "none",
                          borderLeft: "none",
                          borderRight: "none",
                          borderRadius: 0,
                          paddingLeft: 0,
                          paddingRight: 0,
                          backgroundColor: "transparent",
                        }}
                      />
                    </div>
                    <div className="flex flex-col min-w-0 w-full md:col-span-2">
                      <label htmlFor="exec-second-address" className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#6B7280] mb-1.5 inline-flex items-center">
                        {isHi ? "आवासीय पता (ऐच्छिक)" : "Residential Address (Optional)"}
                      </label>
                      <input
                        id="exec-second-address"
                        type="text"
                        value={second.address || ""}
                        onChange={(e) => patchSecond({ address: e.target.value })}
                        placeholder="e.g., Delhi, NCR"
                        className="w-full bg-transparent border-0 border-b border-[#D1D5DB] focus:border-[#111827] focus:ring-0 px-0 py-2 text-[15px] text-[#111827] placeholder:text-[#9CA3AF] placeholder:font-light outline-none transition-colors rounded-none shadow-none"
                        style={{
                          borderTop: "none",
                          borderLeft: "none",
                          borderRight: "none",
                          borderRadius: 0,
                          paddingLeft: 0,
                          paddingRight: 0,
                          backgroundColor: "transparent",
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Wizard Button Footer */}
      <WizardButton onBack={onBack} isSubmit={true} />
      </form>
    </div>
  );
}
