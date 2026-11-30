import { Check } from 'lucide-react';
import { formatDishLabel, formatINR } from '../data/caterers';
import { STRINGS } from '../data/i18n';
import { EditableField, FlowStep, FunctionDetails, SupportedLanguage } from '../types/vedika';

interface SummaryLedgerProps {
  language: SupportedLanguage;
  step: FlowStep;
  details: FunctionDetails;
  onEditField?: (field: EditableField) => void;
  allowEdit: boolean;
}

const ORDERED_FIELDS: Array<{ key: EditableField; step: FlowStep }> = [
  { key: 'functionType', step: 'ask_function_type' },
  { key: 'date', step: 'ask_date' },
  { key: 'location', step: 'ask_location' },
  { key: 'guests', step: 'ask_guests' },
  { key: 'foodType', step: 'ask_food_type' },
  { key: 'dishes', step: 'ask_dishes' },
  { key: 'budget', step: 'ask_budget' },
];

export function SummaryLedger({
  language,
  step,
  details,
  onEditField,
  allowEdit,
}: SummaryLedgerProps) {
  const t = STRINGS[language];

  const getFieldValue = (key: EditableField): string | null => {
    switch (key) {
      case 'functionType':
        return details.functionType || null;
      case 'date':
        return details.date || null;
      case 'location':
        return details.location || null;
      case 'guests':
        return details.guests !== null ? `${details.guests}` : null;
      case 'foodType':
        if (!details.foodType) return null;
        return language === 'te-IN'
          ? details.foodType === 'vegetarian'
            ? 'శాకాహారం (Veg)'
            : 'మాంసాహారం (Non-Veg)'
          : details.foodType === 'vegetarian'
            ? 'Vegetarian'
            : 'Non-Vegetarian';
      case 'dishes':
        return details.dishes.length > 0
          ? details.dishes.map((d) => formatDishLabel(d, language)).join(', ')
          : null;
      case 'budget':
        return details.budget !== null ? formatINR(details.budget) : null;
    }
  };

  const completedCount = ORDERED_FIELDS.filter((f) => getFieldValue(f.key) !== null).length;

  return (
    <aside className="rounded-2xl bg-[#F4EDE1] border border-[#E2D5C1] p-5">
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#E2D5C1]">
        <h2 className="text-lg font-semibold text-[#241715]">{t.summaryHeading}</h2>
        <span className="text-sm font-semibold text-[#7A1C24] tabular-nums whitespace-nowrap">
          {completedCount} / {ORDERED_FIELDS.length}
        </span>
      </div>

      {/* Progress bar */}
      <div
        className="w-full h-2 bg-[#E6DAC8] rounded-full overflow-hidden my-3"
        role="progressbar"
        aria-valuenow={completedCount}
        aria-valuemin={0}
        aria-valuemax={ORDERED_FIELDS.length}
        aria-label={t.progressHeading}
      >
        <div
          className="h-full bg-[#E09100] transition-all duration-300"
          style={{ width: `${Math.round((completedCount / ORDERED_FIELDS.length) * 100)}%` }}
        />
      </div>

      <dl className="divide-y divide-[#E6DAC8]">
        {ORDERED_FIELDS.map((item, idx) => {
          const val = getFieldValue(item.key);
          const isCurrent = step === item.step;

          return (
            <div key={item.key} className="py-2.5 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <dt className="text-xs font-semibold text-[#63514D] flex items-center gap-1.5">
                  <span className="tabular-nums">{idx + 1}.</span>
                  <span>{t.fields[item.key]}</span>
                  {isCurrent && (
                    <span className="text-[#7A1C24] font-bold">· {t.listeningLabel}</span>
                  )}
                </dt>
                <dd
                  className={`mt-0.5 text-sm font-medium break-words ${
                    val ? 'text-[#241715]' : 'text-[#9B8983]'
                  }`}
                >
                  {val ?? '—'}
                </dd>
              </div>
              <div className="shrink-0 flex items-center gap-2 pt-0.5">
                {val && (
                  <span
                    className="w-6 h-6 rounded-full bg-[#FDF3DC] text-[#7A1C24] inline-flex items-center justify-center"
                    aria-hidden="true"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </span>
                )}
                {allowEdit && val && onEditField && (
                  <button
                    type="button"
                    onClick={() => onEditField(item.key)}
                    className="min-h-[36px] px-2.5 text-xs font-semibold text-[#7A1C24] hover:bg-[#FDF3DC] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {language === 'te-IN' ? 'మార్చు' : 'Change'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </dl>
    </aside>
  );
}
