import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import api from '../services/api'

const Matches = () => {
  const [matches, setMatches] = useState([])
  const [selectedMatch, setSelectedMatch] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchMatches()
  }, [])

  const fetchMatches = async () => {
    try {
      const response = await api.get('/matches')
      setMatches(response.data.matches)
    } catch (error) {
      console.error('Error fetching matches:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAction = async (matchId, action) => {
    try {
      await api.post(`/matches/${matchId}/action`, { action })
      fetchMatches()
      if (selectedMatch?.id === matchId) {
        const updated = matches.find(m => m.id === matchId)
        setSelectedMatch(updated)
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Error performing action')
    }
  }

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      accepted: 'bg-blue-100 text-blue-800',
      in_transit: 'bg-purple-100 text-purple-800',
      delivered: 'bg-indigo-100 text-indigo-800',
      completed: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800'
    }
    return colors[status] || 'bg-gray-100 text-gray-800'
  }

  const statusSteps = ['pending', 'accepted', 'in_transit', 'delivered', 'completed']
  const getStatusIndex = (status) => statusSteps.indexOf(status)

  const openRoute = (match) => {
    if (match.waste_listing?.latitude && match.waste_listing?.longitude) {
      const url = `https://www.google.com/maps/dir/?api=1&destination=${match.waste_listing.latitude},${match.waste_listing.longitude}`
      window.open(url, '_blank')
    } else {
      alert('Location coordinates not available')
    }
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
        <h1 className="text-4xl font-bold text-gray-900">Match Center</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Matches List */}
          <div className="lg:col-span-2 space-y-4">
            {matches.length === 0 ? (
              <div className="bg-white rounded-xl shadow-md p-8 text-center">
                <p className="text-gray-600">No matches found</p>
              </div>
            ) : (
              matches.map((match, index) => (
                <motion.div
                  key={match.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  onClick={() => setSelectedMatch(match)}
                  className={`bg-white rounded-xl shadow-md p-6 cursor-pointer hover:shadow-lg transition-all ${
                    selectedMatch?.id === match.id ? 'ring-2 ring-primary-500' : ''
                  }`}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">
                        {match.waste_listing?.title || 'Waste Listing'}
                      </h3>
                      <p className="text-sm text-gray-600 mt-1">
                        {match.waste_listing?.location}
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(match.status)}`}>
                      {match.status.replace('_', ' ').toUpperCase()}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Quantity:</span>
                      <span className="font-semibold ml-2">{match.waste_listing?.quantity_kg} kg</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Credits:</span>
                      <span className="font-semibold ml-2 text-primary-600">
                        {match.credits_transferred || match.waste_listing?.credits_offered || 0}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>

          {/* Match Details */}
          {selectedMatch && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white rounded-xl shadow-md p-6 space-y-6"
            >
              <h2 className="text-2xl font-bold text-gray-900">Match Details</h2>

              {/* Timeline */}
              <div>
                <div className="text-sm font-semibold text-gray-700 mb-4">Status Timeline</div>
                <div className="relative">
                  {statusSteps.map((step, index) => {
                    const currentIndex = getStatusIndex(selectedMatch.status)
                    const isActive = index <= currentIndex
                    const isCurrent = index === currentIndex

                    return (
                      <div key={step} className="flex items-center mb-4">
                        <div className="flex flex-col items-center mr-4">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm ${
                              isActive
                                ? 'bg-primary-600 text-white'
                                : 'bg-gray-200 text-gray-600'
                            }`}
                          >
                            {index + 1}
                          </div>
                          {index < statusSteps.length - 1 && (
                            <div
                              className={`w-0.5 h-12 ${
                                isActive ? 'bg-primary-600' : 'bg-gray-200'
                              }`}
                            />
                          )}
                        </div>
                        <div className="flex-1">
                          <div
                            className={`font-medium ${
                              isActive ? 'text-gray-900' : 'text-gray-500'
                            }`}
                          >
                            {step.replace('_', ' ').toUpperCase()}
                          </div>
                          {isCurrent && (
                            <div className="text-xs text-primary-600 mt-1">Current</div>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Generator Info */}
              <div className="bg-primary-50 rounded-lg p-4">
                <div className="text-sm font-semibold text-gray-700 mb-2">Generator</div>
                <div className="text-gray-900 font-medium">
                  {selectedMatch.generator?.username}
                </div>
                <div className="text-sm text-gray-600">
                  {selectedMatch.generator?.email}
                </div>
              </div>

              {/* Farmer Info */}
              <div className="bg-green-50 rounded-lg p-4">
                <div className="text-sm font-semibold text-gray-700 mb-2">Farmer</div>
                <div className="text-gray-900 font-medium">
                  {selectedMatch.farmer?.username}
                </div>
                <div className="text-sm text-gray-600">
                  {selectedMatch.farmer?.email}
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-2">
                {selectedMatch.status === 'pending' && (
                  <>
                    <button
                      onClick={() => handleAction(selectedMatch.id, 'accept')}
                      className="w-full bg-primary-600 text-white py-2 rounded-lg hover:bg-primary-700 transition-colors"
                    >
                      Accept Match
                    </button>
                    <button
                      onClick={() => handleAction(selectedMatch.id, 'reject')}
                      className="w-full bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 transition-colors"
                    >
                      Reject
                    </button>
                  </>
                )}
                {selectedMatch.status === 'accepted' && (
                  <button
                    onClick={() => handleAction(selectedMatch.id, 'transit')}
                    className="w-full bg-primary-600 text-white py-2 rounded-lg hover:bg-primary-700 transition-colors"
                  >
                    Mark as In Transit
                  </button>
                )}
                {selectedMatch.status === 'in_transit' && (
                  <button
                    onClick={() => handleAction(selectedMatch.id, 'deliver')}
                    className="w-full bg-primary-600 text-white py-2 rounded-lg hover:bg-primary-700 transition-colors"
                  >
                    Mark as Delivered
                  </button>
                )}
                {selectedMatch.status === 'delivered' && (
                  <button
                    onClick={() => handleAction(selectedMatch.id, 'complete')}
                    className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition-colors"
                  >
                    Complete Match
                  </button>
                )}
                <button
                  onClick={() => openRoute(selectedMatch)}
                  className="w-full bg-gray-600 text-white py-2 rounded-lg hover:bg-gray-700 transition-colors"
                >
                  View Route
                </button>
              </div>

              {/* Progress Bar */}
              <div>
                <div className="text-sm font-semibold text-gray-700 mb-2">Progress</div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{
                      width: `${((getStatusIndex(selectedMatch.status) + 1) / statusSteps.length) * 100}%`
                    }}
                    className="bg-primary-600 h-2 rounded-full"
                  />
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  )
}

export default Matches

