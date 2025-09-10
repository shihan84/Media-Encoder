'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Play, 
  Square, 
  Settings, 
  Plus, 
  Trash2, 
  Edit,
  Activity,
  Users,
  Wifi,
  Radio,
  Server,
  AlertCircle,
  CheckCircle,
  Loader2
} from 'lucide-react'

interface Channel {
  id: string
  name: string
  description?: string
  status: 'STOPPED' | 'STARTING' | 'RUNNING' | 'STOPPING' | 'ERROR' | 'RESTARTING'
  input: {
    id: string
    name: string
    type: 'RTMP' | 'UDP' | 'HTTP' | 'SRT' | 'RTSP' | 'FILE'
  }
  output: {
    id: string
    name: string
    type: 'HLS' | 'DASH' | 'RTMP' | 'SRT' | 'FILE' | 'UDP_MULTICAST'
  }
  encodingProfile: {
    id: string
    name: string
    videoBitrate: number
    audioBitrate: number
  }
  scte35Enabled: boolean
  autoStart: boolean
  maxViewers: number
  priority: number
  createdAt: string
  updatedAt: string
  startedAt?: string
  stoppedAt?: string
  _count: {
    logs: number
    statistics: number
  }
}

interface Input {
  id: string
  name: string
  type: 'RTMP' | 'UDP' | 'HTTP' | 'SRT' | 'RTSP' | 'FILE'
}

interface Output {
  id: string
  name: string
  type: 'HLS' | 'DASH' | 'RTMP' | 'SRT' | 'FILE' | 'UDP_MULTICAST'
}

interface EncodingProfile {
  id: string
  name: string
  videoBitrate: number
  audioBitrate: number
}

interface ChannelManagerProps {
  onChannelSelect?: (channel: Channel) => void
}

export default function ChannelManager({ onChannelSelect }: ChannelManagerProps) {
  const [channels, setChannels] = useState<Channel[]>([])
  const [inputs, setInputs] = useState<Input[]>([])
  const [outputs, setOutputs] = useState<Output[]>([])
  const [encodingProfiles, setEncodingProfiles] = useState<EncodingProfile[]>([])
  const [loading, setLoading] = useState(true)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [selectedChannel, setSelectedChannel] = useState<Channel | null>(null)
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    inputId: '',
    outputId: '',
    encodingProfileId: '',
    scte35Enabled: false,
    autoStart: false,
    maxViewers: 10000,
    priority: 0
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [channelsRes, inputsRes, outputsRes, profilesRes] = await Promise.all([
        fetch('/api/channels'),
        fetch('/api/inputs'),
        fetch('/api/outputs'),
        fetch('/api/encoding-profiles')
      ])

      const [channelsData, inputsData, outputsData, profilesData] = await Promise.all([
        channelsRes.json(),
        inputsRes.json(),
        outputsRes.json(),
        profilesRes.json()
      ])

      setChannels(channelsData)
      setInputs(inputsData)
      setOutputs(outputsData)
      setEncodingProfiles(profilesData)
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: Channel['status']) => {
    switch (status) {
      case 'RUNNING': return 'bg-green-500'
      case 'STOPPED': return 'bg-gray-500'
      case 'ERROR': return 'bg-red-500'
      case 'STARTING': return 'bg-yellow-500'
      case 'STOPPING': return 'bg-orange-500'
      case 'RESTARTING': return 'bg-blue-500'
      default: return 'bg-gray-500'
    }
  }

  const getStatusIcon = (status: Channel['status']) => {
    switch (status) {
      case 'RUNNING': return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'STOPPED': return <Square className="h-4 w-4 text-gray-500" />
      case 'ERROR': return <AlertCircle className="h-4 w-4 text-red-500" />
      case 'STARTING': return <Loader2 className="h-4 w-4 text-yellow-500 animate-spin" />
      case 'STOPPING': return <Loader2 className="h-4 w-4 text-orange-500 animate-spin" />
      case 'RESTARTING': return <Loader2 className="h-4 w-4 text-blue-500 animate-spin" />
      default: return <Square className="h-4 w-4 text-gray-500" />
    }
  }

  const getInputIcon = (type: Input['type']) => {
    switch (type) {
      case 'RTMP': return <Radio className="h-4 w-4" />
      case 'UDP': return <Wifi className="h-4 w-4" />
      case 'HTTP': return <Server className="h-4 w-4" />
      case 'SRT': return <Wifi className="h-4 w-4" />
      case 'RTSP': return <Radio className="h-4 w-4" />
      case 'FILE': return <Server className="h-4 w-4" />
      default: return <Radio className="h-4 w-4" />
    }
  }

  const handleCreateChannel = async () => {
    try {
      const response = await fetch('/api/channels', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        await fetchData()
        setIsCreateDialogOpen(false)
        resetForm()
      }
    } catch (error) {
      console.error('Error creating channel:', error)
    }
  }

  const handleUpdateChannel = async () => {
    if (!selectedChannel) return

    try {
      const response = await fetch(`/api/channels/${selectedChannel.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        await fetchData()
        setIsEditDialogOpen(false)
        resetForm()
      }
    } catch (error) {
      console.error('Error updating channel:', error)
    }
  }

  const handleDeleteChannel = async (channelId: string) => {
    if (!confirm('Are you sure you want to delete this channel?')) return

    try {
      const response = await fetch(`/api/channels/${channelId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        await fetchData()
      }
    } catch (error) {
      console.error('Error deleting channel:', error)
    }
  }

  const handleChannelAction = async (channelId: string, action: 'start' | 'stop' | 'restart') => {
    setActionLoading(`${channelId}-${action}`)
    
    try {
      const response = await fetch(`/api/channels/${channelId}/${action}`, {
        method: 'POST'
      })

      if (response.ok) {
        // Update the channel status in the UI
        setChannels(prev => prev.map(channel => 
          channel.id === channelId 
            ? { ...channel, status: action === 'start' ? 'STARTING' : action === 'stop' ? 'STOPPING' : 'RESTARTING' }
            : channel
        ))
        
        // Refetch after a delay to get the updated status
        setTimeout(fetchData, 3000)
      }
    } catch (error) {
      console.error(`Error ${action}ing channel:`, error)
    } finally {
      setActionLoading(null)
    }
  }

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      inputId: '',
      outputId: '',
      encodingProfileId: '',
      scte35Enabled: false,
      autoStart: false,
      maxViewers: 10000,
      priority: 0
    })
    setSelectedChannel(null)
  }

  const openEditDialog = (channel: Channel) => {
    setSelectedChannel(channel)
    setFormData({
      name: channel.name,
      description: channel.description || '',
      inputId: channel.input.id,
      outputId: channel.output.id,
      encodingProfileId: channel.encodingProfile.id,
      scte35Enabled: channel.scte35Enabled,
      autoStart: channel.autoStart,
      maxViewers: channel.maxViewers,
      priority: channel.priority
    })
    setIsEditDialogOpen(true)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Channel Management</h2>
          <p className="text-muted-foreground">Manage your live streaming channels</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Channel
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Create New Channel</DialogTitle>
              <DialogDescription>
                Configure a new live streaming channel
              </DialogDescription>
            </DialogHeader>
            <ChannelForm
              formData={formData}
              setFormData={setFormData}
              inputs={inputs}
              outputs={outputs}
              encodingProfiles={encodingProfiles}
            />
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateChannel}>Create Channel</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4">
        {channels.map((channel) => (
          <Card key={channel.id} className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className={`w-3 h-3 rounded-full ${getStatusColor(channel.status)}`} />
                <div>
                  <h3 className="font-medium">{channel.name}</h3>
                  <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                    <div className="flex items-center space-x-1">
                      {getInputIcon(channel.input.type)}
                      <span className="uppercase">{channel.input.type}</span>
                    </div>
                    <span>→</span>
                    <span className="uppercase">{channel.output.type}</span>
                    <span>•</span>
                    <span>{channel.encodingProfile.videoBitrate} kbps</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="text-right">
                  <div className="flex items-center space-x-2">
                    {getStatusIcon(channel.status)}
                    <span className="text-sm capitalize">{channel.status.toLowerCase()}</span>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {channel.description}
                  </div>
                </div>
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleChannelAction(channel.id, 'start')}
                    disabled={channel.status === 'RUNNING' || channel.status === 'STARTING' || channel.status === 'RESTARTING' || !!actionLoading}
                  >
                    {actionLoading === `${channel.id}-start` ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Play className="h-4 w-4" />
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleChannelAction(channel.id, 'stop')}
                    disabled={channel.status === 'STOPPED' || channel.status === 'STOPPING' || !!actionLoading}
                  >
                    {actionLoading === `${channel.id}-stop` ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Square className="h-4 w-4" />
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleChannelAction(channel.id, 'restart')}
                    disabled={channel.status === 'STOPPED' || channel.status === 'RESTARTING' || !!actionLoading}
                  >
                    {actionLoading === `${channel.id}-restart` ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Activity className="h-4 w-4" />
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openEditDialog(channel)}
                  >
                    <Settings className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDeleteChannel(channel.id)}
                    disabled={channel.status === 'RUNNING'}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">Input:</span>
                <div className="font-medium">{channel.input.name}</div>
              </div>
              <div>
                <span className="text-muted-foreground">Output:</span>
                <div className="font-medium">{channel.output.name}</div>
              </div>
              <div>
                <span className="text-muted-foreground">Profile:</span>
                <div className="font-medium">{channel.encodingProfile.name}</div>
              </div>
              <div>
                <span className="text-muted-foreground">SCTE-35:</span>
                <div className="font-medium">
                  {channel.scte35Enabled ? (
                    <Badge variant="outline" className="bg-green-50 text-green-700">
                      Enabled
                    </Badge>
                  ) : (
                    <Badge variant="outline">Disabled</Badge>
                  )}
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Edit Channel Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Channel</DialogTitle>
            <DialogDescription>
              Update channel configuration
            </DialogDescription>
          </DialogHeader>
          <ChannelForm
            formData={formData}
            setFormData={setFormData}
            inputs={inputs}
            outputs={outputs}
            encodingProfiles={encodingProfiles}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpdateChannel}>Update Channel</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

interface ChannelFormProps {
  formData: any
  setFormData: (data: any) => void
  inputs: Input[]
  outputs: Output[]
  encodingProfiles: EncodingProfile[]
}

function ChannelForm({ formData, setFormData, inputs, outputs, encodingProfiles }: ChannelFormProps) {
  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="name">Channel Name</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="Enter channel name"
        />
      </div>
      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Enter channel description"
        />
      </div>
      <div>
        <Label htmlFor="input">Input</Label>
        <Select value={formData.inputId} onValueChange={(value) => setFormData({ ...formData, inputId: value })}>
          <SelectTrigger>
            <SelectValue placeholder="Select input" />
          </SelectTrigger>
          <SelectContent>
            {inputs.map((input) => (
              <SelectItem key={input.id} value={input.id}>
                {input.name} ({input.type})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label htmlFor="output">Output</Label>
        <Select value={formData.outputId} onValueChange={(value) => setFormData({ ...formData, outputId: value })}>
          <SelectTrigger>
            <SelectValue placeholder="Select output" />
          </SelectTrigger>
          <SelectContent>
            {outputs.map((output) => (
              <SelectItem key={output.id} value={output.id}>
                {output.name} ({output.type})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label htmlFor="encodingProfile">Encoding Profile</Label>
        <Select value={formData.encodingProfileId} onValueChange={(value) => setFormData({ ...formData, encodingProfileId: value })}>
          <SelectTrigger>
            <SelectValue placeholder="Select encoding profile" />
          </SelectTrigger>
          <SelectContent>
            {encodingProfiles.map((profile) => (
              <SelectItem key={profile.id} value={profile.id}>
                {profile.name} ({profile.videoBitrate}kbps)
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex items-center space-x-2">
        <Switch
          id="scte35Enabled"
          checked={formData.scte35Enabled}
          onCheckedChange={(checked) => setFormData({ ...formData, scte35Enabled: checked })}
        />
        <Label htmlFor="scte35Enabled">Enable SCTE-35</Label>
      </div>
      <div className="flex items-center space-x-2">
        <Switch
          id="autoStart"
          checked={formData.autoStart}
          onCheckedChange={(checked) => setFormData({ ...formData, autoStart: checked })}
        />
        <Label htmlFor="autoStart">Auto Start</Label>
      </div>
      <div>
        <Label htmlFor="maxViewers">Max Viewers</Label>
        <Input
          id="maxViewers"
          type="number"
          value={formData.maxViewers}
          onChange={(e) => setFormData({ ...formData, maxViewers: parseInt(e.target.value) })}
        />
      </div>
      <div>
        <Label htmlFor="priority">Priority</Label>
        <Input
          id="priority"
          type="number"
          value={formData.priority}
          onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value) })}
        />
      </div>
    </div>
  )
}