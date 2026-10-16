import { useMemo, useState } from 'react';
import { ArrowRight, ArrowUpDown, Heart, Search, Scale, X } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  formatDemoPrice,
  type Vehicle,
  type VehicleBodyType,
} from '@/data/vehicles';
import { VehicleImage } from '@/components/VehicleImage';

type VehicleCatalogProps = {
  vehicles: Vehicle[];
  activeVehicleId: string;
  favoriteIds: string[];
  compareIds: string[];
  storageAvailable: boolean;
  catalogMessage: string;
  onSelectVehicle: (vehicle: Vehicle) => void;
  onToggleFavorite: (vehicle: Vehicle) => void;
  onToggleCompare: (vehicle: Vehicle) => void;
};

type CategoryFilter = 'all' | 'coupe' | 'sedan' | 'suv' | 'electric';
type SortOrder = 'featured' | 'price-asc' | 'price-desc';

const categories: { value: CategoryFilter; label: string }[] = [
  { value: 'all', label: 'Tüm modeller' },
  { value: 'coupe', label: 'Coupe' },
  { value: 'sedan', label: 'Sedan' },
  { value: 'suv', label: 'SUV' },
  { value: 'electric', label: 'Elektrikli' },
];

const categoryNames: Record<VehicleBodyType, string> = {
  Coupe: 'Coupe',
  Sedan: 'Sedan',
  SUV: 'SUV',
};

export function VehicleCatalog({
  vehicles,
  activeVehicleId,
  favoriteIds,
  compareIds,
  storageAvailable,
  catalogMessage,
  onSelectVehicle,
  onToggleFavorite,
  onToggleCompare,
}: VehicleCatalogProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [sort, setSort] = useState<SortOrder>('featured');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const reduceMotion = useReducedMotion();

  const visibleVehicles = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase('tr-TR');

    const filtered = vehicles.filter((vehicle) => {
      const matchesCategory =
        category === 'all' ||
        (category === 'electric'
          ? vehicle.isElectric
          : vehicle.bodyType.toLocaleLowerCase('tr-TR') === category);
      const matchesSearch =
        !normalizedSearch ||
        `${vehicle.name} ${vehicle.bodyType} ${vehicle.description} ${vehicle.powertrain}`
          .toLocaleLowerCase('tr-TR')
          .includes(normalizedSearch);
      const matchesFavorite =
        !favoritesOnly || favoriteIds.includes(vehicle.id);

      return matchesCategory && matchesSearch && matchesFavorite;
    });

    if (sort === 'price-asc') {
      filtered.sort((a, b) => a.price - b.price);
    } else if (sort === 'price-desc') {
      filtered.sort((a, b) => b.price - a.price);
    }

    return filtered;
  }, [category, favoriteIds, favoritesOnly, search, sort, vehicles]);

  return (
    <>
      <section
        id="modeller"
        className="section-shell scroll-mt-20 pb-20 pt-20 md:pb-28 md:pt-28"
        aria-labelledby="models-title"
      >
        <div className="mb-9 flex flex-col justify-between gap-6 md:mb-12 md:flex-row md:items-end">
          <div>
            <div className="section-kicker eyebrow mb-5">VELTOR KOLEKSİYONU</div>
            <h2
              id="models-title"
              className="font-display text-4xl font-medium tracking-[-.05em] md:text-[3.5rem]"
            >
              Her yolun bir <span className="text-white/45">karakteri var.</span>
            </h2>
          </div>
          <p className="max-w-[350px] text-sm leading-6 text-white/55">
            Sekiz farklı konfigürasyon. Tek bir ortak nokta: ileriye gitme arzusu.
          </p>
        </div>

        <div className="space-y-5 border-y border-white/10 py-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <label className="relative block w-full lg:max-w-[320px]">
              <span className="sr-only">Modellerde ara</span>
              <Search
                aria-hidden="true"
                size={17}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/40"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Model veya güç aktarımı ara"
                className="form-input pl-10"
                data-testid="input-model-search"
              />
            </label>

            <div
              className="flex flex-wrap gap-2"
              role="group"
              aria-label="Araç sınıfı filtresi"
            >
              {categories.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setCategory(item.value)}
                  aria-pressed={category === item.value}
                  className={`min-h-10 border px-3 text-xs transition-colors ${
                    category === item.value
                      ? 'border-[#1684fa] bg-[#1684fa] text-white'
                      : 'border-white/15 text-white/60 hover:border-white/40 hover:text-white'
                  }`}
                  data-testid={`button-filter-${item.value}`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <label className="relative">
                <span className="sr-only">Fiyata göre sırala</span>
                <ArrowUpDown
                  aria-hidden="true"
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/40"
                />
                <select
                  value={sort}
                  onChange={(event) =>
                    setSort(event.target.value as SortOrder)
                  }
                  className="form-input min-h-10 w-auto min-w-[190px] pl-9 pr-8"
                  data-testid="select-model-sort"
                >
                  <option value="featured">Öne çıkan sıralama</option>
                  <option value="price-asc">Fiyat: artan</option>
                  <option value="price-desc">Fiyat: azalan</option>
                </select>
              </label>
              <button
                type="button"
                onClick={() => setFavoritesOnly((value) => !value)}
                aria-pressed={favoritesOnly}
                className={`inline-flex min-h-10 items-center gap-2 border px-3 text-xs transition-colors ${
                  favoritesOnly
                    ? 'border-[#1684fa] text-white'
                    : 'border-white/15 text-white/60 hover:border-white/40 hover:text-white'
                }`}
                data-testid="button-filter-favorites"
              >
                <Heart
                  size={14}
                  aria-hidden="true"
                  fill={favoritesOnly ? 'currentColor' : 'none'}
                />
                Favorilerim ({favoriteIds.length})
              </button>
              {compareIds.length > 0 && (
                <a
                  href="#vehicle-compare"
                  className="inline-flex min-h-10 items-center gap-2 border border-white/15 px-3 text-xs text-white/70 transition-colors hover:border-[#1684fa] hover:text-white"
                  data-testid="link-jump-to-comparison"
                >
                  <Scale size={14} aria-hidden="true" />
                  Karşılaştırma ({compareIds.length})
                </a>
              )}
            </div>
            <p
              className="text-xs text-white/45"
              aria-live="polite"
              data-testid="text-catalog-result-count"
            >
              {visibleVehicles.length} model gösteriliyor
              {!storageAvailable && ' · Favoriler bu oturumda saklanıyor'}
            </p>
          </div>
        </div>

        {catalogMessage && (
          <p
            role="status"
            aria-live="polite"
            className="mt-4 text-xs text-[#a8cfff]"
            data-testid="status-catalog-message"
          >
            {catalogMessage}
          </p>
        )}

        {visibleVehicles.length > 0 ? (
          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {visibleVehicles.map((vehicle, index) => {
              const isFavorite = favoriteIds.includes(vehicle.id);
              const isCompared = compareIds.includes(vehicle.id);
              const compareDisabled = compareIds.length >= 3 && !isCompared;

              return (
                <motion.article
                  key={vehicle.id}
                  initial={
                    reduceMotion ? false : { opacity: 0, y: 18 }
                  }
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.18 }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.42,
                    delay: reduceMotion ? 0 : Math.min(index % 4, 3) * 0.055,
                  }}
                  className={`model-card group relative overflow-hidden border bg-[#181a1d] transition-colors ${
                    activeVehicleId === vehicle.id
                      ? 'border-[#1684fa]/70'
                      : 'border-white/[.09] hover:border-white/30'
                  }`}
                  data-testid={`card-model-${vehicle.id}`}
                >
                  <div className="relative aspect-[1.26/1] overflow-hidden">
                    <VehicleImage
                      src={vehicle.image}
                      alt={`${vehicle.name}, ${categoryNames[vehicle.bodyType]} konsept otomobil`}
                      loading="lazy"
                      decoding="async"
                      className="model-image h-full w-full object-cover"
                      data-testid={`img-model-${vehicle.id}`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#141618]/90 via-transparent to-black/10" />
                    <span className="absolute left-5 top-5 font-display text-[.66rem] tracking-[.18em] text-white/70">
                      {categoryNames[vehicle.bodyType].toUpperCase()}
                      {vehicle.isElectric ? ' · ELEKTRİKLİ' : ''}
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(vehicle)}
                      aria-label={
                        isFavorite
                          ? `${vehicle.name} favorilerden çıkar`
                          : `${vehicle.name} favorilere ekle`
                      }
                      aria-pressed={isFavorite}
                      className="absolute right-3 top-3 z-10 grid h-10 w-10 place-items-center border border-white/30 bg-black/40 text-white transition-colors hover:border-[#1684fa] hover:bg-[#1684fa]"
                      data-testid={`button-favorite-${vehicle.id}`}
                    >
                      <Heart
                        size={17}
                        aria-hidden="true"
                        fill={isFavorite ? 'currentColor' : 'none'}
                      />
                    </button>
                    <span className="absolute bottom-5 left-5 text-[.62rem] font-semibold tracking-[.17em] text-[#a8cfff]">
                      {vehicle.powertrain.toUpperCase()}
                    </span>
                  </div>

                  <div className="px-5 pb-5 pt-4">
                    <h3 className="font-display text-[1.35rem] font-semibold tracking-[-.04em]">
                      {vehicle.name}
                    </h3>
                    <p className="mt-2 min-h-[42px] text-xs leading-5 text-white/50">
                      {vehicle.description}
                    </p>
                    <div className="mt-4 flex items-end justify-between gap-2 border-t border-white/10 pt-4">
                      <div>
                        <span className="eyebrow !text-[.55rem]">
                          DEMO BAŞLANGIÇ FİYATI
                        </span>
                        <p className="mt-1 font-display text-lg">
                          {formatDemoPrice(vehicle.price)}
                        </p>
                      </div>
                      <span className="text-right text-[.65rem] leading-5 text-white/45">
                        {vehicle.power}
                        <br />
                        0–100 {vehicle.acceleration}
                      </span>
                    </div>
                    <div className="mt-4 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onSelectVehicle(vehicle)}
                        className="inline-flex min-h-11 items-center gap-2 text-xs font-bold tracking-[.08em] text-white transition-colors hover:text-[#8cc5ff]"
                        data-testid={`button-view-model-${vehicle.id}`}
                      >
                        MODELİ İNCELE <ArrowRight size={15} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleCompare(vehicle)}
                        disabled={compareDisabled}
                        aria-pressed={isCompared}
                        className={`min-h-11 border px-3 text-[.65rem] transition-colors disabled:cursor-not-allowed disabled:opacity-35 ${
                          isCompared
                            ? 'border-[#1684fa] bg-[#1684fa]/10 text-white'
                            : 'border-white/15 text-white/55 hover:border-white/40 hover:text-white'
                        }`}
                        data-testid={`button-compare-${vehicle.id}`}
                      >
                        {isCompared ? 'EKLENDİ' : 'KARŞILAŞTIR'}
                      </button>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        ) : (
          <div
            className="mt-7 border border-white/10 bg-white/[.02] px-6 py-12 text-center"
            data-testid="empty-catalog"
          >
            <p className="font-display text-xl">Bu ölçütlerde model bulunamadı.</p>
            <p className="mt-2 text-sm text-white/50">
              Arama veya filtreleri temizleyip tekrar deneyin.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCategory('all');
                setFavoritesOnly(false);
                setSort('featured');
              }}
              className="mt-5 inline-flex min-h-11 items-center gap-2 border border-white/20 px-4 text-xs font-semibold hover:border-[#1684fa]"
              data-testid="button-clear-catalog-filters"
            >
              <X size={14} aria-hidden="true" /> Filtreleri temizle
            </button>
          </div>
        )}

        <p
          className="mt-6 text-[.68rem] leading-5 text-white/40"
          data-testid="text-demo-disclaimer"
        >
          * Fiyatlar ve teknik özellikler yalnızca konsept deneyimi için hazırlanmış örnek demo verileridir; gerçek piyasa değerlerini, ürün özelliklerini veya doğrulanmış iddiaları temsil etmez.
        </p>
      </section>

      <section
        id="vehicle-compare"
        className="scroll-mt-20 border-y border-white/[.08] bg-[#151719] py-14 md:py-20"
        aria-labelledby="compare-title"
      >
        <div className="section-shell">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="section-kicker eyebrow mb-4">YAN YANA İNCELE</div>
              <h2
                id="compare-title"
                className="font-display text-3xl font-medium tracking-[-.05em] md:text-4xl"
              >
                Modelleri karşılaştır
              </h2>
            </div>
            <span
              className="text-xs text-white/45"
              data-testid="text-compare-count"
            >
              {compareIds.length} / 3 model seçildi
            </span>
          </div>

        {compareIds.length < 2 ? (
            <div
              className="mt-7 border border-dashed border-white/15 px-6 py-9 text-center"
              data-testid="empty-comparison"
            >
              <p className="text-sm text-white/65">
              {compareIds.length === 0
                ? 'Karşılaştırmaya başlamak için katalogdan iki veya üç model ekleyin.'
                : 'Bir model seçildi. Karşılaştırmayı görmek için bir model daha ekleyin.'}
              </p>
            {compareIds.length === 1 && (
              <p className="mt-2 text-xs text-white/40">
                {vehicles.find((vehicle) => vehicle.id === compareIds[0])?.name}
              </p>
            )}
              <a
                href="#modeller"
                className="mt-4 inline-flex min-h-10 items-center gap-2 text-xs font-semibold text-[#8cc5ff] hover:text-white"
                data-testid="link-choose-comparison-models"
              >
                Modelleri gör <ArrowRight size={14} aria-hidden="true" />
              </a>
            </div>
          ) : (
            <div className="mt-7 overflow-x-auto border border-white/10">
              <table
                className="w-full min-w-[680px] border-collapse text-left text-sm"
                data-testid="table-vehicle-comparison"
              >
                <caption className="sr-only">
                  Seçilen VELTOR demo modellerinin fiyat ve teknik özellik karşılaştırması
                </caption>
                <thead>
                  <tr className="border-b border-white/10">
                    <th scope="col" className="w-[180px] p-4 text-xs text-white/40">
                      ÖZELLİK
                    </th>
                    {compareIds.map((id) => {
                      const vehicle = vehicles.find((item) => item.id === id);
                      if (!vehicle) return null;
                      return (
                        <th
                          scope="col"
                          key={id}
                          className="min-w-[170px] p-4 align-top"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-display text-base">
                              {vehicle.name}
                            </span>
                            <button
                              type="button"
                              onClick={() => onToggleCompare(vehicle)}
                              aria-label={`${vehicle.name} karşılaştırmadan çıkar`}
                              className="grid h-8 w-8 shrink-0 place-items-center border border-white/15 text-white/60 hover:border-[#1684fa] hover:text-white"
                              data-testid={`button-remove-compare-${id}`}
                            >
                              <X size={14} aria-hidden="true" />
                            </button>
                          </div>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody>
                  {[
                    {
                      label: 'Araç sınıfı',
                      value: (vehicle: Vehicle) =>
                        `${vehicle.bodyType}${vehicle.isElectric ? ' · Elektrikli' : ''}`,
                    },
                    {
                      label: 'Demo başlangıç fiyatı',
                      value: (vehicle: Vehicle) => formatDemoPrice(vehicle.price),
                    },
                    { label: 'Güç', value: (vehicle: Vehicle) => vehicle.power },
                    {
                      label: '0–100 km/sa',
                      value: (vehicle: Vehicle) => vehicle.acceleration,
                    },
                    {
                      label: 'Menzil / maksimum hız',
                      value: (vehicle: Vehicle) => vehicle.rangeOrSpeed,
                    },
                    {
                      label: 'Güç aktarımı',
                      value: (vehicle: Vehicle) => vehicle.powertrain,
                    },
                  ].map((row) => (
                    <tr
                      key={row.label}
                      className="border-b border-white/[.07] last:border-b-0"
                    >
                      <th
                        scope="row"
                        className="p-4 text-xs font-medium text-white/45"
                      >
                        {row.label}
                      </th>
                      {compareIds.map((id) => {
                        const vehicle = vehicles.find((item) => item.id === id);
                        return (
                          <td key={id} className="p-4 text-white/85">
                            {vehicle ? row.value(vehicle) : '—'}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
