import { getStore } from '@netlify/blobs'
import { getUser } from '@netlify/identity'
import type { Config } from '@netlify/functions'

type Profile = {
  favorites: string[]
  preferences: {
    room: 'living' | 'kitchen' | 'bedroom' | 'office'
    style: 'modern' | 'classic' | 'luxury' | 'minimal'
    budget: string
    palette: string
  }
}

const fallbackProfile: Profile = {
  favorites: ['terrace-residence'],
  preferences: {
    room: 'living',
    style: 'luxury',
    budget: '₹8L - ₹15L',
    palette: 'Warm neutral with soft gold',
  },
}

export default async (req: Request) => {
  const user = await getUser()

  if (!user?.id) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const store = getStore('darshspace-profiles')
  const key = `users/${user.id}`

  if (req.method === 'GET') {
    const saved = await store.get(key, { type: 'json' })
    return Response.json(saved ?? fallbackProfile)
  }

  if (req.method === 'POST') {
    const profile = (await req.json()) as Profile
    await store.setJSON(key, normalizeProfile(profile))
    return Response.json({ ok: true })
  }

  return Response.json({ error: 'Method not allowed' }, { status: 405 })
}

function normalizeProfile(profile: Profile): Profile {
  return {
    favorites: Array.isArray(profile.favorites) ? profile.favorites.slice(0, 24) : [],
    preferences: {
      room: profile.preferences?.room ?? fallbackProfile.preferences.room,
      style: profile.preferences?.style ?? fallbackProfile.preferences.style,
      budget: profile.preferences?.budget ?? fallbackProfile.preferences.budget,
      palette: profile.preferences?.palette ?? fallbackProfile.preferences.palette,
    },
  }
}

export const config: Config = {
  path: '/api/design-profile',
}
