import { useState } from 'react'
import { Link } from 'react-router-dom'
import Modal from '../components/Modal'
import { getEras, getEvents } from '../services/content'
import { getUnlocked } from '../lib/storage'
import type { GameEvent } from '../types'

export default function Museum() {
  const unlocked = getUnlocked()
  const events = [...getEvents()].sort((a, b) => a.year - b.year)
  const eras = getEras()
  const rooms = [...new Set(events.map((e) => e.exhibit.room))]
  const [open, setOpen] = useState<GameEvent | null>(null)
  const [easy, setEasy] = useState(false)

  return (
    <main className="min-h-screen bg-[#f6efe2] p-4 text-[#3d3326] sm:p-8" style={{ fontFamily: 'Georgia, serif' }}>
      <div className="mx-auto max-w-4xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-3xl font-bold">Mon musée</h1>
          <div className="flex items-center gap-4 text-sm">
            <label className="flex cursor-pointer items-center gap-2">
              <input type="checkbox" checked={easy} onChange={(e) => setEasy(e.target.checked)} className="h-4 w-4" />
              Lecture facile
            </label>
            <Link to="/" className="underline">Accueil</Link>
            <Link to="/jeu" className="rounded-full bg-[#3d3326] px-4 py-2 font-bold text-white">Jouer</Link>
          </div>
        </div>
        <p className="mt-1 text-sm italic">{unlocked.length}/{events.length} souvenirs retrouvés</p>

        <ol className="my-6 flex items-start justify-between border-t-2 border-[#3d3326] pt-3" aria-label="Chronologie 2006 à 2046">
          {eras.map((era) => {
            const n = events.filter((e) => e.eraId === era.id && unlocked.includes(e.id)).length
            return (
              <li key={era.id} className="flex flex-col items-center text-center text-xs">
                <span className={`-mt-[22px] mb-2 h-4 w-4 rounded-full border-2 border-[#3d3326] ${n ? 'bg-amber-500' : 'bg-[#f6efe2]'}`} />
                <b className="text-base">{era.id}</b>
                <span>{n}/3</span>
              </li>
            )
          })}
        </ol>

        {rooms.map((room) => (
          <section key={room} className="mb-8">
            <h2 className="mb-3 border-b border-[#3d3326]/30 pb-1 text-xl font-bold">{room}</h2>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {events.filter((e) => e.exhibit.room === room).map((e) => {
                const ok = unlocked.includes(e.id)
                return (
                  <li key={e.id}>
                    {ok ? (
                      <button
                        onClick={() => setOpen(e)}
                        className="h-full w-full rounded-lg border-2 border-[#3d3326] bg-[#fffaf0] p-4 text-left hover:bg-amber-50"
                      >
                        <span className="text-xs">{e.exhibit.year}</span>
                        <span className="block font-bold">{e.exhibit.title}</span>
                      </button>
                    ) : (
                      <div
                        aria-label="Souvenir verrouillé"
                        className="flex h-full min-h-[76px] items-center justify-center rounded-lg border-2 border-dashed border-[#3d3326]/40 text-2xl text-[#3d3326]/40"
                      >
                        ???
                      </div>
                    )}
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </div>

      {open && (
        <Modal label={open.exhibit.title} onClose={() => setOpen(null)} className="bg-[#fffaf0] text-[#3d3326]">
          <div className="border-4 border-double border-[#3d3326] p-5">
            <p className="text-xs uppercase tracking-widest">{open.exhibit.room}</p>
            <h2 className="mt-1 text-2xl font-bold">{open.exhibit.title}</h2>
            <p className="text-sm italic">{open.exhibit.year}</p>
            <p className="mt-3 leading-relaxed">{easy ? open.exhibit.descriptionFacile : open.exhibit.description}</p>
            <p className="mt-3 border-t border-[#3d3326]/30 pt-2 text-sm">
              <b>Impact :</b> {open.exhibit.impact}
            </p>
          </div>
          <label className="mt-3 flex cursor-pointer items-center gap-2 text-sm">
            <input type="checkbox" checked={easy} onChange={(e) => setEasy(e.target.checked)} className="h-4 w-4" />
            Lecture facile
          </label>
          <button onClick={() => setOpen(null)} className="mt-3 w-full rounded-full bg-[#3d3326] py-2 font-bold text-white">
            Fermer
          </button>
        </Modal>
      )}
    </main>
  )
}
