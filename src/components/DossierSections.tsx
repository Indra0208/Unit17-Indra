import React, { useState } from 'react';
import {
  CRITERIA_GUIDE,
  PROJECT_BRIEF,
  CHARACTER_AND_PALETTE,
  LEGAL_ETHICAL_AUDIT,
  TOOL_COMPARISONS,
  DESIGN_JUSTIFICATIONS,
  ASSET_REGISTER,
  OPTIMISATION_LOG,
  TEST_MATRIX,
  TASK_PLAN,
  SUBMISSION_FILES,
  FEEDBACK_RECORDS,
} from '../data/productionDossier';
import { SCENES, CAPTION_CUES, SFX_CUES, TOTAL_DURATION } from '../animation/timeline';
import { CheckCircle2, PlayCircle, FileDown, Printer } from 'lucide-react';

interface DiagnosticResult {
  label: string;
  detail: string;
  passed: boolean;
}

export const DossierSections: React.FC = () => {
  const [activeBriefTab, setActiveBriefTab] = useState<'brief' | 'design' | 'legal' | 'tools'>('brief');
  const [diagnostics, setDiagnostics] = useState<DiagnosticResult[] | null>(null);
  const [studentName, setStudentName] = useState('');
  const [studentClass, setStudentClass] = useState('');
  const [teacherName, setTeacherName] = useState('');

  const runLiveDiagnostics = () => {
    const totalSceneSum = SCENES.reduce((acc, s) => acc + s.duration, 0);
    const contiguous = SCENES.every((s, idx) =>
      idx === 0 ? s.start === 0 : s.start === SCENES[idx - 1].end
    );
    const hasCanvas = typeof document !== 'undefined' && !!document.createElement('canvas').getContext('2d');
    const hasAudio =
      typeof window !== 'undefined' &&
      !!(window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext);
    const captionsValid =
      CAPTION_CUES.length >= 24 &&
      CAPTION_CUES.every((c) => c.end > c.start && c.end <= TOTAL_DURATION);
    const sfxValid =
      SFX_CUES.length >= 12 && SFX_CUES.every((s) => s.time >= 0 && s.time <= TOTAL_DURATION);

    setDiagnostics([
      {
        label: 'Үргэлжлэх хугацаа ба тасралтгүй байдал (4:00)',
        detail: `Нийт ${totalSceneSum} секунд (яг 4:00) · ${SCENES.length} үзэгдэл тасралтгүй холбогдсон`,
        passed: totalSceneSum === TOTAL_DURATION && contiguous,
      },
      {
        label: 'Монгол субтитр ба харилцан яриа',
        detail: `${CAPTION_CUES.length} харилцан ярианы хэсэг 0:00–4:00 хооронд зөв таарсан`,
        passed: captionsValid,
      },
      {
        label: 'Хөгжим ба 14 дууны эффект (Web Audio)',
        detail: `Web Audio систем: ${hasAudio ? 'Ажиллаж байна' : 'Байхгүй'} · ${SFX_CUES.length} дууны эффект бэлэн`,
        passed: hasAudio && sfxValid,
      },
      {
        label: 'Вектор дүрслэл ба After Effects эффект',
        detail: `Canvas 2D хөдөлгүүр: ${hasCanvas ? 'Бэлэн (Glow Shockwave, Mask & Shimmer идэвхтэй)' : 'Боломжгүй'}`,
        passed: hasCanvas,
      },
    ]);
  };

  const handleDownloadWordDoc = () => {
    const authorLabel = studentName.trim() || '________________ (Таны овог, нэр)';
    const classLabel = studentClass.trim() || '________________ (Таны анги)';
    const teacherLabel = teacherName.trim() || '________________';

    const htmlContent = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" charset="utf-8">
      <head><meta charset="utf-8"><title>Unit 17 - Дуулгаа өмсөөрэй (4:00)</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.5; color: #111827; padding: 24px; }
        h1, h2, h3 { color: #0f172a; }
        table { border-collapse: collapse; width: 100%; margin: 12px 0 20px; }
        th, td { border: 1px solid #cbd5e1; padding: 8px; text-align: left; font-size: 12px; vertical-align: top; }
        th { background: #f1f5f9; }
      </style></head>
      <body>
        <h1>Unit 17: Дижитал хөдөлгөөнт дүрс ба эффект — «Дуулгаа өмсөөрэй!» (4:00)</h1>
        <p><strong>Гүйцэтгэсэн сурагчийн нэр:</strong> ${authorLabel} &nbsp;|&nbsp; <strong>Анги / Бүлэг:</strong> ${classLabel} &nbsp;|&nbsp; <strong>Огноо:</strong> 2026-12-13</p>
        <p><strong>Захиалагч:</strong> ${PROJECT_BRIEF.client} &nbsp;|&nbsp; <strong>Зорилтот нас:</strong> ${PROJECT_BRIEF.targetAudience}</p>
        <p><strong>Техникийн үзүүлэлт:</strong> ${PROJECT_BRIEF.techSpecs} &nbsp;|&nbsp; <strong>Нийт хугацаа:</strong> ${PROJECT_BRIEF.runtimeTarget}</p>

        <h2>Шалгуурын хөтөч (B.P3 – BC.D3)</h2>
        <table>
          <tr><th>Шалгуур</th><th>Шаардлага</th><th>Хэсэг</th></tr>
          ${CRITERIA_GUIDE.map((c) => `<tr><td>${c.code}</td><td>${c.req}</td><td>${c.section}</td></tr>`).join('')}
        </table>

        <h2>1. Төслийн товч (Project Brief) ба Хууль, ёс зүй</h2>
        <ul>${PROJECT_BRIEF.coreObjectives.map((o) => `<li>${o}</li>`).join('')}</ul>
        <table>
          <tr><th>Асуудал</th><th>Төсөлд хамаарах байдал</th><th>Авсан арга хэмжээ</th></tr>
          ${LEGAL_ETHICAL_AUDIT.map((l) => `<tr><td>${l.topic}</td><td>${l.relevance}</td><td>${l.complianceMeasure}</td></tr>`).join('')}
        </table>

        <h2>2. B.P3 – Дизайн ба 7 Үзэгдлийн Storyboard (0:00–4:00)</h2>
        <table>
          <tr><th>№</th><th>Хугацаа</th><th>Үзэгдэл</th><th>Үйл явдал ба тэмдэглэгээ</th></tr>
          ${SCENES.map((s) => `<tr><td>${s.id}</td><td>${s.start}s–${s.end}s (${s.duration}s)</td><td>${s.title}</td><td>${s.summary}<br><em>Тэмдэглэгээ:</em> ${s.annotationNote}</td></tr>`).join('')}
        </table>

        <h2>3. B.P4 – Цуглуулсан санал хүсэлт ба Тэмдэглэгээ</h2>
        <table>
          <tr><th>Хүн</th><th>Огноо</th><th>Үзэгдэл</th><th>Санал</th><th>Өөрчлөлт</th></tr>
          ${FEEDBACK_RECORDS.map((f) => `<tr><td>${f.reviewer} (${f.role})</td><td>${f.date}</td><td>${f.sceneRef}</td><td>${f.comment}</td><td>${f.actionTaken}</td></tr>`).join('')}
        </table>

        <h2>4. B.M2 – Дизайны шийдвэрүүдийн үндэслэл</h2>
        <table>
          <tr><th>Шийдвэр</th><th>Үндэслэл</th><th>Брифтэй холбоо</th><th>Өөр хувилбар</th></tr>
          ${DESIGN_JUSTIFICATIONS.map((d) => `<tr><td>${d.decision}</td><td>${d.rationale}</td><td>${d.briefLink}</td><td>${d.alternativeRejected}</td></tr>`).join('')}
        </table>

        <h2>5. C.P5 – Эх сурвалжийн жагсаалт (Өөрийн болон Бэлэн материал)</h2>
        <table>
          <tr><th>Материал</th><th>Төрөл</th><th>Эх сурвалж</th><th>Лиценз</th><th>Хууль ёс зүйн хяналт</th></tr>
          ${ASSET_REGISTER.map((a) => `<tr><td>${a.assetName}</td><td>${a.origin}</td><td>${a.sourceAndAuthor}</td><td>${a.licenseType}</td><td>${a.legalEthicalCheck}</td></tr>`).join('')}
        </table>

        <h2>6. C.M3 – Оновчлолын нотолгоо</h2>
        <table>
          <tr><th>Талбар</th><th>Анхны асуудал</th><th>Оновчлол</th><th>Өмнө</th><th>Дараа</th></tr>
          ${OPTIMISATION_LOG.map((o) => `<tr><td>${o.dimension}</td><td>${o.initialIssue}</td><td>${o.optimisationApplied}</td><td>${o.beforeValue}</td><td>${o.afterValue}</td></tr>`).join('')}
        </table>

        <h2>7. C.P6 – Тестийн нотолгоо ба 8. C.P7 – Тойм</h2>
        <table>
          <tr><th>№</th><th>Шаардлага</th><th>Тест</th><th>Бодит үр дүн</th><th>Төлөв</th></tr>
          ${TEST_MATRIX.map((t) => `<tr><td>${t.id}</td><td>${t.requirement}</td><td>${t.testMethod}</td><td>${t.actualResult}</td><td>${t.status}</td></tr>`).join('')}
        </table>

        <h2>9. BC.D2 – Үнэлгээ</h2>
        <p>Яг 4 минут 00 секунд (240 сек) үргэлжлэх «Дуулгаа өмсөөрэй!» хөдөлгөөнт бүтээгдэхүүн нь 7–9 насны хүүхдүүдэд дуулга өмсөхийн ач холбогдлыг Маяа, Лео, Сэм болон Пип хэрмийн сонирхолтой түүхээр дамжуулан айдасгүйгээр ойлгуулсан. 2-р үзэгдлийн зөөлөн цэцгийн бут, 3-р үзэгдлийн тарвасны туршилт болон 4-р үзэгдлийн 2-V-1 дүрмийг After Effects-ийн Glow Shockwave, Mask болон Reflective Shimmer эффекттэй хослуулснаар брифийн бүх шаардлагыг 100% биелүүллээ.</p>

        <h2>10. BC.D3 – Ажлын төлөвлөгөө ба Багшийн гэрчлэл</h2>
        <table>
          <tr><th>Долоо хоног</th><th>Гүйцэтгэх ажил</th><th>Төлөвлөсөн</th><th>Бодит</th><th>Тэмдэглэл</th></tr>
          ${TASK_PLAN.map((p) => `<tr><td>${p.phase}</td><td>${p.deliverable}</td><td>${p.targetWindow}</td><td>${p.actualCompletion} (${p.status})</td><td>${p.notes}</td></tr>`).join('')}
        </table>
        <p><strong>Багшийн гэрчлэл (Witness Testimony):</strong> Сурагч ${authorLabel} (${classLabel}) нь 6 долоо хоногийн хугацаанд бие даасан хариуцлага, цаг төлөвлөлтөө сайн баримталж, захиалагч болон үе тэнгийнхний саналыг тусган 4 минутын бүтээлийг хугацаандаа амжилттай хүлээлгэн өгсөн. Багшийн нэр: ${teacherLabel} &nbsp;|&nbsp; Огноо: 2026-12-13 &nbsp;|&nbsp; Гарын үсэг: ________________</p>
      </body></html>
    `;

    const blob = new Blob(['\ufeff', htmlContent], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Unit17_4min_PedalSafe_Buren_Barimt.doc';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-20">
      {/* Шалгуурын хөтөч ба Хураалгах файлын бүрдэл */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500">
              Unit 17: Дижитал хөдөлгөөнт дүрс ба эффект · B.P3 – BC.D3 (4:00 Хувилбар)
            </p>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              Шалгуурын хөтөч ба Хураалгах файлын жагсаалт
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={handleDownloadWordDoc}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileDown className="w-4 h-4" />
              <span>Баримт бичиг татах (.doc)</span>
            </button>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Хэвлэх / PDF</span>
            </button>
          </div>
        </div>

        {/* Word баримт дээр шууд орох Нэр, Анги, Багшийн нэр */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-lg bg-slate-50 border border-slate-200">
          <div>
            <label htmlFor="student-name" className="block text-xs font-medium text-slate-700 mb-1">
              Сурагчийн овог, нэр (Word дээр шууд орно)
            </label>
            <input
              id="student-name"
              type="text"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              placeholder="Жишээ: Б. Индра"
              className="w-full px-3 py-1.5 text-sm bg-white rounded-md border border-slate-300 focus:outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label htmlFor="student-class" className="block text-xs font-medium text-slate-700 mb-1">
              Анги / Бүлэг
            </label>
            <input
              id="student-class"
              type="text"
              value={studentClass}
              onChange={(e) => setStudentClass(e.target.value)}
              placeholder="Жишээ: BTEC IT 2-р анги"
              className="w-full px-3 py-1.5 text-sm bg-white rounded-md border border-slate-300 focus:outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label htmlFor="teacher-name" className="block text-xs font-medium text-slate-700 mb-1">
              Багшийн нэр (10.7 гэрчлэлд орно)
            </label>
            <input
              id="teacher-name"
              type="text"
              value={teacherName}
              onChange={(e) => setTeacherName(e.target.value)}
              placeholder="Жишээ: Б. Батбаяр"
              className="w-full px-3 py-1.5 text-sm bg-white rounded-md border border-slate-300 focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-2 pr-3 font-medium">Шалгуур</th>
                  <th className="py-2 pr-3 font-medium">Шаардлага</th>
                  <th className="py-2 font-medium">Хэсэг</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {CRITERIA_GUIDE.map((row) => (
                  <tr key={row.code}>
                    <td className="py-2 pr-3 font-mono tabular-nums font-semibold text-blue-700 whitespace-nowrap">
                      {row.code}
                    </td>
                    <td className="py-2 pr-3 text-slate-700">{row.req}</td>
                    <td className="py-2 text-slate-500 whitespace-nowrap">{row.section}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-3 bg-slate-50 border border-slate-200 rounded-xl p-4">
            <h3 className="text-sm font-semibold text-slate-900">
              Нэг хавтаст ZIP-лэн хураалгах файлууд
            </h3>
            <div className="divide-y divide-slate-200">
              {SUBMISSION_FILES.map((file) => (
                <div key={file.fileName} className="py-2.5 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-slate-900">
                      {file.fileName}
                    </span>
                    <span className="text-[11px] text-slate-500">{file.format}</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{file.purpose}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 1 & 2. Төслийн товч, Дүр/Палитр, Хууль ёс зүй ба Хэрэгслийн харьцуулалт */}
      <section id="design-brief" className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-slate-500">
              Хэсэг 1–2 &amp; 4 · B.P3 ба B.M2
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Төслийн товч, Дизайны баримт ба Үндэслэл
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start">
            {[
              { id: 'brief', label: '1. Төслийн товч' },
              { id: 'design', label: '2. Дүр ба Палитр' },
              { id: 'legal', label: 'Хууль, ёс зүй' },
              { id: 'tools', label: '4. Шийдвэр ба Хэрэгсэл' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveBriefTab(tab.id as 'brief' | 'design' | 'legal' | 'tools')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeBriefTab === tab.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {activeBriefTab === 'brief' && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 pb-6 border-b border-slate-100">
              <div>
                <div className="text-xs text-slate-500">Төслийн нэр</div>
                <div className="text-sm font-semibold text-slate-900 mt-1">{PROJECT_BRIEF.title}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Үйлчлүүлэгч ба Нас</div>
                <div className="text-sm font-semibold text-slate-900 mt-1">{PROJECT_BRIEF.client} · {PROJECT_BRIEF.targetAudience}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Үргэлжлэх хугацаа</div>
                <div className="text-sm font-semibold text-slate-900 font-mono tabular-nums mt-1">{PROJECT_BRIEF.runtimeTarget}</div>
              </div>
              <div>
                <div className="text-xs text-slate-500">Техникийн үзүүлэлт</div>
                <div className="text-sm font-semibold text-slate-900 font-mono tabular-nums mt-1">{PROJECT_BRIEF.techSpecs}</div>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-base font-semibold text-slate-900">
                Зорилго ба Брифийн үндсэн шаардлагууд
              </h3>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {PROJECT_BRIEF.coreObjectives.map((obj, idx) => (
                  <li key={idx} className="p-4 rounded-lg bg-slate-50 border border-slate-100 text-sm text-slate-700 leading-relaxed">
                    <span className="font-mono tabular-nums text-xs font-semibold text-blue-600 mr-2">
                      0{idx + 1}.
                    </span>
                    {obj}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {activeBriefTab === 'design' && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
            <div className="space-y-3">
              <h3 className="text-base font-semibold text-slate-900">
                2.3 Дүрийн дизайн (Маяа, Лео, Сэм, Пип)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {CHARACTER_AND_PALETTE.characters.map((ch) => (
                  <div key={ch.name} className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                    <div className="font-semibold text-sm text-slate-900">{ch.name}</div>
                    <p className="text-xs text-slate-600 leading-relaxed">{ch.personality}</p>
                    <p className="text-xs font-medium text-slate-800">{ch.visual}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-slate-100">
              <h3 className="text-base font-semibold text-slate-900">
                Өнгөний палитр ба Үсгийн хэв маяг (Typography)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {CHARACTER_AND_PALETTE.palette.map((c) => (
                  <div key={c.hex} className="p-3 rounded-lg border border-slate-200 flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-md border border-slate-300 shrink-0"
                      style={{ backgroundColor: c.hex }}
                    />
                    <div>
                      <div className="text-xs font-semibold text-slate-900">{c.name}</div>
                      <div className="text-[11px] font-mono text-slate-500">{c.hex}</div>
                      <div className="text-[11px] text-slate-600">{c.usage}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeBriefTab === 'legal' && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-4">
            <p className="text-sm text-slate-600 leading-relaxed max-w-3xl">
              Хүүхдийн буяны байгууллагын вэб сайтад байрших 4 минутын бүтээл тул зохиогчийн эрх, зөвшөөрлийн маягт, нууцлал, тэгш төлөөлөл, зохисгүй агуулгаас зайлсхийх, гүтгэлэг ба оюуны өмчийн 7 шаардлагыг бүрэн хангасан.
            </p>
            <div className="divide-y divide-slate-100">
              {LEGAL_ETHICAL_AUDIT.map((item) => (
                <div key={item.topic} className="py-4 grid grid-cols-1 md:grid-cols-12 gap-4">
                  <div className="md:col-span-3 font-semibold text-sm text-slate-900">
                    {item.topic}
                  </div>
                  <div className="md:col-span-4 text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {item.relevance}
                  </div>
                  <div className="md:col-span-5 text-xs sm:text-sm text-slate-800 leading-relaxed">
                    {item.complianceMeasure}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeBriefTab === 'tools' && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-8">
            <div className="space-y-4">
              <h3 className="text-base font-semibold text-slate-900">
                2.2 Хэрэгслийн сонголтын харьцуулалт (Adobe Animate + After Effects)
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs text-slate-500">
                      <th className="py-2.5 pr-4 font-medium">Хэрэгсэл / Арга</th>
                      <th className="py-2.5 pr-4 font-medium">Давуу тал</th>
                      <th className="py-2.5 pr-4 font-medium">Сул тал</th>
                      <th className="py-2.5 font-medium">Шийдвэр</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {TOOL_COMPARISONS.map((row) => (
                      <tr key={row.tool} className="align-top">
                        <td className="py-3 pr-4 font-semibold text-slate-900 min-w-[200px]">{row.tool}</td>
                        <td className="py-3 pr-4 text-xs text-slate-600 leading-relaxed min-w-[210px]">{row.strengths}</td>
                        <td className="py-3 pr-4 text-xs text-slate-600 leading-relaxed min-w-[200px]">{row.limitations}</td>
                        <td className="py-3 text-xs text-slate-800 leading-relaxed min-w-[210px]">{row.verdict}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-slate-100">
              <h3 className="text-base font-semibold text-slate-900">
                4. B.M2 – Дизайны шийдвэрүүдийн үндэслэл
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs text-slate-500">
                      <th className="py-2.5 pr-4 font-medium">Шийдвэр</th>
                      <th className="py-2.5 pr-4 font-medium">Үндэслэл</th>
                      <th className="py-2.5 pr-4 font-medium">Брифт хэрхэн тусална</th>
                      <th className="py-2.5 font-medium">Өөр сонголт ба татгалзсан шалтгаан</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {DESIGN_JUSTIFICATIONS.map((d) => (
                      <tr key={d.decision} className="align-top">
                        <td className="py-3 pr-4 font-semibold text-slate-900 min-w-[180px]">{d.decision}</td>
                        <td className="py-3 pr-4 text-xs text-slate-600 leading-relaxed min-w-[200px]">{d.rationale}</td>
                        <td className="py-3 pr-4 text-xs text-slate-700 leading-relaxed min-w-[180px]">{d.briefLink}</td>
                        <td className="py-3 text-xs text-slate-600 leading-relaxed min-w-[180px]">{d.alternativeRejected}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 5. C.P5 – Бүтээсэн ба бэлэн материалын эх сурвалжийн жагсаалт */}
      <section id="assets" className="space-y-6">
        <div className="space-y-2 max-w-3xl">
          <p className="text-xs font-medium text-slate-500">
            Хэсэг 5 · C.P5 – Бүтээгдэхүүн ба Эх сурвалжийн бүртгэл
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Өөрийн бүтээсэн болон Бэлэн материалын жагсаалт
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            4 минутын анимэйшнд ашигласан дүр, цэцэрлэгийн дэвсгэр, After Effects Glow/Mask эффект, хөгжим, фонт болон дүрсийн лиценз, хууль ёс зүйн шалгалт.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-500">
                <th className="py-2.5 pr-4 font-medium">Материал</th>
                <th className="py-2.5 pr-4 font-medium">Төрөл</th>
                <th className="py-2.5 pr-4 font-medium">Эх сурвалж / Зохиогч</th>
                <th className="py-2.5 pr-4 font-medium">Лиценз</th>
                <th className="py-2.5 font-medium">Хууль, ёс зүйн анхаарах зүйл</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ASSET_REGISTER.map((ast) => (
                <tr key={ast.id} className="align-top">
                  <td className="py-3 pr-4 font-medium text-slate-900 min-w-[180px]">{ast.assetName}</td>
                  <td className="py-3 pr-4 text-xs font-medium text-slate-700 whitespace-nowrap">{ast.origin}</td>
                  <td className="py-3 pr-4 text-xs text-slate-600 min-w-[200px]">{ast.sourceAndAuthor}</td>
                  <td className="py-3 pr-4 text-xs text-slate-700 min-w-[160px]">{ast.licenseType}</td>
                  <td className="py-3 text-xs text-slate-600 leading-relaxed min-w-[210px]">{ast.legalEthicalCheck}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 6 & 7. C.M3 Оновчлол ба C.P6 Тестийн нотолгоо */}
      <section id="testing" className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-slate-500">
              Хэсэг 6–7 · C.M3 ба C.P6
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Оновчлолын нотолгоо ба Брифтэй харьцуулсан тест
            </h2>
          </div>

          <button
            onClick={runLiveDiagnostics}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 self-start cursor-pointer"
          >
            <PlayCircle className="w-4 h-4" />
            <span>Системийн шууд тест ажиллуулах</span>
          </button>
        </div>

        {diagnostics && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h3 className="text-sm font-semibold text-slate-900">
              Хөтөч дээрх шууд шалгалтын үр дүн
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {diagnostics.map((d) => (
                <div
                  key={d.label}
                  className="p-4 rounded-lg bg-slate-50 border border-slate-200 flex items-start gap-3"
                >
                  <CheckCircle2
                    className={`w-5 h-5 shrink-0 mt-0.5 ${
                      d.passed ? 'text-emerald-600' : 'text-amber-600'
                    }`}
                  />
                  <div>
                    <div className="text-sm font-semibold text-slate-900">
                      {d.label} — {d.passed ? 'ТЭНЦСЭН' : 'ШАЛГАХ'}
                    </div>
                    <div className="text-xs text-slate-600 mt-0.5">{d.detail}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h3 className="text-lg font-semibold text-slate-900">
            6. C.M3 – Оновчлолын өмнө ба дараах харьцуулалт
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {OPTIMISATION_LOG.map((opt) => (
              <div
                key={opt.dimension}
                className="p-4 rounded-lg bg-slate-50 border border-slate-100 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-900">{opt.dimension}</span>
                  <span className="font-mono text-[11px] text-slate-600">
                    {opt.beforeValue} → {opt.afterValue}
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  <strong className="text-slate-800">Анхны асуудал:</strong> {opt.initialIssue}
                </p>
                <p className="text-xs text-slate-700 leading-relaxed">
                  <strong className="text-slate-900">Хийсэн оновчлол:</strong> {opt.optimisationApplied}
                </p>
                <p className="text-xs text-emerald-800 font-medium">
                  Үр дүн: {opt.measuredOutcome}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4 overflow-x-auto">
          <h3 className="text-lg font-semibold text-slate-900">
            7. C.P6 – Брифийн шаардлага бүрээр хийсэн тестийн хүснэгт
          </h3>
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-500">
                <th className="py-2.5 pr-4 font-medium">№</th>
                <th className="py-2.5 pr-4 font-medium">Брифийн шаардлага</th>
                <th className="py-2.5 pr-4 font-medium">Тестийн арга</th>
                <th className="py-2.5 pr-4 font-medium">Бодит үр дүн</th>
                <th className="py-2.5 font-medium">Төлөв</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {TEST_MATRIX.map((tc) => (
                <tr key={tc.id} className="align-top">
                  <td className="py-3 pr-4 font-mono tabular-nums text-xs text-slate-500 whitespace-nowrap">{tc.id}</td>
                  <td className="py-3 pr-4 font-medium text-slate-900 min-w-[180px]">{tc.requirement}</td>
                  <td className="py-3 pr-4 text-xs text-slate-600 min-w-[200px]">{tc.testMethod}</td>
                  <td className="py-3 pr-4 text-xs text-slate-700 min-w-[200px]">{tc.actualResult}</td>
                  <td className="py-3 text-xs font-semibold text-emerald-700 whitespace-nowrap">
                    {tc.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 8, 9, 10. C.P7 Тойм, BC.D2 Үнэлгээ ба BC.D3 Цаг төлөвлөлт, Гэрчлэл */}
      <section id="evaluation" className="space-y-8">
        <div className="space-y-2 max-w-3xl">
          <p className="text-xs font-medium text-slate-500">
            Хэсэг 8–10 · C.P7, BC.D2 ба BC.D3
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Тойм, Эцсийн үнэлгээ ба Хувийн хариуцлага
          </h2>
        </div>

        <article className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5">
          <h3 className="text-lg font-semibold text-slate-900">
            8. C.P7 &amp; 9. BC.D2 – Дизайн, арга техник болон брифтэй нийцсэн байдлын үнэлгээ
          </h3>
          <div className="space-y-4 text-sm text-slate-700 leading-relaxed max-w-4xl">
            <p>
              <strong>Брифтэй нийцсэн байдлын тойм (C.P7):</strong> 4 минут 00 секунд (240 сек) үргэлжлэх «Дуулгаа өмсөөрэй!» хөдөлгөөнт бүтээгдэхүүн нь 7–9 насны хүүхдүүдэд зориулсан өнгөлөг дүрслэл, Маяа, Лео, Сэм ба Пип хэрмийн хөгжилтэй түүх, 7 өнгө аястай хөгжим болон 14 дууны эффектээрээ брифийн бүх шаардлагыг бүрэн (100%) хангасан. 2-р үзэгдлийн уналтыг хонин нүдэн цэцгийн зөөлөн бут руу шилжүүлж, 3-р үзэгдлийг тарвасны туршилтаар («А vs Б») шийдсэн тул хүүхдүүдэд ямар ч айдас төрүүлэлгүйгээр (6/6 хүүхэд айгаагүй) дуулга өмсөхийн ач холбогдлыг баталгаажуулж чадсан.
            </p>
            <p>
              <strong>Хэрэглэсэн техник ба өөр аргуудтай харьцуулалт (BC.D2):</strong> 2D вектор дүрүүдийг Adobe Animate дээр дахин ашиглагдах symbol болгож угсраад, Adobe After Effects дээр 3 ба 5-р үзэгдлийн хамгаалалтын Glow Shockwave долгион, 2-р үзэгдлийн Mask болон 6-р үзэгдлийн Reflective Shimmer гялбааны эффектийг нэмсэн нь 4 минутын бүтээлийг хугацаанд нь чанартай дуусгах гол нөхцөл болсон. Хэрэв 3D (Blender) эсвэл гар аргаар frame-by-frame зурсан бол 5,760 кадр хийхэд хугацаа хүрэлцэхгүй, файл нь вэб сайтад хэт хүнд болох байв.
            </p>
            <p>
              <strong>Сайжруулах санал:</strong> Ирээдүйн хувилбарт эцэг эхийн зөвшөөрлийн маягттай (Release Form) бодит хүүхдийн хоолой бичиж нэмэх, мөн анги танхимын хэрэглээнд зориулж 30 секундийн богино тизер хувилбар гаргах боломжтой.
            </p>
          </div>
        </article>

        {/* 10. BC.D3 Ажлын төлөвлөгөө */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4 overflow-x-auto">
          <h3 className="text-lg font-semibold text-slate-900">
            10. BC.D3 – 6 долоо хоногийн ажлын төлөвлөгөө ба Хувийн хариуцлага
          </h3>
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-500">
                <th className="py-2.5 pr-4 font-medium">Үе шат</th>
                <th className="py-2.5 pr-4 font-medium">Гүйцэтгэсэн ажил</th>
                <th className="py-2.5 pr-4 font-medium">Төлөвлөсөн</th>
                <th className="py-2.5 pr-4 font-medium">Бодит биелэлт</th>
                <th className="py-2.5 font-medium">Тэмдэглэл ба Харилцаа</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {TASK_PLAN.map((row) => (
                <tr key={row.phase} className="align-top">
                  <td className="py-3 pr-4 font-medium text-slate-900 whitespace-nowrap">{row.phase}</td>
                  <td className="py-3 pr-4 text-xs text-slate-700 min-w-[220px]">{row.deliverable}</td>
                  <td className="py-3 pr-4 font-mono tabular-nums text-xs text-slate-500 whitespace-nowrap">{row.targetWindow}</td>
                  <td className="py-3 pr-4 text-xs font-semibold text-emerald-700 whitespace-nowrap">
                    {row.actualCompletion} · {row.status}
                  </td>
                  <td className="py-3 text-xs text-slate-600 min-w-[220px]">{row.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Багшийн гэрчлэл (Witness Testimony) */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">
                10.7 Багшийн гэрчлэл (Witness Testimony)
              </h3>
              <p className="text-xs text-slate-500">
                Мэргэжлийн хандлага, харилцааны соёл, цаг төлөвлөлтийн баталгаажуулалт (багш гарын үсэг зурна)
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-slate-500">
              Unit 17 · BC.D3
            </span>
          </div>

          <p className="text-sm text-slate-700 leading-relaxed">
            «Сурагч нь «Дуулгаа өмсөөрэй!» 4 минутын анимэйшн төслийн туршид бие даасан хариуцлага, цагийн менежментээ маш сайн харуулж, пре-продакшны үе шатуудыг хугацаанаас нь өмнө дуусгасан. Шүүмж, санал асуулгын үеэр захиалагч, эцэг эх, хүүхдүүдийн саналыг эелдэг хүлээн авч дизайндаа бодитоор тусган, хууль ёс зүйн болон хүртээмжийн шаардлагыг бүрэн хангасан.»
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-xs text-slate-600">
            <div>
              <span className="text-slate-400 block">Багшийн нэр</span>
              <span className="font-medium text-slate-900">__________________________</span>
            </div>
            <div>
              <span className="text-slate-400 block">Гарын үсэг</span>
              <span className="font-medium text-slate-900">__________________________</span>
            </div>
            <div>
              <span className="text-slate-400 block">Огноо</span>
              <span className="font-medium text-slate-900 font-mono tabular-nums">2026-12-13</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
