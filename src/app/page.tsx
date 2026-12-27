import HomeClient from './home-client'
import { getOssSummary } from '@/lib/oss'

/**
 * Server wrapper: reads the open-source count from the Projects site at build
 * time (revalidated daily by the fetch itself), then renders the unchanged client
 * page. If Projects is unreachable the chip simply shows no number.
 */
export default async function Home() {
  const oss = await getOssSummary()
  return <HomeClient ossMerged={oss?.merged ?? null} />
}
