import React,{useEffect, useState} from 'react';
import { Form,Divider,Button,Row,Col,InputNumber,Input,Switch,Collapse,Popover,Descriptions,Progress,Spin } from 'antd';
import ScanControls from './PlaneForm'; 



const Setup:React.FC = () => {
    
    interface StagePosition {
        x: number;
        z: number;
    }
    interface Status {
        vna: string | null;
        mlia: string | null;
        stage: StagePosition | string | null;
    }
    const [status, setStatus] = useState<Status>({
        vna: null,
        mlia: null,
        stage: null
    });
    const [sleeptime,setSleeptime]= useState(1);
    const [testing, setTesting] = useState(false);
    const [finished, setFinished] = useState(false);
    const [startTime, setStartTime] = useState(null);
    const [endTime, setEndTime] = useState(null);
    const [estimatedTimeLeft, setEstimatedTimeLeft] = useState(0)
    const [progress, setProgress] = useState(0);
    let fetchInterval: ReturnType<typeof setInterval> | null = null;
    const [form] = Form.useForm();
    const formatSeconds = (seconds:number) => {
        const min = Math.floor(seconds / 60);
        const sec = seconds % 60;
        return `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
    };


    const loadStatus = () => {
        fetch('/api/device_status')
            .then(res => res.json())
            .then(data => {
                console.log(data);
                setStatus(data);
            });
    }

    const fetchAndFillForm = async () => {
        try {
            const res = await fetch('/api/server_status');
            const data = await res.json();

            console.log('Fetched data:', data);
            setProgress(data.progress);
            setStartTime(data.submissionTime);
            setEndTime(data.EndTime);
            setEstimatedTimeLeft(data.estimated_time_left);
            setTesting(data.testing === true);
            setFinished(data.finished === true);

            form.setFieldsValue(data);

            // If finished, stop the interval
            if (data.finished === true && fetchInterval) {
                clearInterval(fetchInterval);
                fetchInterval = null;
            }
        } catch (error) {
            console.error('Fetch error:', error);
        }
    };
    
    const handleFormSubmit = (values: Record<string, any>) => {
        const now = new Date();
        const partsToISOString = (parts: { type: string; value: string }[]) => {
            const map: Record<string, string> = {};
            parts.forEach(({ type, value }) => {
                map[type] = value;
            });
        return `${map.year}-${map.month}-${map.day}T${map.hour}:${map.minute}:${map.second}`;
        };

        const berlinTimeParts = new Intl.DateTimeFormat('sv-SE', {
            timeZone: 'Europe/Berlin',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false,
        }).formatToParts(now);

        const submissionTime = partsToISOString(berlinTimeParts);
        const submissionData = {
            ...values,
            submissionTime,
        };
        console.log(submissionData);

        fetch('/api/submit_form', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(submissionData),
        })
        .then(res => {
            if (!res.ok) throw new Error('Server error');
            return res.json();
        })
        .then(data => {
            console.log('Server response:', data);
            fetchAndFillForm();
            if (fetchInterval) clearInterval(fetchInterval); // Clear any previous interval
            fetchInterval = setInterval(fetchAndFillForm, 3000); // Start polling
        })
        .catch(error => {
            console.error('Submission error:', error);
        })
    };
    useEffect(() => {
        loadStatus();
        fetchAndFillForm();
    }, []);

    return(
        <Form
        form={form}
        onFinish={handleFormSubmit}
        disabled={testing}
        >
            <h1 style={{ textAlign: 'center', fontSize: '2rem', color: 'rgb(70, 107, 167)' }}>
            Detector Characterization Setup      
            </h1>
        <Divider></Divider>
            <Row
            justify={"center"}
            align={"middle"}>
                <Form.Item label="Please enter the name of this project" name="Name" rules={[{ required: true, message: 'Please input project name!' }]}>
                    <Input  placeholder="Project Name" />
                </Form.Item>
                <Form.Item style={{ display: 'inline-block', marginLeft: '10px' }} name="testing" >
                <Button type="primary"  name="testing"  disabled={testing} shape="round" htmlType="submit" loading={testing} color={finished ? "primary" : testing? "danger": "cyan"}>
                    {finished? (<>Finished!</>) 
                        :testing  ? (<>Testing...</>)
                            : (<>Submit</>)}
                </Button>
                </Form.Item>

            {(testing || finished) && (
                <>
                    <Progress percent={progress} status="active"/>
                    <Descriptions style={{ marginTop: 10 }}>
                        <Descriptions.Item label='Estimated Time Left:'>
                            {formatSeconds(estimatedTimeLeft)}
                        </Descriptions.Item>
                        <Descriptions.Item label='Start Time:'>
                            {startTime}
                        </Descriptions.Item>
                        <Descriptions.Item label='End Time:'>
                            {endTime}
                        </Descriptions.Item>
                    </Descriptions>
                </>
            )}
            </Row>
            <Row>
            <Col span={10}>
            <Divider>Test Config</Divider>
                    <Popover
                        content={
                            <Descriptions bordered column={1}>
                                <Descriptions.Item label="VNA">
                                    {status.vna || 'Loading...'}
                                </Descriptions.Item>
                                <Descriptions.Item label="MLIA">
                                    {status.mlia || 'Loading...'}
                                </Descriptions.Item>
                                <Descriptions.Item label="Stage Position">
                                    {status.stage && typeof status.stage === 'object'
                                        ? `X: ${status.stage.x}, Z: ${status.stage.z}`
                                        : status.stage || 'Loading...'}
                                </Descriptions.Item>
                            </Descriptions>
                        }
                        title="Device Status"
                        trigger="hover"
                        placement="right"
                        >
                        <Button type="dashed">Device Status</Button>
                    </Popover>
                <Form.Item label="Start frequency" name="StartFreq" rules={[{ required: true, message: 'Please specify the start frequency' }]}>
                    <InputNumber style={{ width: '100%' }} placeholder="Scientific notition available for all input boxes" addonAfter="Hz" type='number' min={0}/>
                </Form.Item>
                <Form.Item label="Stop frequency" name="StopFreq" rules={[{ required: true, message: 'Please specify the stop frequency' }]}>
                    <InputNumber style={{ width: '100%' }} addonAfter="Hz" type='number' min={0}/>
                </Form.Item>
                <Form.Item label="Step" name="FreqStep" rules={[{ required:  true, message: 'Please input the sweep points' }]} >
                    <InputNumber style={{width:"100%"}} addonAfter="Hz" placeholder="Please enter sweep step" type='number' min={1}/>
                </Form.Item>
                <Form.Item label="Sleep time" name="sleeptime" rules={[{ required:  true, message: 'Please input the sleeptime' }]} >
                    <InputNumber style={{width:"100%"}} addonAfter="s" placeholder="Please enter sleeptime" type='number' min={1}/>
                </Form.Item>
                <Form.Item label="Average number" name="Average_num" rules={[{ required:  true, message: 'Please enter average times' }]} >
                    <InputNumber style={{width:"100%"}}  placeholder="Please enter average times" type='number' min={1}/>
                </Form.Item>
                <Form.Item label="Measure type" name="Type" >
                    <Switch
                        checkedChildren = "Curr"
                        unCheckedChildren = "Volt"
                    ></Switch>
                </Form.Item>
                <Collapse
                    size='small'
                    bordered={false}
                    items={[{ key: '1', label: 'Click to expand', 
                        children: 
                            <>
                            <Form.Item label="Start Power" name="StartPower" rules={[{ required:  true, message: 'Start power will be set to the output power if power sweep not enabled' }]}>
                                <InputNumber style={{ width: '100%' }} addonAfter="dB" type='number'/>
                            </Form.Item>
                            <Form.Item label="Stop Power" name="StopPower" >
                                <InputNumber style={{ width: '100%' }} addonAfter="dB" type='number'/>
                            </Form.Item>
                            <Form.Item label="Power Step" name="PowerStep">
                                <InputNumber style={{width:"100%"}} addonAfter="dB" placeholder="Please enter sweep step" type='number' min={1}/>
                            </Form.Item>
                            </>
                            ,
                        extra:
                            <Form.Item label="Power Sweep" name="PowerSweep">
                            <Switch
                            checkedChildren="On"
                            unCheckedChildren="Off"
                            />
                            </Form.Item>
                     }]}
                    />
                
            </Col>
            <Col span={14}>
                <Divider>Scan Config</Divider>
                   <ScanControls testing={testing} finished = {finished} sleeptime = {sleeptime}></ScanControls>
            </Col>
            </Row>
        </Form>
        
    )
};

export default Setup;