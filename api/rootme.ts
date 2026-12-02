import type { VercelRequest, VercelResponse } from '@vercel/node'

export default async function handler(_req: VercelRequest, res: VercelResponse) {
  try {
    const response = await fetch('https://api.www.root-me.org/auteurs/886940', {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        ...(process.env.ROOTME_API_KEY ? { 'Cookie': `api_key=${process.env.ROOTME_API_KEY}` } : {})
      }
    })

    if (!response.ok) {
      throw new Error(`Erreur lors de la récupération des données Root-Me (${response.status})`)
    }

    const data = await response.json()
    res.status(200).json(data)
  } catch (error) {
    console.error('Erreur Root-Me:', error)
    res.status(500).json({ error: 'Erreur lors de la récupération des données Root-Me' })
  }
} 