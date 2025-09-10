import { db } from '@/lib/db'
import { ChannelStatus, InputType, OutputType } from '@prisma/client'

async function main() {
  console.log('Creating sample SCTE-35 enabled channels...')

  // Get existing inputs, outputs, and encoding profiles
  const inputs = await db.input.findMany()
  const outputs = await db.output.findMany()
  const profiles = await db.encodingProfile.findMany()

  if (inputs.length === 0 || outputs.length === 0 || profiles.length === 0) {
    console.log('Please run the main seed script first to create inputs, outputs, and profiles')
    return
  }

  // Create sample channels with SCTE-35 enabled
  const channels = await Promise.all([
    db.channel.create({
      data: {
        name: 'SCTE-35 Test Channel 1',
        description: 'Test channel with SCTE-35 ad insertion enabled',
        status: ChannelStatus.STOPPED,
        inputId: inputs[0].id,
        outputId: outputs[0].id,
        encodingProfileId: profiles[0].id,
        scte35Enabled: true,
        autoStart: false,
        maxViewers: 10000,
        priority: 1
      }
    }),
    db.channel.create({
      data: {
        name: 'SCTE-35 Test Channel 2',
        description: 'Another test channel with SCTE-35 support',
        status: ChannelStatus.STOPPED,
        inputId: inputs[1].id,
        outputId: outputs[1].id,
        encodingProfileId: profiles[1].id,
        scte35Enabled: true,
        autoStart: false,
        maxViewers: 5000,
        priority: 2
      }
    }),
    db.channel.create({
      data: {
        name: 'Regular Channel (No SCTE-35)',
        description: 'Channel without SCTE-35 for comparison',
        status: ChannelStatus.STOPPED,
        inputId: inputs[2].id,
        outputId: outputs[2].id,
        encodingProfileId: profiles[2].id,
        scte35Enabled: false,
        autoStart: false,
        maxViewers: 10000,
        priority: 3
      }
    })
  ])

  // Create SCTE-35 configurations for the enabled channels
  await Promise.all([
    db.sCTE35Config.create({
      data: {
        channelId: channels[0].id,
        enabled: true,
        passthrough: true,
        spliceInsert: true,
        timeSignal: true,
        segmentation: true,
        preroll: 4,
        postroll: 2,
        customEvents: {
          provider: 'test-provider',
          defaultCampaign: 'test-campaign'
        }
      }
    }),
    db.sCTE35Config.create({
      data: {
        channelId: channels[1].id,
        enabled: true,
        passthrough: true,
        spliceInsert: true,
        timeSignal: true,
        segmentation: true,
        preroll: 6,
        postroll: 3,
        customEvents: {
          provider: 'another-provider',
          defaultCampaign: 'another-campaign'
        }
      }
    })
  ])

  // Create some sample SCTE-35 ad break logs
  await Promise.all([
    db.channelLog.create({
      data: {
        channelId: channels[0].id,
        level: 'INFO',
        message: 'SCTE-35 ad break scheduled using template: pre-roll-30s',
        source: 'scte35',
        metadata: {
          templateId: 'pre-roll-30s',
          templateName: 'Pre-roll 30 seconds',
          cueOutBase64: '/DAgAAAAAAAAAP/wDwUAAAABf//+AFJlwAABAAAAAMOOklg=',
          cueInBase64: '/DAcAAAAAAAAAP/wCwUAAAABfx8AAAEAAAAA3r8DiQ==',
          duration: 30,
          preroll: 0,
          scheduleTime: new Date().toISOString(),
          provider: 'test-provider',
          campaign: 'pre-roll',
          position: 'pre'
        }
      }
    }),
    db.channelLog.create({
      data: {
        channelId: channels[1].id,
        level: 'INFO',
        message: 'SCTE-35 ad break scheduled using template: mid-roll-30s',
        source: 'scte35',
        metadata: {
          templateId: 'mid-roll-30s',
          templateName: 'Mid-roll 30 seconds',
          cueOutBase64: '/DAvAAAAAAAAAP/wFAUAAAKWf+//4WoauH4BTFYgAAEAAAAKAAhDVUVJAAAAAOv1oqc=',
          cueInBase64: '/DAqAAAAAAAAAP/wDwUAAAKWf0//4rZw2AABAAAACgAIQ1VFSQAAAAAtegE5',
          duration: 30,
          preroll: 4,
          scheduleTime: new Date(Date.now() + 300000).toISOString(), // 5 minutes from now
          provider: 'another-provider',
          campaign: 'mid-roll',
          position: 'mid'
        }
      }
    })
  ])

  console.log('Sample SCTE-35 channels created successfully!')
  console.log(`Created ${channels.length} channels`)
  console.log(`- ${channels.filter(c => c.scte35Enabled).length} with SCTE-35 enabled`)
  console.log(`- ${channels.filter(c => !c.scte35Enabled).length} without SCTE-35`)
  console.log('Created SCTE-35 configurations and sample ad break logs')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })