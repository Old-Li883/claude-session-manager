import { ConfigProvider, theme, Layout } from 'antd'
import ProjectList from './components/ProjectList'
import SessionList from './components/SessionList'

const { Sider, Content } = Layout

function App() {
  return (
    <ConfigProvider theme={{ algorithm: theme.defaultAlgorithm }}>
      <Layout className="app-layout">
        <Sider width={320} className="app-sider" theme="light">
          <ProjectList />
        </Sider>
        <Content className="app-content">
          <SessionList />
        </Content>
      </Layout>
    </ConfigProvider>
  )
}

export default App
