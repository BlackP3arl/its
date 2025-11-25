import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { documentsAPI } from '../services/api'
import DocumentForm from '../components/DocumentForm'
import './EditDocument.css'

function EditDocument() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [itsDocument, setItsDocument] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    loadDocument()
  }, [id])

  const loadDocument = async () => {
    try {
      setLoading(true)
      const response = await documentsAPI.getById(id)
      setItsDocument(response.data)
      setError(null)
    } catch (err) {
      setError('Failed to load document')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (formData) => {
    try {
      setSaving(true)
      setError(null)
      await documentsAPI.update(id, formData)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to update document')
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div className="container">Loading...</div>
  }

  if (!itsDocument) {
    return <div className="container">Document not found</div>
  }

  return (
    <div className="edit-document">
      <div className="page-header">
        <h1>Edit ITS Document: {itsDocument.document_number}</h1>
        <button
          className="btn btn-secondary"
          onClick={() => navigate('/')}
        >
          Cancel
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      <DocumentForm
        initialData={itsDocument}
        onSubmit={handleSubmit}
        loading={saving}
      />
    </div>
  )
}

export default EditDocument


