import { useState,useEffect, } from 'react';
import { Input, Button, Row, Card, message,Spin,Descriptions,Progress,InputNumber, Divider } from 'antd';

type ScanStatus = {
    status?: string;
    peak?: number[];
    length?: number;
    process?: number;
};

type ScanArea = {
    X_Range?: number;
    Z_Range?: number;
    X_Area_Step?: number;
    Z_Area_Step?: number;

};
type ScanControlsProps = {
  testing: boolean;
  finished: boolean;
  sleeptime: number;
};

const ScanControls = ({ testing, sleeptime }: ScanControlsProps) => {
    const [messageApi, contextHolder] = message.useMessage();
    const [iframeKey, setIframeKey] = useState(0);
    const [xStep, setXStep] = useState(10);
    const [zStep, setZStep] = useState(10);
    const [goX, setgoX] = useState(10);
    const [goZ, setgoZ] = useState(10);
    const [ScanFreq, setScanFreq] = useState(0);
    const [ScanPower, setScanPower] = useState(-10);
    const [scanStatus, setScanStatus] = useState<ScanStatus | null>(null);
    const [scanArea, setScanArea] = useState<ScanArea | null>(null);

    const handleMove = () => {
        if (!goX || !goX) {
        messageApi.error('Please input both X and Z values.');
        return;
        }

        const value = {
            goX: goX,
            goZ: goZ,
            sleeptime:sleeptime
        };
        const key = 'updatable';
        messageApi.open({
            key,
            type: 'loading',
            content: 'Moving...',
            duration:10
            });

        fetch('/api/goto', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(value),
            })
            .then(res => res.json())
            .then(data => {
                console.log('Scan response:', data);
                messageApi.open({
                    key,
                    type: 'success',
                    content: data.message || 'Moved!',
                    duration: 2,
                })

                })
            .catch(error => {
                console.error('Scan error:', error);
                messageApi.open({
                    key,
                    type: 'error',
                    content: error || 'Scan failed.',
                    duration: 2,
                })
        });
    };

    const handleScan = () => {
        if (!xStep || !zStep) {
        messageApi.error('Please input both X and Z step values.');
        return;
        };
        if (ScanFreq == 0) {
        messageApi.error('Please input the scan frequency');
        return;
        }

        const value = {
            X_Step: xStep,
            Z_Step: zStep,
            ScanFreq: ScanFreq,
            ScanPower : ScanPower,
            sleeptime: sleeptime
        };

        fetch('/api/scan_full', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(value),
            })
            .then(res => res.json())
            .then(data => {
                console.log('Scan response:', data);
                messageApi.info(data.message || 'Scan started successfully.');
                })
            .catch(error => {
                console.error('Scan error:', error);
                messageApi.error('Scan failed.');
        });
    };
    const handleScanArea = () => {
        if (!scanArea || !scanArea.X_Range || !scanArea.Z_Range || !scanArea.X_Area_Step || !scanArea.Z_Area_Step) {
            messageApi.error('Please input all scan area values.');
            return;
        }
        if (ScanFreq == 0) {
            messageApi.error('Please input the scan frequency');
            return;
            }
            
        const value = {
            scanArea:scanArea,
            sleeptime:sleeptime,
            ScanFreq : ScanFreq,
            ScanPower : ScanPower
        };

        fetch('/api/scan_area', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(value),
            })
            .then(res => res.json())
            .then(data => {
                console.log('Scan response:', data);
                messageApi.info(data.message || 'Scan started successfully.');
                })
            .catch(error => {
                console.error('Scan error:', error);
                messageApi.error('Scan failed.');
        });
    };
    const refreshIframe = () => {
        // This forces the iframe to reload
        fetch('/api/scan_status', {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
            })
            .then(res => res.json())
            .then(data => {
                console.log('Scan response:', data);
                if (data.status === 'False') {
                    messageApi.warning('No available scan data yet.');
                    return;
                }
                setScanStatus(data);
                setIframeKey(prevKey => prevKey + 1);
                })
            .catch(error => {
                console.error('Scan error:', error);
                messageApi.error('Scan failed.');
        });
        
    };

    useEffect(() => {
        refreshIframe();
    }, []);


    return (
        <div style={{ margin: '20px' }}>
            {contextHolder}
            <Row align="middle">
                <label>Go to:</label>
                <InputNumber style={{ width: '30%' }} value={goX} onChange={(e) => setgoX(Number(e))} addonBefore="X: " addonAfter = 'mm' type='number' min={0}/>
                <InputNumber style={{ width: '30%' }} value={goZ} onChange={(e) => setgoZ(Number(e))} addonBefore="Z: " addonAfter = 'mm' type='number' min={0}/>
                <Button color="cyan" variant="solid" shape="round" onClick={handleMove}
                >Go</Button>
            </Row >
            <Divider></Divider>
            <Row align="middle">
                <label>Scan frequency:</label>
                <InputNumber style={{ width: '30%' }} value={ScanFreq}  onChange={(value) => setScanFreq(Number(value))} addonAfter="GHz" type='number' min={0}/>
                <label>Scan power:</label>
                <InputNumber style={{ width: '30%' }} value={ScanPower} onChange={(e) => setScanPower(Number(e))} addonAfter="dB" type='number'/>
            </Row >
        <div style={{ marginBottom: 8 }}>
            <strong>Please enter the resolution for the full XZ plane scan.</strong>
        </div>
        <Row gutter={8} align="middle">
            <label>X Step:</label>
            <Input
                style={{ display: 'inline-block', width: '10%' }} 
                placeholder="default 10"
                type='number'
                value={xStep}
                min={1}
                onChange={(e) => setXStep(Number(e.target.value))}
            />
            <label>Z Step:</label>
            <Input
                style={{ display: 'inline-block', width: '10%' }} 
                placeholder="default 10"
                type='number'
                value={zStep}
                min={1}
                onChange={(e) => setZStep(Number(e.target.value))}
            />
            <Button
                type="primary"
                shape="round"
                disabled={!!(scanStatus && scanStatus.status === 'measuring')}
                loading={testing}
                onClick={handleScan}
                style={{    display: 'inline-block' }}
            >
                Scan!
            </Button>
            <Button id='poll-button'
            shape="round"
            style={{    display: 'inline-block' }}
            onClick={refreshIframe}
            >refresh
            </Button>
            </Row>
            <div style={{ marginBottom: 8 }}>
                <strong>Manually scan area around: (The stage position should never extend beyond 98 mm; otherwise, it cannot retract.)</strong>
            </div>
            <Row gutter={8} align="middle">
                <label>X Range:</label>
                <Input
                    style={{ display: 'inline-block', width: '20%' }} 
                    type='number'
                    value={scanArea?.X_Range}
                    min={1}
                    addonAfter="mm"
                    onChange={(e) => setScanArea({ ...scanArea, X_Range: Number(e.target.value) })}
                />
                <label>Y Range:</label>
                <Input
                    style={{ display: 'inline-block', width: '20%' }} 
                    type='number'
                    value={scanArea?.Z_Range}
                    min={1}
                    addonAfter="mm"
                    onChange={(e) => setScanArea({ ...scanArea, Z_Range: Number(e.target.value) })}
                />
                <label>X Step:</label>
                <Input
                    style={{ display: 'inline-block', width: '10%' }} 
                    type='number'
                    value={scanArea?.X_Area_Step}
                    min={1}
                    onChange={(e) => setScanArea({ ...scanArea, X_Area_Step: Number(e.target.value) })}
                />
                <label>Y Step:</label>
                <Input
                    style={{ display: 'inline-block', width: '10%' }} 
                    type='number'
                    value={scanArea?.Z_Area_Step}
                    min={1}
                    onChange={(e) => setScanArea({ ...scanArea, Z_Area_Step: Number(e.target.value) })}
                />
            <Button
                type="primary"
                shape="round"
                disabled={!!(scanStatus && scanStatus.status === 'measuring')}
                loading={testing}
                onClick={handleScanArea}
                style={{    display: 'inline-block' }}

            >
                Scan this area!
            </Button>
            </Row>
            <Card
                title="Heatmap of R [V]"
                variant="borderless"
                style={{ opacity: 0.8, marginTop: 10}}
                
                hoverable>
                    {iframeKey === 0 ? (
                        <Spin>Loading...</Spin>
                    ) : (
                        <>
                        <Descriptions title="Peak Position" bordered>
                            <Descriptions.Item label="X Position (mm)">
                                {(scanStatus && scanStatus.peak && scanStatus.peak[0] !== undefined
                                    ? scanStatus.peak[0].toFixed(3)
                                    : 'N/A')}
                            </Descriptions.Item>
                            <Descriptions.Item label="Z Position (mm)">
                                {(scanStatus && scanStatus.peak && scanStatus.peak[1] !== undefined
                                    ? scanStatus.peak[1].toFixed(3)
                                    : 'N/A')}
                            </Descriptions.Item>
                            <Descriptions.Item label="R Value (V)">
                                {(scanStatus && scanStatus.peak && scanStatus.peak[2] !== undefined
                                    ? scanStatus.peak[2].toFixed(6)
                                    : 'N/A')}
                            </Descriptions.Item>
                        </Descriptions>
                        <Progress percent={scanStatus?.process} status="active" />
                        <iframe
                            key={iframeKey} // This makes React remount the iframe on change
                            src="/api/dash/"
                            style={{ width: '100%', height: '600px', border: 'none' }}
                            title="Heatmap"
                        />
                        </>
                        
                    )}
                
                </Card>
        </div>
  );
};

export default ScanControls;