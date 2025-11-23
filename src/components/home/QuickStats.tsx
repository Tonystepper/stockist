import { 
  ShoppingBagIcon, 
  CurrencyDollarIcon, 
  ClipboardDocumentListIcon,
  TruckIcon
} from '@heroicons/react/24/outline'

const stats = [
  {
    name: 'Total Orders',
    value: '156',
    change: '+12%',
    changeType: 'increase',
    icon: ClipboardDocumentListIcon,
  },
  {
    name: 'This Month Spent',
    value: 'KES 3,195,400',
    change: '+8%',
    changeType: 'increase',
    icon: CurrencyDollarIcon,
  },
  {
    name: 'Items in Cart',
    value: '8',
    change: '+3',
    changeType: 'increase',
    icon: ShoppingBagIcon,
  },
]

export function QuickStats() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {stats.map((stat) => (
        <div key={stat.name} className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 font-medium">{stat.name}</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
              <div className="flex items-center mt-2">
                <span className={`text-sm font-medium ${
                  stat.changeType === 'increase' ? 'text-green-600' : 'text-red-600'
                }`}>
                  {stat.change}
                </span>
                <span className="text-sm text-gray-500 ml-1">from last month</span>
              </div>
            </div>
            <div className={`p-3 rounded-lg ${
              stat.changeType === 'increase' ? 'bg-green-100' : 'bg-red-100'
            }`}>
              <stat.icon className={`h-6 w-6 ${
                stat.changeType === 'increase' ? 'text-green-600' : 'text-red-600'
              }`} />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

