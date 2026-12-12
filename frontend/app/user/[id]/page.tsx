import { UserPageComponent } from "./upc"

export default async function UserPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const resolvedParams = await params
  return <UserPageComponent id={resolvedParams.id} />
}
