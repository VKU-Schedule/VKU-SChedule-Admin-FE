import { useState } from 'react'
import { Card, Upload, Button, message, Alert, Progress } from 'antd'
import { UploadOutlined, InboxOutlined } from '@ant-design/icons'
import { adminAPI } from '../services/api'
import { getErrorMessage } from '../services/httpClient'

const { Dragger } = Upload

const ImportSchedule = () => {
    const [fileList, setFileList] = useState([])
    const [uploading, setUploading] = useState(false)
    const [result, setResult] = useState(null)

    const handleUpload = async () => {
        if (fileList.length === 0) {
            message.warning('Vui lòng chọn file để upload')
            return
        }

        setUploading(true)
        setResult(null)

        try {
            const response = await adminAPI.importSchedule(fileList[0])

            if (response.data.success) {
                message.success('Import thành công!')
                setResult({
                    type: 'success',
                    message: `Đã import ${response.data.recordsImported} lịch học`
                })
                setFileList([])
            } else {
                message.error('Import thất bại')
                setResult({
                    type: 'error',
                    message: response.data.message
                })
            }
        } catch (error) {
            message.error('Có lỗi xảy ra khi import')
            setResult({
                type: 'error',
                message: getErrorMessage(error, 'Có lỗi xảy ra khi import')
            })
        } finally {
            setUploading(false)
        }
    }

    const uploadProps = {
        onRemove: () => {
            setFileList([])
        },
        beforeUpload: (file) => {
            const isCSV = file.type === 'text/csv' || file.name.endsWith('.csv')
            const isExcel = file.type === 'application/vnd.ms-excel' ||
                file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'

            if (!isCSV && !isExcel) {
                message.error('Chỉ chấp nhận file CSV hoặc Excel!')
                return false
            }

            setFileList([file])
            return false
        },
        fileList,
        maxCount: 1
    }

    return (
        <div>
            <h1>Import Lịch Thời Khóa Biểu</h1>

            <Card style={{ marginTop: 24 }}>
                <Alert
                    message="Hướng dẫn"
                    description={
                        <div>
                            <p>1. File phải là định dạng CSV hoặc Excel (.xlsx, .xls)</p>
                            <p>2. File phải chứa các cột: Tên lớp học phần, Giảng viên, Thời khóa biểu, Phòng học, Tuần học, Sỉ số</p>
                            <p>3. Dữ liệu cũ sẽ bị xóa và thay thế bằng dữ liệu mới</p>
                        </div>
                    }
                    type="info"
                    showIcon
                    style={{ marginBottom: 24 }}
                />

                <Dragger {...uploadProps}>
                    <p className="ant-upload-drag-icon">
                        <InboxOutlined />
                    </p>
                    <p className="ant-upload-text">Click hoặc kéo file vào đây để upload</p>
                    <p className="ant-upload-hint">
                        Hỗ trợ file CSV hoặc Excel
                    </p>
                </Dragger>

                <Button
                    type="primary"
                    onClick={handleUpload}
                    disabled={fileList.length === 0}
                    loading={uploading}
                    icon={<UploadOutlined />}
                    style={{ marginTop: 16 }}
                    size="large"
                >
                    {uploading ? 'Đang import...' : 'Bắt đầu import'}
                </Button>

                {uploading && (
                    <Progress
                        percent={100}
                        status="active"
                        style={{ marginTop: 16 }}
                    />
                )}

                {result && (
                    <Alert
                        message={result.type === 'success' ? 'Thành công' : 'Lỗi'}
                        description={result.message}
                        type={result.type}
                        showIcon
                        closable
                        style={{ marginTop: 16 }}
                    />
                )}
            </Card>
        </div>
    )
}

export default ImportSchedule
