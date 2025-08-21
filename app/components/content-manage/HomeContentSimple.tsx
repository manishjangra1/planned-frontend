'use client'

import React, { useEffect, useState } from 'react'
import appServiceInstance from '@/app/services/AppServices'
import { toast } from 'sonner'

const HomeContentSimple = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    section1: {
      subHeading: '',
      heading: '',
      description: '',
      btnText: '',
      bgImg: '',
    },
  })

  const getContentData = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await appServiceInstance.getContentDataBySlug('home-page')
      if (response.status === 200) {
        const fetchedContent = response.data?.data?.page?.content || {}
        if (fetchedContent.section1) {
          setFormData(prev => ({
            ...prev,
            section1: { ...prev.section1, ...(fetchedContent.section1 || {}) }
          }))
        }
      }
    } catch (err: any) {
      console.error('Error fetching content:', err)
      setError(err.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    getContentData()
  }, [])

  const handleSubmit = async () => {
    const payload = {
      title: 'homepage',
      slug: 'home-page',
      content: formData,
      pageType: 'homepage',
    }
    try {
      setLoading(true)
      const response = await appServiceInstance.updateContentAdmin('dummy-id', payload)
      if (response.status === 200) {
        toast.success('Content updated successfully!')
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to update content')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Home Content Management (Simple Version)</h2>
      
      {loading && <div className="text-blue-600">Loading...</div>}
      {error && <div className="text-red-500">{error}</div>}
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">SubHeading</label>
          <input
            type="text"
            value={formData.section1.subHeading}
            onChange={(e) => setFormData(prev => ({
              ...prev,
              section1: { ...prev.section1, subHeading: e.target.value }
            }))}
            className="w-full p-2 border rounded"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">Heading</label>
          <input
            type="text"
            value={formData.section1.heading}
            onChange={(e) => setFormData(prev => ({
              ...prev,
              section1: { ...prev.section1, heading: e.target.value }
            }))}
            className="w-full p-2 border rounded"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-1">Description</label>
          <textarea
            value={formData.section1.description}
            onChange={(e) => setFormData(prev => ({
              ...prev,
              section1: { ...prev.section1, description: e.target.value }
            }))}
            className="w-full p-2 border rounded"
            rows={3}
          />
        </div>
        
        <button 
          onClick={handleSubmit}
          disabled={loading}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </div>
  )
}

export default HomeContentSimple