import { MapPin, Phone, User, ShieldAlert, RotateCcw } from 'lucide-react';
import { formatDishLabel, formatINR } from '../data/caterers';
import { STRINGS } from '../data/i18n';
import { CatererQuote, FunctionDetails, SupportedLanguage } from '../types/vedika';

interface FinalBookingCardProps {
  language: SupportedLanguage;
  quote: CatererQuote;
  details: FunctionDetails;
  onStartOver: () => void;
}

export function FinalBookingCard({
  language,
  quote,
  details,
  onStartOver,
}: FinalBookingCardProps) {
  const t = STRINGS[language];
  const { caterer, total, missingDishes } = quote;

  return (
    <section className="space-y-5">
      {/* Mandatory non-booking disclaimer */}
      <div className="rounded-2xl bg-[#FDF3DC] border-2 border-[#E09100] p-4 flex items-start gap-3">
        <ShieldAlert className="w-6 h-6 text-[#9C5C00] shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <h2 className="text-lg font-semibold text-[#241715]">{t.finalHeading}</h2>
          <p className="text-base font-semibold text-[#7A1C24] mt-1">{t.disclaimerBanner}</p>
        </div>
      </div>

      {/* Selected Quote & Dummy Contact */}
      <div className="rounded-2xl bg-[#FFFFFF] border border-[#E2D5C1] p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#EDE3D3]">
          <div>
            <div className="text-xs font-semibold text-[#63514D]">
              {details.functionType} · {details.date} · {details.guests}{' '}
              {language === 'te-IN' ? 'మంది' : 'guests'}
            </div>
            <h3 className="text-xl font-semibold text-[#241715] mt-1">
              {language === 'te-IN' ? caterer.nameTe : caterer.name}
            </h3>
          </div>
          <div className="text-right">
            <div className="text-xs text-[#63514D]">{t.totalLabel}</div>
            <div className="text-2xl font-bold text-[#7A1C24] tabular-nums">{formatINR(total)}</div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 text-center rounded-xl bg-[#FBF7F0] border border-[#EDE3D3] p-3 tabular-nums">
          <div>
            <div className="text-xs text-[#63514D]">{t.perPlateLabel}</div>
            <div className="text-base font-semibold text-[#241715]">
              {formatINR(caterer.pricePerPlate)}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#63514D]">{t.extrasLabel}</div>
            <div className="text-base font-semibold text-[#241715]">{formatINR(caterer.extras)}</div>
          </div>
          <div>
            <div className="text-xs text-[#63514D]">{t.advanceLabel}</div>
            <div className="text-base font-semibold text-[#241715]">
              {formatINR(caterer.advance)}
            </div>
          </div>
        </div>

        {missingDishes.length > 0 && (
          <p className="text-sm text-[#8E1D17] font-medium">
            {t.missingDishesLabel}:{' '}
            {missingDishes.map((d) => formatDishLabel(d, language)).join(', ')}
          </p>
        )}

        <div className="pt-2 space-y-2.5">
          <h4 className="text-sm font-semibold text-[#63514D]">{t.sampleContactHeading}</h4>
          <div className="space-y-2 text-sm text-[#241715]">
            <div className="flex items-center gap-2.5">
              <User className="w-4 h-4 text-[#7A1C24] shrink-0" aria-hidden="true" />
              <span>
                <strong>{t.contactPersonLabel}:</strong>{' '}
                {language === 'te-IN' ? caterer.contactPersonTe : caterer.contactPerson}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-[#7A1C24] shrink-0" aria-hidden="true" />
              <span className="tabular-nums">
                <strong>{t.phoneLabel}:</strong> {caterer.dummyPhone}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <MapPin className="w-4 h-4 text-[#7A1C24] shrink-0" aria-hidden="true" />
              <span>
                <strong>{t.addressLabel}:</strong>{' '}
                {language === 'te-IN' ? caterer.dummyAddressTe : caterer.dummyAddress}
              </span>
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-[#EDE3D3]">
          <button
            type="button"
            onClick={onStartOver}
            className="w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-xl bg-[#7A1C24] hover:bg-[#5C1219] text-[#FBF7F0] font-semibold text-base inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>{t.planAnotherBtn}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
