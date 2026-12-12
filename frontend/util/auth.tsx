"use client"

import { usePathname, useRouter } from "next/navigation"
import { createContext, useContext, useEffect, useState } from "react"
import * as API from "./api"

export interface UserData {
  id: number
  username: string
}

export interface GameResult {
  game_id: number
  score: number
  detail: string
}

interface UserContextData {
  user: UserData | null
  games: GameResult[] | null
  friends: UserData[] | null
  login: (username: string, password: string) => Promise<boolean>
  logout: () => Promise<void>
  addFriend: (friendId: number) => Promise<boolean>
  removeFriend: (friendId: number) => Promise<boolean>
  submitGameResult: (text: string) => Promise<boolean>
}

export const UserContext = createContext<UserContextData | null>(null)

export const useAuth = () => useContext(UserContext)!

export function UserProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const [user, setUser] = useState<UserData | null>(null)
  const [games, setGames] = useState<GameResult[] | null>(null)
  const [friends, setFriends] = useState<UserData[] | null>(null)

  const login = async (username: string, password: string) => {
    const data = await API.login(username, password)
    if (!data) return false
    setUser(data.user)
    localStorage.setItem("loggedin", "true")
    router.push("/")
    return true
  }

  const logout = async () => {
    const success = await API.logout()
    if (success) {
      setUser(null)
      setGames(null)
      localStorage.setItem("loggedin", "false")
      router.push("/login")
    }
  }

  const submitGameResult = async (text: string) => {
    const result = await API.submitGameResult(text)
    if (!result) {
      return false
    }
    fetchUserData()
    return true
  }

  const fetchFriends = async () => {
    if (!user) return
    API.fetchFriends().then(friendsList => {
      if (!friendsList) {
        setFriends([])
        return
      }
      setFriends(friendsList.friends)
    })
  }

  const fetchUserGames = async () => {
    if (!user) return
    API.fetchUserGames(user.id).then(userGames => {
      if (!userGames) {
        setGames([])
        return
      }
      setGames(userGames.games)
    })
  }

  const fetchUserData = async () => {
    await Promise.all([fetchUserGames(), fetchFriends()])
  }

  const addFriend = async (friendId: number) => {
    if (!user) return false
    const success = await API.addFriend(friendId)
    if (success) {
      fetchFriends()
    }
    return success
  }

  const removeFriend = async (friendId: number) => {
    if (!user) return false
    const success = await API.removeFriend(friendId)
    if (success) {
      fetchFriends()
    }
    return success
  }

  // auto login if session exists
  useEffect(() => {
    const checkSession = async () => {
      if (localStorage.getItem("loggedin") !== "true") {
        if (pathname !== "/login" && pathname !== "/create") {
          router.push("/login")
        }
        return
      }
      const data = await API.me()
      if (!data) {
        localStorage.setItem("loggedin", "false")
        await API.logout()
        router.push("/login")
        return
      }
      setUser(data.user)
      fetchUserData() // Fetch user games after successful session check
      // if already logged in, redirect to home page
      if (pathname === "/login" || pathname === "/create") {
        router.push("/")
      }
    }

    checkSession()
  }, [])

  useEffect(() => {
    if (user) {
      fetchUserData()
    }
  }, [user])

  return (
    <UserContext.Provider
      value={{
        user,
        games,
        friends,
        login,
        logout,
        submitGameResult,
        addFriend,
        removeFriend,
      }}>
      {children}
    </UserContext.Provider>
  )
}
