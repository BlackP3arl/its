import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { templatesAPI } from '../services/api'
import './Templates.css'

function Templates() {
  const [templates, setTemplates] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    loadTemplates()
  }, [])

  const loadTemplates = async () => {
    try {
      setLoading(true)
      const response = await templatesAPI.getAll()
      setTemplates(response.data)
      setError(null)
    } catch (err) {
      setError('Failed to load templates')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this template?')) {
      try {
        await templatesAPI.delete(id)
        loadTemplates()
      } catch (err) {
        alert('Failed to delete template')
        console.error(err)
      }
    }
  }

  if (loading) {
    return <div className="container">Loading...</div>
  }

  return (
    <div className="templates-page">
      <div className="page-header">
        <h1>ITS Templates</h1>
        <Link to="/templates/create" className="btn btn-primary">
          + Create Template
        </Link>
      </div>

      {error && <div className="error-message">{error}</div>}

      {templates.length === 0 ? (
        <div className="empty-state">
          <p>No templates found. Create your first template!</p>
          <Link to="/templates/create" className="btn btn-primary">
            Create Template
          </Link>
        </div>
      ) : (
        <div className="templates-grid">
          {templates.map((template) => (
            <div key={template.id} className="template-card">
              <div className="template-header">
                <div>
                  <h3>{template.template_id}</h3>
                  <p className="template-description">{template.template_description}</p>
                </div>
                <div className="template-actions">
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => navigate(`/templates/edit/${template.id}`)}
                  >
                    Edit
                  </button>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDelete(template.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
              <div className="template-info">
                <div className="info-item">
                  <span className="info-label">Items:</span>
                  <span className="info-value">{template.template_body?.length || 0}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Created:</span>
                  <span className="info-value">
                    {new Date(template.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
              <div className="template-items-preview">
                {template.template_body?.slice(0, 3).map((item, idx) => (
                  <div key={idx} className="preview-item">
                    <span className="item-name">{item.item_name}</span>
                    <span className="item-features-count">
                      {item.features?.length || 0} features
                    </span>
                  </div>
                ))}
                {template.template_body?.length > 3 && (
                  <div className="more-items">
                    +{template.template_body.length - 3} more items
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Templates


