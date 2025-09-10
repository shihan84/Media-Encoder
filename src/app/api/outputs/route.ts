import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { OutputType } from '@prisma/client'

export async function GET() {
  try {
    const outputs = await db.output.findMany({
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json(outputs)
  } catch (error) {
    console.error('Error fetching outputs:', error)
    return NextResponse.json(
      { error: 'Failed to fetch outputs' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      name,
      type,
      url,
      host,
      port,
      streamName,
      username,
      password,
      directory,
      baseUrl,
      segmentTime,
      playlistSize
    } = body

    // Validate required fields
    if (!name || !type) {
      return NextResponse.json(
        { error: 'Name and type are required' },
        { status: 400 }
      )
    }

    // Validate type
    if (!Object.values(OutputType).includes(type)) {
      return NextResponse.json(
        { error: 'Invalid output type' },
        { status: 400 }
      )
    }

    const output = await db.output.create({
      data: {
        name,
        type,
        url,
        host,
        port,
        streamName,
        username,
        password,
        directory,
        baseUrl,
        segmentTime: segmentTime || 10,
        playlistSize: playlistSize || 6
      }
    })

    return NextResponse.json(output, { status: 201 })
  } catch (error) {
    console.error('Error creating output:', error)
    return NextResponse.json(
      { error: 'Failed to create output' },
      { status: 500 }
    )
  }
}