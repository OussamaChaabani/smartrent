import { api } from '../lib/api'

export const getProfile = async () => (await api.get('/profile')).profile

export const saveProfile = async (changes) => (await api.patch('/profile', changes)).profile
