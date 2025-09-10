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
  TestTube
} from 'lucide-react'

interface Input {
  id: string
  name: string
  type: 'RTMP' | 'UDP' | 'HTTP' | 'SRT' | 'RTSP' | 'FILE'
  url?: string
  host?: string
  port?: number
  streamKey?: string
  username?: string
  password?: string
  backupUrl?: string
  bufferSize: number
  timeout: number
  retryCount: number
  retryDelay: number
  createdAt: string
  updatedAt: string
  _count: {
    channels: number
  }
}

interface InputManagerProps {
  onInputSelect?: (input: Input) => void
}

export default function InputManager({ onInputSelect }: InputManagerProps) {
  const [inputs, setInputs] = useState<Input[]>([])
  const [loading, setLoading] = useState(true)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [selectedInput, setSelectedInput] = useState<Input | null>(null)
  const [testingInput, setTestingInput] = useState<string | null>(null)

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    type: 'RTMP' as Input['type'],
    url: '',
    host: '',
    port: '',
    streamKey: '',
    username: '',
    password: '',
    backupUrl: '',
    bufferSize: 1024,
    timeout: 30,
    retryCount: 3,
    retryDelay: 5
  })

  useEffect(() => {
    fetchInputs()
  }, [])

  const fetchInputs = async () => {
    try {
      const response = await fetch('/api/inputs')
      if (response.ok) {
        const data = await response.json()
        setInputs(data)
      }
    } catch (error) {
      console.error('Error fetching inputs:', error)
    } finally {
      setLoading(false)
    }
  }

  const getTypeIcon = (type: Input['type']) => {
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

  const getTypeColor = (type: Input['type']) => {
    switch (type) {
      case 'RTMP': return 'bg-blue-100 text-blue-800'
      case 'UDP': return 'bg-green-100 text-green-800'
      case 'HTTP': return 'bg-purple-100 text-purple-800'
      case 'SRT': return 'bg-orange-100 text-orange-800'
      case 'RTSP': return 'bg-red-100 text-red-800'
      case 'FILE': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const handleCreateInput = async () => {
    try {
      const response = await fetch('/api/inputs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          port: formData.port ? parseInt(formData.port) : undefined
        })
      })

      if (response.ok) {
        await fetchInputs()
        setIsCreateDialogOpen(false)
        resetForm()
      }
    } catch (error) {
      console.error('Error creating input:', error)
    }
  }

  const handleUpdateInput = async () => {
    if (!selectedInput) return

    try {
      const response = await fetch(`/api/inputs/${selectedInput.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          port: formData.port ? parseInt(formData.port) : undefined
        })
      })

      if (response.ok) {
        await fetchInputs()
        setIsEditDialogOpen(false)
        resetForm()
      }
    } catch (error) {
      console.error('Error updating input:', error)
    }
  }

  const handleDeleteInput = async (inputId: string) => {
    if (!confirm('Are you sure you want to delete this input?')) return

    try {
      const response = await fetch(`/api/inputs/${inputId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        await fetchInputs()
      }
    } catch (error) {
      console.error('Error deleting input:', error)
    }
  }

  const handleTestInput = async (inputId: string) => {
    setTestingInput(inputId)
    
    try {
      const response = await fetch(`/api/inputs/${inputId}/test`, {
        method: 'POST'
      })

      if (response.ok) {
        const result = await response.json()
        alert(`Input test: ${result.status}`)
      }
    } catch (error) {
      console.error('Error testing input:', error)
      alert('Input test failed')
    } finally {
      setTestingInput(null)
    }
  }

  const resetForm = () => {
    setFormData({
      name: '',
      type: 'RTMP',
      url: '',
      host: '',
      port: '',
      streamKey: '',
      username: '',
      password: '',
      backupUrl: '',
      bufferSize: 1024,
      timeout: 30,
      retryCount: 3,
      retryDelay: 5
    })
    setSelectedInput(null)
  }

  const openEditDialog = (input: Input) => {
    setSelectedInput(input)
    setFormData({
      name: input.name,
      type: input.type,
      url: input.url || '',
      host: input.host || '',
      port: input.port?.toString() || '',
      streamKey: input.streamKey || '',
      username: input.username || '',
      password: input.password || '',
      backupUrl: input.backupUrl || '',
      bufferSize: input.bufferSize,
      timeout: input.timeout,
      retryCount: input.retryCount,
      retryDelay: input.retryDelay
    })
    setIsEditDialogOpen(true)
  }

  const getInputUrl = (input: Input) => {
    switch (input.type) {
      case 'RTMP':
        return input.url || `rtmp://${input.host}:${input.port}/${input.streamKey}`
      case 'UDP':
        return `udp://${input.host}:${input.port}`
      case 'HTTP':
        return input.url || `http://${input.host}:${input.port}`
      case 'SRT':
        return input.url || `srt://${input.host}:${input.port}`
      case 'RTSP':
        return input.url || `rtsp://${input.host}:${input.port}`
      case 'FILE':
        return input.url || 'file://'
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
          <h2 className="text-2xl font-bold">Input Sources</h2>
          <p className="text-muted-foreground">
            Configure input sources for your streams
          </p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Input
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New Input</DialogTitle>
              <DialogDescription>
                Configure a new input source
              </DialogDescription>
            </DialogHeader>
            <InputForm
              formData={formData}
              setFormData={setFormData}
            />
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateInput}>Create Input</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4">
        {inputs.map((input) => (
          <Card key={input.id} className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                {getTypeIcon(input.type)}
                <div>
                  <h3 className="font-medium">{input.name}</h3>
                  <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                    <Badge className={getTypeColor(input.type)}>
                      {input.type}
                    </Badge>
                    <span>•</span>
                    <span>{input._count.channels} channel(s)</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="text-right">
                  <div className="text-sm font-medium">
                    {input.host && `${input.host}:${input.port}`}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Buffer: {input.bufferSize}KB • Timeout: {input.timeout}s
                  </div>
                </div>
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleTestInput(input.id)}
                    disabled={testingInput === input.id}
                  >
                    {testingInput === input.id ? (
                      <Activity className="h-4 w-4 animate-spin" />
                    ) : (
                      <TestTube className="h-4 w-4" />
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openEditDialog(input)}
                  >
                    <Settings className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDeleteInput(input.id)}
                    disabled={input._count.channels > 0}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
            <div className="mt-4 space-y-3">
              <div>
                <span className="text-sm text-muted-foreground">Input URL:</span>
                <div className="flex items-center space-x-2 mt-1">
                  <code className="bg-muted px-2 py-1 rounded text-sm flex-1 truncate">
                    {getInputUrl(input)}
                  </code>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(getInputUrl(input))}
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
              </div>
              
              {input.backupUrl && (
                <div>
                  <span className="text-sm text-muted-foreground">Backup URL:</span>
                  <div className="flex items-center space-x-2 mt-1">
                    <code className="bg-muted px-2 py-1 rounded text-sm flex-1 truncate">
                      {input.backupUrl}
                    </code>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(input.backupUrl!)}
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Buffer Size:</span>
                  <div className="font-medium">{input.bufferSize} KB</div>
                </div>
                <div>
                  <span className="text-muted-foreground">Timeout:</span>
                  <div className="font-medium">{input.timeout} s</div>
                </div>
                <div>
                  <span className="text-muted-foreground">Retry Count:</span>
                  <div className="font-medium">{input.retryCount}</div>
                </div>
                <div>
                  <span className="text-muted-foreground">Retry Delay:</span>
                  <div className="font-medium">{input.retryDelay} s</div>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Edit Input Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Input</DialogTitle>
            <DialogDescription>
              Update input configuration
            </DialogDescription>
          </DialogHeader>
          <InputForm
            formData={formData}
            setFormData={setFormData}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpdateInput}>Update Input</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

interface InputFormProps {
  formData: any
  setFormData: (data: any) => void
}

function InputForm({ formData, setFormData }: InputFormProps) {
  return (
    <div className="space-y-4">
      <Tabs defaultValue="basic" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="basic">Basic</TabsTrigger>
          <TabsTrigger value="advanced">Advanced</TabsTrigger>
          <TabsTrigger value="redundancy">Redundancy</TabsTrigger>
        </TabsList>
        
        <TabsContent value="basic" className="space-y-4">
          <div>
            <Label htmlFor="name">Input Name</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Enter input name"
            />
          </div>
          
          <div>
            <Label htmlFor="type">Input Type</Label>
            <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Select input type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="RTMP">RTMP</SelectItem>
                <SelectItem value="UDP">UDP</SelectItem>
                <SelectItem value="HTTP">HTTP</SelectItem>
                <SelectItem value="SRT">SRT</SelectItem>
                <SelectItem value="RTSP">RTSP</SelectItem>
                <SelectItem value="FILE">FILE</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {formData.type === 'RTMP' && (
            <>
              <div>
                <Label htmlFor="host">Host</Label>
                <Input
                  id="host"
                  value={formData.host}
                  onChange={(e) => setFormData({ ...formData, host: e.target.value })}
                  placeholder="e.g., localhost"
                />
              </div>
              <div>
                <Label htmlFor="port">Port</Label>
                <Input
                  id="port"
                  type="number"
                  value={formData.port}
                  onChange={(e) => setFormData({ ...formData, port: e.target.value })}
                  placeholder="1935"
                />
              </div>
              <div>
                <Label htmlFor="streamKey">Stream Key</Label>
                <Input
                  id="streamKey"
                  value={formData.streamKey}
                  onChange={(e) => setFormData({ ...formData, streamKey: e.target.value })}
                  placeholder="stream-key"
                />
              </div>
            </>
          )}

          {formData.type === 'UDP' && (
            <>
              <div>
                <Label htmlFor="host">Multicast Address</Label>
                <Input
                  id="host"
                  value={formData.host}
                  onChange={(e) => setFormData({ ...formData, host: e.target.value })}
                  placeholder="e.g., 239.1.1.1"
                />
              </div>
              <div>
                <Label htmlFor="port">Port</Label>
                <Input
                  id="port"
                  type="number"
                  value={formData.port}
                  onChange={(e) => setFormData({ ...formData, port: e.target.value })}
                  placeholder="5000"
                />
              </div>
            </>
          )}

          {formData.type === 'HTTP' && (
            <div>
              <Label htmlFor="url">URL</Label>
              <Input
                id="url"
                value={formData.url}
                onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                placeholder="http://example.com/stream"
              />
            </div>
          )}

          {formData.type === 'SRT' && (
            <>
              <div>
                <Label htmlFor="host">Host</Label>
                <Input
                  id="host"
                  value={formData.host}
                  onChange={(e) => setFormData({ ...formData, host: e.target.value })}
                  placeholder="e.g., localhost"
                />
              </div>
              <div>
                <Label htmlFor="port">Port</Label>
                <Input
                  id="port"
                  type="number"
                  value={formData.port}
                  onChange={(e) => setFormData({ ...formData, port: e.target.value })}
                  placeholder="9000"
                />
              </div>
            </>
          )}

          {formData.type === 'RTSP' && (
            <div>
              <Label htmlFor="url">URL</Label>
              <Input
                id="url"
                value={formData.url}
                onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                placeholder="rtsp://example.com/stream"
              />
            </div>
          )}

          {formData.type === 'FILE' && (
            <div>
              <Label htmlFor="url">File Path</Label>
              <Input
                id="url"
                value={formData.url}
                onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                placeholder="/path/to/file.ts"
              />
            </div>
          )}
        </TabsContent>

        <TabsContent value="advanced" className="space-y-4">
          {(formData.type === 'RTMP' || formData.type === 'SRT' || formData.type === 'RTSP') && (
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

          <div>
            <Label htmlFor="bufferSize">Buffer Size (KB)</Label>
            <Input
              id="bufferSize"
              type="number"
              value={formData.bufferSize}
              onChange={(e) => setFormData({ ...formData, bufferSize: parseInt(e.target.value) })}
              placeholder="1024"
            />
          </div>

          <div>
            <Label htmlFor="timeout">Timeout (seconds)</Label>
            <Input
              id="timeout"
              type="number"
              value={formData.timeout}
              onChange={(e) => setFormData({ ...formData, timeout: parseInt(e.target.value) })}
              placeholder="30"
            />
          </div>
        </TabsContent>

        <TabsContent value="redundancy" className="space-y-4">
          <div>
            <Label htmlFor="backupUrl">Backup URL (Optional)</Label>
            <Input
              id="backupUrl"
              value={formData.backupUrl}
              onChange={(e) => setFormData({ ...formData, backupUrl: e.target.value })}
              placeholder="Backup input URL"
            />
          </div>

          <div>
            <Label htmlFor="retryCount">Retry Count</Label>
            <Input
              id="retryCount"
              type="number"
              value={formData.retryCount}
              onChange={(e) => setFormData({ ...formData, retryCount: parseInt(e.target.value) })}
              placeholder="3"
            />
          </div>

          <div>
            <Label htmlFor="retryDelay">Retry Delay (seconds)</Label>
            <Input
              id="retryDelay"
              type="number"
              value={formData.retryDelay}
              onChange={(e) => setFormData({ ...formData, retryDelay: parseInt(e.target.value) })}
              placeholder="5"
            />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}

function copyToClipboard(text: string) {
  navigator.clipboard.writeText(text)
}