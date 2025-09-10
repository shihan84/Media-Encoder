import { db } from '@/lib/db'
import { InputType, OutputType } from '@prisma/client'

async function main() {
  console.log('Seeding database...')

  // Create sample inputs
  const inputs = await Promise.all([
    db.input.create({
      data: {
        name: 'RTMP Input 1',
        type: InputType.RTMP,
        url: 'rtmp://localhost:1935/live',
        port: 1935,
        streamKey: 'stream1',
        bufferSize: 1024,
        timeout: 30,
        retryCount: 3,
        retryDelay: 5
      }
    }),
    db.input.create({
      data: {
        name: 'UDP Input 1',
        type: InputType.UDP,
        host: '239.1.1.1',
        port: 5000,
        bufferSize: 2048,
        timeout: 30,
        retryCount: 3,
        retryDelay: 5
      }
    }),
    db.input.create({
      data: {
        name: 'SRT Input 1',
        type: InputType.SRT,
        url: 'srt://localhost:9000',
        port: 9000,
        bufferSize: 1024,
        timeout: 30,
        retryCount: 3,
        retryDelay: 5
      }
    }),
    db.input.create({
      data: {
        name: 'HTTP Input 1',
        type: InputType.HTTP,
        url: 'http://localhost:8080/stream',
        bufferSize: 1024,
        timeout: 30,
        retryCount: 3,
        retryDelay: 5
      }
    })
  ])

  // Create sample outputs
  const outputs = await Promise.all([
    db.output.create({
      data: {
        name: 'HLS Output 1',
        type: OutputType.HLS,
        directory: '/var/www/hls',
        baseUrl: 'http://localhost/hls',
        segmentTime: 10,
        playlistSize: 6
      }
    }),
    db.output.create({
      data: {
        name: 'DASH Output 1',
        type: OutputType.DASH,
        directory: '/var/www/dash',
        baseUrl: 'http://localhost/dash',
        segmentTime: 10,
        playlistSize: 6
      }
    }),
    db.output.create({
      data: {
        name: 'RTMP Output 1',
        type: OutputType.RTMP,
        url: 'rtmp://localhost:1936/live',
        port: 1936,
        streamName: 'output1'
      }
    }),
    db.output.create({
      data: {
        name: 'UDP Multicast Output 1',
        type: OutputType.UDP_MULTICAST,
        host: '239.2.2.2',
        port: 6000
      }
    })
  ])

  // Create sample encoding profiles
  const profiles = await Promise.all([
    db.encodingProfile.create({
      data: {
        name: '1080p High Quality',
        description: 'High quality 1080p profile',
        videoCodec: 'h264',
        videoBitrate: 6000,
        videoWidth: 1920,
        videoHeight: 1080,
        videoFramerate: 30,
        videoGopSize: 60,
        videoProfile: 'high',
        videoPreset: 'slow',
        audioCodec: 'aac',
        audioBitrate: 192,
        audioSampleRate: 44100,
        audioChannels: 2,
        adaptiveBitrate: true,
        hardwareAcceleration: false,
        variants: [
          { bitrate: 6000, width: 1920, height: 1080, name: '1080p' },
          { bitrate: 3000, width: 1280, height: 720, name: '720p' },
          { bitrate: 1500, width: 854, height: 480, name: '480p' }
        ]
      }
    }),
    db.encodingProfile.create({
      data: {
        name: '720p Standard',
        description: 'Standard quality 720p profile',
        videoCodec: 'h264',
        videoBitrate: 3000,
        videoWidth: 1280,
        videoHeight: 720,
        videoFramerate: 30,
        videoGopSize: 60,
        videoProfile: 'high',
        videoPreset: 'medium',
        audioCodec: 'aac',
        audioBitrate: 128,
        audioSampleRate: 44100,
        audioChannels: 2,
        adaptiveBitrate: true,
        hardwareAcceleration: false,
        variants: [
          { bitrate: 3000, width: 1280, height: 720, name: '720p' },
          { bitrate: 1500, width: 854, height: 480, name: '480p' },
          { bitrate: 800, width: 640, height: 360, name: '360p' }
        ]
      }
    }),
    db.encodingProfile.create({
      data: {
        name: '480p Low Bandwidth',
        description: 'Low bandwidth 480p profile',
        videoCodec: 'h264',
        videoBitrate: 1500,
        videoWidth: 854,
        videoHeight: 480,
        videoFramerate: 30,
        videoGopSize: 60,
        videoProfile: 'main',
        videoPreset: 'fast',
        audioCodec: 'aac',
        audioBitrate: 96,
        audioSampleRate: 44100,
        audioChannels: 2,
        adaptiveBitrate: true,
        hardwareAcceleration: false,
        variants: [
          { bitrate: 1500, width: 854, height: 480, name: '480p' },
          { bitrate: 800, width: 640, height: 360, name: '360p' }
        ]
      }
    }),
    db.encodingProfile.create({
      data: {
        name: '1080p Hardware Accelerated',
        description: 'Hardware accelerated 1080p profile',
        videoCodec: 'h264',
        videoBitrate: 5000,
        videoWidth: 1920,
        videoHeight: 1080,
        videoFramerate: 30,
        videoGopSize: 60,
        videoProfile: 'high',
        videoPreset: 'fast',
        audioCodec: 'aac',
        audioBitrate: 160,
        audioSampleRate: 44100,
        audioChannels: 2,
        adaptiveBitrate: true,
        hardwareAcceleration: true,
        variants: [
          { bitrate: 5000, width: 1920, height: 1080, name: '1080p' },
          { bitrate: 2500, width: 1280, height: 720, name: '720p' }
        ]
      }
    })
  ])

  console.log('Database seeded successfully!')
  console.log(`Created ${inputs.length} inputs`)
  console.log(`Created ${outputs.length} outputs`)
  console.log(`Created ${profiles.length} encoding profiles`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })