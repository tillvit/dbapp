"use client"

import { GameResult } from "@/util/auth"

const width = 5
const height = 6

const colorMap: { [key: string]: string } = {
  G: "bg-green-500",
  Y: "bg-yellow-500",
  B: "bg-gray-600",
}

export function WordleDisplay({ game }: { game: GameResult | null }) {
  const result = game ? game.detail.split(" ") : []

  return (
    <div className="flex flex-col items-center gap-2 bg-gray-300 p-4 rounded-lg border border-gray-400">
      <div># {game?.game_id || "Unknown"}</div>
      <div className="flex flex-col gap-0.5">
        {new Array(height).fill(0).map((_, h) => (
          <div key={h} className="flex gap-0.25">
            {new Array(width).fill(0).map((_, w) => (
              <div
                key={w + h * width}
                className={`w-5 h-5 flex items-center justify-center ${colorMap[result[h]?.[w] || "B"]}`}></div>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
