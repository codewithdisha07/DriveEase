import { createContext, useContext, useState, useEffect } from 'react'
import api from '../utils/api'

const CityContext = createContext(null)

export function CityProvider({ children }) {
  const [cities, setCities] = useState([])
  const [selectedCity, setSelectedCity] = useState(null)

  useEffect(() => {
    api.get('/cities').then(res => {
      setCities(res.data.data || [])
    }).catch(() => {})
  }, [])

  return (
    <CityContext.Provider value={{ cities, selectedCity, setSelectedCity }}>
      {children}
    </CityContext.Provider>
  )
}

export const useCity = () => useContext(CityContext)
