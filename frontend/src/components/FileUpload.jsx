import React, { useState, useRef } from 'react';
import { uploadITS, uploadQuotation } from '../services/api';

const FileUpload = ({ onSuccess, onError }) => {
    const [uploading, setUploading] = useState(false);
    const [itsFile, setItsFile] = useState(null);
    const [quotationFiles, setQuotationFiles] = useState([]);
    const itsInputRef = useRef(null);
    const quotationInputRef = useRef(null);

    const handleITSUpload = async (file) => {
        if (!file.name.endsWith('.pdf')) {
            onError('Only PDF files are allowed');
            return;
        }
        setUploading(true);
        try {
            const response = await uploadITS(file);
            setItsFile({ name: file.name, id: response.data.its_id });
            onSuccess(`ITS document "${file.name}" uploaded successfully`);
        } catch (error) {
            onError('Failed to upload ITS document: ' + error.message);
        } finally {
            setUploading(false);
        }
    };

    const handleQuotationUpload = async (file) => {
        if (!file.name.endsWith('.pdf')) {
            onError('Only PDF files are allowed');
            return;
        }
        setUploading(true);
        try {
            const response = await uploadQuotation(file);
            setQuotationFiles([
                ...quotationFiles,
                {
                    name: file.name,
                    id: response.data.quotation_id,
                    supplier: response.data.supplier_name,
                }
            ]);
            onSuccess(`Quotation from "${response.data.supplier_name}" uploaded successfully`);
        } catch (error) {
            onError('Failed to upload quotation: ' + error.message);
        } finally {
            setUploading(false);
        }
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        e.currentTarget.classList.add('dragover');
    };

    const handleDragLeave = (e) => {
        e.currentTarget.classList.remove('dragover');
    };

    const handleDropITS = (e) => {
        e.preventDefault();
        e.currentTarget.classList.remove('dragover');
        if (e.dataTransfer.files.length > 0) {
            handleITSUpload(e.dataTransfer.files[0]);
        }
    };

    const handleDropQuotation = (e) => {
        e.preventDefault();
        e.currentTarget.classList.remove('dragover');
        if (e.dataTransfer.files.length > 0) {
            handleQuotationUpload(e.dataTransfer.files[0]);
        }
    };

    return (
        <div className="section">
            <h2>Upload Documents</h2>

            <div className="form-group">
                <label className="block font-semibold mb-2">ITS Document</label>
                <div
                    className="upload-area"
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDropITS}
                    onClick={() => itsInputRef.current?.click()}
                >
                    <p>Drag and drop ITS PDF here or click to select</p>
                    <input
                        ref={itsInputRef}
                        type="file"
                        accept=".pdf"
                        className="file-input"
                        onChange={(e) => {
                            if (e.target.files[0]) {
                                handleITSUpload(e.target.files[0]);
                            }
                        }}
                    />
                </div>
                {itsFile && <p style={{ color: 'green' }}>✓ {itsFile.name} uploaded</p>}
            </div>

            <div className="form-group">
                <label className="block font-semibold mb-2">Supplier Quotations</label>
                <div
                    className="upload-area"
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDropQuotation}
                    onClick={() => quotationInputRef.current?.click()}
                >
                    <p>Drag and drop quotation PDFs here or click to select</p>
                    <p style={{ fontSize: '0.9em' }}>You can upload multiple quotations</p>
                    <input
                        ref={quotationInputRef}
                        type="file"
                        accept=".pdf"
                        className="file-input"
                        onChange={(e) => {
                            if (e.target.files[0]) {
                                handleQuotationUpload(e.target.files[0]);
                            }
                        }}
                    />
                </div>
                {quotationFiles.length > 0 && (
                    <div style={{ marginTop: '10px' }}>
                        {quotationFiles.map((file, idx) => (
                            <p key={idx} style={{ color: 'green' }}>
                                ✓ {file.supplier}: {file.name}
                            </p>
                        ))}
                    </div>
                )}
            </div>

            {uploading && <p>Uploading...</p>}

            <div className="button-group">
                <button disabled={!itsFile || quotationFiles.length === 0}>Next</button>
            </div>

            <p style={{ marginTop: '20px', fontSize: '0.9em', color: '#666' }}>
                Required: ITS document + at least 1 quotation
            </p>

            <input type="hidden" id="itsId" value={itsFile?.id || ''} />
            <input
                type="hidden"
                id="quotationIds"
                value={quotationFiles.map((q) => q.id).join(',')}
            />
        </div>
    );
};

export default FileUpload;
