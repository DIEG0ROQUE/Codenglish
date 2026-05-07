import { supabase } from "./supabase"

export interface SubjectProgress {
  xp: number
  currentLevel: number
  completedExercises: string[]
  learnedTerms: string[]
  correctAnswers: number
  totalAnswers: number
  completedLevels: number[]
}

const defaultProgress: SubjectProgress = {
  xp: 0,
  currentLevel: 1,
  completedExercises: [],
  learnedTerms: [],
  correctAnswers: 0,
  totalAnswers: 0,
  completedLevels: []
}

export async function loadProgress(subjectId: string): Promise<SubjectProgress> {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return { ...defaultProgress }

  const { data, error } = await supabase
    .from('progress')
    .select('*')
    .eq('user_id', session.user.id)
    .eq('subject_id', subjectId)
    .maybeSingle()

  if (error || !data) {
    return { ...defaultProgress }
  }

  return {
    xp: data.xp || 0,
    currentLevel: data.current_level || 1,
    completedExercises: data.completed_exercises || [],
    learnedTerms: data.learned_terms || [],
    correctAnswers: data.correct_answers || 0,
    totalAnswers: data.total_answers || 0,
    completedLevels: data.completed_levels || []
  }
}

export async function saveProgress(subjectId: string, progress: SubjectProgress): Promise<void> {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return

  await supabase
    .from('progress')
    .upsert({
      user_id: session.user.id,
      subject_id: subjectId,
      xp: progress.xp,
      current_level: progress.currentLevel,
      completed_exercises: progress.completedExercises,
      learned_terms: progress.learnedTerms,
      correct_answers: progress.correctAnswers,
      total_answers: progress.totalAnswers,
      completed_levels: progress.completedLevels
    }, {
      onConflict: 'user_id,subject_id'
    })
}
