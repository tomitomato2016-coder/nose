import { useState } from 'react';
import { Music, Pause, Play, Volume2, Wind } from 'lucide-react';
import { MUSIC_TRACKS, musicEngine, type MusicTrackId } from '../lib/music';

export function MusicPlayer() {
  const [playing, setPlaying] = useState(false);
  const [trackId, setTrackId] = useState<MusicTrackId>('parque');
  const [windOn, setWindOn] = useState(true);
  const [volume, setVolume] = useState(0.35);
  const [expanded, setExpanded] = useState(false);

  const currentTrack = MUSIC_TRACKS.find((t) => t.id === trackId) ?? MUSIC_TRACKS[0];

  const togglePlay = () => {
    if (playing) {
      musicEngine.stop();
      setPlaying(false);
    } else {
      musicEngine.start(trackId);
      setPlaying(true);
    }
  };

  const handleTrackChange = (id: MusicTrackId) => {
    setTrackId(id);
    musicEngine.setTrack(id);
    if (!playing) {
      musicEngine.start(id);
      setPlaying(true);
    }
  };

  const handleWindToggle = () => {
    const next = !windOn;
    setWindOn(next);
    musicEngine.setWindEnabled(next);
  };

  const handleVolume = (val: number) => {
    setVolume(val);
    musicEngine.setVolume(val);
  };

  return (
    <div className="fixed bottom-4 left-4 z-40 flex flex-col items-start gap-2">
      {expanded && (
        <div className="animate-modal-in w-64 rounded-xl border border-white/20 bg-[#0b1826]/92 p-3.5 text-white shadow-2xl backdrop-blur-md">
          <div className="flex items-center justify-between border-b border-white/12 pb-2">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-[#f3c86b]">
              <Music className="h-3.5 w-3.5" aria-hidden="true" />
              Música del sur
            </span>
            <button
              type="button"
              onClick={handleWindToggle}
              aria-pressed={windOn}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
                windOn
                  ? 'bg-[#49a4bd]/25 text-[#9ee0f0]'
                  : 'bg-white/8 text-white/55 hover:text-white'
              }`}
            >
              <Wind className="h-3 w-3" aria-hidden="true" />
              Viento
            </button>
          </div>

          <div className="mt-2.5 flex flex-col gap-1">
            {MUSIC_TRACKS.map((track) => {
              const active = track.id === trackId;
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => handleTrackChange(track.id)}
                  className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[#f3c86b] text-[#0c1722]'
                      : 'text-white/80 hover:bg-white/10'
                  }`}
                >
                  <span>{track.label}</span>
                  {active && playing && (
                    <span className="text-[10px]">Sonando</span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex items-center gap-2 border-t border-white/12 pt-2.5">
            <Volume2 className="h-3.5 w-3.5 shrink-0 text-white/70" aria-hidden="true" />
            <input
              type="range"
              aria-label="Volumen de la música"
              min={0}
              max={1}
              step={0.05}
              value={volume}
              onChange={(e) => handleVolume(Number(e.target.value))}
              className="h-1.5 w-full cursor-pointer accent-[#f3c86b]"
            />
          </div>
        </div>
      )}

      <div className="flex items-center gap-1 rounded-full border border-white/20 bg-[#0b1826]/88 p-1 shadow-xl backdrop-blur-md">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={playing ? 'Pausar música' : 'Reproducir música'}
          className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3c86b] ${
            playing
              ? 'bg-[#f3c86b] text-[#0c1722] hover:bg-[#f7d88e]'
              : 'bg-white/12 text-white hover:bg-white/22'
          }`}
        >
          {playing ? (
            <Pause className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Play className="h-4 w-4 translate-x-[1px]" aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="flex items-center gap-2 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium text-white/90 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3c86b]"
        >
          <span>{playing ? currentTrack.label : 'Música'}</span>
        </button>
      </div>
    </div>
  );
}
