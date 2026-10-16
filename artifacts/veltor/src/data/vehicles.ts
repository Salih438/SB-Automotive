export type VehicleBodyType = 'Coupe' | 'Sedan' | 'SUV';

export type Vehicle = {
  id: string;
  name: string;
  bodyType: VehicleBodyType;
  powertrain: string;
  isElectric: boolean;
  description: string;
  price: number;
  image: string;
  gallery: string[];
  power: string;
  acceleration: string;
  rangeOrSpeed: string;
  rangeLabel: string;
  features: string[];
};

export const vehicles: Vehicle[] = [
  {
    id: 'gt',
    name: 'VELTOR GT',
    bodyType: 'Coupe',
    powertrain: 'Turbo benzinli · Arkadan itiş',
    isElectric: false,
    description: 'Her virajda yeniden tanımlanan, saf sürüş hissi.',
    price: 7_900_000,
    image: '/images/model-gt.jpg',
    gallery: ['/images/model-gt.jpg', '/images/model-gt-s.jpg'],
    power: '480 hp',
    acceleration: '3,8 sn',
    rangeOrSpeed: '305 km/sa',
    rangeLabel: 'Maks. hız',
    features: ['Aktif arka kanat', 'Adaptif sürüş modu', 'Karbon seramik frenler'],
  },
  {
    id: 'rs',
    name: 'VELTOR RS',
    bodyType: 'Coupe',
    powertrain: 'Çift turbo benzinli · AWD',
    isElectric: false,
    description: 'Performansın sınırlarını pistten yola taşıyan güç.',
    price: 12_400_000,
    image: '/images/model-rs.jpg',
    gallery: ['/images/model-rs.jpg', '/images/model-rs-track.jpg'],
    power: '620 hp',
    acceleration: '3,1 sn',
    rangeOrSpeed: '332 km/sa',
    rangeLabel: 'Maks. hız',
    features: ['Pist odaklı şasi', 'Değişken tork dağılımı', 'Hafifletilmiş gövde'],
  },
  {
    id: 'e',
    name: 'VELTOR E',
    bodyType: 'Sedan',
    powertrain: 'Çift motorlu elektrik · AWD',
    isElectric: true,
    description: 'Sessiz bir güç. Uzun menzilli, ileriye dönük bir karakter.',
    price: 8_600_000,
    image: '/images/model-e.jpg',
    gallery: ['/images/model-e.jpg', '/images/model-e-range.jpg'],
    power: '460 hp',
    acceleration: '4,2 sn',
    rangeOrSpeed: '610 km',
    rangeLabel: 'Tahmini menzil',
    features: ['Çift motorlu çekiş', 'Isı pompalı iklimlendirme', 'Rejeneratif frenleme'],
  },
  {
    id: 'x',
    name: 'VELTOR X',
    bodyType: 'SUV',
    powertrain: 'Hafif hibrit · AWD',
    isElectric: false,
    description: 'Geniş bir perspektif, her zeminde kendinden emin.',
    price: 9_900_000,
    image: '/images/model-x.jpg',
    gallery: ['/images/model-x.jpg', '/images/model-x-electric.jpg'],
    power: '540 hp',
    acceleration: '4,0 sn',
    rangeOrSpeed: '280 km/sa',
    rangeLabel: 'Maks. hız',
    features: ['Uyarlanabilir havalı süspansiyon', 'Akıllı arazi modu', 'Panoramik cam tavan'],
  },
  {
    id: 'gt-s',
    name: 'VELTOR GT S',
    bodyType: 'Coupe',
    powertrain: 'Turbo benzinli · Arkadan itiş',
    isElectric: false,
    description: 'Grand touring konforunu daha keskin bir karakterle buluşturur.',
    price: 9_850_000,
    image: '/images/model-gt-s.jpg',
    gallery: ['/images/model-gt-s.jpg', '/images/model-gt.jpg'],
    power: '540 hp',
    acceleration: '3,5 sn',
    rangeOrSpeed: '315 km/sa',
    rangeLabel: 'Maks. hız',
    features: ['Sportif egzoz modu', 'Elektronik diferansiyel', 'Geliştirilmiş soğutma'],
  },
  {
    id: 'rs-track',
    name: 'VELTOR RS TRACK',
    bodyType: 'Coupe',
    powertrain: 'Çift turbo benzinli · AWD',
    isElectric: false,
    description: 'Pist günleri için hafifletilmiş, yola çıkmaya hazır bir coupe.',
    price: 14_200_000,
    image: '/images/model-rs-track.jpg',
    gallery: ['/images/model-rs-track.jpg', '/images/model-rs.jpg'],
    power: '680 hp',
    acceleration: '2,9 sn',
    rangeOrSpeed: '340 km/sa',
    rangeLabel: 'Maks. hız',
    features: ['Ayarlanabilir pist süspansiyonu', 'Hafif alaşım jantlar', 'Gelişmiş telemetri'],
  },
  {
    id: 'e-long-range',
    name: 'VELTOR E LONG RANGE',
    bodyType: 'Sedan',
    powertrain: 'Çift motorlu elektrik · AWD',
    isElectric: true,
    description: 'Uzun yolculuklar için menzili ve dinginliği bir araya getirir.',
    price: 9_500_000,
    image: '/images/model-e-range.jpg',
    gallery: ['/images/model-e-range.jpg', '/images/model-e.jpg'],
    power: '520 hp',
    acceleration: '3,9 sn',
    rangeOrSpeed: '680 km',
    rangeLabel: 'Tahmini menzil',
    features: ['Yüksek kapasiteli batarya', 'Hızlı şarj mimarisi', 'Akıllı rota planlama'],
  },
  {
    id: 'x-electric',
    name: 'VELTOR X ELECTRIC',
    bodyType: 'SUV',
    powertrain: 'Çift motorlu elektrik · AWD',
    isElectric: true,
    description: 'Sessiz elektrikli çekişi geniş bir yaşam alanıyla birleştirir.',
    price: 11_800_000,
    image: '/images/model-x-electric.jpg',
    gallery: ['/images/model-x-electric.jpg', '/images/model-x.jpg'],
    power: '510 hp',
    acceleration: '4,1 sn',
    rangeOrSpeed: '560 km',
    rangeLabel: 'Tahmini menzil',
    features: ['Çift motorlu elektrikli çekiş', 'Uyarlanabilir havalı süspansiyon', 'Geniş bagaj alanı'],
  },
];

export const formatDemoPrice = (price: number) =>
  new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    maximumFractionDigits: 0,
  }).format(price);
