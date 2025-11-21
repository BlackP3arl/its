import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import FileUpload from '../components/FileUpload';
import {
    uploadITS,
    uploadQuotation,
    extractAll,
    generateComparison,
} from '../services/api';

const Upload = () => {
    const navigate = useNavigate();
    const [itsFile, setItsFile] = useState(null);
    const [quotationFiles, setQuotationFiles] = useState([]);
    const [statusMessage, setStatusMessage] = useState('');
    const [statusType, setStatusType] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSuccess = (message) => {
        setStatusMessage(message);
        setStatusType('success');
    };

    const handleError = (message) => {
        setStatusMessage(message);
        setStatusType('error');
    };

    const handleNext = async () => {
        if (!itsFile || quotationFiles.length === 0) {
            handleError('Please upload ITS and at least one quotation');
            return;
        }

        setLoading(true);
        try {
            // Generate comparison session
            const comparisonResponse = await generateComparison(
                itsFile.id,
                quotationFiles.map((q) => q.id)
            );

            navigate(`/review/${comparisonResponse.data.comparison_session_id}`);
        } catch (error) {
            handleError('Failed to proceed: ' + error.message);
            setLoading(false);
        }
    };

    return (
        <div className="page">
            <h1>Upload Documents</h1>

            {statusMessage && (
                <div className={`status-message ${statusType}`}>{statusMessage}</div>
            )}

            <FileUpload
                onSuccess={(msg, file, type) => {
                    handleSuccess(msg);
                    if (type === 'its') {
                        setItsFile(file);
                    } else {
                        setQuotationFiles([...quotationFiles, file]);
                    }
                }}
                onError={handleError}
            />

            <div style={{ marginTop: '30px' }}>
                <button
                    onClick={handleNext}
                    disabled={!itsFile || quotationFiles.length === 0 || loading}
                >
                    {loading ? 'Processing...' : 'Next: Extract Data'}
                </button>
            </div>
        </div>
    );
};

export default Upload;
