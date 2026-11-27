import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { mediaUrl } from '../../utils/media';

const BUDGET_OPTIONS = [
  'Dưới 1 triệu',
  '1 – 3 triệu',
  '3 – 10 triệu',
  'Hợp đồng định kỳ',
];

const CONTRACT_TYPES = [
  'Hợp đồng hoa định kỳ',
  'Hoa sự kiện & tiệc cưới',
  'Đặt hoa thiết kế riêng',
  'Quà tặng đối tác VIP (VAT)',
  'Workshop cắm hoa nghệ thuật',
];

export const ContractFormSection: React.FC = () => {
  const { showToast } = useApp();
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [contractType, setContractType] = useState(CONTRACT_TYPES[0]);
  const [budget, setBudget] = useState('1 – 3 triệu');
  const [notes, setNotes] = useState('');

  const [submittedInfo, setSubmittedInfo] = useState<{
    name: string;
    phone: string;
    type: string;
    budget: string;
    refCode: string;
  } | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const SLOW_RATE = 0.45;
    const applySlowSpeed = () => {
      video.defaultPlaybackRate = SLOW_RATE;
      video.playbackRate = SLOW_RATE;
    };

    applySlowSpeed();
    video.addEventListener('loadedmetadata', applySlowSpeed);
    video.addEventListener('canplay', applySlowSpeed);
    video.addEventListener('play', applySlowSpeed);

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      video.pause();
    } else {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {});
      }
    }

    return () => {
      video.removeEventListener('loadedmetadata', applySlowSpeed);
      video.removeEventListener('canplay', applySlowSpeed);
      video.removeEventListener('play', applySlowSpeed);
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanPhone = phone.trim();

    if (!cleanName || !cleanPhone) {
      showToast('🌸 Vui lòng nhập Họ tên và Số điện thoại để Flower Box liên hệ nhé!');
      return;
    }

    const refCode = 'FB-' + String(Math.floor(1000 + Math.random() * 9000));
    setSubmittedInfo({
      name: cleanName,
      phone: cleanPhone,
      type: contractType,
      budget,
      refCode,
    });
    showToast(`✨ Đã gửi yêu cầu (${refCode})! Chuyên viên Flower Box sẽ liên hệ trong 15 phút.`);
  };

  const resetForm = () => {
    setName('');
    setPhone('');
    setEmail('');
    setContractType(CONTRACT_TYPES[0]);
    setBudget('1 – 3 triệu');
    setNotes('');
    setSubmittedInfo(null);
  };

  return (
    <section
      id="contract-form"
      className="contract-video-section py-24 sm:py-28 lg:py-32 px-4 sm:px-8 scroll-mt-24"
      aria-label="Biểu mẫu liên hệ và hợp đồng hoa"
    >
      {/* Slowed-Down Looping Video Background */}
      <video
        ref={videoRef}
        id="contract-bg-video"
        className="contract-bg-video"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
      >
        <source src={mediaUrl('/video/contract-form-background.mp4')} type="video/mp4" />
      </video>

      {/* Soft Atmospheric Porcelain Veil */}
      <div className="contract-video-veil" aria-hidden="true" />

      {/* Centered Delicate Contract Form with Textured Flower Border */}
      <div className="relative z-10 w-full max-w-[1560px] mx-auto flex items-center justify-center">
        <div className="contract-form-shell">
          {/* LEFT SIDE: TEXTURED BOTANICAL FLOWER BORDER */}
          <aside className="flower-textured-border select-none" aria-hidden="true">
            <svg
              className="flower-border-svg"
              viewBox="0 0 180 760"
              preserveAspectRatio="xMidYMid slice"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <filter id="botanical-paper-grain" x="-5%" y="-5%" width="110%" height="110%">
                  <feTurbulence
                    type="fractalNoise"
                    baseFrequency="0.85"
                    numOctaves="3"
                    seed="14"
                    result="noise"
                  />
                  <feColorMatrix
                    type="matrix"
                    values="0 0 0 0 0.42 0 0 0 0 0.36 0 0 0 0 0.30 0 0 0 0.14 0"
                    in="noise"
                    result="tintedNoise"
                  />
                  <feBlend mode="multiply" in="SourceGraphic" in2="tintedNoise" />
                </filter>

                <filter id="petal-relief" x="-15%" y="-15%" width="130%" height="130%">
                  <feDropShadow
                    dx="1.5"
                    dy="3"
                    stdDeviation="2.8"
                    floodColor="#4A3933"
                    floodOpacity="0.16"
                  />
                </filter>

                <radialGradient id="peony-blush-outer" cx="40%" cy="35%" r="65%">
                  <stop offset="0%" stopColor="#FFF5F7" />
                  <stop offset="55%" stopColor="#F6CFD8" />
                  <stop offset="100%" stopColor="#DF9EB0" />
                </radialGradient>

                <radialGradient id="peony-blush-inner" cx="45%" cy="40%" r="60%">
                  <stop offset="0%" stopColor="#FFF9FA" />
                  <stop offset="60%" stopColor="#F3C1CE" />
                  <stop offset="100%" stopColor="#D48A9E" />
                </radialGradient>

                <radialGradient id="ranunculus-cream" cx="42%" cy="38%" r="65%">
                  <stop offset="0%" stopColor="#FFFEFA" />
                  <stop offset="65%" stopColor="#F5EFE3" />
                  <stop offset="100%" stopColor="#D8CEBC" />
                </radialGradient>

                <radialGradient id="delphinium-lilac" cx="35%" cy="35%" r="70%">
                  <stop offset="0%" stopColor="#F5F0FF" />
                  <stop offset="58%" stopColor="#CFC0EC" />
                  <stop offset="100%" stopColor="#9A85C9" />
                </radialGradient>

                <linearGradient id="eucalyptus-sage" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#B1C5B7" />
                  <stop offset="55%" stopColor="#7F9B88" />
                  <stop offset="100%" stopColor="#536E5E" />
                </linearGradient>

                <linearGradient id="eucalyptus-deep" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#8AA594" />
                  <stop offset="100%" stopColor="#365545" />
                </linearGradient>

                <linearGradient id="gold-stem" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#D5B278" stopOpacity="0.85" />
                  <stop offset="50%" stopColor="#B78F52" stopOpacity="0.72" />
                  <stop offset="100%" stopColor="#C59D5F" stopOpacity="0.85" />
                </linearGradient>
              </defs>

              <rect width="180" height="760" fill="transparent" filter="url(#botanical-paper-grain)" />

              {/* Gold Botanical Filigree Vines */}
              <g fill="none" stroke="url(#gold-stem)" strokeLinecap="round">
                <path
                  d="M 38,-10 C 78,80 28,175 68,265 C 108,355 34,455 76,555 C 110,635 45,700 62,770"
                  strokeWidth="1.4"
                  opacity="0.65"
                />
                <path
                  d="M 118,-10 C 86,95 142,205 94,325 C 52,430 132,535 98,645 C 82,700 124,735 112,770"
                  strokeWidth="1"
                  strokeDasharray="3 4"
                  opacity="0.5"
                />
              </g>

              {/* Eucalyptus Foliage */}
              <g filter="url(#petal-relief)" opacity="0.92">
                <path
                  d="M 24,18 C 52,58 95,108 134,158"
                  fill="none"
                  stroke="#5D7867"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                <ellipse cx="42" cy="48" rx="19" ry="12" transform="rotate(-28 42 48)" fill="url(#eucalyptus-sage)" />
                <ellipse cx="76" cy="40" rx="17" ry="11" transform="rotate(24 76 40)" fill="url(#eucalyptus-deep)" />
                <ellipse cx="108" cy="84" rx="20" ry="12.5" transform="rotate(-18 108 84)" fill="url(#eucalyptus-sage)" />
                <ellipse cx="136" cy="116" rx="16" ry="10.5" transform="rotate(30 136 116)" fill="url(#eucalyptus-deep)" />
                <ellipse cx="26" cy="126" rx="18" ry="11" transform="rotate(-38 26 126)" fill="url(#eucalyptus-sage)" />

                <path
                  d="M 146,238 C 110,285 68,320 26,374"
                  fill="none"
                  stroke="#5D7867"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
                <ellipse cx="130" cy="256" rx="17" ry="10.5" transform="rotate(-32 130 256)" fill="url(#eucalyptus-sage)" />
                <ellipse cx="108" cy="296" rx="19" ry="11.5" transform="rotate(20 108 296)" fill="url(#eucalyptus-deep)" />
                <ellipse cx="48" cy="336" rx="18" ry="11" transform="rotate(-24 48 336)" fill="url(#eucalyptus-sage)" />
                <ellipse cx="32" cy="382" rx="16" ry="10" transform="rotate(34 32 382)" fill="url(#eucalyptus-deep)" />

                <path
                  d="M 20,446 C 64,492 114,522 152,576"
                  fill="none"
                  stroke="#5D7867"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                />
                <ellipse cx="40" cy="472" rx="18" ry="11" transform="rotate(-22 40 472)" fill="url(#eucalyptus-sage)" />
                <ellipse cx="86" cy="492" rx="20" ry="12" transform="rotate(28 86 492)" fill="url(#eucalyptus-deep)" />
                <ellipse cx="132" cy="532" rx="18" ry="11" transform="rotate(-15 132 532)" fill="url(#eucalyptus-sage)" />
                <ellipse cx="144" cy="586" rx="16" ry="10" transform="rotate(35 144 586)" fill="url(#eucalyptus-deep)" />

                <path
                  d="M 148,645 C 102,684 62,712 18,748"
                  fill="none"
                  stroke="#5D7867"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                <ellipse cx="134" cy="664" rx="20" ry="12" transform="rotate(-26 134 664)" fill="url(#eucalyptus-sage)" />
                <ellipse cx="104" cy="706" rx="19" ry="11.5" transform="rotate(24 104 706)" fill="url(#eucalyptus-deep)" />
                <ellipse cx="52" cy="726" rx="18" ry="11" transform="rotate(-18 52 726)" fill="url(#eucalyptus-sage)" />
              </g>

              {/* Lavender Delphinium Sprigs */}
              <g filter="url(#petal-relief)">
                <path
                  d="M 134,198 Q 112,155 128,108 Q 138,76 122,42"
                  fill="none"
                  stroke="#6E8475"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
                <g transform="translate(122,52)">
                  <circle cx="-6" cy="-4" r="7" fill="url(#delphinium-lilac)" />
                  <circle cx="6" cy="-2" r="6.5" fill="url(#delphinium-lilac)" />
                  <circle cx="0" cy="6" r="7" fill="url(#delphinium-lilac)" />
                  <circle cx="0" cy="0" r="2.6" fill="#FFFDF8" />
                </g>
                <g transform="translate(132,88)">
                  <circle cx="-7" cy="-5" r="8" fill="url(#delphinium-lilac)" />
                  <circle cx="7" cy="-4" r="7.5" fill="url(#delphinium-lilac)" />
                  <circle cx="-4" cy="7" r="7.5" fill="url(#delphinium-lilac)" />
                  <circle cx="6" cy="6" r="7" fill="url(#delphinium-lilac)" />
                  <circle cx="0" cy="1" r="3" fill="#FFFBF0" />
                </g>
                <g transform="translate(118,132)">
                  <circle cx="-8" cy="-5" r="8.5" fill="url(#delphinium-lilac)" />
                  <circle cx="8" cy="-5" r="8" fill="url(#delphinium-lilac)" />
                  <circle cx="-5" cy="7" r="8" fill="url(#delphinium-lilac)" />
                  <circle cx="6" cy="7" r="8" fill="url(#delphinium-lilac)" />
                  <circle cx="0" cy="1" r="3.2" fill="#FFFBF0" />
                </g>
                <g transform="translate(126,174)">
                  <circle cx="-7" cy="-4" r="7.5" fill="url(#delphinium-lilac)" />
                  <circle cx="7" cy="-3" r="7" fill="url(#delphinium-lilac)" />
                  <circle cx="0" cy="7" r="7.5" fill="url(#delphinium-lilac)" />
                  <circle cx="0" cy="1" r="2.6" fill="#FFFBF0" />
                </g>

                <path
                  d="M 46,435 Q 72,390 54,344"
                  fill="none"
                  stroke="#6E8475"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                />
                <g transform="translate(56,356)">
                  <circle cx="-7" cy="-4" r="7.5" fill="url(#delphinium-lilac)" />
                  <circle cx="7" cy="-3" r="7" fill="url(#delphinium-lilac)" />
                  <circle cx="0" cy="7" r="7.5" fill="url(#delphinium-lilac)" />
                  <circle cx="0" cy="1" r="2.8" fill="#FFFBF0" />
                </g>
                <g transform="translate(64,398)">
                  <circle cx="-8" cy="-5" r="8.5" fill="url(#delphinium-lilac)" />
                  <circle cx="8" cy="-4" r="8" fill="url(#delphinium-lilac)" />
                  <circle cx="-5" cy="7" r="8" fill="url(#delphinium-lilac)" />
                  <circle cx="6" cy="7" r="7.5" fill="url(#delphinium-lilac)" />
                  <circle cx="0" cy="1" r="3" fill="#FFFBF0" />
                </g>
              </g>

              {/* Blush Peony 1 */}
              <g transform="translate(58,158)" filter="url(#petal-relief)">
                <ellipse cx="-26" cy="-14" rx="26" ry="22" transform="rotate(-24 -26 -14)" fill="url(#peony-blush-outer)" />
                <ellipse cx="22" cy="-18" rx="25" ry="21" transform="rotate(28 22 -18)" fill="url(#peony-blush-outer)" />
                <ellipse cx="28" cy="16" rx="26" ry="21" transform="rotate(-14 28 16)" fill="url(#peony-blush-outer)" />
                <ellipse cx="-18" cy="24" rx="26" ry="22" transform="rotate(20 -18 24)" fill="url(#peony-blush-outer)" />
                <ellipse cx="0" cy="-28" rx="24" ry="20" fill="url(#peony-blush-outer)" />
                <ellipse cx="-14" cy="-8" rx="20" ry="17" transform="rotate(-18 -14 -8)" fill="url(#peony-blush-inner)" stroke="#FFF8FA" strokeWidth="0.8" />
                <ellipse cx="14" cy="-8" rx="20" ry="17" transform="rotate(22 14 -8)" fill="url(#peony-blush-inner)" stroke="#FFF8FA" strokeWidth="0.8" />
                <ellipse cx="10" cy="14" rx="20" ry="17" transform="rotate(-10 10 14)" fill="url(#peony-blush-inner)" stroke="#FFF8FA" strokeWidth="0.8" />
                <ellipse cx="-12" cy="12" rx="19" ry="16" transform="rotate(15 -12 12)" fill="url(#peony-blush-inner)" stroke="#FFF8FA" strokeWidth="0.8" />
                <circle cx="0" cy="0" r="14" fill="#FBE5EC" stroke="#FFF9FB" strokeWidth="1" />
                <path d="M -8,-3 Q 0,-11 8,-2 Q 10,8 0,9 Q -10,7 -8,-3 Z" fill="#F2B8C7" opacity="0.85" />
                <circle cx="0" cy="1" r="5" fill="#E6C37B" opacity="0.85" />
                <circle cx="-2" cy="-1" r="1.5" fill="#FFFDF5" />
                <circle cx="2.5" cy="2" r="1.3" fill="#FFFDF5" />
              </g>

              {/* Blush Peony 2 */}
              <g transform="translate(106,594) scale(0.96)" filter="url(#petal-relief)">
                <ellipse cx="-26" cy="-14" rx="26" ry="22" transform="rotate(-20 -26 -14)" fill="url(#peony-blush-outer)" />
                <ellipse cx="22" cy="-18" rx="25" ry="21" transform="rotate(30 22 -18)" fill="url(#peony-blush-outer)" />
                <ellipse cx="28" cy="16" rx="26" ry="21" transform="rotate(-16 28 16)" fill="url(#peony-blush-outer)" />
                <ellipse cx="-18" cy="24" rx="26" ry="22" transform="rotate(18 -18 24)" fill="url(#peony-blush-outer)" />
                <ellipse cx="2" cy="-27" rx="24" ry="20" fill="url(#peony-blush-outer)" />
                <ellipse cx="-14" cy="-8" rx="20" ry="17" transform="rotate(-16 -14 -8)" fill="url(#peony-blush-inner)" stroke="#FFF8FA" strokeWidth="0.8" />
                <ellipse cx="14" cy="-8" rx="20" ry="17" transform="rotate(20 14 -8)" fill="url(#peony-blush-inner)" stroke="#FFF8FA" strokeWidth="0.8" />
                <ellipse cx="10" cy="14" rx="20" ry="17" transform="rotate(-12 10 14)" fill="url(#peony-blush-inner)" stroke="#FFF8FA" strokeWidth="0.8" />
                <ellipse cx="-12" cy="12" rx="19" ry="16" transform="rotate(14 -12 12)" fill="url(#peony-blush-inner)" stroke="#FFF8FA" strokeWidth="0.8" />
                <circle cx="0" cy="0" r="13.5" fill="#FCE8EE" stroke="#FFF9FB" strokeWidth="1" />
                <path d="M -7,-3 Q 0,-10 7,-2 Q 9,7 0,8 Q -9,6 -7,-3 Z" fill="#F0B3C3" opacity="0.85" />
                <circle cx="0" cy="1" r="4.8" fill="#E6C37B" opacity="0.88" />
              </g>

              {/* Cream Ranunculus */}
              <g transform="translate(116,322)" filter="url(#petal-relief)">
                <circle cx="0" cy="0" r="24" fill="url(#ranunculus-cream)" stroke="#E3D7C4" strokeWidth="0.9" />
                <circle cx="0" cy="0" r="19" fill="#FBF8F1" stroke="#DFD2BE" strokeWidth="0.85" />
                <circle cx="0.5" cy="-0.5" r="14.5" fill="#F5EEE1" stroke="#D8C9B2" strokeWidth="0.85" />
                <circle cx="-0.5" cy="0.5" r="10" fill="#FCF9F2" stroke="#D5C6AE" strokeWidth="0.8" />
                <circle cx="0" cy="0" r="6" fill="#E6DFC9" stroke="#C5B99E" strokeWidth="0.75" />
                <circle cx="0" cy="0" r="2.8" fill="#95AA91" />
              </g>

              <g transform="translate(52,512) scale(0.88)" filter="url(#petal-relief)">
                <circle cx="0" cy="0" r="24" fill="url(#ranunculus-cream)" stroke="#E3D7C4" strokeWidth="0.9" />
                <circle cx="0" cy="0" r="19" fill="#FBF8F1" stroke="#DFD2BE" strokeWidth="0.85" />
                <circle cx="0.5" cy="-0.5" r="14.5" fill="#F5EEE1" stroke="#D8C9B2" strokeWidth="0.85" />
                <circle cx="-0.5" cy="0.5" r="10" fill="#FCF9F2" stroke="#D5C6AE" strokeWidth="0.8" />
                <circle cx="0" cy="0" r="6" fill="#E6DFC9" stroke="#C5B99E" strokeWidth="0.75" />
                <circle cx="0" cy="0" r="2.8" fill="#95AA91" />
              </g>

              <g transform="translate(54,250) scale(0.68)" filter="url(#petal-relief)">
                <circle cx="0" cy="0" r="22" fill="url(#ranunculus-cream)" stroke="#E3D7C4" strokeWidth="0.9" />
                <circle cx="0" cy="0" r="16" fill="#FBF8F1" stroke="#DFD2BE" strokeWidth="0.85" />
                <circle cx="0" cy="0" r="10.5" fill="#F2E9DB" stroke="#D8C9B2" strokeWidth="0.8" />
                <circle cx="0" cy="0" r="5" fill="#99AE95" />
              </g>

              <g transform="translate(46,678) scale(0.76)" filter="url(#petal-relief)">
                <ellipse cx="-14" cy="-8" rx="18" ry="15" transform="rotate(-20 -14 -8)" fill="url(#peony-blush-outer)" />
                <ellipse cx="14" cy="-8" rx="17" ry="14" transform="rotate(24 14 -8)" fill="url(#peony-blush-outer)" />
                <ellipse cx="0" cy="12" rx="18" ry="15" fill="url(#peony-blush-inner)" />
                <circle cx="0" cy="0" r="10" fill="#FBE6EC" stroke="#FFF9FB" strokeWidth="0.9" />
                <circle cx="0" cy="0" r="3.8" fill="#E6C37B" />
              </g>

              <g fill="#C59D5F" opacity="0.62">
                <circle cx="94" cy="212" r="2.1" />
                <circle cx="144" cy="216" r="1.5" />
                <circle cx="34" cy="306" r="1.8" />
                <circle cx="96" cy="438" r="2" />
                <circle cx="136" cy="472" r="1.6" />
                <circle cx="72" cy="642" r="2" />
                <circle cx="142" cy="712" r="1.6" />
              </g>

              <rect width="180" height="760" fill="#E8DFD3" opacity="0.16" filter="url(#botanical-paper-grain)" />
            </svg>

            <div className="hidden sm:flex absolute bottom-6 left-1/2 -translate-x-1/2 z-10 px-2.5 py-1.5 rounded-full bg-cream/85 backdrop-blur-sm border border-gold/40 shadow-xs">
              <span className="font-serif italic text-[11px] tracking-[0.16em] text-forest whitespace-nowrap">
                Atelier Floral
              </span>
            </div>
          </aside>

          {/* RIGHT / MAIN AREA: CENTERED DELICATE CONTRACT FORM */}
          <div className="contract-form-body p-6 sm:p-9 md:p-11">
            {!submittedInfo ? (
              <div className="relative z-10">
                <div className="text-center mb-7">
                  <div className="inline-flex items-center gap-2.5 mb-2.5">
                    <span className="w-6 h-[1px] bg-gold/65" />
                    <span className="text-[10.5px] font-semibold uppercase tracking-[0.24em] text-gold">
                      Floral Concierge &amp; Contract
                    </span>
                    <span className="w-6 h-[1px] bg-gold/65" />
                  </div>
                  <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-charcoal leading-tight tracking-tight">
                    Gửi Yêu Cầu{' '}
                    <span className="italic font-normal text-forest">Tư Vấn &amp; Hợp Đồng Hoa</span>
                  </h2>
                  <p className="text-xs sm:text-[13px] text-plumGray mt-2 max-w-md mx-auto leading-relaxed">
                    Từ bó hoa tinh tuyển cho khoảnh khắc riêng tư đến hợp đồng hoa định kỳ doanh
                    nghiệp &amp; sự kiện — nghệ nhân Flower Box sẽ phản hồi trong 15 phút.
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="contract-name" className="delicate-label">
                        Họ &amp; Tên <span className="text-roseQuartz">*</span>
                      </label>
                      <input
                        id="contract-name"
                        name="name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Nguyễn Minh Anh"
                        className="delicate-input"
                      />
                    </div>
                    <div>
                      <label htmlFor="contract-phone" className="delicate-label">
                        Số Điện Thoại / Zalo <span className="text-roseQuartz">*</span>
                      </label>
                      <input
                        id="contract-phone"
                        name="phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="0909 xxx xxx"
                        className="delicate-input"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="contract-email" className="delicate-label">
                        Email Liên Hệ
                      </label>
                      <input
                        id="contract-email"
                        name="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="tenban@congty.vn"
                        className="delicate-input"
                      />
                    </div>
                    <div>
                      <label htmlFor="contract-type" className="delicate-label">
                        Hạng Mục Quan Tâm
                      </label>
                      <select
                        id="contract-type"
                        name="type"
                        value={contractType}
                        onChange={(e) => setContractType(e.target.value)}
                        className="delicate-input cursor-pointer"
                      >
                        {CONTRACT_TYPES.map((typeOption) => (
                          <option key={typeOption} value={typeOption}>
                            {typeOption}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <span className="delicate-label">Ngân Sách Dự Kiến</span>
                    <div className="flex flex-wrap gap-2">
                      {BUDGET_OPTIONS.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setBudget(opt)}
                          className={`contract-budget-pill ${budget === opt ? 'active' : ''}`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contract-notes" className="delicate-label">
                      Chi Tiết Yêu Cầu &amp; Tone Hoa Mong Muốn
                    </label>
                    <textarea
                      id="contract-notes"
                      name="notes"
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Chia sẻ dịp tặng, tông màu yêu thích, ngày giao hoặc quy mô không gian cần thiết kế..."
                      className="delicate-input resize-none leading-relaxed"
                    />
                  </div>

                  <div className="pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-gold/20">
                    <div className="flex items-center gap-2 text-[11px] text-plumGray">
                      <span className="w-4 h-4 rounded-full bg-forest/10 text-forest flex items-center justify-center text-[10px] font-bold shrink-0">
                        ✓
                      </span>
                      <span>Tư vấn 1:1 trong 15 phút • Hỗ trợ xuất VAT điện tử</span>
                    </div>
                    <button type="submit" className="btn-contract-submit shrink-0">
                      <span>Gửi Yêu Cầu Tư Vấn</span>
                      <span aria-hidden="true">→</span>
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <div className="relative z-10 py-10 px-2 text-center trust-detail-animate">
                <div className="w-14 h-14 mx-auto rounded-full bg-gradient-to-tr from-peach/70 via-cream to-lavender/70 border border-gold/40 flex items-center justify-center text-forest text-xl shadow-sm mb-4">
                  ✓
                </div>
                <span className="text-[10.5px] font-semibold uppercase tracking-[0.22em] text-gold block mb-1.5">
                  Đã Ghi Nhận Yêu Cầu
                </span>
                <h3 className="font-serif text-3xl sm:text-4xl font-semibold text-charcoal mb-2">
                  Cảm Ơn <span className="italic text-forest">{submittedInfo.name}</span>
                </h3>
                <p className="text-xs sm:text-sm text-plumGray max-w-md mx-auto leading-relaxed mb-5">
                  Yêu cầu về{' '}
                  <strong className="text-charcoal font-medium">{submittedInfo.type}</strong> (ngân
                  sách <span className="text-forest font-medium">{submittedInfo.budget}</span>) đã
                  được chuyển tới bộ phận Floral Concierge. Chuyên viên sẽ liên hệ qua số{' '}
                  <strong className="text-charcoal">{submittedInfo.phone}</strong> trong vòng 15
                  phút.
                </p>
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/85 border border-gold/35 text-xs text-plumGray mb-6">
                  <span>Mã hồ sơ:</span>
                  <strong className="font-mono text-forest tracking-wider">
                    {submittedInfo.refCode}
                  </strong>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="btn-dream-glass !py-2.5 !px-6 !text-xs"
                  >
                    ← Gửi Thêm Yêu Cầu Khác
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
