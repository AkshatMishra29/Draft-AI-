import axios from 'axios'

const API = axios.create({
  baseURL: '/api',
  timeout: 60000,  // 60s — AI calls can be slow
})

// ── Notes ──────────────────────────────────
export const fetchNotes = (userId = 'default_user', categoryId) => {
  const params = { user_id: userId }
  if (categoryId) params.category_id = categoryId
  return API.get('/notes', { params }).then(r => r.data)
}

export const fetchNote = (id) =>
  API.get(`/notes/${id}`).then(r => r.data)

export const createNote = (data) =>
  API.post('/notes', data).then(r => r.data)

export const updateNote = (id, data) =>
  API.put(`/notes/${id}`, data).then(r => r.data)

export const deleteNote = (id) =>
  API.delete(`/notes/${id}`).then(r => r.data)

export const searchNotes = (q, userId = 'default_user') =>
  API.get('/notes/search/query', { params: { q, user_id: userId } }).then(r => r.data)

// ── Categories ─────────────────────────────
export const fetchCategories = (userId = 'default_user') =>
  API.get('/categories', { params: { user_id: userId } }).then(r => r.data)

export const createCategory = (data) =>
  API.post('/categories', data).then(r => r.data)

export const deleteCategory = (id) =>
  API.delete(`/categories/${id}`).then(r => r.data)

// ── AI / Editor ────────────────────────────
export const formatContent = (rawText) =>
  API.post('/editor/live', { raw_text: rawText }).then(r => r.data)

export const processNote = (rawText, noteId) =>
  API.post('/ai/process', { raw_text: rawText, note_id: noteId || null }).then(r => r.data)

// ── Export ──────────────────────────────────
export const exportNote = async (noteId, format) => {
  const res = await API.get(`/notes/${noteId}/export/${format}`, {
    responseType: 'blob',
  })
  return res.data
}

// ── RAG Chat ────────────────────────────────
export const ragChat = (question, userId = 'default_user', history = []) =>
  API.post('/rag/chat', { question, user_id: userId, history }).then(r => r.data)
