import { useState } from 'react'
import { Spin, Empty, Typography, Tag, Card, Tooltip, Button, Modal, Select, Input, message } from 'antd'
import {
  MessageOutlined,
  ClockCircleOutlined,
  BranchesOutlined,
  PlayCircleOutlined,
  PlusOutlined,
  SearchOutlined
} from '@ant-design/icons'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import 'dayjs/locale/zh-cn'
import { useAppStore } from '../stores/appStore'

dayjs.extend(relativeTime)
dayjs.locale('zh-cn')

const TERMINAL_OPTIONS = [
  { value: 'cmd', label: 'CMD' },
  { value: 'powershell', label: 'PowerShell' },
  { value: 'windows-terminal', label: 'Windows Terminal' }
]

export default function SessionList() {
  const {
    selectedProject,
    sessions,
    sessionsLoading,
    selectSession,
    selectedSession,
    sessionSearchText,
    setSessionSearchText,
    getFilteredSessions
  } = useAppStore()

  const filteredSessions = getFilteredSessions()

  const [resumeModalOpen, setResumeModalOpen] = useState(false)
  const [resumeSession, setResumeSession] = useState<typeof sessions[0] | null>(null)
  const [terminalType, setTerminalType] = useState<string>('cmd')
  const [resuming, setResuming] = useState(false)
  const [newSessionModalOpen, setNewSessionModalOpen] = useState(false)
  const [newSessionTerminalType, setNewSessionTerminalType] = useState<string>('cmd')
  const [creatingSession, setCreatingSession] = useState(false)

  const isSearching = sessionSearchText.trim().length > 0

  const handleResumeClick = (e: React.MouseEvent, session: typeof sessions[0]) => {
    e.stopPropagation()
    setResumeSession(session)
    setResumeModalOpen(true)
  }

  const handleResumeConfirm = async () => {
    if (!resumeSession || !selectedProject) return
    setResuming(true)
    try {
      const result = await window.api.resumeSession(
        selectedProject.originalPath,
        resumeSession.sessionId,
        terminalType
      )
      if (result.success) {
        message.success('已在新终端中恢复会话')
      } else {
        message.error('恢复会话失败: ' + (result.error || '未知错误'))
      }
    } catch (err) {
      message.error('恢复会话失败: ' + String(err))
    } finally {
      setResuming(false)
      setResumeModalOpen(false)
    }
  }

  const getResumeCommand = () => {
    if (!resumeSession) return ''
    return `claude --resume ${resumeSession.sessionId}`
  }

  const handleNewSession = async () => {
    if (!selectedProject) return
    setCreatingSession(true)
    try {
      const result = await window.api.newSession(
        selectedProject.originalPath,
        newSessionTerminalType
      )
      if (result.success) {
        message.success('已在新终端中启动 Claude Code')
      } else {
        message.error('启动失败: ' + (result.error || '未知错误'))
      }
    } catch (err) {
      message.error('启动失败: ' + String(err))
    } finally {
      setCreatingSession(false)
      setNewSessionModalOpen(false)
    }
  }

  if (!selectedProject) {
    return (
      <div className="session-list-empty">
        <Empty description="请从左侧选择一个项目" />
      </div>
    )
  }

  return (
    <div className="session-list">
      <div className="session-list-header">
        <Typography.Title level={4} style={{ margin: 0 }}>
          会话列表
        </Typography.Title>
        <div className="session-list-header-actions">
          <Button
            type="primary"
            icon={<PlusOutlined />}
            size="small"
            onClick={() => setNewSessionModalOpen(true)}
          >
            新建会话
          </Button>
          <Typography.Text type="secondary">
            {selectedProject.originalPath} · {sessions.length} 个会话
          </Typography.Text>
        </div>
      </div>

      <Input
        placeholder="搜索会话... (按提示词或摘要筛选)"
        prefix={<SearchOutlined />}
        value={sessionSearchText}
        onChange={(e) => setSessionSearchText(e.target.value)}
        allowClear
        size="small"
        style={{ marginBottom: 12 }}
      />
      {isSearching && (
        <Typography.Text type="secondary" style={{ fontSize: 11, display: 'block', marginBottom: 8 }}>
          找到 {filteredSessions.length} / {sessions.length} 个会话
        </Typography.Text>
      )}

      <Spin spinning={sessionsLoading}>
        {filteredSessions.length === 0 && !sessionsLoading ? (
          <Empty
            description={isSearching ? '未找到匹配的会话' : '该项目暂无会话'}
            style={{ marginTop: 60 }}
          />
        ) : (
          <div className="session-cards">
            {filteredSessions.map((session) => (
              <Card
                key={session.sessionId}
                className={`session-card ${selectedSession?.sessionId === session.sessionId ? 'selected' : ''}`}
                size="small"
                hoverable
                onClick={() => selectSession(session)}
              >
                <div className="session-card-title">
                  <Typography.Text
                    strong
                    ellipsis
                    style={{ fontSize: 14, flex: 1 }}
                  >
                    {session.firstPrompt === 'No prompt'
                      ? '(空会话)'
                      : session.firstPrompt}
                  </Typography.Text>
                  <Button
                    type="primary"
                    size="small"
                    icon={<PlayCircleOutlined />}
                    onClick={(e) => handleResumeClick(e, session)}
                  >
                    恢复
                  </Button>
                </div>
                {session.summary && (
                  <Typography.Paragraph
                    type="secondary"
                    ellipsis={{ rows: 2 }}
                    style={{ fontSize: 12, margin: '4px 0' }}
                  >
                    {session.summary}
                  </Typography.Paragraph>
                )}
                <div className="session-card-meta">
                  <span className="session-card-meta-item">
                    <MessageOutlined /> {session.messageCount}
                  </span>
                  <Tooltip title={session.modified ? dayjs(session.modified).format('YYYY-MM-DD HH:mm:ss') : ''}>
                    <span className="session-card-meta-item">
                      <ClockCircleOutlined /> {session.modified ? dayjs(session.modified).fromNow() : '-'}
                    </span>
                  </Tooltip>
                  {session.gitBranch && (
                    <Tag
                      icon={<BranchesOutlined />}
                      color="blue"
                      style={{ marginLeft: 'auto', fontSize: 11 }}
                    >
                      {session.gitBranch}
                    </Tag>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </Spin>

      <Modal
        title="恢复会话"
        open={resumeModalOpen}
        onOk={handleResumeConfirm}
        onCancel={() => setResumeModalOpen(false)}
        confirmLoading={resuming}
        okText="确认恢复"
        cancelText="取消"
      >
        {resumeSession && (
          <div>
            <Typography.Paragraph>
              <Typography.Text strong>会话：</Typography.Text>
              {resumeSession.firstPrompt === 'No prompt'
                ? '(空会话)'
                : resumeSession.firstPrompt}
            </Typography.Paragraph>
            <Typography.Paragraph>
              <Typography.Text strong>工作目录：</Typography.Text>
              {selectedProject?.originalPath}
            </Typography.Paragraph>
            <Typography.Paragraph>
              <Typography.Text strong>执行命令：</Typography.Text>
              <code className="command-preview">{getResumeCommand()}</code>
            </Typography.Paragraph>
            <div style={{ marginTop: 16 }}>
              <Typography.Text strong>终端类型：</Typography.Text>
              <Select
                value={terminalType}
                onChange={setTerminalType}
                options={TERMINAL_OPTIONS}
                style={{ width: 200, marginLeft: 8 }}
              />
            </div>
          </div>
        )}
      </Modal>

      <Modal
        title="新建会话"
        open={newSessionModalOpen}
        onOk={handleNewSession}
        onCancel={() => setNewSessionModalOpen(false)}
        confirmLoading={creatingSession}
        okText="确认启动"
        cancelText="取消"
      >
        <div>
          <Typography.Paragraph>
            <Typography.Text strong>工作目录：</Typography.Text>
            {selectedProject?.originalPath}
          </Typography.Paragraph>
          <Typography.Paragraph>
            <Typography.Text strong>执行命令：</Typography.Text>
            <code className="command-preview">claude</code>
          </Typography.Paragraph>
          <div style={{ marginTop: 16 }}>
            <Typography.Text strong>终端类型：</Typography.Text>
            <Select
              value={newSessionTerminalType}
              onChange={setNewSessionTerminalType}
              options={TERMINAL_OPTIONS}
              style={{ width: 200, marginLeft: 8 }}
            />
          </div>
        </div>
      </Modal>
    </div>
  )
}
