import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const channels = await db.channel.findMany({
      where: {
        scte35Enabled: true
      },
      select: {
        id: true,
        name: true,
        scte35Enabled: true,
        status: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json(channels)
  } catch (error) {
    console.error('Error fetching SCTE-35 enabled channels:', error)
    return NextResponse.json(
      { error: 'Failed to fetch channels' },
      { status: 500 }
    )
  }
}