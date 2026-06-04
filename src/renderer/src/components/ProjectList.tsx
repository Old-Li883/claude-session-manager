import { useEffect, useRef } from 'react'
import { Input, List, Spin, Typography, Badge, Tooltip } from 'antd'
import {
  FolderOutlined,
  SearchOutlined,
  ReloadOutlined
} from '@ant-design/icons'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import 'dayjs/locale/zh-cn'
import { useAppStore } from '../stores/appStore'

dayjs.extend(relativeTime)
dayjs.locale('zh-cn')

export default function ProjectList() {
  const {
    projects,
    projectsLoading,
    selectedProject,
    projectSearchText,
    loadProjects,
    selectProject,
    setProjectSearchText,
    getFilteredProjects
  } = useAppStore()

  const filteredProjects = getFilteredProjects()
  const searchInputRef = useRef<any>(null)

  useEffect(() => {
    loadProjects()
  }, [loadProjects])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault()
        searchInputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const isSearching = projectSearchText.trim().length > 0

  return (
    <div className="project-list">
      <div className="project-list-header">
        <Typography.Text strong style={{ fontSize: 16 }}>
          项目列表
        </Typography.Text>
        <Tooltip title="刷新">
          <ReloadOutlined
            className="clickable-icon"
            onClick={() => loadProjects()}
            spin={projectsLoading}
          />
        </Tooltip>
      </div>
      <Input
        ref={searchInputRef}
        placeholder="搜索项目... (Ctrl+K)"
        prefix={<SearchOutlined />}
        value={projectSearchText}
        onChange={(e) => setProjectSearchText(e.target.value)}
        allowClear
        size="small"
        style={{ margin: '8px 0' }}
      />
      {isSearching && (
        <Typography.Text type="secondary" style={{ fontSize: 11, display: 'block', marginBottom: 4 }}>
          找到 {filteredProjects.length} / {projects.length} 个项目
        </Typography.Text>
      )}
      <Spin spinning={projectsLoading}>
        <List
          className="project-list-items"
          dataSource={filteredProjects}
          renderItem={(project) => (
            <List.Item
              className={`project-item ${selectedProject?.id === project.id ? 'selected' : ''}`}
              onClick={() => selectProject(project)}
            >
              <div className="project-item-content">
                <div className="project-item-path">
                  <FolderOutlined style={{ marginRight: 8, color: '#faad14' }} />
                  <Tooltip title={project.originalPath}>
                    <Typography.Text
                      ellipsis
                      style={{ fontSize: 13, fontWeight: selectedProject?.id === project.id ? 600 : 400 }}
                    >
                      {project.originalPath}
                    </Typography.Text>
                  </Tooltip>
                </div>
                <div className="project-item-meta">
                  <Badge count={project.sessionCount} size="small" style={{ backgroundColor: '#1890ff' }} />
                  {project.lastActiveTime && (
                    <Typography.Text type="secondary" style={{ fontSize: 11 }}>
                      {dayjs(project.lastActiveTime).fromNow()}
                    </Typography.Text>
                  )}
                </div>
              </div>
            </List.Item>
          )}
          locale={{ emptyText: isSearching ? '未找到匹配的项目' : '暂无项目' }}
        />
      </Spin>
    </div>
  )
}
