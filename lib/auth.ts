import { supabase } from "./supabase"

export interface User {
  id: string
  numeroControl: string
  name: string
  email: string
  carrera: string
  createdAt: string
}

// Registrar nuevo usuario
export async function registerUser(
  numeroControl: string,
  name: string,
  email: string,
  carrera: string,
  password: string
): Promise<{ success: boolean; message: string; user?: User }> {
  
  // 1. Crear usuario en Supabase Auth
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
  })

  if (authError) {
    return { success: false, message: authError.message }
  }

  // 2. Guardar datos adicionales en la tabla profiles
  if (authData.user) {
    const { error: profileError } = await supabase.from('profiles').insert([
      {
        id: authData.user.id,
        numero_control: numeroControl,
        name,
        email,
        carrera
      }
    ])

    if (profileError) {
      return { success: false, message: profileError.message }
    }
  }

  return { success: true, message: "Usuario registrado exitosamente" }
}

// Iniciar sesión
export async function loginUser(
  numeroControl: string,
  password: string
): Promise<{ success: boolean; message: string; user?: User }> {
  
  // 1. Buscar el email asociado al número de control
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('email')
    .eq('numero_control', numeroControl)
    .single()

  if (profileError || !profile) {
    return { success: false, message: "Número de control no encontrado" }
  }

  // 2. Iniciar sesión con Supabase Auth usando el email
  const { data, error } = await supabase.auth.signInWithPassword({
    email: profile.email,
    password,
  })

  if (error) {
    return { success: false, message: "Contraseña incorrecta" }
  }

  return { success: true, message: "Inicio de sesión exitoso" }
}

// Obtener usuario actual
export async function getCurrentUser(): Promise<User | null> {
  const { data: { session } } = await supabase.auth.getSession()
  
  if (!session) return null

  // Obtener perfil
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', session.user.id)
    .single()

  if (!profile) return null

  return {
    id: profile.id,
    numeroControl: profile.numero_control,
    name: profile.name,
    email: profile.email,
    carrera: profile.carrera,
    createdAt: profile.created_at
  }
}

// Cerrar sesión
export async function logoutUser(): Promise<void> {
  await supabase.auth.signOut()
}

// Verificar si está autenticado
export async function isAuthenticated(): Promise<boolean> {
  const { data: { session } } = await supabase.auth.getSession()
  return session !== null
}
