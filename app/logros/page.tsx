"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { AppSidebar } from "@/components/app-sidebar"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { 
  Trophy, 
  Star, 
  Zap, 
  Target, 
  CheckCircle2, 
  Lock,
  Award
} from "lucide-react"
import { cn } from "@/lib/utils"
import { getCurrentUser } from "@/lib/auth"
import { loadProgress, type SubjectProgress } from "@/lib/progress"

const subjects = ["programacion", "bases-datos", "redes", "ingenieria-software", "sistemas-operativos"]

interface Achievement {
  id: string
  title: string
  description: string
  icon: any
  color: string
  bg: string
  condition: (stats: any) => boolean
  maxProgress?: number
  currentProgress?: (stats: any) => number
}

const ACHIEVEMENTS: Achievement[] = [
  {
    id: "primeros-pasos",
    title: "Primeros Pasos",
    description: "Aprende tu primer término técnico",
    icon: Star,
    color: "text-amber-400",
    bg: "from-amber-500/20 to-amber-600/10",
    condition: (stats) => stats.totalTerms >= 1,
    maxProgress: 1,
    currentProgress: (stats) => stats.totalTerms
  },
  {
    id: "estudiante-dedicado",
    title: "Estudiante Dedicado",
    description: "Alcanza 500 XP en total",
    icon: Zap,
    color: "text-cyan-400",
    bg: "from-cyan-500/20 to-cyan-600/10",
    condition: (stats) => stats.totalXP >= 500,
    maxProgress: 500,
    currentProgress: (stats) => stats.totalXP
  },
  {
    id: "experto-formacion",
    title: "Experto en Formación",
    description: "Aprende 50 términos en total",
    icon: Target,
    color: "text-emerald-400",
    bg: "from-emerald-500/20 to-emerald-600/10",
    condition: (stats) => stats.totalTerms >= 50,
    maxProgress: 50,
    currentProgress: (stats) => stats.totalTerms
  },
  {
    id: "perfeccionista",
    title: "Perfeccionista",
    description: "Obtén 90% o más de precisión global (mínimo 10 respuestas)",
    icon: CheckCircle2,
    color: "text-purple-400",
    bg: "from-purple-500/20 to-purple-600/10",
    condition: (stats) => stats.accuracy >= 90 && stats.totalAnswers >= 10,
    maxProgress: 90,
    currentProgress: (stats) => stats.totalAnswers >= 10 ? stats.accuracy : 0
  },
  {
    id: "completista",
    title: "Completista",
    description: "Completa los 5 niveles de una materia",
    icon: Trophy,
    color: "text-rose-400",
    bg: "from-rose-500/20 to-rose-600/10",
    condition: (stats) => stats.maxLevelsCompleted >= 5,
    maxProgress: 5,
    currentProgress: (stats) => stats.maxLevelsCompleted
  }
]

export default function AchievementsPage() {
  const router = useRouter()
  const [stats, setStats] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      const currentUser = await getCurrentUser()
      if (!currentUser) {
        router.replace("/login")
        return
      }

      // Cargar progreso de todas las materias
      const progresses = await Promise.all(subjects.map(id => loadProgress(id)))
      
      let totalXP = 0
      let totalTerms = 0
      let totalCorrect = 0
      let totalAnswers = 0
      let maxLevelsCompleted = 0

      progresses.forEach(p => {
        totalXP += p.xp
        totalTerms += p.learnedTerms.length
        totalCorrect += p.correctAnswers
        totalAnswers += p.totalAnswers
        if (p.completedLevels.length > maxLevelsCompleted) {
          maxLevelsCompleted = p.completedLevels.length
        }
      })

      setStats({
        totalXP,
        totalTerms,
        totalAnswers,
        accuracy: totalAnswers > 0 ? Math.round((totalCorrect / totalAnswers) * 100) : 0,
        maxLevelsCompleted
      })
      
      setIsLoading(false)
    }

    loadData()
  }, [router])

  if (isLoading || !stats) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
      </div>
    )
  }

  const unlockedCount = ACHIEVEMENTS.filter(a => a.condition(stats)).length
  const progressPercent = Math.round((unlockedCount / ACHIEVEMENTS.length) * 100)

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <AppSidebar />
      <main className="lg:ml-64 min-h-screen p-6 lg:p-8">
        <header className="mb-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">Tus Logros</h1>
              <p className="text-slate-400">Desbloquea recompensas mientras aprendes inglés técnico</p>
            </div>
            <div className="glass rounded-xl p-4 min-w-[200px]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-slate-300">Progreso Total</span>
                <span className="text-sm font-bold text-cyan-400">{unlockedCount} / {ACHIEVEMENTS.length}</span>
              </div>
              <Progress value={progressPercent} className="h-2 bg-slate-800" />
            </div>
          </div>
        </header>

        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
          {ACHIEVEMENTS.map((achievement) => {
            const isUnlocked = achievement.condition(stats)
            const current = achievement.currentProgress ? achievement.currentProgress(stats) : 0
            const max = achievement.maxProgress || 1
            const percent = Math.min(Math.round((current / max) * 100), 100)

            return (
              <Card 
                key={achievement.id}
                className={cn(
                  "border-white/10 transition-all duration-500 relative overflow-hidden",
                  isUnlocked ? "glass hover:border-white/20 hover:-translate-y-1" : "bg-slate-900/50 opacity-70 grayscale"
                )}
              >
                {/* Background glow si está desbloqueado */}
                {isUnlocked && (
                  <div className={cn(
                    "absolute -right-10 -top-10 w-32 h-32 rounded-full blur-3xl opacity-20",
                    achievement.color.replace('text-', 'bg-')
                  )} />
                )}

                <CardContent className="p-6 relative z-10">
                  <div className="flex items-start justify-between mb-4">
                    <div className={cn(
                      "w-14 h-14 rounded-2xl flex items-center justify-center",
                      isUnlocked ? cn("bg-gradient-to-br", achievement.bg) : "bg-slate-800"
                    )}>
                      <achievement.icon className={cn(
                        "w-7 h-7",
                        isUnlocked ? achievement.color : "text-slate-500"
                      )} />
                    </div>
                    
                    {!isUnlocked && (
                      <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center">
                        <Lock className="w-4 h-4 text-slate-500" />
                      </div>
                    )}
                    {isUnlocked && (
                      <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center">
                        <Award className="w-4 h-4 text-emerald-400" />
                      </div>
                    )}
                  </div>

                  <h3 className={cn(
                    "text-xl font-bold mb-2",
                    isUnlocked ? "text-white" : "text-slate-400"
                  )}>
                    {achievement.title}
                  </h3>
                  
                  <p className="text-sm text-slate-400 mb-6 min-h-[40px]">
                    {achievement.description}
                  </p>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500">Progreso</span>
                      <span className={cn("font-medium", isUnlocked ? achievement.color : "text-slate-500")}>
                        {isUnlocked ? "Completado" : `${current} / ${max}`}
                      </span>
                    </div>
                    <Progress 
                      value={isUnlocked ? 100 : percent} 
                      className={cn(
                        "h-1.5",
                        isUnlocked ? "bg-slate-800" : "bg-slate-800"
                      )} 
                    />
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </main>
    </div>
  )
}
