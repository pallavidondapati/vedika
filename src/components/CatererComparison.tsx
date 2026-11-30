import { useState } from 'react';
import { AlertTriangle, CheckCircle2, ExternalLink, MapPin, XCircle } from 'lucide-react';
import { ComparisonSummary, formatDishLabel, formatINR } from '../data/caterers';
import { STRINGS } from '../data/i18n';
import { CatererId, SupportedLanguage } from '../types/vedika';

interface CatererComparisonProps {
  language: SupportedLanguage;
  comparison: ComparisonSummary;
  location: string;
  budget: number;
  guests: number;
  selectedId: CatererId | null;
  onSelectCaterer: (id: CatererId) => void;
  onChangeBudget: () => void;
}

function DrawnThaliIllustration({ label }: { label: string }) {
  return (
    <svg
      viewBox="0 0 400 220"
      role="img"
      aria-label={label}
      className="w-full h-full object-cover bg-[#F4EDE1]"
    >
      <rect width="400" height="220" fill="#F4EDE1" />
      {/* Banana leaf */}
      <path
        d="M36 62 C95 36, 300 36, 366 64 C372 110, 366 164, 352 184 C270 198, 120 196, 44 176 C28 142, 28 96, 36 62 Z"
        fill="#4D8B31"
        stroke="#3A6E23"
        strokeWidth="3"
      />
      {/* Leaf central vein */}
      <path d="M40 118 Q200 114 362 118" stroke="#76B04F" strokeWidth="3" fill="none" />
      {/* Rice mound */}
      <ellipse cx="235" cy="144" rx="54" ry="30" fill="#FFFDF8" stroke="#E5DEC9" strokeWidth="2" />
      <circle cx="225" cy="138" r="7" fill="#F6C945" />
      {/* Sambar brass bowl */}
      <circle cx="122" cy="144" r="32" fill="#B57C2E" />
      <circle cx="122" cy="144" r="26" fill="#D97A18" />
      <circle cx="116" cy="139" r="5" fill="#F4B43A" />
      {/* Curry 1 */}
      <circle cx="145" cy="82" r="24" fill="#8E4A24" />
      <circle cx="145" cy="82" r="19" fill="#B65B2A" />
      {/* Curry 2 */}
      <circle cx="215" cy="80" r="24" fill="#607B32" />
      <circle cx="215" cy="80" r="19" fill="#7EA042" />
      {/* Sweet bowl */}
      <circle cx="294" cy="84" r="22" fill="#B57C2E" />
      <circle cx="294" cy="84" r="17" fill="#E89E1E" />
      <circle cx="294" cy="84" r="8" fill="#F7C552" />
    </svg>
  );
}

export function CatererComparison({
  language,
  comparison,
  location,
  budget,
  guests,
  selectedId,
  onSelectCaterer,
  onChangeBudget,
}: CatererComparisonProps) {
  const t = STRINGS[language];
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const recommendedIds = new Set(comparison.cheapestWithinBudget.map((q) => q.caterer.id));
  const noneWithinBudget = comparison.cheapestWithinBudget.length === 0;

  const mapsQuery = encodeURIComponent(location.trim() || 'Vizianagaram');
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=caterers+in+${mapsQuery}`;

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-xl sm:text-2xl font-semibold text-[#241715]">
          {language === 'te-IN' ? 'క్యాటరర్ల పోలిక' : 'Caterer Quote Comparison'}
        </h2>
        <span className="text-sm font-medium text-[#63514D] tabular-nums">
          {guests} {language === 'te-IN' ? 'మంది' : 'guests'} · {t.fields.budget}:{' '}
          {formatINR(budget)}
        </span>
      </div>

      {/* Over-budget notice if nothing fits */}
      {noneWithinBudget && comparison.cheapestAvailableOverall && (
        <div className="rounded-xl bg-[#FDF3DC] border border-[#E09100] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[#9C5C00] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="text-sm text-[#241715]">
              {language === 'te-IN' ? (
                <>
                  మీ బడ్జెట్ ({formatINR(budget)}) లోపల ఏ క్యాటరర్ సరిపోలేదు. అందుబాటులో ఉన్న తక్కువ ధర{' '}
                  <strong>క్యాటరర్ {comparison.cheapestAvailableOverall.caterer.id}</strong> (
                  {formatINR(comparison.cheapestAvailableOverall.total)}), ఇది{' '}
                  <strong>{formatINR(comparison.cheapestAvailableOverall.excessOverBudget)}</strong>{' '}
                  ఎక్కువ.
                </>
              ) : (
                <>
                  Nothing fits within your {formatINR(budget)} budget. The cheapest available option
                  is <strong>Caterer {comparison.cheapestAvailableOverall.caterer.id}</strong> at{' '}
                  <strong>{formatINR(comparison.cheapestAvailableOverall.total)}</strong> (exceeds
                  budget by{' '}
                  <strong>{formatINR(comparison.cheapestAvailableOverall.excessOverBudget)}</strong>
                  ).
                </>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onChangeBudget}
            className="min-h-[44px] px-4 py-2 rounded-lg bg-[#7A1C24] hover:bg-[#5C1219] text-[#FBF7F0] text-sm font-semibold shrink-0 cursor-pointer whitespace-nowrap"
          >
            {language === 'te-IN' ? 'బడ్జెట్ మార్చు' : 'Change Budget'}
          </button>
        </div>
      )}

      {/* Sample Quote Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {comparison.quotes.map((quote) => {
          const { caterer, total, withinBudget, excessOverBudget, missingDishes } = quote;
          const isRecommended = recommendedIds.has(caterer.id);
          const isCheapestOver =
            noneWithinBudget && comparison.cheapestAvailableOverall?.caterer.id === caterer.id;
          const isSelected = selectedId === caterer.id;
          const displayName = language === 'te-IN' ? caterer.nameTe : caterer.name;
          const showDrawnFallback = Boolean(brokenImages[caterer.id]);

          return (
            <article
              key={caterer.id}
              className={`rounded-2xl border overflow-hidden flex flex-col justify-between transition-colors ${
                !caterer.available
                  ? 'bg-[#F4EDE1]/70 border-[#DFD2BE] opacity-85'
                  : isSelected
                    ? 'bg-[#FFFFFF] border-[#7A1C24] ring-2 ring-[#7A1C24]/25'
                    : isRecommended || isCheapestOver
                      ? 'bg-[#FFFFFF] border-[#E09100]'
                      : 'bg-[#FFFFFF] border-[#E2D5C1]'
              }`}
            >
              {/* Food Image from public/images with drawn illustration fallback */}
              <div className="relative w-full aspect-[16/10] bg-[#F4EDE1] border-b border-[#E6DAC8] overflow-hidden">
                {showDrawnFallback ? (
                  <DrawnThaliIllustration label={`${displayName} - ${t.illustrativeImageLabel}`} />
                ) : (
                  <img
                    src={caterer.imagePath}
                    alt={`${displayName} - ${t.illustrativeImageLabel}`}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setBrokenImages((prev) => ({ ...prev, [caterer.id]: true }))
                    }
                    className="w-full h-full object-cover"
                  />
                )}
                <div className="px-3 py-1 bg-[#241715]/80 text-[#FBF7F0] text-[11px] font-medium absolute bottom-2 left-2 rounded-md">
                  {t.illustrativeImageLabel}
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  {/* Availability & Budget Status */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
                    {caterer.available ? (
                      <span className="inline-flex items-center gap-1 text-[#1E6B3A]">
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        {t.availableBadge}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[#8E1D17]">
                        <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        {t.unavailableBadge}
                      </span>
                    )}

                    <span className="text-[#63514D]">
                      {withinBudget ? (
                        <span className="text-[#1E6B3A]">
                          {t.withinBudgetBadge}
                          {isRecommended && ` · ${t.recommendedBadge}`}
                        </span>
                      ) : (
                        <span className="text-[#9C5C00]">
                          {t.overBudgetBadge} (+{formatINR(excessOverBudget)})
                        </span>
                      )}
                    </span>
                  </div>

                  {/* Title & Total */}
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-lg font-semibold text-[#241715]">{displayName}</h3>
                    <div className="text-right shrink-0">
                      <div className="text-xs text-[#63514D]">{t.totalLabel}</div>
                      <div className="text-xl font-bold text-[#7A1C24] tabular-nums">
                        {formatINR(total)}
                      </div>
                    </div>
                  </div>

                  {/* Price breakdown: Per plate, Extras, Advance */}
                  <div className="grid grid-cols-3 gap-2 rounded-xl bg-[#FBF7F0] border border-[#EDE3D3] p-2.5 text-center tabular-nums">
                    <div>
                      <div className="text-[11px] text-[#63514D]">{t.perPlateLabel}</div>
                      <div className="text-sm font-semibold text-[#241715]">
                        {formatINR(caterer.pricePerPlate)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[#63514D]">{t.extrasLabel}</div>
                      <div className="text-sm font-semibold text-[#241715]">
                        {formatINR(caterer.extras)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[#63514D]">{t.advanceLabel}</div>
                      <div className="text-sm font-semibold text-[#241715]">
                        {formatINR(caterer.advance)}
                      </div>
                    </div>
                  </div>

                  {/* Menu & Missing Dishes */}
                  <div className="text-xs space-y-1.5">
                    <p className="text-[#63514D]">
                      <span className="font-semibold text-[#241715]">{t.menuLabel}: </span>
                      {caterer.offeredDishes.map((d) => formatDishLabel(d, language)).join(', ')}
                    </p>
                    {missingDishes.length > 0 ? (
                      <p className="text-[#8E1D17] font-medium">
                        {t.missingDishesLabel}:{' '}
                        {missingDishes.map((d) => formatDishLabel(d, language)).join(', ')}
                      </p>
                    ) : (
                      <p className="text-[#1E6B3A] font-medium">{t.allDishesIncluded}</p>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectCaterer(caterer.id)}
                  className={`w-full min-h-[44px] px-4 py-2.5 rounded-xl font-semibold text-sm transition-colors cursor-pointer ${
                    !caterer.available
                      ? 'bg-[#E6DAC8] text-[#63514D] hover:bg-[#DDD0BC]'
                      : isSelected
                        ? 'bg-[#E09100] text-[#241715]'
                        : 'bg-[#7A1C24] hover:bg-[#5C1219] text-[#FBF7F0]'
                  }`}
                >
                  {!caterer.available
                    ? `${caterer.id} · ${t.unavailableBadge}`
                    : `${t.chooseButtonPrefix} ${caterer.id}`}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Separate Real Caterers Lookup Section */}
      <div className="rounded-2xl bg-[#F4EDE1] border border-[#E2D5C1] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-sm font-semibold text-[#241715]">
            <MapPin className="w-4 h-4 text-[#7A1C24]" aria-hidden="true" />
            <span>{t.findRealCaterersBtn}</span>
          </div>
          <p className="text-xs sm:text-sm text-[#63514D] leading-relaxed">
            {t.realListingsDisclaimer}
          </p>
        </div>

        <a
          href={googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#FFFFFF] hover:bg-[#FDF3DC] border border-[#7A1C24] text-[#7A1C24] text-sm font-semibold inline-flex items-center justify-center gap-2 shrink-0 whitespace-nowrap transition-colors"
        >
          <span>{t.findRealCaterersBtn}</span>
          <ExternalLink className="w-4 h-4" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
