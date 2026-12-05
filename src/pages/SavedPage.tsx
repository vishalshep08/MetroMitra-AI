import React from 'react';
import { ArrowLeft, Bookmark, Info, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useRouter } from '../context/RouterContext';

export const SavedPage: React.FC = () => {
  const { savedItems, deleteSavedItem, clearSavedItems, t } = useApp();
  const { navigate } = useRouter();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-2">
          <h1 className="text-2xl font-extrabold tracking-tight text-[#172522] sm:text-3xl">
            {t.pages.saved.title}
          </h1>
          <p className="text-sm leading-relaxed text-[#52645E] sm:text-base">
            {t.pages.saved.subtitle}
          </p>
        </div>
        {savedItems.length > 0 && (
          <button
            type="button"
            onClick={clearSavedItems}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#DCE0D7] bg-white px-3.5 py-1.5 text-xs font-bold text-[#52645E] hover:text-red-700"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear all</span>
          </button>
        )}
      </header>

      <div className="flex items-start gap-2.5 rounded-2xl border border-[#DCE0D7] bg-[#ECECE4] p-4 text-xs leading-relaxed text-[#172522]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#123E35]" />
        <span>
          Saved cards are stored locally on this device without raw uploaded media. You can review
          them offline anytime; generating new AI guidance requires internet connectivity.
        </span>
      </div>

      {savedItems.length === 0 ? (
        <div className="rounded-3xl border border-[#DCE0D7] bg-white p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#ECECE4] text-[#123E35]">
            <Bookmark className="h-5 w-5" />
          </div>
          <h2 className="mt-4 text-lg font-extrabold text-[#172522]">
            {t.pages.saved.emptyTitle}
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[#52645E]">
            {t.pages.saved.emptyBody}
          </p>
          <button
            type="button"
            onClick={() => navigate('/scan')}
            className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#123E35] px-5 py-2.5 text-sm font-bold text-[#C9F36B]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{t.home.lensCta}</span>
          </button>
        </div>
      ) : (
        <ul className="space-y-3">
          {savedItems.map((item) => (
            <li
              key={item.id}
              className="rounded-3xl border border-[#DCE0D7] bg-white p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#52645E]">
                    <span className="rounded-full bg-[#123E35] px-2.5 py-0.5 text-[#C9F36B]">
                      {item.kind.replace('_', ' ')}
                    </span>
                    <span>{t.institutions[item.institution]?.label || item.institution}</span>
                    <span>·</span>
                    <span>{new Date(item.savedAt).toLocaleString()}</span>
                  </div>
                  <h2 className="text-base font-extrabold text-[#172522]">{item.title}</h2>
                </div>
                <button
                  type="button"
                  aria-label="Delete saved item"
                  onClick={() => deleteSavedItem(item.id)}
                  className="rounded-xl p-2 text-[#52645E] hover:bg-[#F7F7F2] hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-[#172522]">{item.summary}</p>
              {item.details && item.details.length > 0 && (
                <ul className="mt-2.5 list-disc space-y-1 pl-5 text-xs text-[#52645E]">
                  {item.details.map((d, idx) => (
                    <li key={idx}>{d}</li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
