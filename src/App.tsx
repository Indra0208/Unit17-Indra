import { useState } from 'react';
import { AnimationPlayer } from './components/AnimationPlayer';
import { StoryboardSection } from './components/StoryboardSection';
import { DossierSections } from './components/DossierSections';

export default function App() {
  const [seekTarget, setSeekTarget] = useState<number | null>(null);

  const jumpToScene = (startTime: number) => {
    setSeekTarget(startTime === seekTarget ? startTime + 0.001 : startTime);
    const el = document.getElementById('animation');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#animation"
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 font-[family-name:var(--font-display)]"
          >
            Дуулгаа өмсөөрэй
          </a>

          <nav
            aria-label="Үндсэн хэсгүүд"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <a
              href="#animation"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              4:00 Анимэйшн
            </a>
            <a
              href="#storyboard"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Storyboard
            </a>
            <a
              href="#design-brief"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Дизайн ба Бриф
            </a>
            <a
              href="#testing"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Тест ба Оновчлол
            </a>
            <a
              href="#evaluation"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Үнэлгээ
            </a>
          </nav>

          <div className="shrink-0">
            <button
              onClick={() => jumpToScene(0)}
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              0:00 Эхнээс үзэх
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-20">
        <div className="space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-2 max-w-3xl">
              <p className="text-xs font-medium text-slate-500">
                Unit 17: Дижитал хөдөлгөөнт дүрс ба эффект · 7–9 нас · Яг 4:00 (240 сек)
              </p>
              <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
                «Дуулгаа өмсөөрэй!» 4 Минутын Хөдөлгөөнт Бүтээл
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Маяа, Лео, Сэм болон Пип хэрмийн 7 үзэгдэлтэй, тарвасны туршилт, 2-V-1 дүрэм, After Effects Glow/Mask эффект болон хөгжим, 14 дууны эффекттэй 4 минутын анимэйшн ба B.P3–BC.D3 шалгуурыг бүрэн хангасан тайлан.
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-500 shrink-0">
              <span className="font-mono tabular-nums">7 Үзэгдэл · 4:00 (240с)</span>
              <span aria-hidden="true">·</span>
              <span>AE Glow &amp; Mask Эффект</span>
            </div>
          </div>

          <AnimationPlayer externalSeekTime={seekTarget} />
        </div>

        <StoryboardSection onJumpToScene={jumpToScene} />

        <DossierSections />
      </main>

      <footer className="border-t border-slate-200 bg-white py-8 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <span>
            Unit 17 · «Дуулгаа өмсөөрэй!» 4 Минутын Анимэйшн ба Нотолгооны баримт бичиг
          </span>
          <div className="flex items-center gap-6">
            <a href="#assets" className="hover:text-slate-900 transition-colors">
              Эх сурвалж
            </a>
            <a href="#testing" className="hover:text-slate-900 transition-colors">
              Тестийн тайлан
            </a>
            <a href="#evaluation" className="hover:text-slate-900 transition-colors">
              Багшийн гэрчлэл
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
