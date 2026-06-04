import { ConfigProvider, theme } from 'antd'

function App() {
  return (
    <ConfigProvider theme={{ algorithm: theme.defaultAlgorithm }}>
      <div style={{ padding: 24 }}>
        <h1>Claude Session Manager</h1>
      </div>
    </ConfigProvider>
  )
}

export default App
