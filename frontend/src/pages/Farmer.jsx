import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import api from '../services/api'

const Farmer = () => {
  const [stats, setStats] = useState({
    available_now: 0,
    nutrients_collected: 0,
    wallet_balance: 0,
    credits: 0
  })
  const [listings, setListings] = useState([])
  const [filteredListings, setFilteredListings] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')

  useEffect(() => {
    fetchData()
  }, [])

  useEffect(() => {
    filterListings()
  }, [searchTerm, selectedCategory, listings])

  const fetchData = async () => {
    try {
      const [statsRes, listingsRes] = await Promise.all([
        api.get('/dashboard/stats'),
        api.get('/waste?status=available')
      ])
      setStats(statsRes.data)
      setListings(listingsRes.data.listings)
      setFilteredListings(listingsRes.data.listings)
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const filterListings = () => {
    let filtered = listings

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(l => l.waste_type === selectedCategory)
    }

    if (searchTerm) {
      filtered = filtered.filter(l =>
        l.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        l.location.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    setFilteredListings(filtered)
  }

  const handleRequestMatch = async (wasteId) => {
    try {
      await api.post('/matches', { waste_listing_id: wasteId })
      alert('Match request sent!')
      fetchData()
    } catch (error) {
      alert(error.response?.data?.message || 'Error requesting match')
    }
  }

  const categories = ['all', 'organic', 'vegetable', 'fruit', 'coffee']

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
        <h1 className="text-4xl font-bold text-gray-900">Farmer Dashboard</h1>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            { label: 'Available Now', value: stats.available_now, color: 'blue' },
            { label: 'Nutrients Collected', value: `${stats.nutrients_collected.toFixed(1)} kg`, color: 'green' },
            { label: 'Wallet Balance', value: `$${stats.wallet_balance.toFixed(2)}`, color: 'yellow' },
            { label: 'Credits', value: stats.credits.toFixed(2), color: 'emerald' }
          ].map((kpi, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow"
            >
              <div className="text-sm text-gray-600 mb-2">{kpi.label}</div>
              <div className="text-3xl font-bold text-gray-900">{kpi.value}</div>
            </motion.div>
          ))}
        </div>

        {/* Search and Filter */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <input
                type="text"
                placeholder="Search by title or location..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-lg transition-colors ${
                    selectedCategory === cat
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Waste Listings */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Available Waste ({filteredListings.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredListings.map((listing, index) => (
              <motion.div
                key={listing.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ scale: 1.02 }}
                className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-all"
              >
                <h3 className="text-xl font-bold text-gray-900 mb-2">{listing.title}</h3>
                <p className="text-gray-600 text-sm mb-4">{listing.description}</p>
                
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Quantity:</span>
                    <span className="font-semibold">{listing.quantity_kg} kg</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Location:</span>
                    <span className="font-semibold text-sm">{listing.location}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Credits:</span>
                    <span className="font-semibold text-primary-600">
                      {listing.credits_offered}
                    </span>
                  </div>
                </div>

                <div className="border-t pt-4 mb-4">
                  <div className="text-sm text-gray-600 mb-2">Nutrient Breakdown:</div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="text-center p-2 bg-primary-50 rounded">
                      <div className="text-xs text-gray-600">N</div>
                      <div className="font-bold text-primary-600">{listing.nitrogen_percent}%</div>
                    </div>
                    <div className="text-center p-2 bg-primary-50 rounded">
                      <div className="text-xs text-gray-600">P</div>
                      <div className="font-bold text-primary-600">{listing.phosphorus_percent}%</div>
                    </div>
                    <div className="text-center p-2 bg-primary-50 rounded">
                      <div className="text-xs text-gray-600">K</div>
                      <div className="font-bold text-primary-600">{listing.potassium_percent}%</div>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => handleRequestMatch(listing.id)}
                  className="w-full bg-primary-600 text-white py-2 rounded-lg hover:bg-primary-700 transition-colors font-semibold"
                >
                  Request Match
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default Farmer

