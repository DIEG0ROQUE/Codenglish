"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { AppSidebar } from "@/components/app-sidebar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { 
  User as UserIcon, 
  Mail, 
  Hash, 
  GraduationCap, 
  LogOut, 
  Zap, 
  Star, 
  Target
} from "lucide-react"
import { getCurrentUser, logoutUser, type User } from "@/lib/auth"
import { loadProgress } from "@/lib/progress"

const subjects = ["programacion", "bases-datos", "redes", "ingenieria-software", "sistemas-operativos"]

export default function ProfilePage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [stats, setStats] = useState({ totalXP: 0, totalTerms: 0, accuracy: 0 })
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      const currentUser = await getCurrentUser()
      if (!currentUser) {
        router.replace("/login")
        return
      }
      setUser(currentUser)

      // Cargar progreso de todas las materias
      const progresses = await Promise.all(subjects.map(id => loadProgress(id)))
      
      let totalXP = 0
      let totalTerms = 0
      let totalCorrect = 0
      let totalAnswers = 0

      progresses.forEach(p => {
        totalXP += p.xp
        totalTerms += p.learnedTerms.length
        totalCorrect += p.correctAnswers
        totalAnswers += p.totalAnswers
      })

      setStats({
        totalXP,
        totalTerms,
        accuracy: totalAnswers > 0 ? Math.round((totalCorrect / totalAnswers) * 100) : 0
      })
      
      setIsLoading(false)
    }

    loadData()
  }, [router])

  const handleLogout = async () => {
    await logoutUser()
    router.replace("/login")
  }

  if (isLoading || !user) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
      </div>
    )
  }

  const joinDate = new Date(user.createdAt).toLocaleDateString('es-MX', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })

  return (
    <div className="min-h-screen bg-[#0a0a0f]">
      <AppSidebar />
      <main className="lg:ml-64 min-h-screen p-6 lg:p-8">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Mi Perfil</h1>
          <p className="text-slate-400">Gestiona tu información y revisa tu avance global</p>
        </header>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Tarjeta de Información Personal */}
          <Card className="glass border-white/10 lg:col-span-2">
            <CardHeader className="border-b border-white/10 pb-4">
              <CardTitle className="text-xl text-white flex items-center gap-2">
                <UserIcon className="w-5 h-5 text-cyan-400" />
                Información Personal
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center">
                <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-emerald-500/20 flex items-center justify-center border border-white/10">
                  <span className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-br from-cyan-400 to-emerald-400">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">{user.name}</h2>
                  <p className="text-slate-400">Miembro desde {joinDate}</p>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="bg-slate-800/50 rounded-xl p-4 border border-white/5">
                  <div className="flex items-center gap-3 text-slate-400 mb-1">
                    <Mail className="w-4 h-4" />
                    <span className="text-sm">Correo Electrónico</span>
                  </div>
                  <p className="text-white font-medium">{user.email}</p>
                </div>
                
                <div className="bg-slate-800/50 rounded-xl p-4 border border-white/5">
                  <div className="flex items-center gap-3 text-slate-400 mb-1">
                    <Hash className="w-4 h-4" />
                    <span className="text-sm">Número de Control</span>
                  </div>
                  <p className="text-white font-medium">{user.numeroControl}</p>
                </div>

                <div className="bg-slate-800/50 rounded-xl p-4 border border-white/5 sm:col-span-2">
                  <div className="flex items-center gap-3 text-slate-400 mb-1">
                    <GraduationCap className="w-4 h-4" />
                    <span className="text-sm">Carrera</span>
                  </div>
                  <p className="text-white font-medium">{user.carrera}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-6">
            {/* Tarjeta de Estadísticas Rápidas */}
            <Card className="glass border-white/10">
              <CardHeader className="border-b border-white/10 pb-4">
                <CardTitle className="text-xl text-white flex items-center gap-2">
                  <Target className="w-5 h-5 text-emerald-400" />
                  Rendimiento Global
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-800/50 border border-white/5">
                  <div className="flex items-center gap-3">
                    <Zap className="w-5 h-5 text-amber-400" />
                    <span className="text-slate-300">XP Total</span>
                  </div>
                  <span className="text-lg font-bold text-white">{stats.totalXP}</span>
                </div>
                
                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-800/50 border border-white/5">
                  <div className="flex items-center gap-3">
                    <Star className="w-5 h-5 text-cyan-400" />
                    <span className="text-slate-300">Términos</span>
                  </div>
                  <span className="text-lg font-bold text-white">{stats.totalTerms}</span>
                </div>

                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-800/50 border border-white/5">
                  <div className="flex items-center gap-3">
                    <Target className="w-5 h-5 text-purple-400" />
                    <span className="text-slate-300">Precisión</span>
                  </div>
                  <span className="text-lg font-bold text-white">{stats.accuracy}%</span>
                </div>
              </CardContent>
            </Card>

            {/* Acciones */}
            <Card className="glass border-white/10">
              <CardContent className="p-6">
                <Button 
                  variant="destructive" 
                  className="w-full bg-red-500/20 text-red-400 hover:bg-red-500/30 hover:text-red-300 border border-red-500/20"
                  onClick={handleLogout}
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Cerrar Sesión
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
