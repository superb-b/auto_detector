import React from 'react';
import { Col, Row } from 'antd';
import Setup from './TestSetup';


const Homepage:React.FC = () => {
  
  return(
    <Row gutter={[8, 8]}
    style={{
        padding: 24,
        minHeight: 380,
        background: 'rgba(255, 255, 255, 0.48)',
        borderRadius: '20px',
    }}
    wrap = {false}
    >
    
    <Col span={24}>
    
    <Setup></Setup>
    </Col>
    </Row>
    )
};

export default Homepage;