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
import { ScrollArea } from '@/components/ui/scroll-area'
import { 
  Plus, 
  Trash2, 
  Edit,
  Settings,
  Radio,
  Wifi,
  Server,
  Play,
  Square,
  Activity,
  AlertCircle,
  CheckCircle,
  Copy,
  TestTube,
  Globe,
  FileVideo
} from 'lucide-react'

interface Output {
  id: string
  name: string
  type: 'HLS' | 'DASH' | 'RTMP' | 'SRT' | 'FILE' | 'UDP_MULTICAST'
  url?: string
  host?: string
  port?: number
  streamName?: string
  username?: string
  password?: string
  directory?: string
  baseUrl?: string
  segmentTime: number
  playlistSize: number
  createdAt: string
  updatedAt: string
  _count: {
    channels: number
  }
}

interface OutputManagerProps {
  onOutputSelect?: (output: Output) => void
}

export default function OutputManager({ onOutputSelect }: OutputManagerProps) {
  const [outputs, setOutputs] = useState<Output[]>([])
  const [loading, setLoading] = useState(true)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [selectedOutput, setSelectedOutput] = useState<Output | null>(null)
  const [testingOutput, setTestingOutput] = useState<string | null>(null)

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    type: 'HLS' as Output['type'],
    url: '',
    host: '',
    port: '',
    streamName: '',
    username: '',
    password: '',
    directory: '',
    baseUrl: '',
    segmentTime: 10,
    playlistSize: 6
  })

  useEffect(() => {
    fetchOutputs()
  }, [])

  const fetchOutputs = async () => {
    try {
      const response = await fetch('/api/outputs')
      if (response.ok) {
        const data = await response.json()
        setOutputs(data)
      }
    } catch (error) {
      console.error('Error fetching outputs:', error)
    } finally {
      setLoading(false)
    }
  }

  const getTypeIcon = (type: Output['type']) => {
    switch (type) {
      case 'HLS': return <Globe className="h-4 w-4" />
      case 'DASH': return <Globe className="h-4 w-4" />
      case 'RTMP': return <Radio className="h-4 w-4" />
      case 'SRT': return <Wifi className="h-4 w-4" />
      case 'FILE': return <FileVideo className="h-4 w-4" />
      case 'UDP_MULTICAST': return <Wifi className="h-4 w-4" />
      default: return <Server className="h-4 w-4" />
    }
  }

  const getTypeColor = (type: Output['type']) => {
    switch (type) {
      case 'HLS': return 'bg-blue-100 text-blue-800'
      case 'DASH': return 'bg-green-100 text-green-800'
      case 'RTMP': return 'bg-purple-100 text-purple-800'
      case 'SRT': return 'bg-orange-100 text-orange-800'
      case 'FILE': return 'bg-gray-100 text-gray-800'
      case 'UDP_MULTICAST': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const handleCreateOutput = async () => {
    try {
      const response = await fetch('/api/outputs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          port: formData.port ? parseInt(formData.port) : undefined,
          segmentTime: parseInt(formData.segmentTime),
          playlistSize: parseInt(formData.playlistSize)
        })
      })

      if (response.ok) {
        await fetchOutputs()
        setIsCreateDialogOpen(false)
        resetForm()
      }
    } catch (error) {
      console.error('Error creating output:', error)
    }
  }

  const handleUpdateOutput = async () => {
    if (!selectedOutput) return

    try {
      const response = await fetch(`/api/outputs/${selectedOutput.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          port: formData.port ? parseInt(formData.port) : undefined,
          segmentTime: parseInt(formData.segmentTime),
          playlistSize: parseInt(formData.playlistSize)
        })
      })

      if (response.ok) {
        await fetchOutputs()
        setIsEditDialogOpen(false)
        resetForm()
      }
    } catch (error) {
      console.error('Error updating output:', error)
    }
  }

  const handleDeleteOutput = async (outputId: string) => {
    if (!confirm('Are you sure you want to delete this output?')) return

    try {
      const response = await fetch(`/api/outputs/${outputId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        await fetchOutputs()
      }
    } catch (error) {
      console.error('Error deleting output:', error)
    }
  }

  const handleTestOutput = async (outputId: string) => {
    setTestingOutput(outputId)
    
    try {
      const response = await fetch(`/api/outputs/${outputId}/test`, {
        method: 'POST'
      })

      if (response.ok) {
        const result = await response.json()
        alert(`Output test: ${result.status}`)
      }
    } catch (error) {
      console.error('Error testing output:', error)
      alert('Output test failed')
    } finally {
      setTestingOutput(null)
    }
  }

  const resetForm = () => {
    setFormData({
      name: '',
      type: 'HLS',
      url: '',
      host: '',
      port: '',
      streamName: '',
      username: '',
      password: '',
      directory: '',
      baseUrl: '',
      segmentTime: 10,
      playlistSize: 6
    })
    setSelectedOutput(null)
  }

  const openEditDialog = (output: Output) => {
    setSelectedOutput(output)
    setFormData({
      name: output.name,
      type: output.type,
      url: output.url || '',
      host: output.host || '',
      port: output.port?.toString() || '',
      streamName: output.streamName || '',
      username: output.username || '',
      password: output.password || '',
      directory: output.directory || '',
      baseUrl: output.baseUrl || '',
      segmentTime: output.segmentTime,
      playlistSize: output.playlistSize
    })
    setIsEditDialogOpen(true)
  }

  const getOutputUrl = (output: Output) => {
    switch (output.type) {
      case 'HLS':
        return output.baseUrl || `http://${output.host}/hls/${output.directory}`
      case 'DASH':
        return output.baseUrl || `http://${output.host}/dash/${output.directory}`
      case 'RTMP':
        return output.url || `rtmp://${output.host}:${output.port}/${output.streamName}`
      case 'SRT':
        return output.url || `srt://${output.host}:${output.port}`
      case 'FILE':
        return output.directory || '/path/to/output'
      case 'UDP_MULTICAST':
        return `udp://${output.host}:${output.port}`
      default:
        return 'Unknown'
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Activity className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Output Destinations</h2>
          <p className="text-muted-foreground">
            Configure output destinations for your streams
          </p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Output
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New Output</DialogTitle>
              <DialogDescription>
                Configure a new output destination
              </DialogDescription>
            </DialogHeader>
            <OutputForm
              formData={formData}
              setFormData={setFormData}
            />
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateOutput}>Create Output</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4">
        {outputs.map((output) => (
          <Card key={output.id} className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                {getTypeIcon(output.type)}
                <div>
                  <h3 className="font-medium">{output.name}</h3>
                  <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                    <Badge className={getTypeColor(output.type)}>
                      {output.type}
                    </Badge>
                    <span>•</span>
                    <span>{output._count.channels} channel(s)</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="text-right">
                  <div className="text-sm font-medium">
                    {output.host && `${output.host}:${output.port}`}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Segment: {output.segmentTime}s • Playlist: {output.playlistSize}
                  </div>
                </div>
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleTestOutput(output.id)}
                    disabled={testingOutput === output.id}
                  >
                    {testingOutput === output.id ? (
                      <Activity className="h-4 w-4 animate-spin" />
                    ) : (
                      <TestTube className="h-4 w-4" />
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openEditDialog(output)}
                  >
                    <Settings className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDeleteOutput(output.id)}
                    disabled={output._count.channels > 0}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
            <div className="mt-4 space-y-3">
              <div>
                <span className="text-sm text-muted-foreground">Output URL:</span>
                <div className="flex items-center space-x-2 mt-1">
                  <code className="bg-muted px-2 py-1 rounded text-sm flex-1 truncate">
                    {getOutputUrl(output)}
                  </code>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(getOutputUrl(output))}
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
              </div>

              {(output.type === 'HLS' || output.type === 'DASH') && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Segment Time:</span>
                    <div className="font-medium">{output.segmentTime}s</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Playlist Size:</span>
                    <div className="font-medium">{output.playlistSize}</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Directory:</span>
                    <div className="font-medium truncate">{output.directory || 'default'}</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Base URL:</span>
                    <div className="font-medium truncate">{output.baseUrl || 'auto'}</div>
                  </div>
                </div>
              )}

              {output.type === 'RTMP' && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Host:</span>
                    <div className="font-medium">{output.host}</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Port:</span>
                    <div className="font-medium">{output.port}</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Stream Name:</span>
                    <div className="font-medium">{output.streamName}</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Auth:</span>
                    <div className="font-medium">
                      {output.username ? 'Enabled' : 'Disabled'}
                    </div>
                  </div>
                </div>
              )}

              {output.type === 'SRT' && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Host:</span>
                    <div className="font-medium">{output.host}</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Port:</span>
                    <div className="font-medium">{output.port}</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Stream ID:</span>
                    <div className="font-medium">{output.streamName || 'default'}</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Passphrase:</span>
                    <div className="font-medium">
                      {output.password ? 'Set' : 'None'}
                    </div>
                  </div>
                </div>
              )}

              {output.type === 'FILE' && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Directory:</span>
                    <div className="font-medium">{output.directory}</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Segment Time:</span>
                    <div className="font-medium">{output.segmentTime}s</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Playlist Size:</span>
                    <div className="font-medium">{output.playlistSize}</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Base URL:</span>
                    <div className="font-medium">{output.baseUrl || 'none'}</div>
                  </div>
                </div>
              )}

              {output.type === 'UDP_MULTICAST' && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Multicast:</span>
                    <div className="font-medium">{output.host}</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Port:</span>
                    <div className="font-medium">{output.port}</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Stream Name:</span>
                    <div className="font-medium">{output.streamName || 'default'}</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">TTL:</span>
                    <div className="font-medium">64</div>
                  </div>
                </div>
              )}
            </div>
          </Card>
        ))}
      </div>

      {/* Edit Output Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Output</DialogTitle>
            <DialogDescription>
              Update output configuration
            </DialogDescription>
          </DialogHeader>
          <OutputForm
            formData={formData}
            setFormData={setFormData}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpdateOutput}>Update Output</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

interface OutputFormProps {
  formData: any
  setFormData: (data: any) => void
}

function OutputForm({ formData, setFormData }: OutputFormProps) {
  return (
    <div className="space-y-4">
      <Tabs defaultValue="basic" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="basic">Basic</TabsTrigger>
          <TabsTrigger value="advanced">Advanced</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
        </TabsList>
        
        <TabsContent value="basic" className="space-y-4">
          <div>
            <Label htmlFor="name">Output Name</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Enter output name"
            />
          </div>
          
          <div>
            <Label htmlFor="type">Output Type</Label>
            <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Select output type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="HLS">HLS</SelectItem>
                <SelectItem value="DASH">DASH</SelectItem>
                <SelectItem value="RTMP">RTMP</SelectItem>
                <SelectItem value="SRT">SRT</SelectItem>
                <SelectItem value="FILE">FILE</SelectItem>
                <SelectItem value="UDP_MULTICAST">UDP Multicast</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {formData.type === 'HLS' && (
            <>
              <div>
                <Label htmlFor="directory">Output Directory</Label>
                <Input
                  id="directory"
                  value={formData.directory}
                  onChange={(e) => setFormData({ ...formData, directory: e.target.value })}
                  placeholder="/var/www/hls"
                />
              </div>
              <div>
                <Label htmlFor="baseUrl">Base URL</Label>
                <Input
                  id="baseUrl"
                  value={formData.baseUrl}
                  onChange={(e) => setFormData({ ...formData, baseUrl: e.target.value })}
                  placeholder="http://example.com/hls"
                />
              </div>
            </>
          )}

          {formData.type === 'DASH' && (
            <>
              <div>
                <Label htmlFor="directory">Output Directory</Label>
                <Input
                  id="directory"
                  value={formData.directory}
                  onChange={(e) => setFormData({ ...formData, directory: e.target.value })}
                  placeholder="/var/www/dash"
                />
              </div>
              <div>
                <Label htmlFor="baseUrl">Base URL</Label>
                <Input
                  id="baseUrl"
                  value={formData.baseUrl}
                  onChange={(e) => setFormData({ ...formData, baseUrl: e.target.value })}
                  placeholder="http://example.com/dash"
                />
              </div>
            </>
          )}

          {formData.type === 'RTMP' && (
            <>
              <div>
                <Label htmlFor="host">Host</Label>
                <Input
                  id="host"
                  value={formData.host}
                  onChange={(e) => setFormData({ ...formData, host: e.target.value })}
                  placeholder="rtmp.example.com"
                />
              </div>
              <div>
                <Label htmlFor="port">Port</Label>
                <Input
                  id="port"
                  type="number"
                  value={formData.port}
                  onChange={(e) => setFormData({ ...formData, port: e.target.value })}
                  placeholder="1936"
                />
              </div>
              <div>
                <Label htmlFor="streamName">Stream Name</Label>
                <Input
                  id="streamName"
                  value={formData.streamName}
                  onChange={(e) => setFormData({ ...formData, streamName: e.target.value })}
                  placeholder="live"
                />
              </div>
            </>
          )}

          {formData.type === 'SRT' && (
            <>
              <div>
                <Label htmlFor="host">Host</Label>
                <Input
                  id="host"
                  value={formData.host}
                  onChange={(e) => setFormData({ ...formData, host: e.target.value })}
                  placeholder="srt.example.com"
                />
              </div>
              <div>
                <Label htmlFor="port">Port</Label>
                <Input
                  id="port"
                  type="number"
                  value={formData.port}
                  onChange={(e) => setFormData({ ...formData, port: e.target.value })}
                  placeholder="9001"
                />
              </div>
              <div>
                <Label htmlFor="streamName">Stream ID</Label>
                <Input
                  id="streamName"
                  value={formData.streamName}
                  onChange={(e) => setFormData({ ...formData, streamName: e.target.value })}
                  placeholder="stream1"
                />
              </div>
            </>
          )}

          {formData.type === 'FILE' && (
            <div>
              <Label htmlFor="directory">Output Directory</Label>
              <Input
                id="directory"
                value={formData.directory}
                onChange={(e) => setFormData({ ...formData, directory: e.target.value })}
                placeholder="/path/to/output"
              />
            </div>
          )}

          {formData.type === 'UDP_MULTICAST' && (
            <>
              <div>
                <Label htmlFor="host">Multicast Address</Label>
                <Input
                  id="host"
                  value={formData.host}
                  onChange={(e) => setFormData({ ...formData, host: e.target.value })}
                  placeholder="239.1.1.1"
                />
              </div>
              <div>
                <Label htmlFor="port">Port</Label>
                <Input
                  id="port"
                  type="number"
                  value={formData.port}
                  onChange={(e) => setFormData({ ...formData, port: e.target.value })}
                  placeholder="6000"
                />
              </div>
              <div>
                <Label htmlFor="streamName">Stream Name</Label>
                <Input
                  id="streamName"
                  value={formData.streamName}
                  onChange={(e) => setFormData({ ...formData, streamName: e.target.value })}
                  placeholder="multicast1"
                />
              </div>
            </>
          )}
        </TabsContent>

        <TabsContent value="advanced" className="space-y-4">
          {(formData.type === 'HLS' || formData.type === 'DASH' || formData.type === 'FILE') && (
            <>
              <div>
                <Label htmlFor="segmentTime">Segment Time (seconds)</Label>
                <Input
                  id="segmentTime"
                  type="number"
                  value={formData.segmentTime}
                  onChange={(e) => setFormData({ ...formData, segmentTime: parseInt(e.target.value) })}
                  placeholder="10"
                />
              </div>
              <div>
                <Label htmlFor="playlistSize">Playlist Size</Label>
                <Input
                  id="playlistSize"
                  type="number"
                  value={formData.playlistSize}
                  onChange={(e) => setFormData({ ...formData, playlistSize: parseInt(e.target.value) })}
                  placeholder="6"
                />
              </div>
            </>
          )}
        </TabsContent>

        <TabsContent value="security" className="space-y-4">
          {(formData.type === 'RTMP' || formData.type === 'SRT') && (
            <>
              <div>
                <Label htmlFor="username">Username (Optional)</Label>
                <Input
                  id="username"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  placeholder="Username"
                />
              </div>
              <div>
                <Label htmlFor="password">Password (Optional)</Label>
                <Input
                  id="password"
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="Password"
                />
              </div>
            </>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}

function copyToClipboard(text: string) {
  navigator.clipboard.writeText(text)
}