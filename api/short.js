module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') return res.status(405).json({status: false})
  const key = process.env.STELLAR_KEY
  if (!key) return res.status(503).json({status: false, error: 'STELLAR_KEY missing'})
  let link
  try { link = new URL(req.body.url) } catch { return res.status(400).json({status: false}) }
  if (link.host !== req.headers.host || link.pathname !== '/message.html') return res.status(400).json({status: false})
  try {
    const api = `https://api.stellarwa.xyz/short/tinyurl?url=${encodeURIComponent(link.href)}&key=${encodeURIComponent(key)}`
    const data = await (await fetch(api, {signal: AbortSignal.timeout(7000)})).json()
    if (!data.status || !String(data.shortUrl).startsWith('https://')) throw new Error('bad reply')
    res.status(200).json({status: true, shortUrl: data.shortUrl})
  } catch {
    res.status(502).json({status: false})
  }
}
