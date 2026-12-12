export const API_URL = "http://127.0.0.1:5050"

export async function login(username: string, password: string) {
  try {
    const response = await fetch(API_URL + "/users/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({ username, password }),
    })

    if (!response.ok) {
      console.warn("Login failed")
      return null
    }

    return await response.json()
  } catch (error) {
    console.error("Error logging in:", error)
    return null
  }
}

export async function logout() {
  try {
    const response = await fetch(API_URL + "/users/logout", {
      method: "POST",
      credentials: "include",
    })

    if (!response.ok) {
      console.warn("Logout failed")
      return false
    }

    return true
  } catch (error) {
    console.error("Error logging out:", error)
    return false
  }
}

export async function me() {
  try {
    const response = await fetch(API_URL + "/users/me", {
      method: "GET",
      credentials: "include",
    })

    if (!response.ok) {
      console.warn("Failed to fetch user data")
      return null
    }

    return await response.json()
  } catch (error) {
    console.error("Error fetching user data:", error)
    return null
  }
}

export async function fetchFriends() {
  try {
    const response = await fetch(API_URL + `/friends`, {
      method: "GET",
      credentials: "include",
    })

    if (!response.ok) {
      console.warn("Failed to fetch friends")
      return null
    }

    return await response.json()
  } catch (error) {
    console.error("Error fetching friends:", error)
    return null
  }
}

interface UserGamesOptions {
  minGameId?: number
  maxGameId?: number
  resultFilter?: Set<number>
}
export async function fetchUserGames(
  userId: number,
  options: UserGamesOptions = {},
) {
  const url = new URL(API_URL + `/games/${userId}`)
  if (options.minGameId !== undefined) {
    url.searchParams.append("minGameId", options.minGameId.toString())
  }
  if (options.maxGameId !== undefined) {
    url.searchParams.append("maxGameId", options.maxGameId.toString())
  }
  if (options.resultFilter !== undefined) {
    url.searchParams.append(
      "resultFilter",
      Array.from(options.resultFilter).join(","),
    )
  }

  try {
    const response = await fetch(url.toString(), {
      method: "GET",
      credentials: "include",
    })

    if (!response.ok) {
      console.warn("Failed to fetch user games")
      return null
    }

    return await response.json()
  } catch (error) {
    console.error("Error fetching user games:", error)
    return null
  }
}

export async function submitGameResult(text: string) {
  try {
    const response = await fetch(API_URL + "/games/submit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({ text }),
    })

    if (!response.ok) {
      console.warn("Game submission failed")
      return null
    }

    return await response.json()
  } catch (error) {
    console.error("Error submitting game result:", error)
    return null
  }
}

export async function createAccount(username: string, password: string) {
  try {
    const response = await fetch(API_URL + "/users/create", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ username, password }),
    })

    if (!response.ok) {
      console.warn("Account creation failed")
      return null
    }

    return await response.json()
  } catch (error) {
    console.error("Error creating account:", error)
    return null
  }
}

export async function addFriend(friendId: number) {
  try {
    const response = await fetch(API_URL + `/friends/add`, {
      method: "POST",
      credentials: "include",
      body: JSON.stringify({ friend_id: friendId }),
      headers: {
        "Content-Type": "application/json",
      },
    })

    if (!response.ok) {
      console.warn("Failed to add friend")
      return false
    }

    return true
  } catch (error) {
    console.error("Error adding friend:", error)
    return false
  }
}

export async function removeFriend(friendId: number) {
  try {
    const response = await fetch(API_URL + `/friends/remove`, {
      method: "POST",
      credentials: "include",
      body: JSON.stringify({ friend_id: friendId }),
      headers: {
        "Content-Type": "application/json",
      },
    })

    if (!response.ok) {
      console.warn("Failed to remove friend")
      return false
    }

    return true
  } catch (error) {
    console.error("Error removing friend:", error)
    return false
  }
}

export async function getUsers() {
  try {
    const response = await fetch(API_URL + `/users`, {
      method: "GET",
      credentials: "include",
    })

    if (!response.ok) {
      console.warn("Failed to fetch users")
      return null
    }

    return await response.json()
  } catch (error) {
    console.error("Error fetching users:", error)
    return null
  }
}

export async function changeUsername(newUsername: string) {
  try {
    const response = await fetch(API_URL + `/users/change_username`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({ newUsername: newUsername }),
    })

    if (!response.ok) {
      console.warn("Failed to change username")
      return false
    }

    return true
  } catch (error) {
    console.error("Error changing username:", error)
    return false
  }
}

export async function changePassword(newPassword: string) {
  try {
    const response = await fetch(API_URL + `/users/change_password`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({ newPassword: newPassword }),
    })

    if (!response.ok) {
      console.warn("Failed to change password")
      return false
    }

    return true
  } catch (error) {
    console.error("Error changing password:", error)
    return false
  }
}

export interface FriendGame {
  friend_id: number
  username: string
  score: number | null
  detail: string | null
}
export async function getFriendGames(gameId: number) {
  try {
    const response = await fetch(API_URL + `/friends/games/${gameId}`, {
      method: "GET",
      credentials: "include",
    })

    if (!response.ok) {
      console.warn("Failed to fetch friend games")
      return null
    }

    return await response.json()
  } catch (error) {
    console.error("Error fetching friend games:", error)
    return null
  }
}
