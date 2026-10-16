import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, BatteryCharging, Check,
  ChevronDown, Gauge, Menu, MoveUpRight, ShieldCheck, Wind, X, Zap,
} from 'lucide-react';
import { VehicleCatalog } from '@/components/VehicleCatalog';
import { VehicleImage } from '@/components/VehicleImage';
import { formatDemoPrice, vehicles, type Vehicle } from '@/data/vehicles';

type FormValues = {
  name: string;
  email: string;
  phone: string;
  model: string;
  date: string;
  time: string;
  message: string;
};

const favoriteStorageKey = 'veltor:favorites:v1';
const initialForm: FormValues = { name: '', email: '', phone: '', model: '', date: '', time: '', message: '' };

function readFavoriteIds() {
  try {
    const saved = window.localStorage.getItem(favoriteStorageKey);
    const parsed: unknown = saved ? JSON.parse(saved) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string =>
      typeof id === 'string' && vehicles.some((vehicle) => vehicle.id === id),
    );
  } catch {
    return [];
  }
}

function getLocalDate() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

function App() {
  const [activeVehicle, setActiveVehicle] = useState<Vehicle>(vehicles[0]);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(readFavoriteIds);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [storageAvailable, setStorageAvailable] = useState(true);
  const [catalogMessage, setCatalogMessage] = useState('');
  const [form, setForm] = useState<FormValues>(initialForm);
  const [errors, setErrors] = useState<Partial<Record<keyof FormValues, string>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [legalOpen, setLegalOpen] = useState<'privacy' | 'terms' | null>(null);
  const [hasScrolled, setHasScrolled] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const reduceMotion = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  const storyRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const { scrollYProgress: storyProgress } = useScroll({ target: storyRef, offset: ['start end', 'end start'] });
  const heroScale = useTransform(heroProgress, [0, 1], [1.035, 1.12]);
  const heroY = useTransform(heroProgress, [0, 1], ['0%', '8%']);
  const storyScale = useTransform(storyProgress, [0, 1], [1.04, 1.13]);
  const storyY = useTransform(storyProgress, [0, 1], ['-2%', '4%']);
  const today = getLocalDate();

  useEffect(() => {
    try {
      window.localStorage.setItem(favoriteStorageKey, JSON.stringify(favoriteIds));
      setStorageAvailable(true);
    } catch {
      setStorageAvailable(false);
    }
  }, [favoriteIds]);

  useEffect(() => {
    const onScroll = () => setHasScrolled(window.scrollY > 24);
    const media = window.matchMedia('(max-width: 767px)');
    const onMediaChange = () => setIsMobile(media.matches);
    onScroll();
    onMediaChange();
    window.addEventListener('scroll', onScroll, { passive: true });
    media.addEventListener('change', onMediaChange);
    return () => {
      window.removeEventListener('scroll', onScroll);
      media.removeEventListener('change', onMediaChange);
    };
  }, []);

  const selectVehicle = (vehicle: Vehicle) => {
    setActiveVehicle(vehicle);
    setGalleryIndex(0);
    document.getElementById('model-detail')?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  };

  const updateField = (field: keyof FormValues, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
    if (submitted) setSubmitted(false);
  };

  const toggleFavorite = (vehicle: Vehicle) => {
    const isFavorite = favoriteIds.includes(vehicle.id);
    setFavoriteIds((current) =>
      isFavorite ? current.filter((id) => id !== vehicle.id) : [...current, vehicle.id],
    );
    setCatalogMessage(
      isFavorite
        ? `${vehicle.name} favorilerden çıkarıldı.`
        : `${vehicle.name} favorilere eklendi; favoriler bu tarayıcıda saklanır.`,
    );
  };

  const toggleCompare = (vehicle: Vehicle) => {
    const isCompared = compareIds.includes(vehicle.id);
    if (!isCompared && compareIds.length >= 3) {
      setCatalogMessage('Karşılaştırmaya en fazla üç model ekleyebilirsiniz.');
      return;
    }
    setCompareIds((current) =>
      isCompared ? current.filter((id) => id !== vehicle.id) : [...current, vehicle.id],
    );
    setCatalogMessage(
      isCompared
        ? `${vehicle.name} karşılaştırmadan çıkarıldı.`
        : `${vehicle.name} karşılaştırmaya eklendi.`,
    );
  };

  const validate = () => {
    const next: Partial<Record<keyof FormValues, string>> = {};
    if (form.name.trim().split(/\s+/).length < 2) next.name = 'Lütfen adınızı ve soyadınızı girin.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = 'Geçerli bir e-posta adresi girin.';
    if (form.phone.replace(/\D/g, '').length < 10) next.phone = 'Geçerli bir telefon numarası girin.';
    if (!vehicles.some((vehicle) => vehicle.id === form.model)) next.model = 'Lütfen bir model seçin.';
    if (!form.date) next.date = 'Tercih ettiğiniz tarihi seçin.';
    else if (form.date < today) next.date = 'Geçmiş bir tarih seçilemez.';
    if (!form.time) next.time = 'Tercih ettiğiniz saati seçin.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (validate()) setSubmitted(true);
  };

  const closeMenu = () => setMenuOpen(false);
  const navItems = [
    { href: '#modeller', label: 'Modeller' },
    { href: '#kesfet', label: 'Keşfet' },
    { href: '#teknoloji', label: 'Teknoloji' },
    { href: '#hakkimizda', label: 'Hakkımızda' },
  ];
  const activeGalleryImage = activeVehicle.gallery[galleryIndex] ?? activeVehicle.image;

  return (
    <div className="noise-layer overflow-hidden bg-[#111315] text-[#f2f4f6]">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-[#1684fa] focus:px-4 focus:py-3 focus:text-white" data-testid="link-skip-content">İçeriğe geç</a>
      <header className={`fixed inset-x-0 top-0 z-40 border-b transition-[background-color,border-color,backdrop-filter] duration-500 ${hasScrolled ? 'border-white/[0.08] bg-[#111315]/90 backdrop-blur-md' : 'border-transparent bg-transparent'}`}>
        <div className="section-shell flex h-[76px] items-center justify-between">
          <a href="#top" className="font-display text-[1.55rem] font-bold tracking-[.16em] text-white" aria-label="VELTOR ana sayfa" data-testid="link-brand-home">
            VELTOR<span className="ml-1 text-[#1684fa]">.</span>
          </a>
          <nav className="hidden items-center gap-9 md:flex" aria-label="Ana navigasyon">
            {navItems.map((item) => <a key={item.href} href={item.href} className="line-link text-[.77rem] font-medium tracking-[.08em] text-white/70 transition-colors hover:text-white" data-testid={`link-nav-${item.href.slice(1)}`}>{item.label}</a>)}
          </nav>
          <a href="#test-surusu" className="hidden items-center gap-2 border border-white/25 px-5 py-[11px] text-[.69rem] font-semibold tracking-[.12em] text-white transition-colors hover:border-[#1684fa] hover:bg-[#1684fa] hover:text-white md:flex" data-testid="link-test-drive-header">
            TEST SÜRÜŞÜ <ArrowUpRight size={14} />
          </a>
          <button type="button" onClick={() => setMenuOpen(!menuOpen)} className="grid h-11 w-11 place-items-center border border-white/15 text-white md:hidden" aria-label={menuOpen ? 'Menüyü kapat' : 'Menüyü aç'} aria-expanded={menuOpen} aria-controls="mobile-navigation" data-testid="button-mobile-menu">
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
        <AnimatePresence initial={false}>
          {menuOpen && <motion.nav id="mobile-navigation" initial={reduceMotion ? false : { opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={reduceMotion ? undefined : { opacity: 0, y: -8 }} transition={{ duration: reduceMotion ? .01 : .18, ease: 'easeOut' }} className="border-t border-white/10 bg-[#151719] px-5 py-5 md:hidden" aria-label="Mobil navigasyon">
            <div className="mx-auto flex max-w-xl flex-col">
              {navItems.map((item, index) => <motion.a key={item.href} initial={reduceMotion ? false : { opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: reduceMotion ? .01 : .18, delay: reduceMotion ? 0 : index * .035 }} href={item.href} onClick={closeMenu} className="border-b border-white/10 py-4 text-sm tracking-wide text-white/80" data-testid={`link-mobile-${item.href.slice(1)}`}>{item.label}</motion.a>)}
              <a href="#test-surusu" onClick={closeMenu} className="mt-4 flex items-center justify-between bg-[#1684fa] px-4 py-4 text-xs font-bold tracking-[.12em]" data-testid="link-test-drive-mobile">TEST SÜRÜŞÜ <ArrowUpRight size={16} /></a>
            </div>
          </motion.nav>}
        </AnimatePresence>
      </header>

      <main id="main-content">
        <section id="top" ref={heroRef} className="relative flex min-h-[690px] h-[min(900px,100svh)] items-end overflow-hidden pt-[76px] md:min-h-[760px]" aria-labelledby="hero-title">
          <motion.div className="absolute inset-0" style={!reduceMotion && !isMobile ? { scale: heroScale, y: heroY } : undefined}>
            <VehicleImage src="/images/hero-gt.jpg" alt="Gece kıyı yolunda VELTOR GT konsept otomobili, ön üç çeyrek açıdan" loading="eager" decoding="async" fetchPriority="high" className="hero-image absolute inset-0 h-full w-full object-cover object-[62%_center]" data-testid="img-hero-vehicle" />
          </motion.div>
          <div className="absolute inset-0 bg-gradient-to-r from-[#101214]/95 via-[#101214]/50 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#111315] via-transparent to-[#111315]/25" />
          <div className="section-shell relative z-10 grid w-full grid-cols-12 items-end pb-16 pt-32 md:pb-[92px]">
            <motion.div initial={reduceMotion ? false : { opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .8, delay: .15 }} className="col-span-12 max-w-[700px] md:col-span-8 lg:col-span-7">
              <div className="section-kicker eyebrow mb-6">İLERİYE DOĞRU. DAİMA.</div>
              <h1 id="hero-title" className="font-display text-[clamp(3.1rem,8vw,7.65rem)] font-semibold leading-[.91] tracking-[-.065em] text-white">
                DRIVE BEYOND<br /><span className="text-[#1684fa]">LIMITS.</span>
              </h1>
              <p className="mt-7 max-w-[460px] text-base leading-7 text-white/75 md:text-[1.08rem]">Performansın, tasarımın ve teknolojinin buluştuğu nokta.</p>
              <div className="mt-9 flex flex-col gap-3 min-[420px]:flex-row">
                <a href="#modeller" className="inline-flex min-h-[52px] items-center justify-between gap-8 bg-[#1684fa] px-6 text-[.72rem] font-bold tracking-[.1em] text-white transition-colors hover:bg-[#3695ff]" data-testid="link-explore-models">
                  Modelleri Keşfet <ArrowRight size={17} />
                </a>
                <a href="#test-surusu" className="inline-flex min-h-[52px] items-center justify-between gap-8 border border-white/35 bg-black/15 px-6 text-[.72rem] font-bold tracking-[.1em] text-white transition-colors hover:border-white hover:bg-white/10" data-testid="link-live-experience">
                  Deneyimi Yaşa <MoveUpRight size={16} />
                </a>
              </div>
            </motion.div>
            <div className="col-span-12 mt-12 flex items-end justify-between md:col-span-4 md:mt-0 md:flex-col md:items-end md:gap-16">
              <div className="hidden text-right md:block">
                <p className="eyebrow">01 / 04</p>
                <p className="mt-2 font-display text-sm tracking-[.18em]">ENGINEERED TO FEEL</p>
              </div>
              <a href="#modeller" className="flex items-center gap-3 text-[.65rem] tracking-[.15em] text-white/60 hover:text-white" data-testid="link-scroll-models">
                AŞAĞI KAYDIR <span className="grid h-9 w-9 place-items-center rounded-full border border-white/25"><ArrowDown size={14} /></span>
              </a>
              <span className="font-display text-xs tracking-[.2em] text-white/55 md:hidden">İSTANBUL · {new Date().getFullYear()}</span>
            </div>
          </div>
        </section>

        <VehicleCatalog
          vehicles={vehicles}
          activeVehicleId={activeVehicle.id}
          favoriteIds={favoriteIds}
          compareIds={compareIds}
          storageAvailable={storageAvailable}
          catalogMessage={catalogMessage}
          onSelectVehicle={selectVehicle}
          onToggleFavorite={toggleFavorite}
          onToggleCompare={toggleCompare}
        />

        <section id="model-detail" className="scroll-mt-20 border-y border-white/[.08] bg-[#17191c]" aria-labelledby="detail-title">
          <div className="section-shell grid min-h-[520px] grid-cols-1 md:grid-cols-12">
            <div className="relative order-2 min-h-[310px] overflow-hidden md:order-1 md:col-span-7 md:min-h-[620px]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={`${activeVehicle.id}-${galleryIndex}`} initial={reduceMotion ? false : { opacity: 0, scale: 1.025 }} animate={{ opacity: 1, scale: 1 }} exit={reduceMotion ? undefined : { opacity: 0 }} transition={{ duration: reduceMotion ? 0 : 0.45 }} className="absolute inset-0">
                  <VehicleImage src={activeGalleryImage} alt={`${activeVehicle.name}, konsept araç görseli ${galleryIndex + 1}`} loading="lazy" decoding="async" className="h-full w-full object-cover" data-testid="img-active-model" />
                </motion.div>
              </AnimatePresence>
              <div className="absolute bottom-16 left-5 z-10 flex gap-2 md:bottom-20 md:left-6" role="group" aria-label={`${activeVehicle.name} görsel galerisi`}>
                {activeVehicle.gallery.map((image, index) => (
                  <button key={image} type="button" onClick={() => setGalleryIndex(index)} aria-label={`Görsel ${index + 1} / ${activeVehicle.gallery.length}`} aria-pressed={galleryIndex === index} className={`h-14 w-20 overflow-hidden border transition-colors md:h-16 md:w-24 ${galleryIndex === index ? 'border-[#1684fa]' : 'border-white/35 hover:border-white'}`} data-testid={`button-gallery-${activeVehicle.id}-${index}`}>
                    <VehicleImage src={image} alt="" aria-hidden="true" loading="lazy" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
              <span className="absolute bottom-6 right-5 z-10 font-display text-[.62rem] tracking-[.18em] text-white/70 md:right-6">{galleryIndex + 1} / {activeVehicle.gallery.length} · VELTOR CONCEPT SERIES</span>
            </div>
            <div className="order-1 flex flex-col justify-center py-12 md:order-2 md:col-span-5 md:pl-12 md:py-20">
              <div className="section-kicker eyebrow mb-6">MODELİ İNCELE</div>
              <h2 id="detail-title" className="font-display text-4xl font-semibold tracking-[-.06em] md:text-[4.25rem]" data-testid="text-active-model-name">{activeVehicle.name}</h2>
              <p className="mt-3 text-xs font-semibold uppercase tracking-[.15em] text-[#72b2ff]">{activeVehicle.bodyType}{activeVehicle.isElectric ? ' · ELEKTRİKLİ' : ''}</p>
              <p className="mt-5 max-w-[400px] text-sm leading-7 text-white/60" data-testid="text-active-model-description">{activeVehicle.description} Her detayı, sürüşle kurduğunuz bağı güçlendirmek için tasarlandı.</p>
              <div className="mt-6 border-l border-[#1684fa] pl-4">
                <span className="eyebrow !text-[.55rem]">DEMO BAŞLANGIÇ FİYATI</span>
                <p className="mt-1 font-display text-2xl" data-testid="text-active-model-price">{formatDemoPrice(activeVehicle.price)}</p>
              </div>
              <div className="my-7 blue-rule" />
              <div className="grid grid-cols-2 gap-x-4 gap-y-6">
                <div><span className="eyebrow !text-[.55rem]">GÜÇ</span><p className="mt-2 font-display text-xl">{activeVehicle.power}</p></div>
                <div><span className="eyebrow !text-[.55rem]">0–100 KM/SA</span><p className="mt-2 font-display text-xl">{activeVehicle.acceleration}</p></div>
                <div><span className="eyebrow !text-[.55rem]">{activeVehicle.rangeLabel.toUpperCase()}</span><p className="mt-2 font-display text-xl">{activeVehicle.rangeOrSpeed}</p></div>
                <div><span className="eyebrow !text-[.55rem]">GÜÇ AKTARIMI</span><p className="mt-2 text-sm leading-5">{activeVehicle.powertrain}</p></div>
              </div>
              <div className="mt-7">
                <h3 className="eyebrow !text-[.58rem]">ÖNE ÇIKAN DONANIMLAR</h3>
                <ul className="mt-3 grid gap-2 text-xs text-white/65 sm:grid-cols-2">
                  {activeVehicle.features.map((feature) => <li key={feature} className="flex items-start gap-2"><span className="mt-[.35rem] h-1 w-1 shrink-0 bg-[#1684fa]" />{feature}</li>)}
                </ul>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                <a href="#test-surusu" onClick={() => updateField('model', activeVehicle.id)} className="inline-flex min-h-11 items-center gap-3 border-b border-[#1684fa] pb-2 text-xs font-bold tracking-[.1em] hover:text-[#74b7ff]" data-testid="link-detail-test-drive">TEST SÜRÜŞÜ TALEP ET <ArrowRight size={16} aria-hidden="true" /></a>
                <a href="#modeller" className="inline-flex min-h-11 items-center gap-2 text-xs text-white/55 hover:text-white" data-testid="link-back-to-catalog"><ArrowLeft size={14} aria-hidden="true" /> KATALOĞA DÖN</a>
              </div>
              <p className="mt-4 text-[.64rem] leading-5 text-white/35">Gösterilen fiyatlar ve teknik değerler temsili demo verileridir; doğrulanmış özellik veya piyasa teklifi değildir.</p>
            </div>
          </div>
        </section>

        <section id="kesfet" ref={storyRef} className="relative scroll-mt-20 overflow-hidden" aria-labelledby="experience-title">
          <motion.div className="absolute inset-0" style={!reduceMotion && !isMobile ? { scale: storyScale, y: storyY } : undefined}>
            <VehicleImage src="/images/story-cinematic.jpg" alt="VELTOR konsept spor otomobili, karanlık modernist mimari içinde ön üç çeyrek açıdan" loading="lazy" decoding="async" className="h-full w-full object-cover object-[58%_center]" data-testid="img-character-story" />
          </motion.div>
          <div className="absolute inset-0 bg-gradient-to-r from-[#101214]/90 via-[#101214]/55 to-[#101214]/10" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#101214]/65 via-transparent to-[#101214]/15" />
          <div className="section-shell relative z-10 grid min-h-[570px] grid-cols-1 items-end gap-12 py-16 md:min-h-[690px] md:grid-cols-12 md:items-center md:py-20">
            <motion.div initial={reduceMotion ? false : { opacity: 0, x: -18 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: .35 }} transition={{ duration: .65 }} className="md:col-span-6 lg:col-span-5">
              <div className="section-kicker eyebrow mb-5">HİSSET. KEŞFET. İLERLE.</div>
              <h2 id="experience-title" className="font-display text-4xl font-medium leading-[1.05] tracking-[-.05em] text-white md:text-[4.1rem]">Her Çizgide<br /><span className="text-[#8cc5ff]">Bir Karakter.</span></h2>
              <p className="mt-6 max-w-[350px] text-sm leading-7 text-white/75">Bir yüzey ışığı yakalar. Bir çizgi havayı keser. VELTOR’da tasarım, yalnızca bakmak için değil; hareketin içinde hissetmek için var.</p>
              <div className="mt-9 flex items-center gap-4">
                <span className="font-display text-3xl text-white/55">01</span><span className="h-px w-10 bg-[#1684fa]" /><span className="eyebrow !text-white/75">FORM, İŞLEVİ TAKİP EDER</span>
              </div>
            </motion.div>
            <motion.div initial={reduceMotion ? false : { opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .25 }} transition={{ duration: .65, delay: .12 }} className="md:col-span-6 md:col-start-7 md:self-end md:pb-2 lg:col-span-5 lg:col-start-8">
              <span className="block text-right text-[.6rem] tracking-[.2em] text-white/75">VELTOR DESIGN STUDY — 001</span>
            </motion.div>
          </div>
        </section>

        <section id="teknoloji" className="scroll-mt-20 border-y border-white/[.08] bg-[#151719] py-24 md:py-32" aria-labelledby="technology-title">
          <div className="section-shell">
            <div className="grid grid-cols-1 items-end gap-8 md:grid-cols-12">
              <div className="md:col-span-7"><div className="section-kicker eyebrow mb-5">GÜCÜN ÖTESİNDE</div><h2 id="technology-title" className="font-display text-4xl font-medium tracking-[-.055em] md:text-[3.6rem]">Teknoloji, <span className="text-white/45">yolun bir parçası.</span></h2></div>
              <p className="max-w-md text-sm leading-7 text-white/55 md:col-span-5 md:justify-self-end">İleri mühendislik; aradaki her şeyi sadeleştirir, önemli olanı öne çıkarır. Deneyim daima sizinle başlar.</p>
            </div>
            <div className="mt-12 grid grid-cols-1 border-y border-white/10 md:mt-16 md:grid-cols-3">
              <motion.article initial={reduceMotion ? false : { opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .25 }} transition={{ duration: .45 }} className="border-b border-white/10 py-8 md:border-b-0 md:border-r md:pr-10 md:py-10">
                <Zap size={22} strokeWidth={1.4} className="text-[#1684fa]" /><h3 className="mt-7 font-display text-xl">Anlık tepki</h3><p className="mt-3 max-w-[280px] text-sm leading-6 text-white/50">Güç, düşüncenizle aynı anda harekete geçsin diye tasarlanmış sürüş karakteri.</p><span className="mt-8 block font-display text-xs tracking-[.17em] text-white/35">01 / DİNAMİK SÜRÜŞ</span>
              </motion.article>
              <motion.article initial={reduceMotion ? false : { opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .25 }} transition={{ duration: .45, delay: .1 }} className="border-b border-white/10 py-8 md:border-b-0 md:border-r md:px-10 md:py-10">
                <BatteryCharging size={22} strokeWidth={1.4} className="text-[#1684fa]" /><h3 className="mt-7 font-display text-xl">Yeni nesil enerji</h3><p className="mt-3 max-w-[280px] text-sm leading-6 text-white/50">Elektrikli ve hibrit konseptlerde verimlilik ile heyecan aynı rotada buluşur.</p><span className="mt-8 block font-display text-xs tracking-[.17em] text-white/35">02 / ENERJİ MİMARİSİ</span>
              </motion.article>
              <motion.article initial={reduceMotion ? false : { opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .25 }} transition={{ duration: .45, delay: .2 }} className="py-8 md:pl-10 md:py-10">
                <ShieldCheck size={22} strokeWidth={1.4} className="text-[#1684fa]" /><h3 className="mt-7 font-display text-xl">Güven, içgüdü gibi</h3><p className="mt-3 max-w-[280px] text-sm leading-6 text-white/50">Akıllı algılama ve sürücü odaklı sistemlerle çevrenizle uyum içinde kalın.</p><span className="mt-8 block font-display text-xs tracking-[.17em] text-white/35">03 / SÜRÜŞ DESTEĞİ</span>
              </motion.article>
            </div>
            <div className="mt-9 flex items-center gap-2 text-[.67rem] text-white/35"><Gauge size={15} /><span>Teknoloji başlıkları konsept deneyim tanımlarıdır; mevcut bir ürüne ilişkin taahhüt değildir.</span></div>
          </div>
        </section>

        <section id="hakkimizda" className="section-shell scroll-mt-20 py-24 md:py-32" aria-labelledby="about-title">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:items-center">
            <div className="md:col-span-6">
              <span className="font-display text-[clamp(5rem,15vw,12rem)] font-semibold leading-[.75] tracking-[-.1em] text-[#202428]" aria-hidden="true">V.</span>
              <div className="mt-12 h-px w-full bg-white/10" />
              <p className="mt-4 text-[.65rem] tracking-[.18em] text-white/35">İLERİYE AÇILAN BİR FİKİR</p>
            </div>
            <div className="md:col-span-5 md:col-start-8">
              <div className="section-kicker eyebrow mb-5">HİKÂYEMİZ</div>
              <h2 id="about-title" className="font-display text-4xl font-medium leading-tight tracking-[-.05em]">Bir otomobilden fazlası.<br />Bir <span className="text-[#1684fa]">yön duygusu.</span></h2>
              <p className="mt-6 text-sm leading-7 text-white/55">VELTOR, performans ve tasarımın geleceğine dair bağımsız bir konsept deneyimidir. İstanbul’dan ilham alan bu çalışma, otomobili yalnızca bir varış noktası değil; yeni fikirlerin hareket alanı olarak görür.</p>
              <p className="mt-4 text-sm leading-7 text-white/55">Bu sayfadaki tüm modeller ve teknik değerler demo amaçlıdır. VELTOR şu an gerçek bir otomobil üreticisi veya satış kanalı değildir.</p>
            </div>
          </div>
        </section>

        <section id="test-surusu" className="scroll-mt-20 border-t border-white/[.08] bg-[#17191c] py-20 md:py-28" aria-labelledby="test-drive-title">
          <div className="section-shell grid grid-cols-1 gap-12 md:grid-cols-12 md:gap-16">
            <div className="md:col-span-5">
              <div className="section-kicker eyebrow mb-5">İLK KOLTUĞA SEN GEÇ</div>
              <h2 id="test-drive-title" className="font-display text-4xl font-medium leading-[1.03] tracking-[-.055em] md:text-[3.8rem]">Sürüşün nasıl<br />hissettirdiğini <span className="text-[#1684fa]">keşfet.</span></h2>
              <p className="mt-6 max-w-[370px] text-sm leading-7 text-white/55">Bir VELTOR konseptini yakından deneyimlemek için bilgilerinizi ve size uygun zamanı belirtin.</p>
              <div className="mt-10 border-l border-[#1684fa] pl-5">
                <p className="text-xs font-semibold tracking-[.1em]">KONSEPT DENEYİMİ</p>
                <p className="mt-2 text-xs leading-5 text-white/45">Bu form yalnızca arayüz demosudur. Bilgileriniz gönderilmez veya saklanmaz.</p>
              </div>
            </div>
            <div className="md:col-span-7">
              {submitted ? <div role="status" className="flex min-h-[360px] flex-col justify-center border border-[#1684fa]/40 bg-[#1684fa]/[.06] p-7 md:p-10" data-testid="status-form-success">
                <span className="grid h-12 w-12 place-items-center border border-[#1684fa] text-[#1684fa]"><Check size={22} /></span>
                <h3 className="mt-7 font-display text-2xl font-medium">Talebiniz hazır.</h3>
                <p className="mt-3 max-w-md text-sm leading-6 text-white/65">Demo formu başarıyla tamamlandı. Bu bir demodur; hiçbir bilgi gerçekten gönderilmedi veya saklanmadı.</p>
                <p className="mt-4 text-xs leading-6 text-white/45">{vehicles.find((vehicle) => vehicle.id === form.model)?.name} · {form.date} · {form.time}</p>
                <button type="button" onClick={() => { setSubmitted(false); setForm(initialForm); }} className="mt-8 w-fit border-b border-white/35 pb-2 text-xs font-semibold tracking-[.12em] hover:border-[#1684fa]" data-testid="button-new-test-drive">YENİ BİR TALEP OLUŞTUR</button>
              </div> : <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 gap-x-5 gap-y-5 sm:grid-cols-2" data-testid="form-test-drive">
                <Field label="Ad Soyad" id="name" error={errors.name}>
                  <input id="name" name="name" value={form.name} onChange={(e) => updateField('name', e.target.value)} autoComplete="name" aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'error-name' : undefined} placeholder="Adınız ve soyadınız" className="form-input" data-testid="input-full-name" />
                </Field>
                <Field label="E-posta" id="email" error={errors.email}>
                  <input id="email" name="email" type="email" value={form.email} onChange={(e) => updateField('email', e.target.value)} autoComplete="email" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'error-email' : undefined} placeholder="ornek@eposta.com" className="form-input" data-testid="input-email" />
                </Field>
                <Field label="Telefon" id="phone" error={errors.phone}>
                  <input id="phone" name="phone" type="tel" value={form.phone} onChange={(e) => updateField('phone', e.target.value)} autoComplete="tel" aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? 'error-phone' : undefined} placeholder="+90 5__ ___ __ __" className="form-input" data-testid="input-phone" />
                </Field>
                <Field label="İlgilendiğiniz model" id="model" error={errors.model}>
                  <div className="relative">
                    <select id="model" name="model" value={form.model} onChange={(e) => updateField('model', e.target.value)} aria-invalid={Boolean(errors.model)} aria-describedby={errors.model ? 'error-model' : undefined} className="form-input appearance-none pr-10" data-testid="select-model">
                      <option value="">Model seçin</option>{vehicles.map((vehicle) => <option key={vehicle.id} value={vehicle.id}>{vehicle.name}</option>)}
                    </select><ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-white/40" size={16} />
                  </div>
                </Field>
                <Field label="Tercih ettiğiniz tarih" id="date" error={errors.date}>
                  <input id="date" name="date" type="date" min={today} value={form.date} onChange={(e) => updateField('date', e.target.value)} aria-invalid={Boolean(errors.date)} aria-describedby={errors.date ? 'error-date' : undefined} className="form-input date-input" data-testid="input-preferred-date" />
                </Field>
                <Field label="Tercih ettiğiniz saat" id="time" error={errors.time}>
                  <input id="time" name="time" type="time" step={900} value={form.time} onChange={(e) => updateField('time', e.target.value)} aria-invalid={Boolean(errors.time)} aria-describedby={errors.time ? 'error-time' : undefined} className="form-input date-input" data-testid="input-preferred-time" />
                </Field>
                <div className="sm:col-span-2">
                  <Field label="Mesajınız (isteğe bağlı)" id="message">
                    <textarea id="message" name="message" rows={3} value={form.message} onChange={(e) => updateField('message', e.target.value)} placeholder="Eklemek istedikleriniz" className="form-input min-h-24 resize-y" data-testid="input-message" />
                  </Field>
                </div>
                <div className="sm:col-span-2">
                  <button type="submit" className="group flex min-h-[54px] w-full items-center justify-between bg-[#1684fa] px-6 text-xs font-bold tracking-[.12em] text-white transition-colors hover:bg-[#3695ff] sm:w-auto sm:min-w-[250px]" data-testid="button-submit-test-drive">
                    DENEYİM TALEBİ OLUŞTUR <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
                  </button>
                  <p className="mt-4 text-[.67rem] leading-5 text-white/35">Devam ederek bu formun yalnızca demo olduğunu ve bilgi göndermediğini anladığınızı kabul edersiniz.</p>
                </div>
              </form>}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 bg-[#101214]">
        <div className="section-shell grid grid-cols-1 gap-12 py-12 md:grid-cols-12 md:py-16">
          <div className="md:col-span-4">
            <a href="#top" className="font-display text-2xl font-bold tracking-[.16em]" data-testid="link-footer-brand">VELTOR<span className="text-[#1684fa]">.</span></a>
            <p className="mt-4 max-w-[270px] text-xs leading-6 text-white/45">Performansın, tasarımın ve teknolojinin buluştuğu nokta.</p>
            <span className="mt-6 inline-flex items-center gap-2 text-[.63rem] tracking-[.14em] text-white/35"><Wind size={14} className="text-[#1684fa]" /> İSTANBUL · TÜRKİYE</span>
          </div>
          <div className="grid grid-cols-2 gap-8 md:col-span-4">
            <div><p className="eyebrow mb-5">KEŞFET</p><ul className="space-y-3 text-xs text-white/60">
              {navItems.map((item) => <li key={item.href}><a href={item.href} className="line-link hover:text-white" data-testid={`link-footer-${item.href.slice(1)}`}>{item.label}</a></li>)}
              <li><a href="#test-surusu" className="line-link hover:text-white" data-testid="link-footer-test-drive">Test Sürüşü</a></li>
            </ul></div>
            <div><p className="eyebrow mb-5">İLETİŞİM</p><ul className="space-y-3 text-xs text-white/60">
              <li><a href="#test-surusu" className="line-link hover:text-white" data-testid="link-contact-form">Test sürüşü formunu aç</a></li>
              <li><span>Demo formu · bilgi gönderilmez</span></li>
            </ul></div>
          </div>
          <div className="md:col-span-3 md:justify-self-end">
            <p className="eyebrow mb-5">TAKİP ET</p>
            <div className="flex gap-5 text-xs text-white/60"><a href="https://www.instagram.com/" target="_blank" rel="noreferrer" className="line-link hover:text-white" data-testid="link-social-instagram">Instagram</a><a href="https://www.linkedin.com/" target="_blank" rel="noreferrer" className="line-link hover:text-white" data-testid="link-social-linkedin">LinkedIn</a></div>
            <a href="#top" className="mt-8 inline-flex items-center gap-2 text-[.65rem] tracking-[.12em] text-white/35 hover:text-white" data-testid="link-back-to-top">BAŞA DÖN <ArrowUpRight size={13} /></a>
          </div>
        </div>
        <div className="section-shell flex flex-col gap-3 border-t border-white/[.08] py-5 text-[.64rem] text-white/35 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} VELTOR — Konsept deneyimi. Tüm hakları saklıdır.</p>
          <div className="flex gap-5"><button type="button" onClick={() => setLegalOpen('privacy')} className="hover:text-white" data-testid="button-privacy">Gizlilik</button><button type="button" onClick={() => setLegalOpen('terms')} className="hover:text-white" data-testid="button-terms">Kullanım koşulları</button></div>
        </div>
      </footer>

      {legalOpen && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-5" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setLegalOpen(null); }}>
        <section role="dialog" aria-modal="true" aria-labelledby="legal-title" className="w-full max-w-lg border border-white/15 bg-[#17191c] p-7 md:p-9" data-testid="dialog-legal">
          <div className="flex items-start justify-between gap-4"><div><p className="eyebrow">VELTOR · BİLGİLENDİRME</p><h2 id="legal-title" className="mt-3 font-display text-2xl">{legalOpen === 'privacy' ? 'Gizlilik' : 'Kullanım koşulları'}</h2></div><button type="button" onClick={() => setLegalOpen(null)} aria-label="Pencereyi kapat" className="grid h-9 w-9 place-items-center border border-white/20" data-testid="button-close-legal"><X size={17} /></button></div>
          <p className="mt-5 text-sm leading-7 text-white/60">{legalOpen === 'privacy' ? 'VELTOR, bu konsept sayfasında girilen form bilgilerini hiçbir sunucuya göndermez ve saklamaz. Tüm model ve form etkileşimleri yalnızca tarayıcınızda çalışan bir demodur.' : 'VELTOR web deneyimi, bağımsız bir konsept sunumudur. Araç adları, görseller ve teknik değerler demo amaçlıdır; satış, ürün veya performans vaadi oluşturmaz.'}</p>
          <button type="button" onClick={() => setLegalOpen(null)} className="mt-7 border border-white/25 px-5 py-3 text-xs font-semibold tracking-[.1em] hover:border-[#1684fa]" data-testid="button-dismiss-legal">ANLADIM</button>
        </section>
      </div>}
    </div>
  );
}

function Field({ label, id, error, children }: { label: string; id: string; error?: string; children: ReactNode }) {
  return <div className="min-w-0">
    <label htmlFor={id} className="mb-2 block text-[.67rem] font-semibold tracking-[.08em] text-white/70">{label}</label>
    {children}
    {error && <p id={`error-${id}`} className="mt-2 text-xs text-[#ff9d9d]" role="alert" data-testid={`error-${id}`}>{error}</p>}
  </div>;
}

export default App;
