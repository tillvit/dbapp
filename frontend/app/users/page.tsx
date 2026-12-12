"use client"

import * as API from "@/util/api"
import { UserData } from "@/util/auth"
import Link from "next/link"
import { useEffect, useState } from "react"
import { Header } from "../header"

export default function Users() {
  const [users, setUsers] = useState<UserData[] | null>(null)

  useEffect(() => {
    API.getUsers().then(users => {
      if (users) {
        setUsers(users.users)
      } else {
        console.error("Failed to fetch users")
      }
    })
  })

  return (
    <div className="flex flex-col min-h-screen font-serif gap-4">
      <Header />
      <div className="flex flex-col py-12 px-16 font-serif gap-4">
        <h1 className="text-4xl font-bold mb-4">Users</h1>
        {users ? (
          <div className="flex flex-row flex-wrap gap-2">
            {users.map(user => (
              <Link
                key={user.id}
                href={`/user/${user.id}`}
                className="bg-gray-300 hover:bg-gray-400 text-black font-bold py-2 px-4 rounded text-2xl">
                {user.username}
              </Link>
            ))}
          </div>
        ) : (
          <div>Loading...</div>
        )}
      </div>
    </div>
  )
}
