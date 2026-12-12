"use client"

import { Header } from "@/app/header"
import * as API from "@/util/api"
import { GameResult, useAuth } from "@/util/auth"
import { calculateGameStats } from "@/util/util"
import { useEffect, useState } from "react"
import { CompletionGrid } from "./CompletionGrid"
import { ResultSearch } from "./ResultSearch"
import { UserHeader } from "./UserHeader"

export function UserPageComponent({ id }: { id: string }) {
  const auth = useAuth()
  const [userGames, setUserGames] = useState<GameResult[] | null>(null)
  const [username, setUsername] = useState<string | null>(null)

  const gameStats = userGames ? calculateGameStats(userGames) : null

  useEffect(() => {
    const idNumber = parseInt(id, 10)
    if (isNaN(idNumber)) {
      console.error("Invalid user ID:", id)
      return
    }
    API.fetchUserGames(idNumber).then(games => {
      if (games) {
        setUserGames(games.games)
        setUsername(games.username)
      } else {
        console.error("Failed to fetch user games")
      }
    })
  }, [id])

  if (!userGames || !username || !gameStats) {
    return <div>Loading...</div>
  }

  const isFriend = auth.friends?.some(friend => friend.id === parseInt(id, 10))

  return (
    <div className="flex flex-col min-h-screen font-serif gap-4">
      <Header />
      <div className="flex flex-col py-12 px-16 font-serif gap-4">
        <UserHeader username={username} games={userGames} />
        {auth.user && auth.user.id !== parseInt(id, 10) && (
          <button
            className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
            onClick={() => {
              if (isFriend) {
                auth.removeFriend(parseInt(id, 10))
              } else {
                auth.addFriend(parseInt(id, 10))
              }
            }}>
            {auth.friends?.find(friend => friend.id === parseInt(id, 10))
              ? "Remove Friend"
              : "Add Friend"}
          </button>
        )}

        <CompletionGrid games={userGames} />
        <ResultSearch id={id} />
      </div>
    </div>
  )
}
