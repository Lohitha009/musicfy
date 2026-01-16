import { useState, useRef, useEffect } from "react";
import { songs } from "./data/songs";

function App() {
  // ===== STATE =====
  const [currentSong, setCurrentSong] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedGenre, setSelectedGenre] = useState("all");
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [darkMode, setDarkMode] = useState(true);

  // ===== AUDIO =====
  const audioRef = useRef(new Audio());

  // ===== FILTER =====
  const filteredSongs =
    selectedGenre === "all"
      ? songs
      : songs.filter((song) => song.genre === selectedGenre);

  // ===== AUDIO SYNC =====
  useEffect(() => {
    if (!currentSong) return;

    audioRef.current.src = currentSong.audio;
    audioRef.current.volume = volume;

    isPlaying ? audioRef.current.play() : audioRef.current.pause();
  }, [currentSong, isPlaying]);

  // ===== PROGRESS =====
  useEffect(() => {
    const audio = audioRef.current;

    const update = () => {
      setProgress(audio.currentTime);
      setDuration(audio.duration || 0);
    };

    audio.addEventListener("timeupdate", update);
    audio.addEventListener("loadedmetadata", update);

    return () => {
      audio.removeEventListener("timeupdate", update);
      audio.removeEventListener("loadedmetadata", update);
    };
  }, []);

  // ===== AUTO NEXT =====
  useEffect(() => {
    const audio = audioRef.current;

    const handleEnded = () => playNextSong();
    audio.addEventListener("ended", handleEnded);

    return () => audio.removeEventListener("ended", handleEnded);
  }, [currentSong, filteredSongs]);

  // ===== THEME PERSIST =====
  useEffect(() => {
    const saved = localStorage.getItem("theme");
    if (saved) setDarkMode(saved === "dark");
  }, []);

  useEffect(() => {
    localStorage.setItem("theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  // ===== CONTROLS =====
  const playPreviousSong = () => {
    if (!currentSong) return;
    const index = filteredSongs.findIndex((s) => s.id === currentSong.id);
    const prev = index === 0 ? filteredSongs.length - 1 : index - 1;
    setCurrentSong(filteredSongs[prev]);
    setIsPlaying(true);
  };

  const playNextSong = () => {
    if (!currentSong) return;
    const index = filteredSongs.findIndex((s) => s.id === currentSong.id);
    const next = index === filteredSongs.length - 1 ? 0 : index + 1;
    setCurrentSong(filteredSongs[next]);
    setIsPlaying(true);
  };

  const handleSeek = (e) => {
    const width = e.target.clientWidth;
    const clickX = e.nativeEvent.offsetX;
    const seekTime = (clickX / width) * duration;
    audioRef.current.currentTime = seekTime;
  };

  const handleVolumeChange = (e) => {
    const v = Number(e.target.value);
    setVolume(v);
    audioRef.current.volume = v;
  };

  return (
    <div
      style={{
        ...styles.app,
        background: darkMode ? "#0B0B0F" : "#F5F5F5",
        color: darkMode ? "#FFF" : "#000",
      }}
    >
      {/* BODY */}
      <div style={styles.body}>
        {/* SIDEBAR */}
        <aside
          style={{
            ...styles.sidebar,
            background: darkMode ? "#121212" : "#FFFFFF",
          }}
        >
          <h2 style={styles.logo}>Musicfy</h2>
          <div style={styles.menuItemActive}>Home</div>
          <div style={styles.menuItem}>Search</div>
          <div style={styles.menuItem}>Your Library</div>
        </aside>

        {/* MAIN */}
        <main style={styles.main}>
          <div style={styles.header}>
            <h1 style={styles.pageTitle}>Discover Music</h1>
            <button
              style={styles.themeToggle}
              onClick={() => setDarkMode(!darkMode)}
            >
              {darkMode ? "🌙 Dark" : "☀️ Light"}
            </button>
          </div>

          {/* GENRES */}
          <div style={styles.genreBar}>
            {["all", "pop", "dance", "electronic"].map((g) => (
              <button
                key={g}
                style={
                  selectedGenre === g
                    ? styles.genreButtonActive
                    : styles.genreButton
                }
                onClick={() => setSelectedGenre(g)}
              >
                {g.toUpperCase()}
              </button>
            ))}
          </div>

          {/* SONGS */}
          {filteredSongs.map((song) => (
            <div
              key={song.id}
              style={{
                ...styles.songRow,
                background: darkMode ? "#121218" : "#FFFFFF",
              }}
              onClick={() => {
                setCurrentSong(song);
                setIsPlaying(true);
              }}
            >
              <div>
                <div style={styles.songTitle}>{song.title}</div>
                <div style={styles.songArtist}>{song.artist}</div>
              </div>
              <div style={styles.songDuration}>{song.duration}</div>
            </div>
          ))}
        </main>
      </div>

      {/* PLAYER */}
      <footer style={styles.player}>
        {currentSong ? (
          <>
            <div style={styles.playerSongInfo}>
              <div style={styles.songTitle}>{currentSong.title}</div>
              <div style={styles.songArtist}>{currentSong.artist}</div>
            </div>

            <div style={styles.controls}>
              <button onClick={playPreviousSong}>◀◀</button>
              <button
                style={styles.playButton}
                onClick={() => setIsPlaying(!isPlaying)}
              >
                {isPlaying ? "Pause" : "Play"}
              </button>
              <button onClick={playNextSong}>▶▶</button>
            </div>

            <div style={styles.progressContainer} onClick={handleSeek}>
              <div
                style={{
                  ...styles.progressBar,
                  width: duration
                    ? `${(progress / duration) * 100}%`
                    : "0%",
                }}
              />
            </div>

            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={volume}
              onChange={handleVolumeChange}
              style={styles.volumeSlider}
            />
          </>
        ) : (
          <div>Select a song</div>
        )}
      </footer>
    </div>
  );
}

// ===== STYLES =====
const styles = {
  app: { height: "100vh", display: "flex", flexDirection: "column" },
  body: { flex: 1, display: "flex" },
  sidebar: { width: 260, padding: 20 },
  logo: { fontSize: 22, marginBottom: 40 },
  menuItem: { color: "#A1A1AA", marginBottom: 12 },
  menuItemActive: {
    color: "#FFF",
    borderLeft: "4px solid #1DB954",
    paddingLeft: 10,
    marginBottom: 12,
  },
  main: { flex: 1, padding: 24, overflowY: "auto" },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  themeToggle: {
    background: "#1DB954",
    border: "none",
    borderRadius: 20,
    padding: "6px 14px",
    fontWeight: "bold",
    cursor: "pointer",
  },
  pageTitle: { fontSize: 32, marginBottom: 12 },
  genreBar: { display: "flex", gap: 10, marginBottom: 24 },
  genreButton: {
    background: "#121218",
    color: "#A1A1AA",
    border: "none",
    borderRadius: 20,
    padding: "8px 16px",
  },
  genreButtonActive: {
    background: "#1DB954",
    color: "#000",
    borderRadius: 20,
    padding: "8px 16px",
    fontWeight: "bold",
  },
  songRow: {
    display: "flex",
    justifyContent: "space-between",
    padding: "12px 16px",
    borderRadius: 8,
    marginBottom: 12,
    cursor: "pointer",
  },
  songTitle: { fontSize: 15 },
  songArtist: { fontSize: 13, color: "#A1A1AA" },
  songDuration: { fontSize: 13, color: "#A1A1AA" },
  player: {
    height: 90,
    background: "#000",
    display: "flex",
    alignItems: "center",
    padding: "0 20px",
    gap: 16,
  },
  playerSongInfo: { width: 200 },
  controls: { display: "flex", alignItems: "center", gap: 10 },
  playButton: {
    background: "#1DB954",
    border: "none",
    borderRadius: 20,
    padding: "6px 16px",
    fontWeight: "bold",
  },
  progressContainer: {
    flex: 1,
    height: 4,
    background: "#333",
    cursor: "pointer",
  },
  progressBar: { height: "100%", background: "#1DB954" },
  volumeSlider: { width: 80 },
};

export default App;
