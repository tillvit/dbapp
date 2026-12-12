"use client"

import { GameResult } from "@/util/auth"
import { calculateGameStats } from "@/util/util"

export function UserHeader({
  username,
  games,
}: {
  username: string
  games: GameResult[]
}) {
  const stats = calculateGameStats(games)

  return (
    <div className="flex flex-row items-center justify-center font-serif gap-12">
      <h1 className="text-6xl font-[900]">{username}</h1>
      <div className="flex flex-col items-center justify-center">
        <span className="text-2xl font-bold">
          {stats.average.toFixed(2) || "0.00"}
        </span>
        <span>Average</span>
      </div>
      <div className="flex flex-col items-center justify-center">
        <span className="text-2xl font-bold">
          {stats.completed || 0} / {stats.total || 0}
        </span>
        <span>Completed</span>
      </div>
    </div>
  )
}
