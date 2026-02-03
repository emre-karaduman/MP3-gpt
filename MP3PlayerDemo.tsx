import { useMemo, useState } from "react";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Plus,
  Image as ImageIcon,
  ArrowRight,
  Copy,
  Shuffle,
  Repeat
} from "lucide-react";
import { Reorder } from "framer-motion";

/**
 * UI-only MP3 Player Demo
 * - Optimiert für Android (Samsung S25+)
 * - Vollbild
 * - Alben
 * - Drag & Drop
 * - Songs verschieben / kopieren
 * - Queue-Limit
 */

// Queue-Zyklus
function nextQueueLen(
  current: number | string,
  values: (number | string)[] = [1, 3, 5, 10, "∞"]
) {
  const idx = values.indexOf(current);
  return idx === -1 ? values[0] : values[(idx + 1) % values.length];
}

interface Album {
  id: string;
  name: string;
  cover?: string;
  songs: string[];
}

export default function MP3PlayerDemo() {
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(30);
  const [activeSong, setActiveSong] = useState<string | null>(null);
  const [queueLen, setQueueLen] = useState<number | string>(1);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);

  const [albums, setAlbums] = useState<Album[]>([
    { id: "a1", name: "Favoriten", cover: "🎧", songs: ["Song A", "Song B"] },
    { id: "a2", name: "Imported", cover: "📁", songs: ["Song C", "Song D"] }
  ]);

  const [activeAlbumId, setActiveAlbumId] = useState("a1");
  const [showNewAlbum, setShowNewAlbum] = useState(false);
  const [newAlbumName, setNewAlbumName] = useState("");
  const [songAction, setSongAction] = useState<{ song: string } | null>(null);

  const activeAlbum = albums.find(a => a.id === activeAlbumId)!;
  const queueOptions = useMemo<(number | string)[]>(
    () => [1, 3, 5, 10, "∞"],
    []
  );

  const createAlbum = () => {
    if (!newAlbumName.trim()) return;
    setAlbums(prev => [
      ...prev,
      { id: crypto.randomUUID(), name: newAlbumName, cover: "🆕", songs: [] }
    ]);
    setNewAlbumName("");
    setShowNewAlbum(false);
  };

  const moveSong = (song: string, targetAlbumId: string, copy = false) => {
    setAlbums(prev =>
      prev.map(album => {
        if (album.id === targetAlbumId) {
          return { ...album, songs: [...album.songs, song] };
        }
        if (!copy && album.id === activeAlbumId) {
          return { ...album, songs: album.songs.filter(s => s !== song) };
        }
        return album;
      })
    );
    setSongAction(null);
  };

  return (
    <div className="w-screen h-screen bg-zinc-950 text-white overflow-hidden">
      <div className="relative w-full h-full bg-gradient-to-b from-zinc-900 via-zinc-900 to-zinc-950 p-4 pt-6 flex flex-col">
        <div className="flex items-center justify-between mb-3 text-[11px] text-zinc-400">
          <span>09:41</span>
          <span className="flex items-center gap-2">
            <span>5G</span>
            <span>88%</span>
          </span>
        </div>

        {/* Titel */}
        <div className="flex items-center justify-between mb-3">
          <h1 className="text-lg font-semibold">Mein MP3 Player</h1>
          <button
            onClick={() => setQueueLen(q => nextQueueLen(q, queueOptions))}
            className="w-11 h-11 rounded-full bg-zinc-800 text-xs border border-zinc-700"
          >
            x{queueLen}
          </button>
        </div>

        {/* Aktueller Song */}
        <div className="bg-zinc-900/70 border border-zinc-800 rounded-2xl p-4 mb-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-zinc-800 flex items-center justify-center text-2xl">
              {activeAlbum.cover ?? <ImageIcon />}
            </div>
            <div className="flex-1">
              <p className="text-sm text-zinc-400">Aktueller Track</p>
              <p className="text-base font-semibold">
                {activeSong ?? activeAlbum.songs[0] ?? "Kein Song"}
              </p>
              <p className="text-xs text-zinc-500">{activeAlbum.name}</p>
            </div>
          </div>

          <input
            type="range"
            min={0}
            max={100}
            value={progress}
            onChange={e => setProgress(Number(e.target.value))}
            className="mt-4 w-full accent-green-500"
          />

          <div className="flex items-center justify-between mt-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShuffle(s => !s)}
                className={`w-10 h-10 rounded-full flex items-center justify-center border ${
                  shuffle ? "border-green-400 text-green-400" : "border-zinc-700"
                }`}
              >
                <Shuffle size={18} />
              </button>
              <button
                onClick={() => setRepeat(r => !r)}
                className={`w-10 h-10 rounded-full flex items-center justify-center border ${
                  repeat ? "border-green-400 text-green-400" : "border-zinc-700"
                }`}
              >
                <Repeat size={18} />
              </button>
            </div>

            <div className="flex items-center gap-5">
              <SkipBack size={22} />
              <button
                onClick={() => setPlaying(p => !p)}
                className="w-14 h-14 rounded-full bg-green-500 flex items-center justify-center text-black shadow-lg shadow-green-500/30"
              >
                {playing ? <Pause /> : <Play />}
              </button>
              <SkipForward size={22} />
            </div>
          </div>
        </div>

        {/* Alben */}
        <div className="flex gap-2 mb-3">
          {albums.map(album => (
            <button
              key={album.id}
              onClick={() => setActiveAlbumId(album.id)}
              className={`flex-1 rounded-xl p-2 text-[11px] flex flex-col items-center ${
                album.id === activeAlbumId
                  ? "bg-green-500 text-black"
                  : "bg-zinc-800"
              }`}
            >
              <span className="text-lg">{album.cover ?? <ImageIcon />}</span>
              <span className="font-medium">{album.name}</span>
              <span className="opacity-70">{album.songs.length} Songs</span>
            </button>
          ))}
          <button
            onClick={() => setShowNewAlbum(true)}
            className="px-3 rounded-xl bg-zinc-800 border border-zinc-700"
          >
            <Plus />
          </button>
        </div>

        {/* Neues Album */}
        {showNewAlbum && (
          <div className="bg-zinc-900 p-3 rounded-xl mb-3 border border-zinc-800">
            <input
              value={newAlbumName}
              onChange={e => setNewAlbumName(e.target.value)}
              placeholder="Albumname"
              className="w-full mb-2 p-2 text-black rounded"
            />
            <button
              onClick={createAlbum}
              className="w-full bg-green-500 text-black rounded p-2 font-medium"
            >
              Album erstellen
            </button>
          </div>
        )}

        {/* Songs */}
        <Reorder.Group
          axis="y"
          values={activeAlbum.songs}
          onReorder={newOrder =>
            setAlbums(prev =>
              prev.map(a =>
                a.id === activeAlbumId ? { ...a, songs: newOrder } : a
              )
            )
          }
          className="flex-1 overflow-y-auto space-y-2 pb-4"
        >
          {activeAlbum.songs.map(song => (
            <Reorder.Item
              key={song}
              value={song}
              className="bg-zinc-900/80 border border-zinc-800 p-3 rounded-2xl flex justify-between items-center"
            >
              <button
                onClick={() => setActiveSong(song)}
                className="text-sm text-left"
              >
                {song}
              </button>
              <button onClick={() => setSongAction({ song })}>
                <ArrowRight size={18} />
              </button>
            </Reorder.Item>
          ))}
        </Reorder.Group>

        {/* Aktiver Song */}
        {activeSong && (
          <div className="text-center text-xs text-green-400 mt-2">
            ▶ {activeSong}
          </div>
        )}

        {/* Song Aktion */}
        {songAction && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center p-4">
            <div className="bg-zinc-900 p-4 rounded-2xl w-full max-w-xs border border-zinc-800">
              <h2 className="text-sm mb-3">Song verschieben / kopieren</h2>
              {albums
                .filter(a => a.id !== activeAlbumId)
                .map(a => (
                  <div key={a.id} className="flex gap-2 mb-2">
                    <button
                      onClick={() => moveSong(songAction.song, a.id, false)}
                      className="flex-1 bg-green-500 text-black rounded p-2 text-xs"
                    >
                      Verschieben → {a.name}
                    </button>
                    <button
                      onClick={() => moveSong(songAction.song, a.id, true)}
                      className="flex-1 bg-zinc-700 rounded p-2 text-xs flex items-center justify-center gap-1"
                    >
                      <Copy size={12} /> Kopieren
                    </button>
                  </div>
                ))}
              <button
                onClick={() => setSongAction(null)}
                className="w-full mt-2 text-xs text-gray-300"
              >
                Abbrechen
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
