"use client"

import * as API from "@/util/api"
import { useAuth } from "@/util/auth"
import { useState } from "react"
import { Header } from "../header"

export default function Settings() {
  const [newUsername, setNewUsername] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const { user, logout } = useAuth()

  return (
    <div className="flex flex-col min-h-screen font-serif gap-4">
      <Header />
      <div className="flex flex-col py-12 px-16 font-serif gap-4">
        <h1 className="text-4xl font-bold mb-4">Settings</h1>
        <div className="flex flex-col gap-4">
          <label className="text-xl font-bold">Change Username:</label>
          <input
            type="text"
            value={newUsername}
            onChange={e => setNewUsername(e.target.value)}
            className="border border-gray-300 rounded p-2"
          />
          <button
            onClick={() => {
              if (user) {
                API.changeUsername(newUsername).then(success => {
                  if (success) {
                    alert("Username updated successfully!")
                  } else {
                    alert("Failed to update username.")
                  }
                })
              }
            }}
            className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded">
            Update Username
          </button>
        </div>
      </div>
      <div className="flex flex-col py-12 px-16 font-serif gap-4">
        <h1 className="text-4xl font-bold mb-4">Change Password</h1>
        <div className="flex flex-col gap-4">
          <label className="text-xl font-bold">New Password:</label>
          <input
            type="password"
            value={newPassword}
            onChange={e => setNewPassword(e.target.value)}
            className="border border-gray-300 rounded p-2"
          />
          <label className="text-xl font-bold">Confirm New Password:</label>
          <input
            type="password"
            value={confirmPassword}
            onChange={e => setConfirmPassword(e.target.value)}
            className="border border-gray-300 rounded p-2"
          />
          <button
            onClick={() => {
              if (newPassword !== confirmPassword) {
                alert("Passwords do not match.")
                return
              }
              if (user) {
                API.changePassword(newPassword).then(success => {
                  if (success) {
                    alert("Password updated successfully!")
                  } else {
                    alert("Failed to update password.")
                  }
                })
              }
            }}
            className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded">
            Update Password
          </button>
        </div>
      </div>
    </div>
  )
}
