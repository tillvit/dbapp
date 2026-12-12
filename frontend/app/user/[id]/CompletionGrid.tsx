"use client"

import { GameResult } from "@/util/auth"
import { dateToGameId } from "@/util/util"

const gridHeight = 7
const gridWidth = 30

export function CompletionGrid(props: { games: GameResult[] | null }) {
  const { games } = props
  const currentDay = dateToGameId(new Date())

  if (!games) {
    return <div>Loading...</div>
  }

  function gameToColor(game: GameResult | undefined): string {
    if (!game) return "bg-gray-300"
    if (game.score === 1) return "bg-green-400"
    if (game.score === 2) return "bg-green-500"
    if (game.score === 3) return "bg-green-600"
    if (game.score === 4) return "bg-green-700"
    if (game.score === 5) return "bg-green-800"
    if (game.score === 6) return "bg-green-900"
    return "bg-yellow-300"
  }

  function getStreak() {
    if (!games) return { streak: 0, activeToday: false }
    let streak = 0
    let activeToday = true
    for (
      let day = currentDay;
      day > currentDay - gridHeight * gridWidth;
      day--
    ) {
      const game = games.find(g => g.game_id === day)
      if (game && game.score > 0) {
        streak++
      } else {
        if (day === currentDay) {
          activeToday = false
        } else {
          break
        }
      }
    }
    return { streak, activeToday }
  }

  const streak = getStreak()

  return (
    <div className="flex flex-row items-center self-center gap-12">
      <div className="flex flex-col gap-0.5">
        {new Array(gridHeight).fill(0).map((_, rowIndex) => (
          <div key={rowIndex} className="flex gap-0.5">
            {new Array(gridWidth).fill(0).map((_, colIndex) => {
              const id =
                colIndex * gridHeight +
                (gridHeight - rowIndex - 1) +
                1 +
                currentDay -
                gridHeight * gridWidth
              const game = games.find(g => g.game_id == id)
              return (
                <div
                  key={colIndex}
                  className={`${gameToColor(game)} border border-gray-400 w-5 h-5`}></div>
              )
            })}
          </div>
        ))}
      </div>
      <div className="flex flex-col font-serif items-center justify-center gap">
        <div className="text-7xl/14 font-bold text-green-800">
          {streak.streak}
        </div>
        <div className="text-lg text-gray-600">Streak</div>
      </div>
    </div>
  )
}
