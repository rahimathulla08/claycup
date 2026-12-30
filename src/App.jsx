import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";
import { ChevronDown, Search, X } from "lucide-react";

const CHAIS = [
  {
    id: "karak",
    name: "Karak",
    tagline: "Strong, slow-boiled",
    basePrice: 120,
    note: "Served in a clay kulhar",
    teaTop: "#b87a4a",
    teaMid: "#8f5228",
    foam: "#e9cca7",
  },
  {
    id: "doodh-patti",
    name: "Doodh Patti",
    tagline: "Rich, creamy whole milk",
    basePrice: 140,
    note: "Simmered with crushed cardamom",
    teaTop: "#c89668",
    teaMid: "#9c683d",
    foam: "#f3e1c9",
  },
  {
    id: "kashmiri",
    name: "Kashmiri",
    tagline: "Pink, nutty & aromatic",
    basePrice: 160,
    note: "Topped with pistachio & rose",
    teaTop: "#d99aa5",
    teaMid: "#b56978",
    foam: "#f6dce0",
  },
  {
    id: "sulemani",
    name: "Sulemani",
    tagline: "Spiced black & bright",
    basePrice: 110,
    note: "Finished with a twist of lemon",
    teaTop: "#8f4518",
    teaMid: "#4d1f07",
    foam: "#d68c4d",
  },
];

const SIZES = [
  { id: "regular", label: "Regular", extra: 0 },
  { id: "large", label: "Large", extra: 40 },
  { id: "double", label: "Double", extra: 80 },
];

const BURST_PARTICLES = [
  { x: -18, y: -16 },
  { x: -8, y: -22 },
  { x: 10, y: -20 },
  { x: 20, y: -14 },
  { x: -14, y: 12 },
  { x: 16, y: 10 },
];

function KulharCup({ teaTop, teaMid, foam, size = 120, idPrefix = "cup" }) {
  const clayId = `${idPrefix}-clay`;
  const rimId = `${idPrefix}-rim`;
  const teaId = `${idPrefix}-tea`;

  return (
    <svg
      width={size}
      height={size * 1.08}
      viewBox="0 0 120 130"
      fill="none"
      className="select-none drop-shadow-[0_14px_18px_rgba(0,0,0,0.55)]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={clayId}
          x1="12"
          y1="30"
          x2="108"
          y2="115"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#9f623d" />
          <stop offset="38%" stopColor="#774223" />
          <stop offset="78%" stopColor="#522a14" />
          <stop offset="100%" stopColor="#35190b" />
        </linearGradient>
        <linearGradient
          id={rimId}
          x1="16"
          y1="22"
          x2="104"
          y2="38"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#c5885d" />
          <stop offset="50%" stopColor="#8f532f" />
          <stop offset="100%" stopColor="#4f2913" />
        </linearGradient>
        <radialGradient id={teaId} cx="45%" cy="40%" r="60%">
          <stop offset="0%" stopColor={teaTop} />
          <stop offset="100%" stopColor={teaMid} />
        </radialGradient>
      </defs>

      {/* Cup Body */}
      <path
        d="M17 31 L31 110 C32 117 44 121 60 121 C76 121 88 117 89 110 L103 31 Z"
        fill={`url(#${clayId})`}
      />

      {/* Subtle Clay Wheel Ridges */}
      {[46, 56, 66, 76, 86, 96, 106].map((y, idx) => (
        <path
          key={y}
          d={`M${20 + idx * 1.4} ${y} Q60 ${y + 6} ${100 - idx * 1.4} ${y}`}
          stroke="rgba(255,212,175,0.16)"
          strokeWidth="1.2"
          fill="none"
        />
      ))}

      {/* Left Highlight */}
      <path
        d="M25 40 L35 106"
        stroke="rgba(255,220,188,0.22)"
        strokeWidth="4"
        strokeLinecap="round"
      />

      {/* Rim Outer */}
      <ellipse cx="60" cy="30" rx="44" ry="15" fill={`url(#${rimId})`} />

      {/* Tea Surface */}
      <ellipse cx="60" cy="31" rx="37.5" ry="11.2" fill={`url(#${teaId})`} />

      {/* Subtle Foam Highlights */}
      <ellipse cx="44" cy="30" rx="7" ry="1.8" fill={foam} opacity="0.45" />
      <circle cx="38" cy="32" r="1.4" fill={foam} opacity="0.7" />
      <circle cx="76" cy="33" r="1.7" fill={foam} opacity="0.6" />
      <circle cx="82" cy="29.5" r="1.2" fill={foam} opacity="0.55" />
      <circle cx="67" cy="26.5" r="1.1" fill={foam} opacity="0.5" />
      <circle cx="52" cy="35" r="1.3" fill={foam} opacity="0.5" />
    </svg>
  );
}

export default function App() {
  const [selectedId, setSelectedId] = useState("karak");
  const [isLoading, setIsLoading] = useState(false);
  const loadingTimerRef = useRef(null);

  // Search Expand
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const searchInputRef = useRef(null);

  // Tab Pill Glide with Visible Comet Tail
  const tabRefs = useRef({});
  const hasPlacedPillRef = useRef(false);
  const prevTabLeftRef = useRef(0);
  const [activeTabVisible, setActiveTabVisible] = useState(true);
  const [tailDirection, setTailDirection] = useState(1); // 1 = right, -1 = left
  const [tabBox, setTabBox] = useState({ top: 6, height: 32 });

  const pillLeft = useMotionValue(0);
  const pillRight = useMotionValue(0);
  const tailLeft = useMotionValue(0);
  const tailRight = useMotionValue(0);
  const wakeLeft = useMotionValue(0);
  const wakeRight = useMotionValue(0);

  const mainX = useTransform([pillLeft, pillRight], ([l, r]) => Math.min(l, r));
  const mainW = useTransform([pillLeft, pillRight], ([l, r]) => Math.abs(r - l));
  const tailX = useTransform([tailLeft, tailRight], ([l, r]) => Math.min(l, r));
  const tailW = useTransform([tailLeft, tailRight], ([l, r]) => Math.abs(r - l));
  const wakeX = useTransform([wakeLeft, wakeRight], ([l, r]) => Math.min(l, r));
  const wakeW = useTransform([wakeLeft, wakeRight], ([l, r]) => Math.abs(r - l));

  // Toggle Squash
  const [extraSugar, setExtraSugar] = useState(false);
  const [togglePulse, setTogglePulse] = useState(0);

  // Origin-Aware Menu
  const [sizeId, setSizeId] = useState("regular");
  const [menuOpen, setMenuOpen] = useState(false);
  const menuContainerRef = useRef(null);

  // Order Progress
  const [orderStage, setOrderStage] = useState("idle"); // idle | brewing | delivering | served
  const [cancelledNotice, setCancelledNotice] = useState(false);
  const timersRef = useRef([]);

  // Liquid Heart
  const [liked, setLiked] = useState(false);
  const [heartBurstKey, setHeartBurstKey] = useState(0);

  // Magnetic Button (stronger pull + bouncier spring + text parallax)
  const magneticZoneRef = useRef(null);
  const magX = useMotionValue(0);
  const magY = useMotionValue(0);
  const smoothMagX = useSpring(magX, { stiffness: 280, damping: 13, mass: 0.5 });
  const smoothMagY = useSpring(magY, { stiffness: 280, damping: 13, mass: 0.5 });
  const textMagX = useTransform(smoothMagX, (v) => v * 0.3);
  const textMagY = useTransform(smoothMagY, (v) => v * 0.3);

  // Velocity Tilt Track
  const trackRef = useRef(null);
  const [maxTrackX, setMaxTrackX] = useState(250);
  const cupX = useMotionValue(0);
  const cupVelocity = useVelocity(cupX);

  // Clamp tilt first, then smooth with a spring so it tilts clearly & settles back
  const rawRotate = useTransform(cupVelocity, [-450, 0, 450], [-28, 0, 28]);
  const cupRotate = useSpring(rawRotate, {
    stiffness: 320,
    damping: 16,
    mass: 0.6,
  });

  // Subtle lean + lift proportional to drag speed
  const rawSkew = useTransform(cupVelocity, [-450, 0, 450], [-8, 0, 8]);
  const cupSkew = useSpring(rawSkew, { stiffness: 320, damping: 18 });
  const rawLift = useTransform(cupVelocity, [-450, 0, 450], [-6, 0, -6]);
  const cupLift = useSpring(rawLift, { stiffness: 300, damping: 20 });

  // Hold to Confirm
  const holdProgress = useMotionValue(0);
  const holdScaleX = useTransform(holdProgress, [0, 1], [0, 1]);
  const holdAnimRef = useRef(null);

  const activeChai = CHAIS.find((c) => c.id === selectedId) ?? CHAIS[0];
  const activeSize = SIZES.find((s) => s.id === sizeId) ?? SIZES[0];
  const finalPrice = activeChai.basePrice + activeSize.extra;

  const filteredChais = CHAIS.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
      c.tagline.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );
  const filteredKey = filteredChais.map((c) => c.id).join(",");

  // Measure and animate the active tab pill + trailing comet tail
  const syncTabPill = (instant = false) => {
    const btn = tabRefs.current[selectedId];
    if (!btn) {
      setActiveTabVisible(false);
      return;
    }

    const nextLeft = btn.offsetLeft;
    const nextRight = nextLeft + btn.offsetWidth;
    setTabBox({ top: btn.offsetTop, height: btn.offsetHeight });
    setActiveTabVisible(true);

    if (instant || !hasPlacedPillRef.current) {
      pillLeft.set(nextLeft);
      pillRight.set(nextRight);
      tailLeft.set(nextLeft);
      tailRight.set(nextRight);
      wakeLeft.set(nextLeft);
      wakeRight.set(nextRight);
      prevTabLeftRef.current = nextLeft;
      hasPlacedPillRef.current = true;
      return;
    }

    const movingRight = nextLeft >= prevTabLeftRef.current;
    setTailDirection(movingRight ? 1 : -1);
    prevTabLeftRef.current = nextLeft;

    // Leading edge shoots ahead while trailing edges lag behind to form a clear tail
    const mainLead = { type: "spring", stiffness: 390, damping: 29, mass: 0.7 };
    const mainTrail = { type: "spring", stiffness: 230, damping: 26, mass: 0.85 };

    const tailLead = { type: "spring", stiffness: 360, damping: 29, mass: 0.75 };
    const tailTrail = { type: "spring", stiffness: 115, damping: 21, mass: 1.0 };

    const wakeLead = { type: "spring", stiffness: 240, damping: 26, mass: 0.85 };
    const wakeTrail = { type: "spring", stiffness: 75, damping: 18, mass: 1.1 };

    animate(pillLeft, nextLeft, movingRight ? mainTrail : mainLead);
    animate(pillRight, nextRight, movingRight ? mainLead : mainTrail);

    animate(tailLeft, nextLeft, movingRight ? tailTrail : tailLead);
    animate(tailRight, nextRight, movingRight ? tailLead : tailTrail);

    animate(wakeLeft, nextLeft, movingRight ? wakeTrail : wakeLead);
    animate(wakeRight, nextRight, movingRight ? wakeLead : wakeTrail);
  };

  useLayoutEffect(() => {
    syncTabPill(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId, filteredKey]);

  // Keep pill & velocity tilt widths aligned on resize
  useEffect(() => {
    const updateLayout = () => {
      syncTabPill(true);
      if (!trackRef.current) return;
      const cupWidth = 66;
      const available = Math.max(80, trackRef.current.clientWidth - cupWidth - 8);
      setMaxTrackX(available);
    };
    updateLayout();
    window.addEventListener("resize", updateLayout);
    return () => window.removeEventListener("resize", updateLayout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId, filteredKey]);

  // Focus input when search expands
  useEffect(() => {
    if (searchOpen) {
      const t = setTimeout(() => searchInputRef.current?.focus(), 80);
      return () => clearTimeout(t);
    }
  }, [searchOpen]);

  // Close origin-aware menu on outside click
  useEffect(() => {
    const handleOutside = (e) => {
      if (menuContainerRef.current && !menuContainerRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      timersRef.current.forEach(clearTimeout);
      clearTimeout(loadingTimerRef.current);
      holdAnimRef.current?.stop();
    };
  }, []);

  const clearOrderTimers = () => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  };

  // Switch chai tab with skeleton handoff
  const handleSelectChai = (id) => {
    if (id === selectedId) return;
    setSelectedId(id);
    setIsLoading(true);
    clearTimeout(loadingTimerRef.current);
    loadingTimerRef.current = setTimeout(() => setIsLoading(false), 350);
  };

  // Toggle Extra Sugar with squash/stretch
  const handleToggleSugar = () => {
    setExtraSugar((prev) => !prev);
    setTogglePulse((k) => k + 1);
  };

  // Magnetic pull handlers
  const handleButtonMouseMove = (e) => {
    if (!magneticZoneRef.current || orderStage !== "idle") return;
    const rect = magneticZoneRef.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    magX.set(Math.max(-36, Math.min(36, dx * 0.45)));
    magY.set(Math.max(-16, Math.min(16, dy * 0.55)));
  };

  const resetMagnetic = () => {
    magX.set(0);
    magY.set(0);
  };

  // Button to Progress -> Delivering -> Served
  const handleOrder = () => {
    clearOrderTimers();
    setCancelledNotice(false);
    resetMagnetic();

    if (orderStage === "served") {
      setOrderStage("idle");
      animate(cupX, 0, { type: "spring", stiffness: 200, damping: 24 });
      return;
    }

    if (orderStage !== "idle") return;

    setOrderStage("brewing");
    animate(cupX, 0, { type: "spring", stiffness: 240, damping: 24 });

    const t1 = setTimeout(() => {
      setOrderStage("delivering");
      animate(cupX, maxTrackX, {
        duration: 2.1,
        ease: [0.32, 0.72, 0, 1],
      });
    }, 1150);

    const t2 = setTimeout(() => {
      setOrderStage("served");
    }, 3300);

    timersRef.current.push(t1, t2);
  };

  // Hold to Confirm (cancel order)
  const startHold = () => {
    holdAnimRef.current?.stop();
    holdAnimRef.current = animate(holdProgress, 1, {
      duration: 1.2,
      ease: "linear",
      onComplete: () => {
        clearOrderTimers();
        setOrderStage("idle");
        setCancelledNotice(true);
        animate(cupX, 0, { type: "spring", stiffness: 210, damping: 25 });
        const tReset = setTimeout(() => setCancelledNotice(false), 1800);
        timersRef.current.push(tReset);
        animate(holdProgress, 0, { duration: 0.25, ease: "easeOut" });
      },
    });
  };

  const endHold = () => {
    holdAnimRef.current?.stop();
    holdAnimRef.current = animate(holdProgress, 0, {
      duration: 0.25,
      ease: "easeOut",
    });
  };

  // Liquid Heart toggle
  const handleLike = () => {
    const next = !liked;
    setLiked(next);
    if (next) setHeartBurstKey((k) => k + 1);
  };

  const progressWidth =
    orderStage === "brewing"
      ? "42%"
      : orderStage === "delivering"
      ? "82%"
      : orderStage === "served"
      ? "100%"
      : "0%";

  const tailGradient =
    tailDirection >= 0
      ? "linear-gradient(90deg, rgba(245,166,56,0.05) 0%, rgba(245,166,56,0.38) 45%, rgba(245,166,56,0.88) 100%)"
      : "linear-gradient(270deg, rgba(245,166,56,0.05) 0%, rgba(245,166,56,0.38) 45%, rgba(245,166,56,0.88) 100%)";

  const wakeGradient =
    tailDirection >= 0
      ? "linear-gradient(90deg, rgba(245,166,56,0.02) 0%, rgba(245,166,56,0.24) 55%, rgba(245,166,56,0.52) 100%)"
      : "linear-gradient(270deg, rgba(245,166,56,0.02) 0%, rgba(245,166,56,0.24) 55%, rgba(245,166,56,0.52) 100%)";

  return (
    <div
      className="min-h-screen w-full flex flex-col items-center justify-center px-4 py-10 relative overflow-x-hidden"
      style={{
        backgroundColor: "#090705",
        backgroundImage:
          "linear-gradient(to right, rgba(245,166,56,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(245,166,56,0.06) 1px, transparent 1px)",
        backgroundSize: "72px 72px",
      }}
    >
      {/* Main Kulhar Card */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-[440px] rounded-[28px] bg-[#140f0b]/95 border border-[#f5d5a7]/35 shadow-[0_28px_90px_rgba(0,0,0,0.85)] p-5 sm:p-6 relative backdrop-blur-sm"
      >
        {/* Top Bar: Brand + Search Expand */}
        <div className="flex items-center justify-between gap-3 mb-5 min-h-[40px]">
          <AnimatePresence initial={false}>
            {!searchOpen && (
              <motion.h1
                key="brand"
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10, width: 0 }}
                transition={{ duration: 0.2 }}
                className="text-[22px] font-bold tracking-tight text-[#faf3e9] whitespace-nowrap"
                style={{ fontFamily: "Georgia, serif" }}
              >
                Kulhar.
              </motion.h1>
            )}
          </AnimatePresence>

          <motion.div
            layout
            transition={{ type: "spring", stiffness: 400, damping: 32 }}
            className={`ml-auto flex items-center h-9 rounded-full border border-[#f5d5a7]/20 bg-[#1f1812] overflow-hidden ${
              searchOpen
                ? "flex-1 min-w-0 px-3"
                : "w-9 justify-center cursor-pointer hover:border-[#f5a638]/50"
            }`}
            onClick={() => {
              if (!searchOpen) setSearchOpen(true);
            }}
          >
            <Search className="w-4 h-4 text-[#d8c8b3] shrink-0" />
            {searchOpen && (
              <>
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search chai..."
                  className="bg-transparent text-sm text-[#faf3e9] placeholder-[#9c8c7a] outline-none px-2.5 w-full"
                />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSearchQuery("");
                    setSearchOpen(false);
                  }}
                  className="text-[#9c8c7a] hover:text-[#faf3e9] transition-colors cursor-pointer shrink-0"
                  aria-label="Close search"
                >
                  <X className="w-4 h-4" />
                </button>
              </>
            )}
          </motion.div>
        </div>

        {/* Tab Pill Glide + Visible Comet Tail */}
        <div className="relative flex items-center justify-between gap-1 bg-transparent mb-4 py-1.5 px-1 overflow-x-auto">
          {filteredChais.length > 0 && activeTabVisible && (
            <>
              {/* Soft outer wake glow */}
              <motion.span
                aria-hidden="true"
                style={{
                  left: wakeX,
                  width: wakeW,
                  top: tabBox.top,
                  height: tabBox.height,
                  background: wakeGradient,
                }}
                className="pointer-events-none absolute rounded-full blur-[4px] z-0"
              />

              {/* Vivid stretched comet tail */}
              <motion.span
                aria-hidden="true"
                style={{
                  left: tailX,
                  width: tailW,
                  top: tabBox.top,
                  height: tabBox.height,
                  background: tailGradient,
                }}
                className="pointer-events-none absolute rounded-full blur-[1px] z-[1]"
              />

              {/* Crisp active pill */}
              <motion.span
                aria-hidden="true"
                style={{
                  left: mainX,
                  width: mainW,
                  top: tabBox.top,
                  height: tabBox.height,
                }}
                className="pointer-events-none absolute rounded-full bg-[#f5a638] shadow-[0_0_16px_rgba(245,166,56,0.35)] z-[2]"
              />
            </>
          )}

          {filteredChais.length > 0 ? (
            filteredChais.map((chai) => {
              const isActive = chai.id === selectedId;
              return (
                <button
                  key={chai.id}
                  ref={(el) => {
                    if (el) {
                      tabRefs.current[chai.id] = el;
                    } else {
                      delete tabRefs.current[chai.id];
                    }
                  }}
                  type="button"
                  onClick={() => handleSelectChai(chai.id)}
                  className={`relative px-3.5 py-1.5 rounded-full text-[13px] font-medium whitespace-nowrap transition-colors duration-200 cursor-pointer ${
                    isActive
                      ? "text-[#140f0b] font-semibold"
                      : "text-[#e9dfd1]/85 hover:text-white"
                  }`}
                >
                  <span className="relative z-10">{chai.name}</span>
                </button>
              );
            })
          ) : (
            <p className="text-xs text-[#9c8c7a] py-1.5 px-2">
              No chai matches "{searchQuery}"
            </p>
          )}
        </div>

        {/* Product Hero Card + Skeleton Handoff */}
        <div className="rounded-[20px] bg-gradient-to-br from-[#231912] via-[#1c140e] to-[#17110c] border border-[#f5d5a7]/15 p-4 sm:p-5 mb-4 min-h-[178px] flex items-center gap-4 overflow-hidden">
          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div
                key="skeleton"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
                className="flex items-center gap-5 w-full"
              >
                <div className="w-[116px] h-[126px] rounded-2xl skeleton-shimmer shrink-0" />
                <div className="flex-1 space-y-3">
                  <div className="h-6 w-28 rounded-lg skeleton-shimmer" />
                  <div className="h-3.5 w-36 rounded-md skeleton-shimmer" />
                  <div className="h-5 w-20 rounded-md skeleton-shimmer mt-2" />
                  <div className="h-3 w-32 rounded-md skeleton-shimmer" />
                </div>
              </motion.div>
            ) : (
              <motion.div
                key={activeChai.id}
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.98 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center gap-4 sm:gap-5 w-full"
              >
                <div className="shrink-0 flex items-center justify-center">
                  <KulharCup
                    teaTop={activeChai.teaTop}
                    teaMid={activeChai.teaMid}
                    foam={activeChai.foam}
                    size={112}
                    idPrefix={`hero-${activeChai.id}`}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="text-[24px] font-bold text-[#faf3e9] leading-tight">
                    {activeChai.name}
                  </h2>
                  <p className="text-[13px] text-[#d3c2ae] mt-0.5">
                    {activeChai.tagline}
                  </p>
                  <p className="text-[19px] font-bold text-[#f5a638] mt-3 tabular-nums">
                    Rs {finalPrice}
                  </p>
                  <p className="text-[11.5px] text-[#a99885] mt-1">
                    {extraSugar
                      ? `${activeChai.note} · Extra sugar`
                      : activeChai.note}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Controls Row: Toggle Squash + Origin-Aware Menu */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          {/* Toggle Squash */}
          <button
            type="button"
            onClick={handleToggleSugar}
            className="flex items-center justify-between px-3.5 py-2.5 rounded-2xl bg-[#1c150f] border border-[#f5d5a7]/15 hover:border-[#f5d5a7]/30 transition-colors cursor-pointer"
          >
            <span className="text-[13px] text-[#efe5d7] whitespace-nowrap">
              Extra sugar
            </span>
            <div
              className={`w-11 h-6 rounded-full p-0.5 flex items-center transition-colors duration-200 ${
                extraSugar ? "bg-[#f5a638] justify-end" : "bg-[#4a3c30] justify-start"
              }`}
            >
              <motion.div
                key={togglePulse}
                layout
                initial={false}
                animate={
                  togglePulse > 0
                    ? { scaleX: [1, 1.38, 0.9, 1], scaleY: [1, 0.8, 1.08, 1] }
                    : { scaleX: 1, scaleY: 1 }
                }
                transition={{
                  layout: { type: "spring", stiffness: 520, damping: 28 },
                  duration: 0.34,
                }}
                className="w-5 h-5 rounded-full bg-white shadow-sm"
              />
            </div>
          </button>

          {/* Origin-Aware Menu */}
          <div className="relative" ref={menuContainerRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              className="w-full h-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl bg-[#1c150f] border border-[#f5d5a7]/15 hover:border-[#f5d5a7]/30 transition-colors cursor-pointer"
            >
              <span className="text-[13px] text-[#a99885]">Size</span>
              <span className="flex items-center gap-1.5 text-[13px] font-medium text-[#faf3e9]">
                {activeSize.label}
                <motion.span
                  animate={{ rotate: menuOpen ? 180 : 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <ChevronDown className="w-3.5 h-3.5 text-[#d3c2ae]" />
                </motion.span>
              </span>
            </button>

            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.65, y: -6 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.72, y: -4 }}
                  transition={{ type: "spring", stiffness: 460, damping: 28 }}
                  style={{ transformOrigin: "top right" }}
                  className="absolute right-0 top-[calc(100%+8px)] w-44 rounded-2xl bg-[#221912] border border-[#f5d5a7]/25 shadow-[0_18px_40px_rgba(0,0,0,0.7)] p-1.5 z-30"
                >
                  {SIZES.map((s) => {
                    const selected = s.id === sizeId;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          setSizeId(s.id);
                          setMenuOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-[13px] transition-colors cursor-pointer ${
                          selected
                            ? "bg-[#f5a638] text-[#140f0b] font-semibold"
                            : "text-[#efe5d7] hover:bg-[#32251b]"
                        }`}
                      >
                        <span>{s.label}</span>
                        <span
                          className={`text-[11px] ${
                            selected ? "text-[#140f0b]/80" : "text-[#a99885]"
                          }`}
                        >
                          {s.extra > 0 ? `+Rs ${s.extra}` : "Base"}
                        </span>
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Magnetic Button + Button to Progress */}
        <div
          ref={magneticZoneRef}
          onMouseMove={handleButtonMouseMove}
          onMouseLeave={resetMagnetic}
          className="flex justify-center py-2 my-3"
        >
          <motion.button
            type="button"
            onClick={handleOrder}
            style={{ x: smoothMagX, y: smoothMagY }}
            whileHover={orderStage === "idle" ? { scale: 1.05 } : undefined}
            whileTap={{ scale: 0.94 }}
            className={`relative overflow-hidden h-12 rounded-full font-semibold text-[15px] transition-[width,background-color,border-color,color,box-shadow] duration-300 cursor-pointer flex items-center justify-center ${
              orderStage === "idle"
                ? "w-56 bg-[#f5a638] text-[#140f0b] hover:bg-[#ffba52] shadow-[0_10px_28px_rgba(245,166,56,0.28)]"
                : "w-full bg-[#241b13] text-[#faf3e9] border border-[#f5a638]/40"
            }`}
          >
            {/* Progress fill */}
            {orderStage !== "idle" && (
              <motion.div
                initial={{ width: "0%" }}
                animate={{ width: progressWidth }}
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-y-0 left-0 bg-[#f5a638]"
              />
            )}

            <motion.span
              style={orderStage === "idle" ? { x: textMagX, y: textMagY } : undefined}
              className="relative z-10 mix-blend-normal inline-block"
            >
              <AnimatePresence mode="wait">
                <motion.span
                  key={orderStage}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.16 }}
                  className={
                    orderStage === "served"
                      ? "text-[#140f0b]"
                      : orderStage === "idle"
                      ? "text-[#140f0b]"
                      : "text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]"
                  }
                >
                  {orderStage === "idle" && "Order chai"}
                  {orderStage === "brewing" && "Brewing fresh..."}
                  {orderStage === "delivering" && "On the way..."}
                  {orderStage === "served" && "Served! Tap to reorder"}
                </motion.span>
              </AnimatePresence>
            </motion.span>
          </motion.button>
        </div>

        {/* Delivery Tracker: Velocity Tilt */}
        <div className="rounded-[20px] bg-[#1b140e] border border-[#f5d5a7]/15 p-4 mb-4">
          <div className="flex items-center justify-between text-[12px] text-[#c5b39e] mb-3">
            <span>Kitchen</span>
            <span>Your table</span>
          </div>

          <div ref={trackRef} className="relative h-[86px] flex items-end pb-2">
            {/* Dashed Track */}
            <div className="absolute left-6 right-8 bottom-3 border-b border-dashed border-[#f5d5a7]/30" />

            {/* Table Drop Shadow */}
            <div className="absolute right-2 bottom-1.5 w-16 h-3 rounded-full bg-black/45 blur-[1px]" />

            {/* Draggable / Velocity-Tilting Cup */}
            <motion.div
              drag="x"
              dragConstraints={{ left: 0, right: maxTrackX }}
              dragElastic={0.12}
              dragMomentum={true}
              dragTransition={{ bounceStiffness: 260, bounceDamping: 18, power: 0.25 }}
              style={{
                x: cupX,
                y: cupLift,
                rotate: cupRotate,
                skewX: cupSkew,
                transformOrigin: "50% 85%",
              }}
              whileHover={{ scale: 1.04 }}
              whileDrag={{ scale: 1.1 }}
              className="relative z-10 cursor-grab active:cursor-grabbing touch-none select-none"
              title="Order chai or drag me!"
            >
              <KulharCup
                teaTop={activeChai.teaTop}
                teaMid={activeChai.teaMid}
                foam={activeChai.foam}
                size={62}
                idPrefix="track-cup"
              />
            </motion.div>
          </div>
        </div>

        {/* Bottom Row: Hold to Confirm + Liquid Heart */}
        <div className="grid grid-cols-[1.75fr_1fr] gap-3">
          {/* Hold to Confirm */}
          <button
            type="button"
            onPointerDown={startHold}
            onPointerUp={endHold}
            onPointerLeave={endHold}
            onPointerCancel={endHold}
            className="relative overflow-hidden h-12 rounded-2xl bg-[#1b140e] border border-[#f5d5a7]/20 text-[13.5px] font-semibold text-[#faf3e9] select-none cursor-pointer touch-none active:scale-[0.985] transition-transform"
          >
            <motion.div
              style={{ scaleX: holdScaleX, transformOrigin: "left" }}
              className="absolute inset-0 bg-[#b8322a]/85"
            />
            <span className="relative z-10">
              {cancelledNotice ? "Order cancelled" : "Hold to cancel order"}
            </span>
          </button>

          {/* Liquid Heart */}
          <motion.button
            type="button"
            onClick={handleLike}
            whileTap={{ scale: 0.94 }}
            className="relative h-12 rounded-2xl bg-[#1b140e] border border-[#f5d5a7]/20 px-4 flex items-center justify-between text-[13.5px] font-medium text-[#faf3e9] cursor-pointer hover:border-[#f5d5a7]/35 transition-colors"
          >
            <span>{liked ? "Liked" : "Like"}</span>

            <span className="relative flex items-center justify-center w-7 h-7">
              {/* Splash sparks */}
              <AnimatePresence>
                {liked &&
                  BURST_PARTICLES.map((p, i) => (
                    <motion.span
                      key={`${heartBurstKey}-${i}`}
                      initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                      animate={{ x: p.x, y: p.y, scale: 0, opacity: 0 }}
                      transition={{ duration: 0.55, ease: "easeOut" }}
                      className="absolute w-1.5 h-1.5 rounded-full bg-[#f5a638] pointer-events-none"
                    />
                  ))}
              </AnimatePresence>

              <motion.svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                animate={liked ? { scale: [1, 0.8, 1.24, 1] } : { scale: 1 }}
                transition={{ duration: 0.4 }}
              >
                <defs>
                  <clipPath id="kulhar-heart-clip">
                    <path d="M12 20.5s-7.2-4.4-9.4-8.8C.9 8.2 3.2 4.5 7 4.5c2 0 3.7 1 5 2.7 1.3-1.7 3-2.7 5-2.7 3.8 0 6.1 3.7 4.4 7.2-2.2 4.4-9.4 8.8-9.4 8.8z" />
                  </clipPath>
                </defs>

                {/* Sloshing Liquid Fill */}
                <g clipPath="url(#kulhar-heart-clip)">
                  <motion.g
                    initial={false}
                    animate={{
                      y: liked ? -1 : 22,
                      x: liked ? [0, -18, 0, -10, 0] : 0,
                    }}
                    transition={{
                      y: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
                      x: { duration: 0.9, ease: "easeInOut" },
                    }}
                  >
                    <path
                      d="M-12 6 Q-4 2 4 6 T20 6 T36 6 T52 6 L52 34 L-12 34 Z"
                      fill="#e5534b"
                    />
                  </motion.g>
                </g>

                {/* Heart Outline */}
                <path
                  d="M12 20.5s-7.2-4.4-9.4-8.8C.9 8.2 3.2 4.5 7 4.5c2 0 3.7 1 5 2.7 1.3-1.7 3-2.7 5-2.7 3.8 0 6.1 3.7 4.4 7.2-2.2 4.4-9.4 8.8-9.4 8.8z"
                  fill="none"
                  stroke={liked ? "#e5534b" : "#c8b9a6"}
                  strokeWidth="1.75"
                  strokeLinejoin="round"
                />
              </motion.svg>
            </span>
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}