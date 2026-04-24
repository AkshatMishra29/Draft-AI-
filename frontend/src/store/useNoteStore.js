import { create } from 'zustand'

const useNoteStore = create((set) => ({
  user: JSON.parse(localStorage.getItem('user')) || null,
  notes: [],
  categories: [],
  activeCategory: null,
  searchQuery: '',

  setNotes: (notes) => set({ notes }),
  setUser: (user) => {
    if (user) {
      localStorage.setItem('user', JSON.stringify(user))
    } else {
      localStorage.removeItem('user')
    }
    set({ user })
  },
  setCategories: (categories) => set({ categories }),
  setActiveCategory: (id) => set({ activeCategory: id }),
  setSearchQuery: (q) => set({ searchQuery: q }),

  addNote: (note) =>
    set((s) => ({ notes: [note, ...s.notes] })),

  updateNoteInStore: (updated) =>
    set((s) => ({
      notes: s.notes.map((n) => (n.id === updated.id ? updated : n)),
    })),

  removeNote: (id) =>
    set((s) => ({ notes: s.notes.filter((n) => n.id !== id) })),

  addCategory: (cat) =>
    set((s) => ({ categories: [...s.categories, cat] })),

  removeCategory: (id) =>
    set((s) => ({ categories: s.categories.filter((c) => c.id !== id) })),
}))

export default useNoteStore
