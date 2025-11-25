import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { featuresAPI } from '../services/api'
import './Features.css'

function Features() {
  const [features, setFeatures] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [editingFeature, setEditingFeature] = useState(null)
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    feature_name: '',
    feature_configuration: '',
    description: '',
  })

  useEffect(() => {
    loadFeatures()
  }, [searchTerm])

  const loadFeatures = async () => {
    try {
      setLoading(true)
      const response = await featuresAPI.getAll(searchTerm || undefined)
      setFeatures(response.data)
      setError(null)
    } catch (err) {
      setError('Failed to load features')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editingFeature) {
        await featuresAPI.update(editingFeature.id, formData)
      } else {
        await featuresAPI.create(formData)
      }
      setShowCreateForm(false)
      setEditingFeature(null)
      setFormData({ feature_name: '', feature_configuration: '', description: '' })
      loadFeatures()
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to save feature')
      console.error(err)
    }
  }

  const handleEdit = (feature) => {
    setEditingFeature(feature)
    setFormData({
      feature_name: feature.feature_name,
      feature_configuration: feature.feature_configuration,
      description: feature.description || '',
    })
    setShowCreateForm(true)
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this feature?')) {
      try {
        await featuresAPI.delete(id)
        loadFeatures()
      } catch (err) {
        alert('Failed to delete feature')
        console.error(err)
      }
    }
  }

  const handleCancel = () => {
    setShowCreateForm(false)
    setEditingFeature(null)
    setFormData({ feature_name: '', feature_configuration: '', description: '' })
  }

  if (loading) {
    return <div className="container">Loading...</div>
  }

  return (
    <div className="features-page">
      <div className="page-header">
        <h1>Feature Management</h1>
        <button
          className="btn btn-primary"
          onClick={() => {
            setEditingFeature(null)
            setFormData({ feature_name: '', feature_configuration: '', description: '' })
            setShowCreateForm(true)
          }}
        >
          + Add Feature
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {/* Search Bar */}
      <div className="search-bar">
        <input
          type="text"
          placeholder="Search features..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
      </div>

      {/* Create/Edit Form */}
      {showCreateForm && (
        <div className="card feature-form-card">
          <h2>{editingFeature ? 'Edit Feature' : 'Create New Feature'}</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Feature Name *</label>
              <input
                type="text"
                value={formData.feature_name}
                onChange={(e) => setFormData({ ...formData, feature_name: e.target.value })}
                required
                placeholder="e.g., Brand, Screen Size, Processor"
              />
            </div>
            <div className="form-group">
              <label>Feature Configuration *</label>
              <textarea
                value={formData.feature_configuration}
                onChange={(e) => setFormData({ ...formData, feature_configuration: e.target.value })}
                required
                placeholder="e.g., Apple, HP, Lenovo"
                rows={3}
              />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Optional description for this feature"
                rows={2}
              />
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary">
                {editingFeature ? 'Update' : 'Create'} Feature
              </button>
              <button type="button" className="btn btn-secondary" onClick={handleCancel}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Features List */}
      {features.length === 0 ? (
        <div className="empty-state">
          <p>No features found. {searchTerm ? 'Try a different search term.' : 'Create your first feature!'}</p>
        </div>
      ) : (
        <div className="features-grid">
          {features.map((feature) => (
            <div key={feature.id} className="feature-card">
              <div className="feature-header">
                <h3>{feature.feature_name}</h3>
                <div className="feature-actions">
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => handleEdit(feature)}
                  >
                    Edit
                  </button>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDelete(feature.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
              <div className="feature-content">
                <div className="feature-config">
                  <label>Configuration:</label>
                  <div className="config-value">{feature.feature_configuration}</div>
                </div>
                {feature.description && (
                  <div className="feature-description">
                    <label>Description:</label>
                    <div>{feature.description}</div>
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

export default Features


