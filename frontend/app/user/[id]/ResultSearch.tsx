"use client"
import * as API from "@/util/api"
import { GameResult } from "@/util/auth"
import { dateToGameId } from "@/util/util"
import { useEffect, useRef, useState } from "react"
import { WordleDisplay } from "./WordleDisplay"

export function ResultSearch({ id }: { id: string }) {
  const [games, setGames] = useState<GameResult[]>([])
  const currentDay = dateToGameId(new Date())

  const [minGameId, setMinGameId] = useState<number>(1)
  const [maxGameId, setMaxGameId] = useState<number>(currentDay)

  const [resultFilter, setResultFilter] = useState<Set<number>>(
    new Set([0, 1, 2, 3, 4, 5, 6]),
  )

  const filterTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    if (filterTimeoutRef.current) {
      clearTimeout(filterTimeoutRef.current)
    }
    filterTimeoutRef.current = setTimeout(() => {
      const idNumber = parseInt(id, 10)
      if (isNaN(idNumber)) {
        console.error("Invalid user ID:", id)
        return
      }
      API.fetchUserGames(idNumber, { minGameId, maxGameId, resultFilter }).then(
        games => {
          if (games) {
            setGames(games.games)
          } else {
            console.error("Failed to fetch user games")
          }
        },
      )
    }, 300)
    return () => {
      if (filterTimeoutRef.current) {
        clearTimeout(filterTimeoutRef.current)
      }
    }
  }, [id, minGameId, maxGameId, resultFilter])

  return (
    <div className="flex flex-col items-center gap-4 bg-gray-200 p-4 rounded-lg border border-gray-400">
      <div className="text-center font-bold text-xl py-2">User Games</div>
      <div className="flex flex-row items-center gap-2">
        <div className="flex flex-row items-center gap-4">
          <span className="w-16 text-right">{minGameId}</span>
          <div className="relative w-64 h-2 bg-gray-300 rounded-full">
            <div
              className="absolute h-2 bg-blue-600 rounded-full"
              style={{
                left: `${((minGameId - 1) / (currentDay - 1)) * 100}%`,
                width: `${((maxGameId - minGameId) / (currentDay - 1)) * 100}%`,
              }}
            />
            <input
              className="pointer-events-none absolute inset-0 z-10 w-full appearance-none bg-transparent [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-blue-600 [&::-webkit-slider-thumb]:appearance-none cursor-pointer"
              type="range"
              min="1"
              max={currentDay}
              value={minGameId}
              onChange={e => {
                if (parseInt(e.target.value) > maxGameId) {
                  setMaxGameId(parseInt(e.target.value))
                }
                setMinGameId(parseInt(e.target.value))
              }}
            />
            <input
              className="pointer-events-none absolute inset-0 z-10 w-full appearance-none bg-transparent [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-blue-600 [&::-webkit-slider-thumb]:appearance-none cursor-pointer"
              type="range"
              min="1"
              max={currentDay}
              value={maxGameId}
              onChange={e => {
                if (parseInt(e.target.value) < minGameId) {
                  setMinGameId(parseInt(e.target.value))
                }
                setMaxGameId(parseInt(e.target.value))
              }}
            />
          </div>
          <span className="w-16 text-left">{maxGameId}</span>
        </div>
        <div className="flex flex-row items-center gap-2">
          {new Array(7).fill(0).map((_, index) => (
            <button
              key={index}
              className={`cursor-pointer w-8 h-8 text-lg/6 text-white font-bold flex items-center justify-center rounded-full + ${resultFilter.has(index) ? "bg-green-700 hover:bg-gray-500" : "bg-gray-400 hover:bg-green-600"}`}
              onClick={() => {
                const newFilter = new Set(resultFilter)
                if (newFilter.has(index)) {
                  newFilter.delete(index)
                } else {
                  newFilter.add(index)
                }
                setResultFilter(newFilter)
              }}>
              <span>{index == 0 ? "X" : index}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-row justify-center py-2 px-4 font-serif gap-4 flex-wrap">
        {games.map((game, index) => (
          <WordleDisplay key={index} game={game} />
        ))}
      </div>
    </div>
  )
}
