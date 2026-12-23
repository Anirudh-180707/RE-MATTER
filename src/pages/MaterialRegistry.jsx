import { useMemo, useState } from 'react'
import { Boxes, Plus, Search, Trash2, X } from 'lucide-react'
import useAppStore from '../store/appStore'

const categories = ['Metal', 'Concrete', 'Timber', 'Plastic', 'Glass', 'Other']
const units = ['tonnes', 'kg', 'units', 'cubic metres', 'square metres']

const emptyForm = {
  name: '',
  category: 'Metal',
  quantity: '',
  unit: 'tonnes',
  condition: 'Reusable',
  location: '',
  availabilityDate: '',
  estimatedValue: '',
}

function MaterialRegistry() {
  const materials = useAppStore((state) => state.materials)
  const addMaterial = useAppStore((state) => state.addMaterial)
  const deleteMaterial = useAppStore((state) => state.deleteMaterial)

  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')

  const filteredMaterials = useMemo(() => {
    const query = search.trim().toLowerCase()

    return materials.filter((material) => {
      const matchesSearch =
        material.name.toLowerCase().includes(query) ||
        material.location.toLowerCase().includes(query) ||
        material.id.toLowerCase().includes(query)

      const matchesCategory =
        categoryFilter === 'All' || material.category === categoryFilter

      return matchesSearch && matchesCategory
    })
  }, [materials, search, categoryFilter])

  function handleChange(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setError('')
  }

  function handleSubmit(event) {
    event.preventDefault()

    const quantity = Number(form.quantity)
    const estimatedValue = Number(form.estimatedValue)

    if (!form.name.trim() || !form.location.trim()) {
      setError('Material name and location are required.')
      return
    }

    if (!Number.isFinite(quantity) || quantity <= 0) {
      setError('Enter a valid quantity greater than zero.')
      return
    }

    if (!Number.isFinite(estimatedValue) || estimatedValue < 0) {
      setError('Enter a valid estimated value.')
      return
    }

    addMaterial({
      ...form,
      name: form.name.trim(),
      location: form.location.trim(),
      quantity,
      estimatedValue,
      source: 'User Registered',
      status: 'Available',
    })

    setForm(emptyForm)
    setError('')
    setShowForm(false)
  }

  function handleDelete(material) {
    const confirmed = window.confirm(
      `Delete ${material.name} (${material.id})? This action cannot be undone.`,
    )

    if (confirmed) {
      deleteMaterial(material.id)
    }
  }

  return (
    <div className="page-content registry-page">
      <section className="intro-row">
        <div>
          <p className="eyebrow">RESOURCE INTELLIGENCE / INVENTORY</p>
          <h1>
            Material <span>registry.</span>
          </h1>
          <p className="intro-description">
            Catalogue, monitor and manage reusable construction resources
            across projects and locations.
          </p>
        </div>

        <button
          className="primary-action"
          type="button"
          onClick={() => {
            setShowForm((current) => !current)
            setError('')
          }}
        >
          {showForm ? <X size={17} /> : <Plus size={17} />}
          {showForm ? 'CLOSE FORM' : 'ADD MATERIAL'}
        </button>
      </section>

      <section className="registry-summary">
        <div className="registry-summary-card">
          <span className="eyebrow">TOTAL RECORDS</span>
          <strong>{materials.length.toString().padStart(2, '0')}</strong>
          <span>Registered materials</span>
        </div>
        <div className="registry-summary-card">
          <span className="eyebrow">AVAILABLE RECORDS</span>
          <strong>
            {materials.filter((material) => material.status === 'Available').length
              .toString()
              .padStart(2, '0')}
          </strong>
          <span>Marked as available</span>
        </div>
        <div className="registry-summary-card">
          <span className="eyebrow">CATEGORIES</span>
          <strong>{new Set(materials.map((material) => material.category)).size
            .toString()
            .padStart(2, '0')}</strong>
          <span>Distinct material types</span>
        </div>
      </section>

      {showForm && (
        <section className="material-form-panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">NEW RESOURCE / ENTRY</p>
              <h2>Register a material</h2>
            </div>
          </div>

          <form className="material-form" onSubmit={handleSubmit}>
            <label>
              Material name *
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. Reclaimed steel beams"
                required
              />
            </label>

            <label>
              Category *
              <select name="category" value={form.category} onChange={handleChange}>
                {categories.map((category) => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </label>

            <label>
              Quantity *
              <input
                name="quantity"
                type="number"
                min="0.01"
                step="any"
                value={form.quantity}
                onChange={handleChange}
                placeholder="e.g. 5"
                required
              />
            </label>

            <label>
              Unit *
              <select name="unit" value={form.unit} onChange={handleChange}>
                {units.map((unit) => (
                  <option key={unit} value={unit}>{unit}</option>
                ))}
              </select>
            </label>

            <label>
              Condition *
              <select name="condition" value={form.condition} onChange={handleChange}>
                <option>Reusable</option>
                <option>Good</option>
                <option>Needs Processing</option>
                <option>Damaged</option>
              </select>
            </label>

            <label>
              Location *
              <input
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder="City, State"
                required
              />
            </label>

            <label>
              Availability date
              <input
                name="availabilityDate"
                type="date"
                value={form.availabilityDate}
                onChange={handleChange}
              />
            </label>

            <label>
              Estimated value (INR) *
              <input
                name="estimatedValue"
                type="number"
                min="0"
                step="any"
                value={form.estimatedValue}
                onChange={handleChange}
                placeholder="e.g. 25000"
                required
              />
            </label>

            {error && <p className="form-error" role="alert">{error}</p>}

            <div className="form-actions">
              <button className="secondary-action" type="button" onClick={() => {
                setShowForm(false)
                setForm(emptyForm)
                setError('')
              }}>
                CANCEL
              </button>
              <button className="primary-action" type="submit">
                <Plus size={16} /> SAVE MATERIAL
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="registry-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">MATERIAL DATABASE</p>
            <h2>Registered resources</h2>
          </div>
          <span className="record-count">{filteredMaterials.length} RESULTS</span>
        </div>

        <div className="registry-toolbar">
          <div className="registry-search">
            <Search size={17} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search materials, IDs or locations..."
              aria-label="Search materials"
            />
          </div>

          <select
            className="registry-filter"
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            aria-label="Filter by category"
          >
            <option value="All">All categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </div>

        {filteredMaterials.length === 0 ? (
          <div className="empty-state">
            <Boxes size={28} />
            <h3>No matching materials</h3>
            <p>Try another search or register a new material.</p>
          </div>
        ) : (
          <div className="resource-table">
            <div className="table-header">
              <span>MATERIAL</span>
              <span>CATEGORY</span>
              <span>QUANTITY</span>
              <span>LOCATION</span>
              <span>STATUS</span>
              <span>ACTION</span>
            </div>

            {filteredMaterials.map((material) => (
              <div className="resource-row" key={material.id}>
                <div className="resource-name">
                  <span className="resource-symbol"><Boxes size={16} /></span>
                  <div>
                    <strong>{material.name}</strong>
                    <small>{material.id}</small>
                  </div>
                </div>
                <span>{material.category}</span>
                <span>{Number(material.quantity).toLocaleString('en-IN')} {material.unit}</span>
                <span>{material.location}</span>
                <span className="resource-status">
                  <span className="status-dot" />
                  {material.status}
                </span>
                <button
                  className="delete-action"
                  type="button"
                  onClick={() => handleDelete(material)}
                  aria-label={`Delete ${material.name}`}
                  title="Delete material"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="section-footer">
          <span>Data stored locally in this browser</span>
          <span className="footer-mark">RE:MATTER / REGISTRY</span>
        </div>
      </section>

      <footer className="app-footer">
        <span>RE:MATTER / MATERIAL INTELLIGENCE</span>
        <span>NOTHING WASTED. EVERYTHING REVALUED.</span>
      </footer>
    </div>
  )
}

export default MaterialRegistry
