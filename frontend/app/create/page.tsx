"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"

import * as API from "@/util/api"

export default function CreateAccountPage() {
  const router = useRouter()

  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")

  const handleCreateAccount = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (password !== confirmPassword) {
      console.error("Passwords do not match")
      return
    }

    if (await API.createAccount(username, password)) {
      router.push("/login")
    } else {
      console.error("Account creation failed")
    }
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen py-2 font-serif">
      <h1 className="text-4xl font-bold mb-4">Create Account</h1>
      <form className="w-full max-w-sm" onSubmit={handleCreateAccount}>
        <div className="mb-4">
          <label
            htmlFor="username"
            className="block text-gray-700 text-sm font-bold mb-2">
            Username
          </label>
          <input
            type="text"
            id="username"
            name="username"
            onChange={e => setUsername(e.target.value)}
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
          />
        </div>
        <div className="mb-4">
          <label
            htmlFor="password"
            className="block text-gray-700 text-sm font-bold mb-2">
            Password
          </label>
          <input
            type="password"
            id="password"
            name="password"
            onChange={e => setPassword(e.target.value)}
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
          />
        </div>
        <div className="mb-6">
          <label
            htmlFor="confirmPassword"
            className="block text-gray-700 text-sm font-bold mb-2">
            Confirm Password
          </label>
          <input
            type="password"
            id="confirmPassword"
            name="confirmPassword"
            onChange={e => setConfirmPassword(e.target.value)}
            className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
          />
        </div>
        <div className="flex items-center justify-between">
          <button
            type="submit"
            className="bg-green-700 hover:bg-green-500 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline">
            Create Account
          </button>
        </div>
      </form>
    </div>
  )
}
