import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import api from '../services/api'

const Credits = () => {
  const [balance, setBalance] = useState({
    balance: 0,
    earned: 0,
    spent: 0,
    carbon_credits: 0
  })
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [balanceRes, transactionsRes] = await Promise.all([
        api.get('/credits/balance'),
        api.get('/credits/transactions')
      ])
      setBalance(balanceRes.data)
      setTransactions(transactionsRes.data.transactions)
    } catch (error) {
      console.error('Error fetching credits:', error)
    } finally {
      setLoading(false)
    }
  }

  const achievements = [
    { name: 'First Match', description: 'Complete your first waste match', earned: true },
    { name: 'Eco Warrior', description: 'Process 100kg of waste', earned: balance.earned > 50 },
    { name: 'Carbon Hero', description: 'Earn 50 carbon credits', earned: balance.carbon_credits >= 50 },
    { name: 'Top Contributor', description: 'Process 500kg of waste', earned: balance.earned > 200 }
  ]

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
        <h1 className="text-4xl font-bold text-gray-900">Credits Wallet</h1>

        {/* Balance Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl shadow-lg p-8 text-white"
          >
            <div className="text-sm opacity-90 mb-2">Total Balance</div>
            <div className="text-5xl font-bold mb-4">${balance.balance.toFixed(2)}</div>
            <div className="flex justify-between text-sm opacity-90">
              <div>Earned: ${balance.earned.toFixed(2)}</div>
              <div>Spent: ${balance.spent.toFixed(2)}</div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="bg-gradient-to-br from-emerald-500 to-emerald-700 rounded-xl shadow-lg p-8 text-white"
          >
            <div className="text-sm opacity-90 mb-2">Carbon Credits</div>
            <div className="text-5xl font-bold mb-4">{balance.carbon_credits.toFixed(2)}</div>
            <div className="text-sm opacity-90">
              Environmental impact credits earned
            </div>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Transactions */}
          <div className="lg:col-span-2">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Recent Transactions</h2>
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
              <div className="divide-y divide-gray-200">
                {transactions.length === 0 ? (
                  <div className="p-8 text-center text-gray-600">
                    No transactions yet
                  </div>
                ) : (
                  transactions.map((transaction, index) => (
                    <motion.div
                      key={transaction.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="p-4 hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="font-semibold text-gray-900">
                            {transaction.description || 'Transaction'}
                          </div>
                          <div className="text-sm text-gray-600 mt-1">
                            {new Date(transaction.created_at).toLocaleDateString()}
                          </div>
                        </div>
                        <div className={`font-bold ${
                          transaction.credit_type === 'earned' || transaction.credit_type === 'carbon'
                            ? 'text-green-600'
                            : 'text-red-600'
                        }`}>
                          {transaction.credit_type === 'earned' || transaction.credit_type === 'carbon' ? '+' : '-'}
                          ${transaction.amount.toFixed(2)}
                        </div>
                      </div>
                      <div className="mt-2">
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          transaction.credit_type === 'earned'
                            ? 'bg-green-100 text-green-800'
                            : transaction.credit_type === 'carbon'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {transaction.credit_type.toUpperCase()}
                        </span>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Achievements */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Achievements</h2>
            <div className="space-y-4">
              {achievements.map((achievement, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`bg-white rounded-xl shadow-md p-4 ${
                    achievement.earned ? 'ring-2 ring-primary-500' : 'opacity-60'
                  }`}
                >
                  <div className="flex items-start">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center mr-3 ${
                      achievement.earned
                        ? 'bg-primary-100 text-primary-600'
                        : 'bg-gray-100 text-gray-400'
                    }`}>
                      {achievement.earned ? '✓' : '○'}
                    </div>
                    <div className="flex-1">
                      <div className={`font-semibold ${
                        achievement.earned ? 'text-gray-900' : 'text-gray-500'
                      }`}>
                        {achievement.name}
                      </div>
                      <div className="text-sm text-gray-600 mt-1">
                        {achievement.description}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default Credits

