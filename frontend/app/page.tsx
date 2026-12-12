"use client"

import * as API from "@/util/api"
import { GameResult, useAuth } from "@/util/auth"
import { calculateGameStats, dateToGameId } from "@/util/util"
import { useEffect, useState } from "react"
import { Header } from "./header"
import { CompletionGrid } from "./user/[id]/CompletionGrid"
import { UserHeader } from "./user/[id]/UserHeader"
import { WordleDisplay } from "./user/[id]/WordleDisplay"

export default function Home() {
  const auth = useAuth()
  const [userGames, setUserGames] = useState<GameResult[] | null>(null)
  const [username, setUsername] = useState<string | null>(null)
  const [friendGames, setFriendGames] = useState<API.FriendGame[] | null>(null)

  const gameStats = userGames ? calculateGameStats(userGames) : null
  const [wordleSubmitText, setWordleSubmitText] = useState("")

  const currentDay = dateToGameId(new Date())

  async function submitGameResult() {
    const result = await auth.submitGameResult(wordleSubmitText)
    if (result) {
      alert("Game result submitted successfully!")
      setWordleSubmitText("")
    } else {
      alert("Failed to submit game result.")
    }
  }

  useEffect(() => {
    if (!auth.user) return
    API.fetchUserGames(auth.user.id).then(games => {
      if (games) {
        setUserGames(games.games)
        setUsername(games.username)
      } else {
        console.error("Failed to fetch user games")
      }
    })
    API.getFriendGames(currentDay).then(friendGames => {
      if (friendGames) {
        setFriendGames(friendGames.games)
      } else {
        console.error("Failed to fetch friend games")
      }
    })
  }, [auth.user?.id])

  if (!userGames || !username || !gameStats) {
    return <div>Loading...</div>
  }

  return (
    <div className="flex flex-col min-h-screen font-serif gap-4">
      <Header />
      <div className="flex flex-col items-center gap-4">
        <UserHeader username={username} games={userGames} />
        <CompletionGrid games={userGames} />
        <h1 className="text-2xl font-bold mt-16">Submit Game Result</h1>
        <textarea
          value={wordleSubmitText}
          onChange={e => setWordleSubmitText(e.target.value)}
          placeholder="Enter your Wordle submission here..."
          className="w-full max-w-md p-2 border rounded h-60 resize-none"
        />
        <button
          onClick={submitGameResult}
          className="mt-4 bg-green-700 hover:bg-green-500 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline">
          Submit
        </button>
        <h1 className="text-2xl font-bold mt-16">Friends</h1>
        {friendGames ? (
          <div className="flex flex-col gap-2">
            {friendGames.map(friendGame => (
              <div
                key={friendGame.friend_id}
                className="p-2 rounded w-full max-w-md flex flex-col items-center">
                <p className="font-bold text-3xl mb-2">{friendGame.username}</p>
                {friendGame.score !== null && friendGame.detail !== null ? (
                  <WordleDisplay
                    game={{
                      game_id: currentDay,
                      score: friendGame.score,
                      detail: friendGame.detail,
                    }}
                  />
                ) : (
                  <p>No submission for today.</p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p>Loading friend games...</p>
        )}
      </div>
    </div>
  )
}
