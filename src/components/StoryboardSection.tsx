import React, { useEffect, useRef, useState } from 'react';
import { SCENES, formatTimecode } from '../animation/timeline';
import { renderAnimationFrame } from '../animation/canvasRenderer';
import { FEEDBACK_RECORDS, FeedbackItem } from '../data/productionDossier';
import { Play, MessageSquarePlus } from 'lucide-react';

interface StoryboardSectionProps {
  onJumpToScene: (startTime: number) => void;
}

const ScenePreviewThumb: React.FC<{ startTime: number; duration: number; title: string }> = ({
  startTime,
  duration,
  title,
}) => {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    renderAnimationFrame(ctx, canvas.width, canvas.height, {
      time: startTime + Math.min(14, duration * 0.55),
      reducedMotion: true,
    });
  }, [startTime, duration]);

  return (
    <canvas
      ref={ref}
      width={480}
      height={270}
      aria-label={`${title} үзэгдлийн урьдчилан харах зураг`}
      className="w-full aspect-video rounded-lg border border-slate-200 bg-slate-100 block"
    />
  );
};

export const StoryboardSection: React.FC<StoryboardSectionProps> = ({
  onJumpToScene,
}) => {
  const [feedbackList, setFeedbackList] = useState<FeedbackItem[]>(() => {
    try {
      const saved = localStorage.getItem('pedalsafe_4min_feedback_mn_v1');
      if (saved) return JSON.parse(saved);
    } catch {
      // Анхны өгөгдлийг ашиглана
    }
    return FEEDBACK_RECORDS;
  });

  const [reviewer, setReviewer] = useState('');
  const [role, setRole] = useState('Хяналтын гишүүн');
  const [sceneRef, setSceneRef] = useState('2-р үзэгдэл');
  const [comment, setComment] = useState('');
  const [actionTaken, setActionTaken] = useState('');

  const handleAddFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewer.trim() || !comment.trim()) return;
    const next: FeedbackItem = {
      id: `fb-${Date.now()}`,
      reviewer: reviewer.trim(),
      role: role.trim(),
      date: new Date().toISOString().slice(0, 10),
      sceneRef,
      comment: comment.trim(),
      actionTaken: actionTaken.trim() || 'Дараагийн засварт тусгахаар бүртгэв.',
    };
    const updated = [next, ...feedbackList];
    setFeedbackList(updated);
    try {
      localStorage.setItem('pedalsafe_4min_feedback_mn_v1', JSON.stringify(updated));
    } catch {
      // Санах ойн хязгаарыг алгасах
    }
    setReviewer('');
    setComment('');
    setActionTaken('');
  };

  return (
    <section id="storyboard" className="space-y-10">
      <div className="space-y-2 max-w-3xl">
        <p className="text-xs font-medium text-slate-500">
          2.4 Storyboard (4:00 · 7 үзэгдэл) · 3. B.P4 Санал хүсэлт ба тэмдэглэгээтэй засвар
        </p>
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
          4 Минутын Storyboard ба Дизайны Тэмдэглэгээ
        </h2>
        <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
          «Дуулгаа өмсөөрэй!» 4 минутын (240 секунд) бүтээлийн 7 үзэгдэл тус бүрийн төлөвлөлт болон буяны байгууллагын зохицуулагч, багш, хүүхдүүдийн саналд тулгуурлан хийсэн тэмдэглэгээтэй өөрчлөлтүүд.
        </p>
      </div>

      {/* 7-Үзэгдлийн Визуал Storyboard Картууд */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {SCENES.map((scene) => (
          <article
            key={scene.id}
            className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                <span className="font-mono tabular-nums">
                  {formatTimecode(scene.start)}–{formatTimecode(scene.end)} ({scene.duration} сек)
                </span>
                <span>Үзэгдэл {scene.id}</span>
              </div>

              <ScenePreviewThumb startTime={scene.start} duration={scene.duration} title={scene.title} />

              <div className="space-y-1.5">
                <h3 className="text-base font-semibold text-slate-900">
                  {scene.title.split(' (')[0]}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  <strong className="text-slate-800">Анхны төлөвлөгөө:</strong> {scene.storyboardNote}
                </p>
                <p className="text-xs text-blue-950 bg-blue-50/70 border border-blue-100 rounded-lg p-2.5 leading-relaxed">
                  <strong>Саналд тулгуурласан тэмдэглэгээ:</strong> {scene.annotationNote}
                </p>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
              <span className="text-[11px] text-slate-500 truncate">
                {scene.keyTechnique}
              </span>
              <button
                onClick={() => onJumpToScene(scene.start)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-3 h-3 fill-current" />
                <span>Үзэх</span>
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* 3. B.P4 Цуглуулсан санал хүсэлт ба засварын бүртгэл */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">
              3. B.P4 – Цуглуулсан санал хүсэлт ба хийсэн өөрчлөлтийн бүртгэл
            </h3>
            <p className="text-xs text-slate-500">
              Буяны байгууллагын зохицуулагч, багш, үе тэнгийн аниматор болон 8–9 насны хүүхдүүдээс авсан саналын дүн
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-500">
            Нийт {feedbackList.length} санал
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-500">
                <th className="py-2.5 pr-4 font-medium">Санал өгсөн хүн</th>
                <th className="py-2.5 pr-4 font-medium">Огноо</th>
                <th className="py-2.5 pr-4 font-medium">Хэсэг</th>
                <th className="py-2.5 pr-4 font-medium">Санал хүсэлт</th>
                <th className="py-2.5 font-medium">Дизайнд хийсэн өөрчлөлт</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {feedbackList.map((item) => (
                <tr key={item.id} className="align-top">
                  <td className="py-3 pr-4 whitespace-nowrap">
                    <div className="font-medium text-slate-900">{item.reviewer}</div>
                    <div className="text-xs text-slate-500">{item.role}</div>
                  </td>
                  <td className="py-3 pr-4 font-mono tabular-nums text-xs text-slate-500 whitespace-nowrap">
                    {item.date}
                  </td>
                  <td className="py-3 pr-4 text-xs font-medium text-slate-700 whitespace-nowrap">
                    {item.sceneRef}
                  </td>
                  <td className="py-3 pr-4 text-xs text-slate-600 leading-relaxed min-w-[210px]">
                    {item.comment}
                  </td>
                  <td className="py-3 text-xs text-slate-800 leading-relaxed min-w-[210px]">
                    {item.actionTaken}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <form onSubmit={handleAddFeedback} className="pt-4 border-t border-slate-200 space-y-3">
          <div className="flex items-center gap-2 text-sm font-medium text-slate-900">
            <MessageSquarePlus className="w-4 h-4 text-blue-600" />
            <span>Шинэ санал хүсэлт нэмж бүртгэх</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input
              type="text"
              value={reviewer}
              onChange={(e) => setReviewer(e.target.value)}
              placeholder="Жишээ: Багш / Эцэг эх"
              className="px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-blue-500"
            />
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="Үүрэг"
              className="px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-blue-500"
            />
            <select
              value={sceneRef}
              onChange={(e) => setSceneRef(e.target.value)}
              className="px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-blue-500"
            >
              {SCENES.map((s) => (
                <option key={s.id} value={`${s.id}-р үзэгдэл`}>
                  {s.title}
                </option>
              ))}
              <option value="Бүтэн 4:00 кино">Бүтэн 4:00 кино</option>
            </select>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Санал бүртгэх
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Ирсэн санал хүсэлт..."
              className="px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-blue-500"
            />
            <input
              type="text"
              value={actionTaken}
              onChange={(e) => setActionTaken(e.target.value)}
              placeholder="Дизайнд хийсэн сайжруулалт..."
              className="px-3 py-2 text-sm rounded-lg border border-slate-200 focus:outline-none focus:border-blue-500"
            />
          </div>
        </form>
      </div>
    </section>
  );
};
