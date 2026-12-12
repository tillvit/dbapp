import { GameResult } from "./auth"

const startDate = Temporal.ZonedDateTime.from("2021-06-20T00:00:00Z[UTC]")
export function dateToGameId(date: Date): number {
  // convert to utc to avoid timezone issues
  const utcDate = date.toTemporalInstant().toZonedDateTimeISO("UTC")
  const duration = utcDate.since(startDate, { largestUnit: "days" })
  return duration.days + 1
}

export function gameIdToDate(gameId: number): Temporal.ZonedDateTime {
  return startDate.add({ days: gameId - 1 })
}

export function calculateGameStats(games: GameResult[]) {
  if (games.length === 0) {
    return { average: 0 }
  }

  const sMap = games.map(game => (game.score == 0 ? 7 : game.score))

  const total = sMap.reduce((sum, score) => sum + score, 0)
  const average = total / games.length

  return {
    average,
    total: games.length,
    completed: games.filter(game => game.score > 0).length,
  }
}
