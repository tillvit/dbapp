import { useAuth } from "@/util/auth"
import Link from "next/link"

export function Header() {
  const { user, logout } = useAuth()

  return (
    <header className="bg-gray-300 text-black p-4 flex gap-10 items-center font-serif">
      <Link href="/" className="text-xl font-[900]">
        wordle tracker
      </Link>
      <Link href="/users" className="text-xl">
        Users
      </Link>
      <Link href={"/user/" + user?.id} className="text-xl">
        My Stats
      </Link>
      <Link href="/settings" className="text-xl">
        Settings
      </Link>

      {user && (
        <>
          <button
            onClick={logout}
            className="ml-auto bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded">
            Logout
          </button>
        </>
      )}
    </header>
  )
}
