import { Spin, Empty, Typography, Tag, Card, Tooltip } from 'antd'
import {
  MessageOutlined,
  ClockCircleOutlined,
  BranchesOutlined
} from '@ant-design/icons'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import 'dayjs/locale/zh-cn'
import { useAppStore } from '../stores/appStore'

dayjs.extend(relativeTime)
dayjs.locale('zh-cn')

export default function SessionList() {
  const { selectedProject, sessions, sessionsLoading, selectSession, selectedSession } =
    useAppStore()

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
        <Typography.Text type="secondary">
          {selectedProject.originalPath} · {sessions.length} 个会话
        </Typography.Text>
      </div>

      <Spin spinning={sessionsLoading}>
        {sessions.length === 0 && !sessionsLoading ? (
          <Empty description="该项目暂无会话" style={{ marginTop: 60 }} />
        ) : (
          <div className="session-cards">
            {sessions.map((session) => (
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
    </div>
  )
}
