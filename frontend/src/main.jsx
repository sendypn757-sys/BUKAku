import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import './index.css'
import { books } from './data'
import { api } from './api'
// data contoh dipakai jika backend mati
try { books.splice(0, books.length, ...(await api('/books'))) } catch (e) { console.warn(e) }
createRoot(document.getElementById('root')).render(<BrowserRouter><App /></BrowserRouter>)
