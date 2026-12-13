import React, { useEffect, useRef, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Subtitles,
  Sparkles,
  Download,
  Eye,
  Music,
  MessageSquare,
  Image as ImageIcon,
  Square,
} from 'lucide-react';
import {
  SCENES,
  SFX_CUES,
  TOTAL_DURATION,
  formatTimecode,
  getCaptionAtTime,
  getSceneAtTime,
} from '../animation/timeline';
import { renderAnimationFrame } from '../animation/canvasRenderer';
import { StudioAudioEngine } from '../animation/audioEngine';

interface AnimationPlayerProps {
  externalSeekTime?: number | null;
  onTimeUpdate?: (time: number) => void;
}

export const AnimationPlayer: React.FC<AnimationPlayerProps> = ({
  externalSeekTime,
  onTimeUpdate,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<StudioAudioEngine | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastFrameTsRef = useRef<number | null>(null);
  const triggeredSfxRef = useRef<Set<string>>(new Set());
  const timeRef = useRef<number>(0);
  const recorderRef = useRef<MediaRecorder | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [playbackRate, setPlaybackRate] = useState<1 | 2 | 4>(1);
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [captionsEnabled, setCaptionsEnabled] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [interactiveHelmetStep, setInteractiveHelmetStep] = useState<number>(0);
  const [isExporting, setIsExporting] = useState(false);
  const [exportMessage, setExportMessage] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setReducedMotion(true);
    }
    audioRef.current = new StudioAudioEngine();
    return () => {
      audioRef.current?.stopMusicLoop();
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (recorderRef.current && recorderRef.current.state === 'recording') {
        recorderRef.current.stop();
      }
    };
  }, []);

  useEffect(() => {
    if (typeof externalSeekTime === 'number' && !Number.isNaN(externalSeekTime)) {
      seekTo(externalSeekTime);
    }
  }, [externalSeekTime]);

  useEffect(() => {
    audioRef.current?.updateMix({
      musicEnabled,
      sfxEnabled,
      voiceEnabled,
    });
  }, [musicEnabled, sfxEnabled, voiceEnabled]);

  const drawFrame = (t: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    renderAnimationFrame(ctx, canvas.width, canvas.height, {
      time: t,
      reducedMotion,
      interactiveHelmetStep: getSceneAtTime(t).id === 4 ? interactiveHelmetStep : 0,
    });
  };

  useEffect(() => {
    drawFrame(currentTime);
  }, [currentTime, reducedMotion, interactiveHelmetStep]);

  useEffect(() => {
    if (!isPlaying) {
      audioRef.current?.stopMusicLoop();
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      lastFrameTsRef.current = null;
      return;
    }

    audioRef.current?.startMusicLoop(() => timeRef.current);

    const tick = (ts: number) => {
      if (lastFrameTsRef.current === null) {
        lastFrameTsRef.current = ts;
      }
      const dt = ((ts - lastFrameTsRef.current) / 1000) * playbackRate;
      lastFrameTsRef.current = ts;

      const prevTime = timeRef.current;
      let nextTime = prevTime + dt;

      if (nextTime >= TOTAL_DURATION) {
        nextTime = TOTAL_DURATION;
        timeRef.current = nextTime;
        setCurrentTime(nextTime);
        onTimeUpdate?.(nextTime);
        drawFrame(nextTime);
        setIsPlaying(false);
        if (recorderRef.current && recorderRef.current.state === 'recording') {
          recorderRef.current.stop();
        }
        return;
      }

      SFX_CUES.forEach((cue) => {
        if (cue.time > prevTime && cue.time <= nextTime && !triggeredSfxRef.current.has(cue.id)) {
          triggeredSfxRef.current.add(cue.id);
          audioRef.current?.triggerSfx(cue.type);
        }
      });

      const cap = getCaptionAtTime(nextTime);
      if (cap && voiceEnabled) {
        audioRef.current?.speakCaption(cap.id, cap.speaker, cap.text);
      }

      timeRef.current = nextTime;
      setCurrentTime(nextTime);
      onTimeUpdate?.(nextTime);
      drawFrame(nextTime);
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying, playbackRate, voiceEnabled, reducedMotion, interactiveHelmetStep]);

  const seekTo = (t: number) => {
    const clamped = Math.max(0, Math.min(TOTAL_DURATION, t));
    timeRef.current = clamped;
    setCurrentTime(clamped);
    onTimeUpdate?.(clamped);
    triggeredSfxRef.current.clear();
    SFX_CUES.forEach((cue) => {
      if (cue.time < clamped) triggeredSfxRef.current.add(cue.id);
    });
    drawFrame(clamped);
  };

  const togglePlay = () => {
    audioRef.current?.init();
    if (currentTime >= TOTAL_DURATION) {
      seekTo(0);
    }
    setIsPlaying((prev) => !prev);
  };

  const handleRestart = () => {
    seekTo(0);
    audioRef.current?.init();
    setIsPlaying(true);
  };

  const handleStartFullRecording = () => {
    const canvas = canvasRef.current;
    if (!canvas || typeof MediaRecorder === 'undefined') {
      setExportMessage('Энэ хөтөч дээр видео бичлэг хийх боломжгүй байна.');
      return;
    }

    if (isExporting && recorderRef.current && recorderRef.current.state === 'recording') {
      recorderRef.current.stop();
      setIsPlaying(false);
      return;
    }

    audioRef.current?.init();
    setPlaybackRate(1);
    seekTo(0);

    const videoStream = canvas.captureStream(30);
    const audioStream = audioRef.current?.getRecordingStream();
    const combinedTracks = [...videoStream.getVideoTracks()];
    if (audioStream) {
      combinedTracks.push(...audioStream.getAudioTracks());
    }
    const stream = new MediaStream(combinedTracks);

    const mp4Supported = MediaRecorder.isTypeSupported('video/mp4');
    const mimeType = mp4Supported
      ? 'video/mp4'
      : MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')
      ? 'video/webm;codecs=vp9,opus'
      : 'video/webm';
    const ext = mp4Supported ? 'mp4' : 'webm';

    const chunks: BlobPart[] = [];
    const recorder = new MediaRecorder(stream, { mimeType });
    recorderRef.current = recorder;

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };

    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `duulgaa-omsoorei-4min.${ext}`;
      a.click();
      URL.revokeObjectURL(url);
      setIsExporting(false);
      recorderRef.current = null;
      setExportMessage(`Видео файл (.${ext}) амжилттай татагдлаа! Одоо Adobe After Effects рүү импорт хийх боломжтой.`);
      window.setTimeout(() => setExportMessage(null), 6000);
    };

    setIsExporting(true);
    setExportMessage(`Бүтэн 4:00 бичлэг эхэллээ (.${ext})... Дуусах үед автоматаар татна эсвэл «Бичлэг зогсоох» дарж болно.`);
    recorder.start();
    setIsPlaying(true);
  };

  const handleDownloadFramePng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `scene-${getSceneAtTime(currentTime).id}-${Math.floor(currentTime)}s.png`;
    a.click();
    setExportMessage('Одоогийн үзэгдлийн зураг (.png) татагдлаа. Adobe Animate / After Effects-д дэвсгэр болгон оруулж болно.');
    window.setTimeout(() => setExportMessage(null), 4000);
  };

  const activeScene = getSceneAtTime(currentTime);
  const activeCaption = getCaptionAtTime(currentTime);

  return (
    <section id="animation" className="w-full">
      <div className="bg-slate-900 rounded-2xl overflow-hidden border border-slate-800 shadow-sm">
        <div className="relative aspect-video w-full bg-slate-950">
          <canvas
            ref={canvasRef}
            width={960}
            height={540}
            className="w-full h-full block object-contain"
            aria-label="4 минутын дугуйн дуулганы аюулгүй байдлын анимэйшн"
          />

          {captionsEnabled && activeCaption && (
            <div className="absolute inset-x-4 bottom-4 flex justify-center pointer-events-none">
              <div className="max-w-3xl bg-slate-950/90 text-white px-5 py-2.5 rounded-xl border border-slate-700/70 text-center">
                <span className="font-semibold text-amber-300 mr-2">
                  {activeCaption.speaker}:
                </span>
                <span className="text-sm sm:text-base leading-snug">
                  {activeCaption.text}
                </span>
              </div>
            </div>
          )}

          {!isPlaying && currentTime === 0 && (
            <div className="absolute inset-0 bg-slate-950/35 flex flex-col items-center justify-center p-6 text-center">
              <button
                onClick={togglePlay}
                className="flex items-center gap-3 px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-base transition-colors shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white cursor-pointer"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>4:00 Анимэйшн Тоглуулах</span>
              </button>
              <p className="mt-3 text-xs sm:text-sm text-slate-100 bg-slate-950/75 px-3 py-1 rounded-md">
                Маяа, Лео, Сэм, Пип нарын 7 үзэгдэл · Хөгжим, дууны эффект ба AE эффектүүд
              </p>
            </div>
          )}
        </div>

        <div className="p-4 sm:p-5 bg-slate-900 text-slate-100 border-t border-slate-800 space-y-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span className="font-medium text-white truncate max-w-[70%]">
                {activeScene.title} — {activeScene.summary}
              </span>
              <span className="font-mono tabular-nums text-slate-300 shrink-0">
                {formatTimecode(currentTime)} / {formatTimecode(TOTAL_DURATION)}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={TOTAL_DURATION}
              step={0.1}
              value={currentTime}
              onChange={(e) => seekTo(Number(e.target.value))}
              aria-label="Анимэйшн цагийн шугам"
              className="w-full accent-blue-500 cursor-pointer h-2 bg-slate-800 rounded-lg"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={togglePlay}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
                <span>{isPlaying ? 'Зогсоох' : 'Тоглуулах'}</span>
              </button>

              <button
                onClick={handleRestart}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                title="0:00 эхнээс нь тоглуулах"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Эхнээс нь</span>
              </button>

              <div className="flex items-center bg-slate-800 rounded-lg p-0.5">
                {([1, 2, 4] as const).map((rate) => (
                  <button
                    key={rate}
                    onClick={() => setPlaybackRate(rate)}
                    disabled={isExporting}
                    className={`px-2.5 py-1.5 text-xs font-mono tabular-nums rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 ${
                      playbackRate === rate
                        ? 'bg-slate-600 text-white font-semibold'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {rate}x
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setMusicEnabled((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  musicEnabled ? 'bg-slate-800 text-emerald-300 border border-emerald-500/40' : 'bg-slate-800/60 text-slate-400'
                }`}
              >
                <Music className="w-3.5 h-3.5" />
                <span>Хөгжим {musicEnabled ? 'Асаалттай' : 'Хаалттай'}</span>
              </button>

              <button
                onClick={() => setSfxEnabled((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  sfxEnabled ? 'bg-slate-800 text-emerald-300 border border-emerald-500/40' : 'bg-slate-800/60 text-slate-400'
                }`}
              >
                {sfxEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                <span>Эффект {sfxEnabled ? 'Асаалттай' : 'Хаалттай'}</span>
              </button>

              <button
                onClick={() => setVoiceEnabled((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  voiceEnabled ? 'bg-slate-800 text-blue-300 border border-blue-500/40' : 'bg-slate-800/60 text-slate-400'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Дуу хоолой {voiceEnabled ? 'Асаалттай' : 'Хаалттай'}</span>
              </button>

              <button
                onClick={() => setCaptionsEnabled((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  captionsEnabled ? 'bg-slate-800 text-white border border-slate-600' : 'bg-slate-800/60 text-slate-400'
                }`}
              >
                <Subtitles className="w-3.5 h-3.5" />
                <span>Субтитр</span>
              </button>

              <button
                onClick={() => setReducedMotion((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  reducedMotion ? 'bg-amber-900/50 text-amber-200 border border-amber-500/40' : 'bg-slate-800/60 text-slate-400'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Зөөлөн хөдөлгөөн</span>
              </button>

              <button
                onClick={handleDownloadFramePng}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Зураг татах (.png)</span>
              </button>

              <button
                onClick={handleStartFullRecording}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isExporting
                    ? 'bg-red-600 hover:bg-red-500 text-white'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-100'
                }`}
              >
                {isExporting ? <Square className="w-3.5 h-3.5 fill-current" /> : <Download className="w-3.5 h-3.5" />}
                <span>
                  {isExporting
                    ? `Бичлэг зогсоох (${formatTimecode(currentTime)})`
                    : 'Бүтэн 4:00 видео татах'}
                </span>
              </button>
            </div>
          </div>

          {exportMessage && (
            <p className="text-xs text-amber-300 font-medium">{exportMessage}</p>
          )}

          {/* 7-Үзэгдлийн Шууд Шилжих Мөр (4:00) */}
          <div className="pt-2 border-t border-slate-800">
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
              {SCENES.map((scene) => {
                const isCurrent = activeScene.id === scene.id;
                return (
                  <button
                    key={scene.id}
                    onClick={() => seekTo(scene.start)}
                    disabled={isExporting}
                    className={`text-left px-3 py-2 rounded-lg border transition-colors cursor-pointer disabled:opacity-60 ${
                      isCurrent
                        ? 'bg-blue-600/20 border-blue-500 text-white'
                        : 'bg-slate-800/50 border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <div className="font-mono tabular-nums text-[11px] text-slate-400">
                      {formatTimecode(scene.start)}–{formatTimecode(scene.end)}
                    </div>
                    <div className="text-xs font-medium truncate mt-0.5">
                      {scene.title.split(' (')[0]}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4-р үзэгдэл дээрх 2-V-1 шалгалтын интерактив товч */}
          {activeScene.id === 4 && (
            <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-slate-200">
                <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
                <span>2-V-1 Дуулга зөв өмсөх алхмыг туршиж үзэх:</span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { id: 0, label: 'Автомат' },
                  { id: 1, label: '2 Хуруу' },
                  { id: 2, label: 'V Оосор' },
                  { id: 3, label: '1 Хуруу + ЧИК!' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => {
                      setInteractiveHelmetStep(opt.id);
                      if (opt.id === 3) audioRef.current?.triggerSfx('click');
                      else if (opt.id > 0) audioRef.current?.triggerSfx('chime');
                    }}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      interactiveHelmetStep === opt.id
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-800 text-slate-300 hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
