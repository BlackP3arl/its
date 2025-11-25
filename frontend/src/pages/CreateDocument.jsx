import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { documentsAPI, templatesAPI } from '../services/api'
import DocumentForm from '../components/DocumentForm'
import './CreateDocument.css'

function CreateDocument() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [templates, setTemplates] = useState([])
  const [selectedTemplateId, setSelectedTemplateId] = useState(null)
  const [templateData, setTemplateData] = useState(null)
  const [showTemplateSelector, setShowTemplateSelector] = useState(true)

  useEffect(() => {
    loadTemplates()
    const templateId = searchParams.get('template')
    if (templateId) {
      setSelectedTemplateId(parseInt(templateId))
      loadTemplate(parseInt(templateId))
    }
  }, [searchParams])

  const loadTemplates = async () => {
    try {
      const response = await templatesAPI.getAll()
      setTemplates(response.data)
    } catch (err) {
      console.error('Failed to load templates:', err)
    }
  }

  const loadTemplate = async (templateId) => {
    try {
      const response = await templatesAPI.getById(templateId)
      const template = response.data
      
      // Convert template to document form data
      const items = template.template_body.map((templateItem, index) => {
        const specifications = templateItem.features.map(feature => ({
          feature: feature.feature_name,
          specification: feature.feature_configuration
        }))
        
        return {
          item_number: index + 1,
          item_description: templateItem.item_name,
          quantity: '1', // Default quantity to 1
          specifications: specifications.length > 0 ? specifications : [{ feature: '', specification: '' }]
        }
      })
      
      // Sample user data (replace with actual user data when auth is implemented)
      const sampleUserData = {
        contact_name: 'John Doe',
        contact_email: 'john.doe@example.com',
        contact_extension: '', // Optional, leave empty
        contact_mobile: '+1-555-0123',
      }
      
      setTemplateData({
        ...sampleUserData,
        items: items
      })
      setShowTemplateSelector(false)
    } catch (err) {
      console.error('Failed to load template:', err)
      alert('Failed to load template')
    }
  }

  const handleTemplateSelect = (e) => {
    const templateId = e.target.value
    if (templateId) {
      setSelectedTemplateId(parseInt(templateId))
      loadTemplate(parseInt(templateId))
    } else {
      setSelectedTemplateId(null)
      setTemplateData(null)
    }
  }

  const handleSubmit = async (formData) => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await documentsAPI.create(formData)
      navigate('/')
    } catch (err) {
      console.error('Error creating document:', err)
      setError(err.response?.data?.detail || 'Failed to create document')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="create-document">
      <div className="page-header">
        <h1>Create New ITS Document</h1>
        <button
          className="btn btn-secondary"
          onClick={() => navigate('/')}
        >
          Cancel
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {showTemplateSelector && (
        <div className="card template-selector">
          <h2>Start from Template (Optional)</h2>
          <p className="template-selector-description">
            Select a template to pre-fill the document with items and features, or start with a blank document.
          </p>
          <div className="form-group">
            <label>Select Template</label>
            <select
              value={selectedTemplateId || ''}
              onChange={handleTemplateSelect}
              className="template-select"
            >
              <option value="">-- Start with blank document --</option>
              {templates.map((template) => (
                <option key={template.id} value={template.id}>
                  {template.template_id} - {template.template_description}
                </option>
              ))}
            </select>
          </div>
          {templates.length === 0 && (
            <div className="no-templates-hint">
              <p>No templates available. <a href="/templates/create">Create a template</a> to get started.</p>
            </div>
          )}
        </div>
      )}

      {templateData && (
        <div className="template-info-banner">
          <span>✓ Template loaded. You can modify the fields below.</span>
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setTemplateData(null)
              setSelectedTemplateId(null)
              setShowTemplateSelector(true)
            }}
          >
            Clear Template
          </button>
        </div>
      )}

      <DocumentForm 
        initialData={templateData} 
        onSubmit={handleSubmit} 
        loading={loading} 
      />
    </div>
  )
}

export default CreateDocument

