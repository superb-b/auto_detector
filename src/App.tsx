import { useState, useRef } from 'react';

import './App.css';
import  { Layout, Menu } from 'antd';
import type { MenuProps } from 'antd';

// pages
import Homepage from './assets/Homepage';


const { Header, Content, Footer } = Layout;

const items = [
  {
    key: '1',
    label: 'Setup',
    page: <Homepage />,
  },
];

function App() {

  const [selectedKey, setSelectedKey] = useState('1');

  const handleMenuClick: MenuProps['onClick'] = (e) => {
    setSelectedKey(e.key);
  };

  const nodeRef = useRef(null);

  const selectedItem = items.find(item => item.key === selectedKey);

  return (
    <Layout 
      style={{
      zIndex: 1,
      opacity: 0.7,
      background: `
      linear-gradient(180deg, #94e3fe, #4d22b3 100%)
      `,
      minHeight: '100vh',
    }}>
    
    <Header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 2,
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        background: 'rgba(98, 180, 232, 0)',
      }}
    >
      <div className="demo-logo" />
      <Menu
        mode="horizontal"
        onClick={handleMenuClick}
        items={items}
        defaultSelectedKeys={[selectedKey]}
        
        style={{ flex: 1, minWidth: 0, background: 'rgba(0, 0, 0, 0)',borderRadius:20,zIndex:2}}
      />
    </Header>
    <Content role="main" style={{ padding: '20px 48px',background: 'rgba(255, 255, 255, 0.6)', }}>
      <div ref={nodeRef} className="page-content">
        {selectedItem?.page}
      </div>
    </Content>
    <Footer 
      style={{ 
        textAlign: 'center', 
        background: 'rgba(60, 148, 142, 0.44)',
       }}>

      BHE Lab ©{new Date().getFullYear()}
    </Footer>
  </Layout>
  )
}

export default App
