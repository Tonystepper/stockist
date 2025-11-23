'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'

interface Region {
  id: string
  name: string
  description?: string
  isActive: boolean
}

interface SalesRep {
  id: string
  firstName: string
  lastName: string
  fullName: string
  email: string
  regionId: string
  regionName: string
  isActive: boolean
}

interface RegistrationData {
  companyName: string
  businessRegistrationCertificate: File | null
  firstName: string
  lastName: string
  nationalIdFront: File | null
  nationalIdBack: File | null
  email: string
  phone: string
  password: string
  confirmPassword: string
  address: {
    street: string
    city: string
    county: string
    country: string
  }
  regionId: string
  salesRepId: string
  howDidYouHear: string
}

// African countries list
const AFRICAN_COUNTRIES = [
  'Algeria', 'Angola', 'Benin', 'Botswana', 'Burkina Faso', 'Burundi', 'Cabo Verde', 'Cameroon',
  'Central African Republic', 'Chad', 'Comoros', 'Congo (Brazzaville)', 'Congo (Kinshasa)', 'Cote d\'Ivoire',
  'Djibouti', 'Egypt', 'Equatorial Guinea', 'Eritrea', 'Eswatini', 'Ethiopia', 'Gabon', 'Gambia',
  'Ghana', 'Guinea', 'Guinea-Bissau', 'Kenya', 'Lesotho', 'Liberia', 'Libya', 'Madagascar',
  'Malawi', 'Mali', 'Mauritania', 'Mauritius', 'Morocco', 'Mozambique', 'Namibia', 'Niger',
  'Nigeria', 'Rwanda', 'Sao Tome and Principe', 'Senegal', 'Seychelles', 'Sierra Leone', 'Somalia',
  'South Africa', 'South Sudan', 'Sudan', 'Tanzania', 'Togo', 'Tunisia', 'Uganda', 'Zambia', 'Zimbabwe'
].sort()

export default function RegisterPage() {
  const router = useRouter()
  const { login } = useAuth()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string>('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [formData, setFormData] = useState<RegistrationData>({
    companyName: '',
    businessRegistrationCertificate: null,
    firstName: '',
    lastName: '',
    nationalIdFront: null,
    nationalIdBack: null,
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    address: {
      street: '',
      city: '',
      county: '',
      country: ''
    },
    regionId: '',
    salesRepId: '',
    howDidYouHear: 'google-search'
  })

  const [regions, setRegions] = useState<Region[]>([])
  const [salesReps, setSalesReps] = useState<SalesRep[]>([])
  const [loadingRegions, setLoadingRegions] = useState(true)
  const [loadingSalesReps, setLoadingSalesReps] = useState(false)

  // Fetch regions on component mount
  useEffect(() => {
    const fetchRegions = async () => {
      try {
        const response = await fetch('/api/admin/regions?active=true')
        if (response.ok) {
          const regionsData = await response.json()
          setRegions(regionsData)
        }
      } catch (error) {
        console.error('Failed to fetch regions:', error)
      } finally {
        setLoadingRegions(false)
      }
    }

    fetchRegions()
  }, [])

  // Fetch sales reps when region changes (for sales rep option)
  useEffect(() => {
    const fetchSalesReps = async () => {
      if (!formData.regionId) {
        setSalesReps([])
        return
      }

      setLoadingSalesReps(true)
      try {
        const response = await fetch(`/api/admin/sales/reps?status=active`)
        if (response.ok) {
          const allReps = await response.json()
          // API returns regionId in camelCase, filter by selected region
          const regionReps = allReps.filter((rep: any) => rep.regionId === formData.regionId)
          setSalesReps(regionReps)
        } else {
          console.error('Failed to fetch sales reps:', response.status)
          setSalesReps([])
        }
      } catch (error) {
        console.error('Failed to fetch sales reps:', error)
        setSalesReps([])
      } finally {
        setLoadingSalesReps(false)
      }
    }

    fetchSalesReps()
  }, [formData.regionId])

  const handleInputChange = (field: string, value: string) => {
    if (field.startsWith('address.')) {
      const addressField = field.split('.')[1]
      setFormData(prev => ({
        ...prev,
        address: {
          ...prev.address,
          [addressField]: value
        }
      }))
    } else if (field === 'regionId') {
      setFormData(prev => ({
        ...prev,
        regionId: value,
        salesRepId: '' // Reset sales rep when region changes
      }))
    } else if (field === 'howDidYouHear') {
      setFormData(prev => ({
        ...prev,
        howDidYouHear: value,
        salesRepId: value === 'sales-rep' ? '' : '' // Reset sales rep ID when changing option
      }))
    } else if (field === 'salesRepId') {
      setFormData(prev => ({
        ...prev,
        salesRepId: value
      }))
    } else {
      setFormData(prev => ({
        ...prev,
        [field]: value
      }))
    }
  }

  const handleFileChange = (field: string, file: File | null) => {
    setFormData(prev => ({
      ...prev,
      [field]: file
    }))
  }

  const validateForm = (): boolean => {
    if (!formData.companyName.trim()) {
      setError('Company name is required')
      return false
    }
    if (!formData.firstName.trim()) {
      setError('First name is required')
      return false
    }
    if (!formData.lastName.trim()) {
      setError('Last name is required')
      return false
    }
    if (!formData.email.trim()) {
      setError('Email is required')
      return false
    }
    if (!/\S+@\S+\.\S+/.test(formData.email)) {
      setError('Please enter a valid email address')
      return false
    }
    if (!formData.password) {
      setError('Password is required')
      return false
    }
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long')
      return false
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match')
      return false
    }
    if (!formData.regionId) {
      setError('Please select a region')
      return false
    }
    if (!formData.address.country) {
      setError('Please select your country')
      return false
    }
    if (formData.howDidYouHear === 'sales-rep' && !formData.salesRepId) {
      setError('Please select a sales representative')
      return false
    }
    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!validateForm()) return

    setLoading(true)

    try {
      // Prepare registration data
      const registrationData = {
        companyName: formData.companyName,
        phoneNumber: formData.phone,
        businessRegistrationCertificate: formData.businessRegistrationCertificate ? {
          name: formData.businessRegistrationCertificate.name,
          size: formData.businessRegistrationCertificate.size,
          type: formData.businessRegistrationCertificate.type
        } : null,
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        nationalIdFront: formData.nationalIdFront ? {
          name: formData.nationalIdFront.name,
          size: formData.nationalIdFront.size,
          type: formData.nationalIdFront.type
        } : null,
        nationalIdBack: formData.nationalIdBack ? {
          name: formData.nationalIdBack.name,
          size: formData.nationalIdBack.size,
          type: formData.nationalIdBack.type
        } : null,
        location: formData.address.street,
        city: formData.address.city,
        county: formData.address.county,
        country: formData.address.country,
        password: formData.password,
        regionId: formData.regionId || null,
        salesRepId: formData.salesRepId || null,
        howDidYouHear: formData.howDidYouHear
      }

      // Submit registration to API
      const response = await fetch('/api/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(registrationData),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Registration failed')
      }

      // Show success message
      setError('')
      alert('Registration submitted successfully! Your account is pending admin approval. You will receive an email notification once your account is approved.')
      
      // Redirect to login page
      router.push('/login')
      
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="text-center">
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
            Create Distributor Account
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Join our wholesale distribution network
          </p>
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-2xl">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-md p-4">
                <p className="text-sm text-red-800">{error}</p>
              </div>
            )}

            {/* Company Information */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Company Information</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="companyName" className="block text-sm font-medium text-gray-700">
                    Company Name *
                  </label>
                  <input
                    id="companyName"
                    type="text"
                    required
                    value={formData.companyName}
                    onChange={(e) => handleInputChange('companyName', e.target.value)}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Your Company Name"
                  />
                </div>



                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                    Phone Number
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="+254 712 345 678"
                  />
                </div>

                <div>
                  <label htmlFor="regionId" className="block text-sm font-medium text-gray-700">
                    Select Your Region *
                  </label>
                  <select
                    id="regionId"
                    required
                    value={formData.regionId}
                    onChange={(e) => handleInputChange('regionId', e.target.value)}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-black"
                    disabled={loadingRegions}
                  >
                    <option value="">
                      {loadingRegions ? 'Loading regions...' : 'Select a region'}
                    </option>
                    {regions.map((region) => (
                      <option key={region.id} value={region.id} className="text-black">
                        {region.name}
                      </option>
                    ))}
                  </select>
                  {regions.length === 0 && !loadingRegions && (
                    <p className="mt-1 text-xs text-red-500">No regions available</p>
                  )}
                </div>

                <div>
                  <label htmlFor="businessRegistrationCertificate" className="block text-sm font-medium text-gray-700">
                    Upload Business Registration Certificate *
                  </label>
                  <input
                    id="businessRegistrationCertificate"
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => handleFileChange('businessRegistrationCertificate', e.target.files?.[0] || null)}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                  <p className="mt-1 text-xs text-gray-500">Accepted formats: PDF, JPG, PNG (Max 5MB)</p>
                </div>
              </div>
            </div>

            {/* Contact Information */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Contact Information</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="firstName" className="block text-sm font-medium text-gray-700">
                    First Name *
                  </label>
                  <input
                    id="firstName"
                    type="text"
                    required
                    value={formData.firstName}
                    onChange={(e) => handleInputChange('firstName', e.target.value)}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Your First Name"
                  />
                </div>

                <div>
                  <label htmlFor="lastName" className="block text-sm font-medium text-gray-700">
                    Last Name *
                  </label>
                  <input
                    id="lastName"
                    type="text"
                    required
                    value={formData.lastName}
                    onChange={(e) => handleInputChange('lastName', e.target.value)}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Your Last Name"
                  />
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                    Email Address *
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="your.email@company.com"
                  />
                </div>
              </div>
            </div>

            {/* National ID Upload */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="text-lg font-medium text-gray-900 mb-4">National ID Verification</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="nationalIdFront" className="block text-sm font-medium text-gray-700">
                    National ID (Front) *
                  </label>
                  <input
                    id="nationalIdFront"
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => handleFileChange('nationalIdFront', e.target.files?.[0] || null)}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                  <p className="mt-1 text-xs text-gray-500">Upload front side of your National ID</p>
                </div>

                <div>
                  <label htmlFor="nationalIdBack" className="block text-sm font-medium text-gray-700">
                    National ID (Back) *
                  </label>
                  <input
                    id="nationalIdBack"
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => handleFileChange('nationalIdBack', e.target.files?.[0] || null)}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                  <p className="mt-1 text-xs text-gray-500">Upload back side of your National ID</p>
                </div>
              </div>
            </div>

            {/* Address Information */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Business Address</h3>
              
              <div className="space-y-4">
                <div>
                  <label htmlFor="street" className="block text-sm font-medium text-gray-700">
                    Location / Town
                  </label>
                  <input
                    id="street"
                    type="text"
                    value={formData.address.street}
                    onChange={(e) => handleInputChange('address.street', e.target.value)}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Location or Town"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="city" className="block text-sm font-medium text-gray-700">
                      City
                    </label>
                    <input
                      id="city"
                      type="text"
                      value={formData.address.city}
                      onChange={(e) => handleInputChange('address.city', e.target.value)}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      placeholder="City"
                    />
                  </div>

                  <div>
                    <label htmlFor="county" className="block text-sm font-medium text-gray-700">
                      County
                    </label>
                    <input
                      id="county"
                      type="text"
                      value={formData.address.county}
                      onChange={(e) => handleInputChange('address.county', e.target.value)}
                      className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      placeholder="County"
                    />
                  </div>
                </div>

                {/* Country Selection */}
                <div>
                  <label htmlFor="country" className="block text-sm font-medium text-gray-700">
                    Country *
                  </label>
                  <select
                    id="country"
                    required
                    value={formData.address.country}
                    onChange={(e) => handleInputChange('address.country', e.target.value)}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white"
                  >
                    <option value="">Select a country</option>
                    {AFRICAN_COUNTRIES.map((country) => (
                      <option key={country} value={country}>
                        {country}
                      </option>
                    ))}
                  </select>
                  <p className="mt-1 text-xs text-gray-500">Select your country from the list of African nations</p>
                </div>
              </div>
            </div>

            {/* How Did You Hear About Us Section */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="text-lg font-medium text-gray-900 mb-4">How did you hear about us?</h3>
              
              <div className="space-y-4">
                {/* How did you hear about us options */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Please select how you found our platform *
                  </label>
                  <div className="space-y-2">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="howDidYouHear"
                        value="google-search"
                        checked={formData.howDidYouHear === 'google-search'}
                        onChange={(e) => handleInputChange('howDidYouHear', e.target.value)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                      />
                      <span className="ml-2 text-sm text-gray-900">Google Search</span>
                    </label>
                    
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="howDidYouHear"
                        value="friend"
                        checked={formData.howDidYouHear === 'friend'}
                        onChange={(e) => handleInputChange('howDidYouHear', e.target.value)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                      />
                      <span className="ml-2 text-sm text-gray-900">A friend</span>
                    </label>
                    
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="howDidYouHear"
                        value="sales-rep"
                        checked={formData.howDidYouHear === 'sales-rep'}
                        onChange={(e) => handleInputChange('howDidYouHear', e.target.value)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                      />
                      <span className="ml-2 text-sm text-gray-900">Our sales representative</span>
                    </label>
                  </div>
                </div>

                {/* Sales Representative Selection - Only show when sales rep is selected */}
                {formData.howDidYouHear === 'sales-rep' && (
                  <div className="pt-4 border-t border-gray-200">
                    <div>
                      <label htmlFor="salesRepId" className="block text-sm font-medium text-gray-700">
                        Select Sales Representative *
                      </label>
                      <select
                        id="salesRepId"
                        required
                        value={formData.salesRepId}
                        onChange={(e) => handleInputChange('salesRepId', e.target.value)}
                        className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-black"
                        disabled={loadingSalesReps || !formData.regionId}
                      >
                        <option value="">
                          {!formData.regionId 
                            ? 'Please select a region from Company Information section first'
                            : (loadingSalesReps 
                                ? 'Loading sales representatives...' 
                                : 'Select sales representative'
                              )
                          }
                        </option>
                        {salesReps.map((rep) => (
                          <option key={rep.id} value={rep.id} className="text-black">
                            {rep.fullName}
                          </option>
                        ))}
                      </select>
                      <p className="mt-1 text-xs text-gray-500">
                        Select the sales representative who influenced your decision to join
                      </p>
                    </div>
                  </div>
                )}

                {/* Display current selection */}
                <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
                  <p className="text-sm text-blue-800">
                    <strong>Reference:</strong> 
                    {formData.howDidYouHear === 'google-search' && ' Google Search'}
                    {formData.howDidYouHear === 'friend' && ' A friend'}
                    {formData.howDidYouHear === 'sales-rep' && formData.salesRepId && (
                      ` Sales Representative: ${salesReps.find(rep => rep.id === formData.salesRepId)?.fullName || ''}`
                    )}
                    {formData.howDidYouHear === 'sales-rep' && !formData.salesRepId && ' Our sales representative (please select one)'}
                  </p>
                </div>
              </div>
            </div>

            {/* Password Information */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Account Security</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                    Password *
                  </label>
                  <div className="mt-1 relative">
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={formData.password}
                      onChange={(e) => handleInputChange('password', e.target.value)}
                      className="block w-full border border-gray-300 rounded-md px-3 py-2 pr-10 text-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Choose a secure password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? '🙈' : '👁️'}
                    </button>
                  </div>
                  <p className="mt-1 text-xs text-gray-500">Minimum 6 characters</p>
                </div>

                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                    Confirm Password *
                  </label>
                  <div className="mt-1 relative">
                    <input
                      id="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      required
                      value={formData.confirmPassword}
                      onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                      className="block w-full border border-gray-300 rounded-md px-3 py-2 pr-10 text-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Confirm your password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                    >
                      {showConfirmPassword ? '🙈' : '👁️'}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="flex items-center">
                    <div className="animate-spin -ml-1 mr-3 h-5 w-5 border-2 border-white border-t-transparent rounded-full"></div>
                    Creating Account...
                  </div>
                ) : (
                  'Create Distributor Account'
                )}
              </button>
            </div>

            {/* Login Link */}
            <div className="text-center">
              <p className="text-sm text-gray-600">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => router.push('/login')}
                  className="font-medium text-blue-600 hover:text-blue-500 focus:outline-none focus:underline transition ease-in-out duration-150"
                >
                  Sign in here
                </button>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}