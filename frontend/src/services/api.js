import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Upload APIs
export const uploadITS = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/upload/its', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });
};

export const uploadQuotation = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/upload/quotation', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });
};

export const getUploadStatus = async () => {
    return api.get('/upload/status');
};

// Extraction APIs
export const extractITS = async (itsId) => {
    return api.post('/extract/its', null, { params: { its_id: itsId } });
};

export const extractQuotation = async (quotationId) => {
    return api.post('/extract/quotation', null, { params: { quotation_id: quotationId } });
};

export const extractAll = async (itsId, quotationIds) => {
    return api.post('/extract/all', {
        its_id: itsId,
        quotation_ids: quotationIds,
    });
};

// Matching APIs
export const matchItems = async (itsId, quotationIds) => {
    return api.post('/match/items', {
        its_id: itsId,
        quotation_ids: quotationIds,
    });
};

// Comparison APIs
export const generateComparison = async (itsId, quotationIds) => {
    return api.post('/comparison/generate', {
        its_id: itsId,
        quotation_ids: quotationIds,
    });
};

export const getComparison = async (comparisonSessionId) => {
    return api.get(`/comparison/${comparisonSessionId}`);
};

export const getComparisonHtml = async (comparisonSessionId) => {
    return api.get(`/comparison/${comparisonSessionId}/html`);
};

export const confirmComparison = async (comparisonSessionId) => {
    return api.put(`/comparison/${comparisonSessionId}/confirm`);
};

// Review APIs
export const getReviewData = async (comparisonSessionId) => {
    return api.get(`/review/${comparisonSessionId}`);
};

export const updateITSLineItem = async (comparisonSessionId, lineItemId, data) => {
    return api.put(`/review/${comparisonSessionId}/its/${lineItemId}`, data);
};

export const updateQuotationLineItem = async (comparisonSessionId, lineItemId, data) => {
    return api.put(`/review/${comparisonSessionId}/quotation/${lineItemId}`, data);
};

export const acknowledgeNonCompliant = async (comparisonSessionId, specId, acknowledged) => {
    return api.post(`/review/${comparisonSessionId}/acknowledge`, {
        spec_id: specId,
        acknowledged,
    });
};

export const confirmAllData = async (comparisonSessionId) => {
    return api.post(`/review/${comparisonSessionId}/confirm`);
};

export default api;
