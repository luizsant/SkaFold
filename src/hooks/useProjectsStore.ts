import { useCallback, useEffect, useState } from 'react'
import { createEmptyProject, createKanbanExampleProject, createSaasCrmPreset, slugify } from '../data/presets'
import { DocKey, DocStatus, SkaFoldProject, ThemeMode } from '../types/project'

const STORAGE_KEY = 'skafold.projects.v1'
const ACTIVE_KEY = 'skafold.activeProjectId.v1'
const THEME_KEY = 'skafold.theme.v1'

function loadInitialProjects(): SkaFoldProject[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as SkaFoldProject[]
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed
      }
    }
  } catch {
    // Fallback below
  }
  return [createEmptyProject('meu-projeto'), createKanbanExampleProject()]
}

export function useProjectsStore() {
  const [projects, setProjects] = useState<SkaFoldProject[]>(loadInitialProjects)
  const [activeProjectId, setActiveProjectId] = useState<string>(() => {
    const saved = localStorage.getItem(ACTIVE_KEY)
    const initial = loadInitialProjects()
    if (saved && initial.some((p) => p.id === saved)) return saved
    return initial[0].id
  })
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem(THEME_KEY) as ThemeMode | null
    return saved === 'dark' || saved === 'light' || saved === 'auto' ? saved : 'auto'
  })

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(projects))
  }, [projects])

  useEffect(() => {
    localStorage.setItem(ACTIVE_KEY, activeProjectId)
  }, [activeProjectId])

  useEffect(() => {
    localStorage.setItem(THEME_KEY, themeMode)
    const root = document.documentElement
    const apply = () => {
      if (themeMode === 'auto') {
        const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches
        root.setAttribute('data-theme', prefersLight ? 'light' : 'dark')
      } else {
        root.setAttribute('data-theme', themeMode)
      }
    }
    apply()
    if (themeMode === 'auto') {
      const mq = window.matchMedia('(prefers-color-scheme: light)')
      mq.addEventListener('change', apply)
      return () => mq.removeEventListener('change', apply)
    }
  }, [themeMode])

  const activeProject = projects.find((p) => p.id === activeProjectId) ?? projects[0]

  const updateProject = useCallback(
    (updater: (prev: SkaFoldProject) => SkaFoldProject) => {
      setProjects((prevList) =>
        prevList.map((proj) => {
          if (proj.id !== activeProject.id) return proj
          const next = updater(proj)
          return {
            ...next,
            slug: slugify(next.name),
            updatedAt: new Date().toISOString(),
          }
        })
      )
    },
    [activeProject.id]
  )

  const setDocStatus = useCallback(
    (docKey: DocKey, status: DocStatus) => {
      updateProject((prev) => {
        const prevDoc = prev.docsMeta[docKey]
        const nextVersion =
          status === 'aprovado' && prevDoc.version.startsWith('0.')
            ? '1.0'
            : prevDoc.version
        return {
          ...prev,
          docsMeta: {
            ...prev.docsMeta,
            [docKey]: {
              status,
              version: nextVersion,
              updatedAt: new Date().toISOString(),
            },
          },
        }
      })
    },
    [updateProject]
  )

  const createNewProject = useCallback((name: string) => {
    const fresh = createEmptyProject(name.trim() || 'novo-projeto')
    setProjects((prev) => [fresh, ...prev])
    setActiveProjectId(fresh.id)
    return fresh
  }, [])

  const loadPreset = useCallback((preset: 'kanban' | 'crm') => {
    const created = preset === 'kanban' ? createKanbanExampleProject() : createSaasCrmPreset()
    setProjects((prev) => [created, ...prev])
    setActiveProjectId(created.id)
    return created
  }, [])

  const importProjectJson = useCallback((rawJson: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(rawJson) as SkaFoldProject
      if (!parsed || !parsed.name || !parsed.brd || !parsed.prd || !parsed.trd) {
        return { ok: false, error: 'Arquivo JSON inválido ou incompleto para o formato SkaFold.' }
      }
      const imported: SkaFoldProject = {
        ...parsed,
        id: `proj-${Math.random().toString(36).slice(2, 9)}`,
        updatedAt: new Date().toISOString(),
      }
      setProjects((prev) => [imported, ...prev])
      setActiveProjectId(imported.id)
      return { ok: true }
    } catch {
      return { ok: false, error: 'Não foi possível ler o JSON. Verifique o arquivo selecionado.' }
    }
  }, [])

  const deleteProject = useCallback(
    (id: string) => {
      setProjects((prev) => {
        const remaining = prev.filter((p) => p.id !== id)
        if (remaining.length === 0) {
          const fallback = createEmptyProject('meu-projeto')
          setActiveProjectId(fallback.id)
          return [fallback]
        }
        if (activeProjectId === id) {
          setActiveProjectId(remaining[0].id)
        }
        return remaining
      })
    },
    [activeProjectId]
  )

  const cycleTheme = useCallback(() => {
    setThemeMode((prev) => (prev === 'auto' ? 'dark' : prev === 'dark' ? 'light' : 'auto'))
  }, [])

  return {
    projects,
    activeProject,
    activeProjectId,
    setActiveProjectId,
    updateProject,
    setDocStatus,
    createNewProject,
    loadPreset,
    importProjectJson,
    deleteProject,
    themeMode,
    cycleTheme,
  }
}
