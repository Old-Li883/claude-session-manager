import { Spin, Empty, Typography } from 'antd'
import { useAppStore } from '../stores/appStore'

export default function SessionList() {
  const { selectedProject, sessions, sessionsLoading } = useAppStore()

  if (!selectedProject) {
    return (
      <div className="session-list-empty">
        <Empty description="请从左侧选择一个项目" />
      </div>
    )
  }

  return (
    <div className="session-list">
      <Spin spinning={sessionsLoading}>
        {sessions.length === 0 && !sessionsLoading ? (
          <Empty description="该项目暂无会话" />
        ) : (
          <div>
            <Typography.Text type="secondary">
              {selectedProject.originalPath} - {sessions.length} 个会话
            </Typography.Text>
          </div>
        )}
      </Spin>
    </div>
  )
}
