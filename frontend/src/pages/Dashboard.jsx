import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { documentsAPI } from '../services/api'
import './Dashboard.css'

function Dashboard() {
  const [documents, setDocuments] = useState([])
  const [filteredDocuments, setFilteredDocuments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    loadDocuments()
  }, [])

  useEffect(() => {
    // Filter documents based on search term
    if (searchTerm.trim() === '') {
      setFilteredDocuments(documents)
    } else {
      const searchLower = searchTerm.toLowerCase()
      const filtered = documents.filter((doc) => {
        return (
          doc.document_number?.toLowerCase().includes(searchLower) ||
          doc.eprf_number?.toLowerCase().includes(searchLower) ||
          doc.requested_for?.toLowerCase().includes(searchLower) ||
          doc.items_summary?.toLowerCase().includes(searchLower) ||
          new Date(doc.created_at).toLocaleDateString().toLowerCase().includes(searchLower)
        )
      })
      setFilteredDocuments(filtered)
    }
  }, [searchTerm, documents])

  const loadDocuments = async () => {
    try {
      setLoading(true)
      const response = await documentsAPI.getAll()
      setDocuments(response.data)
      setFilteredDocuments(response.data)
      setError(null)
    } catch (err) {
      setError('Failed to load documents. Make sure the backend server is running.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this document?')) {
      try {
        await documentsAPI.delete(id)
        loadDocuments()
      } catch (err) {
        alert('Failed to delete document')
        console.error(err)
      }
    }
  }

  const handleDownloadPDF = async (id, documentNumber) => {
    try {
      const response = await documentsAPI.downloadPDF(id)
      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `${documentNumber}.pdf`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      // Clean up the object URL after a delay
      setTimeout(() => window.URL.revokeObjectURL(url), 100)
    } catch (err) {
      console.error('PDF download error:', err)
      alert(err.response?.data?.detail || 'Failed to download PDF. Please try again.')
    }
  }

  if (loading) {
    return <div className="container">Loading...</div>
  }

  return (
    <div className="dashboard">
      <div className="page-header">
        <h1>ITS Documents</h1>
        <Link to="/create" className="btn btn-primary">
          Create New Document
        </Link>
      </div>

      {error && <div className="error-message">{error}</div>}

      {/* Search Bar */}
      {documents.length > 0 && (
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search documents by number, EPRF, requested for, item description, or date..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          {searchTerm && (
            <button
              className="search-clear"
              onClick={() => setSearchTerm('')}
              title="Clear search"
            >
              ×
            </button>
          )}
        </div>
      )}

      {documents.length === 0 ? (
        <div className="empty-state">
          <p>No documents found. Create your first ITS document!</p>
          <Link to="/create" className="btn btn-primary">
            Create Document
          </Link>
        </div>
      ) : (
        <div className="documents-table">
          <table className="table">
            <thead>
              <tr>
                <th>Document Number</th>
                <th>EPRF Number</th>
                <th>Requested For</th>
                <th>Item Description</th>
                <th>Created Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredDocuments.length === 0 && searchTerm ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: 'var(--spacing-lg)' }}>
                    <div className="no-results">
                      <p>No documents found matching "{searchTerm}"</p>
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => setSearchTerm('')}
                      >
                        Clear Search
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredDocuments.map((doc) => (
                <tr 
                  key={doc.id}
                  className="document-row"
                  onClick={() => navigate(`/view/${doc.id}`)}
                  style={{ cursor: 'pointer' }}
                >
                  <td>{doc.document_number}</td>
                  <td>{doc.eprf_number}</td>
                  <td>{doc.requested_for}</td>
                  <td>{doc.items_summary || '-'}</td>
                  <td>{new Date(doc.created_at).toLocaleDateString()}</td>
                  <td onClick={(e) => e.stopPropagation()}>
                    <div className="action-buttons">
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => navigate(`/view/${doc.id}`)}
                      >
                        View
                      </button>
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={() => navigate(`/edit/${doc.id}`)}
                      >
                        Edit
                      </button>
                      <button
                        className="btn btn-success btn-sm"
                        onClick={() => handleDownloadPDF(doc.id, doc.document_number)}
                      >
                        PDF
                      </button>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDelete(doc.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default Dashboard

