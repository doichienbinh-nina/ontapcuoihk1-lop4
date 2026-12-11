import { useEffect, useRef, useState } from 'react';
import {
  FileText,
  Headphones,
  Lock,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';

interface ListeningAudioPlayerProps {
  audioUrl: string;
  audioTitle?: string;
  task2StartSeconds?: number;
  transcript?: string;
  transcriptUnlocked: boolean;
}

function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function ListeningAudioPlayer({
  audioUrl,
  audioTitle,
  task2StartSeconds,
  transcript,
  transcriptUnlocked,
}: ListeningAudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState<0.85 | 1>(1);
  const [audioError, setAudioError] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);

  // Reset playback state if audioUrl changes (e.g. different mock exam)
  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setAudioError(false);
    setShowTranscript(false);
  }, [audioUrl]);

  // Collapse transcript automatically when moving to an unanswered question
  useEffect(() => {
    if (!transcriptUnlocked) {
      setShowTranscript(false);
    }
  }, [transcriptUnlocked]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.playbackRate = playbackRate;
  }, [playbackRate]);

  const handleTogglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    setAudioError(false);
    if (audio.paused) {
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        setAudioError(true);
        setIsPlaying(false);
      }
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  };

  const seekTo = async (seconds: number, autoPlay = false) => {
    const audio = audioRef.current;
    if (!audio) return;
    const clamped = Math.max(0, Math.min(seconds, duration || seconds));
    audio.currentTime = clamped;
    setCurrentTime(clamped);
    if (autoPlay) {
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        setAudioError(true);
      }
    }
  };

  const handleRewind5s = () => {
    void seekTo(Math.max(0, currentTime - 5), false);
  };

  const handleToggleSpeed = () => {
    setPlaybackRate((prev) => (prev === 1 ? 0.85 : 1));
  };

  const inTask2 =
    typeof task2StartSeconds === 'number' && currentTime >= task2StartSeconds - 0.5;

  return (
    <div
      className="mb-4 rounded-2xl bg-gradient-to-br from-[#EEF2FF] via-[#F5F8FF] to-[#E0F2FE] border-2 border-[#A5B4FC] p-3.5 sm:p-4 shadow-xs"
      data-testid="listening-audio-player"
    >
      <audio
        ref={audioRef}
        src={audioUrl}
        preload="metadata"
        onLoadedMetadata={(e) => {
          setDuration(e.currentTarget.duration || 0);
        }}
        onTimeUpdate={(e) => {
          setCurrentTime(e.currentTarget.currentTime || 0);
        }}
        onEnded={() => setIsPlaying(false)}
        onPause={() => setIsPlaying(false)}
        onPlay={() => setIsPlaying(true)}
        onError={() => {
          setAudioError(true);
          setIsPlaying(false);
        }}
      />

      {/* Top Row: Track Title + Quick Section Jump + Speed */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-8 h-8 rounded-xl bg-[#4F46E5] text-white flex items-center justify-center shrink-0">
            <Headphones className="w-4 h-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="font-display font-bold text-xs sm:text-sm text-[#1E1B4B] truncate">
              {audioTitle ?? 'File nghe Listening (Audio)'}
            </p>
            <p className="text-[11px] text-[#4338CA]">
              Âm thanh giữ nguyên khi chuyển câu trong Part A · Em có thể nghe lại nhiều lần
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {typeof task2StartSeconds === 'number' && (
            <>
              <button
                type="button"
                onClick={() => void seekTo(0, true)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                  !inTask2
                    ? 'bg-[#4F46E5] text-white border-[#4338CA]'
                    : 'bg-white text-[#3730A3] border-[#C7D2FE] hover:bg-[#EEF2FF]'
                }`}
              >
                Task 1 (00:00)
              </button>
              <button
                type="button"
                onClick={() => void seekTo(task2StartSeconds, true)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                  inTask2
                    ? 'bg-[#4F46E5] text-white border-[#4338CA]'
                    : 'bg-white text-[#3730A3] border-[#C7D2FE] hover:bg-[#EEF2FF]'
                }`}
              >
                Task 2 ({formatAudioTime(task2StartSeconds)})
              </button>
            </>
          )}
          <button
            type="button"
            onClick={handleToggleSpeed}
            title="Chuyển tốc độ nghe chậm 0.85x hoặc chuẩn 1.0x"
            className="px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold bg-white text-[#1E1B4B] border border-[#C7D2FE] hover:bg-[#EEF2FF] transition-colors cursor-pointer"
          >
            {playbackRate === 0.85 ? '0.85x Chậm' : '1.0x Chuẩn'}
          </button>
        </div>
      </div>

      {/* Main Transport Controls */}
      <div className="flex items-center gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={() => void handleTogglePlay()}
          aria-label={isPlaying ? 'Tạm dừng file nghe' : 'Phát file nghe'}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white font-bold text-xs sm:text-sm shadow-[0_3px_0_#312E81] active:translate-y-0.5 transition-all cursor-pointer shrink-0"
        >
          {isPlaying ? (
            <>
              <Pause className="w-4 h-4 fill-white" />
              <span>Tạm dừng</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-white" />
              <span>Nghe bài</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleRewind5s}
          aria-label="Tua lại 5 giây"
          title="Tua lại 5 giây"
          className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-white hover:bg-[#EEF2FF] text-[#3730A3] font-bold text-xs border border-[#C7D2FE] transition-colors cursor-pointer shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>-5s</span>
        </button>

        <div className="flex-1 flex items-center gap-2 min-w-0">
          <span className="text-xs font-mono font-bold text-[#312E81] tabular-nums shrink-0">
            {formatAudioTime(currentTime)}
          </span>
          <input
            type="range"
            min={0}
            max={duration || 100}
            step={0.5}
            value={Math.min(currentTime, duration || 100)}
            onChange={(e) => void seekTo(Number(e.target.value), false)}
            aria-label="Thanh tua thời gian bài nghe"
            className="flex-1 h-2 accent-[#4F46E5] cursor-pointer"
          />
          <span className="text-xs font-mono font-semibold text-[#4338CA] tabular-nums shrink-0">
            {formatAudioTime(duration)}
          </span>
        </div>
      </div>

      {audioError && (
        <p className="mt-2 text-xs font-semibold text-[#BE123C]">
          Không thể phát tệp âm thanh lúc này. Em hãy nhấn “Nghe bài” lại hoặc kiểm tra loa thiết bị nhé.
        </p>
      )}

      {/* Post-answer Tapescript Toggle */}
      {transcript && (
        <div className="mt-3 pt-2.5 border-t border-[#C7D2FE]/80">
          {transcriptUnlocked ? (
            <>
              <button
                type="button"
                onClick={() => setShowTranscript((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#3730A3] hover:text-[#1E1B4B] cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>
                  {showTranscript
                    ? 'Ẩn lời thoại nghe (Tapescript)'
                    : 'Xem lời thoại nghe (Tapescript)'}
                </span>
              </button>
              {showTranscript && (
                <div className="mt-2 p-3 rounded-xl bg-white/90 border border-[#C7D2FE] text-xs sm:text-sm text-[#1E293B] leading-relaxed whitespace-pre-line">
                  {transcript}
                </div>
              )}
            </>
          ) : (
            <p className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#4338CA]">
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span>Trả lời câu hỏi để mở Lời thoại nghe (Tapescript) đối chiếu nhé.</span>
            </p>
          )}
        </div>
      )}
    </div>
  );
}
