import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import api from '../services/api'

const Generator = () => {
  const [stats, setStats] = useState({
    active_listings: 0,
    total_processed: 0,
    earnings: 0,
    carbon_credits: 0
  })
  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    waste_type: 'organic',
    quantity_kg: '',
    location: '',
    nitrogen_percent: 0,
    phosphorus_percent: 0,
    potassium_percent: 0,
    credits_offered: 0
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [statsRes, listingsRes] = await Promise.all([
        api.get('/dashboard/stats'),
        api.get('/waste')
      ])
      setStats(statsRes.data)
      setListings(listingsRes.data.listings)
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await api.post('/waste', formData)
      setShowForm(false)
      setFormData({
        title: '',
        description: '',
        waste_type: 'organic',
        quantity_kg: '',
        location: '',
        nitrogen_percent: 0,
        phosphorus_percent: 0,
        potassium_percent: 0,
        credits_offered: 0
      })
      fetchData()
    } catch (error) {
      console.error('Error creating listing:', error)
    }
  }

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="space-y-8"
      >
        <h1 className="text-4xl font-bold text-gray-900">Generator Dashboard</h1>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            { label: 'Active Listings', value: stats.active_listings, color: 'blue' },
            { label: 'Total Processed', value: stats.total_processed, color: 'green' },
            { label: 'Earnings', value: `$${stats.earnings.toFixed(2)}`, color: 'yellow' },
            { label: 'Carbon Credits', value: stats.carbon_credits.toFixed(2), color: 'emerald' }
          ].map((kpi, index) => (
            <motion.div
              key={index}
              variants={cardVariants}
              initial="hidden"
              animate="visible"
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow"
            >
              <div className="text-sm text-gray-600 mb-2">{kpi.label}</div>
              <div className="text-3xl font-bold text-gray-900">{kpi.value}</div>
            </motion.div>
          ))}
        </div>

        {/* Nutrient Estimator */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-primary-50 to-white rounded-xl shadow-md p-6"
        >
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Nutrient Estimator</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Waste Type
              </label>
              <select
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                onChange={(e) => {
                  const type = e.target.value
                  const nutrients = {
                    'vegetable': { n: 2.5, p: 0.5, k: 2.0 },
                    'fruit': { n: 1.5, p: 0.3, k: 1.8 },
                    'organic': { n: 2.0, p: 0.4, k: 1.5 },
                    'coffee': { n: 2.3, p: 0.3, k: 0.8 }
                  }
                  const nut = nutrients[type] || { n: 0, p: 0, k: 0 }
                  setFormData({
                    ...formData,
                    waste_type: type,
                    nitrogen_percent: nut.n,
                    phosphorus_percent: nut.p,
                    potassium_percent: nut.k
                  })
                }}
              >
                <option value="organic">Organic Waste</option>
                <option value="vegetable">Vegetable Scraps</option>
                <option value="fruit">Fruit Waste</option>
                <option value="coffee">Coffee Grounds</option>
              </select>
            </div>
            <div className="bg-white p-4 rounded-lg">
              <div className="text-sm text-gray-600">Nitrogen (N)</div>
              <div className="text-2xl font-bold text-primary-600">
                {formData.nitrogen_percent}%
              </div>
            </div>
            <div className="bg-white p-4 rounded-lg">
              <div className="text-sm text-gray-600">Phosphorus (P)</div>
              <div className="text-2xl font-bold text-primary-600">
                {formData.phosphorus_percent}%
              </div>
            </div>
            <div className="bg-white p-4 rounded-lg">
              <div className="text-sm text-gray-600">Potassium (K)</div>
              <div className="text-2xl font-bold text-primary-600">
                {formData.potassium_percent}%
              </div>
            </div>
          </div>
        </motion.div>

        {/* My Listings */}
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900">My Listings</h2>
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 transition-colors"
          >
            {showForm ? 'Cancel' : '+ New Listing'}
          </button>
        </div>

        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="bg-white rounded-xl shadow-md p-6"
          >
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Title
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Quantity (kg)
                  </label>
                  <input
                    type="number"
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                    value={formData.quantity_kg}
                    onChange={(e) => setFormData({ ...formData, quantity_kg: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Location
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Credits Offered
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                    value={formData.credits_offered}
                    onChange={(e) => setFormData({ ...formData, credits_offered: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  rows="3"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>
              <button
                type="submit"
                className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 transition-colors"
              >
                Create Listing
              </button>
            </form>
          </motion.div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {listings.map((listing, index) => (
            <motion.div
              key={listing.id}
              variants={cardVariants}
              initial="hidden"
              animate="visible"
              transition={{ delay: index * 0.05 }}
              className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow"
            >
              <h3 className="text-xl font-bold text-gray-900 mb-2">{listing.title}</h3>
              <p className="text-gray-600 text-sm mb-4">{listing.description}</p>
              <div className="space-y-2 mb-4">
                <div className="flex justify-between">
                  <span className="text-gray-600">Quantity:</span>
                  <span className="font-semibold">{listing.quantity_kg} kg</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Type:</span>
                  <span className="font-semibold capitalize">{listing.waste_type}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Status:</span>
                  <span className={`font-semibold capitalize ${
                    listing.status === 'available' ? 'text-green-600' :
                    listing.status === 'matched' ? 'text-yellow-600' : 'text-gray-600'
                  }`}>
                    {listing.status}
                  </span>
                </div>
              </div>
              <div className="border-t pt-4">
                <div className="text-sm text-gray-600 mb-2">Nutrients:</div>
                <div className="flex gap-4 text-sm">
                  <div>N: {listing.nitrogen_percent}%</div>
                  <div>P: {listing.phosphorus_percent}%</div>
                  <div>K: {listing.potassium_percent}%</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}

export default Generator

