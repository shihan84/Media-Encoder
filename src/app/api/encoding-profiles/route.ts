import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const profiles = await db.encodingProfile.findMany({
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json(profiles)
  } catch (error) {
    console.error('Error fetching encoding profiles:', error)
    return NextResponse.json(
      { error: 'Failed to fetch encoding profiles' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      name,
      description,
      videoCodec,
      videoBitrate,
      videoWidth,
      videoHeight,
      videoFramerate,
      videoGopSize,
      videoProfile,
      videoPreset,
      audioCodec,
      audioBitrate,
      audioSampleRate,
      audioChannels,
      adaptiveBitrate,
      variants,
      hardwareAcceleration
    } = body

    // Validate required fields
    if (!name || !videoCodec || !videoBitrate || !audioCodec || !audioBitrate) {
      return NextResponse.json(
        { error: 'Name, video codec, video bitrate, audio codec, and audio bitrate are required' },
        { status: 400 }
      )
    }

    const profile = await db.encodingProfile.create({
      data: {
        name,
        description,
        videoCodec: videoCodec || 'h264',
        videoBitrate: videoBitrate || 2500,
        videoWidth,
        videoHeight,
        videoFramerate: videoFramerate || 30,
        videoGopSize: videoGopSize || 60,
        videoProfile: videoProfile || 'high',
        videoPreset: videoPreset || 'medium',
        audioCodec: audioCodec || 'aac',
        audioBitrate: audioBitrate || 128,
        audioSampleRate: audioSampleRate || 44100,
        audioChannels: audioChannels || 2,
        adaptiveBitrate: adaptiveBitrate || true,
        variants,
        hardwareAcceleration: hardwareAcceleration || false
      }
    })

    return NextResponse.json(profile, { status: 201 })
  } catch (error) {
    console.error('Error creating encoding profile:', error)
    return NextResponse.json(
      { error: 'Failed to create encoding profile' },
      { status: 500 }
    )
  }
}