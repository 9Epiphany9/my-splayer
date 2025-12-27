import axios from 'axios'

// Create an axios instance
const request = axios.create({
  baseURL: '/api',
  timeout: 10000, // 10s
})

// Add a request interceptor
request.interceptors.request.use(
  (config) => {
    return config
  },
  (error) => {
    return Promise.reject(error)
  },
)

request.interceptors.response.use(
  (response) => {
    return response.data
  },
  (error) => {
    console.log('请求出错', error)
    return Promise.reject(error)
  },
)

export default request
