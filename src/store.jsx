import { create } from 'zustand'

export const useSearchStore = create((set)=> ({
    query: null,
    groupsToView: [],
    setGroupsToView: (newGroupsToview) => {set({groupsToView: newGroupsToview})},
    setQuery: (newQuery) => set({query: newQuery})
    
}))
