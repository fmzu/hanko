/** 待ち受けが始まるまで（約 10 秒）、ページを読みに行く。読めたら本文、読めないまま時間切れなら null */
export async function waitForPage(url: string): Promise<string | null> {
  for (const _ of Array.from({ length: 50 })) {
    const response = await fetch(url).catch(() => null)

    if (response !== null) {
      return await response.text()
    }

    await Bun.sleep(200)
  }

  return null
}
