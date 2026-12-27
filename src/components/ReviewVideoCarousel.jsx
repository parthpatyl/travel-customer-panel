import { useState, useEffect, useRef } from 'react'
import { ChevronLeft, ChevronRight, Volume2, VolumeX, Film } from 'lucide-react'
import { API_URL } from '../utils/image'

const SKELETON_SLOTS = [0, 1, 2, 3]

export default function ReviewVideoCarousel() {
  const [videos, setVideos] = useState([])
  const [loading, setLoading] = useState(true)
  const [unmutedId, setUnmutedId] = useState(null)
  const [loadedIds, setLoadedIds] = useState(() => new Set())
  const trackRef = useRef(null)

  useEffect(() => {
    let active = true
    fetch(`${API_URL}/api/testimonials/videos`)
      .then((res) => (res.ok ? res.json() : { videos: [] }))
      .then((data) => {
        if (active && Array.isArray(data?.videos)) {
          setVideos(data.videos)
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  const markLoaded = (id) => {
    setLoadedIds((prev) => {
      if (prev.has(id)) return prev
      const next = new Set(prev)
      next.add(id)
      return next
    })
  }

  const scrollByCards = (dir) => {
    const el = trackRef.current
    if (!el) return
    const offset = Math.max(260, Math.round(el.clientWidth * 0.75)) * dir
    el.scrollBy({ left: offset, behavior: 'smooth' })
  }

  return (
    <div className="mt-8 sm:mt-10 pt-6 border-t border-stone-300/60 text-left" data-testid="review-video-carousel">
      <div className="flex items-end justify-between gap-4 mb-4">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-700 block mb-1">
            Traveller Reels
          </span>
          <h3 className="font-display text-lg sm:text-2xl text-stone-900 tracking-tight">
            Stories in Motion
          </h3>
        </div>

        {!loading && videos.length > 1 && (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => scrollByCards(-1)}
              aria-label="Previous video"
              className="w-8 h-8 rounded-full bg-white border border-stone-300 hover:border-amber-500 text-stone-700 hover:text-amber-700 flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByCards(1)}
              aria-label="Next video"
              className="w-8 h-8 rounded-full bg-white border border-stone-300 hover:border-amber-500 text-stone-700 hover:text-amber-700 flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4" aria-label="Loading video reviews">
          {SKELETON_SLOTS.map((slot) => (
            <div
              key={slot}
              className="aspect-[9/16] rounded-2xl bg-stone-200/80 animate-pulse border border-stone-300/60"
            />
          ))}
        </div>
      ) : videos.length === 0 ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4" data-testid="review-video-skeletons">
          {SKELETON_SLOTS.map((slot) => (
            <div
              key={slot}
              className={`aspect-[9/16] rounded-2xl bg-gradient-to-b from-stone-200/80 via-stone-200/50 to-stone-300/70 border border-stone-300/70 flex flex-col items-center justify-center p-4 text-center ${
                slot >= 2 ? 'hidden lg:flex' : 'flex'
              }`}
            >
              <div className="w-10 h-10 rounded-full bg-white/70 border border-stone-300/70 flex items-center justify-center mb-2.5 animate-pulse">
                <Film className="w-4 h-4 text-stone-400" />
              </div>
              <span className="text-xs font-medium text-stone-500">Video story coming soon</span>
            </div>
          ))}
        </div>
      ) : (
        <div
          ref={trackRef}
          className="flex gap-3 sm:gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {videos.map((vid) => {
            const isUnmuted = unmutedId === vid.id
            const isReady = loadedIds.has(vid.id)
            return (
              <div
                key={vid.id}
                className="relative shrink-0 w-[47%] sm:w-[32%] lg:w-[23.8%] aspect-[9/16] rounded-2xl overflow-hidden bg-stone-900 border border-stone-300/70 shadow-sm snap-start group"
              >
                {!isReady && (
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-stone-200 animate-pulse z-10"
                  />
                )}
                <video
                  src={vid.videoUrl}
                  poster={vid.posterUrl || undefined}
                  autoPlay
                  muted={!isUnmuted}
                  loop
                  playsInline
                  onLoadedData={() => markLoaded(vid.id)}
                  onError={() => markLoaded(vid.id)}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/75 via-transparent to-stone-950/20 pointer-events-none" />

                {/* Mute / Unmute Toggle */}
                <button
                  type="button"
                  onClick={() => setUnmutedId((prev) => (prev === vid.id ? null : vid.id))}
                  aria-label={isUnmuted ? 'Mute video' : 'Unmute video'}
                  className="absolute top-2.5 right-2.5 z-20 w-8 h-8 rounded-full bg-stone-950/60 hover:bg-stone-950/85 text-white backdrop-blur-sm border border-white/20 flex items-center justify-center transition-colors cursor-pointer"
                >
                  {isUnmuted ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </button>

                {/* Optional Guest Name & Caption */}
                {(vid.guestName || vid.caption) && (
                  <div className="absolute inset-x-0 bottom-0 p-3 z-20 pointer-events-none">
                    {vid.guestName && (
                      <p className="text-xs font-bold text-white truncate">{vid.guestName}</p>
                    )}
                    {vid.caption && (
                      <p className="text-[11px] text-white/80 truncate">{vid.caption}</p>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
