-- =========================================================================
-- Row Level Security (RLS) Policies for CronoAlumnos
-- =========================================================================

-- Habilitar RLS en todas las tablas
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attempts ENABLE ROW LEVEL SECURITY;

-- 1. PROFILES POLICIES
CREATE POLICY "Permitir lectura pública de perfiles" ON public.profiles
    FOR SELECT USING (true);

CREATE POLICY "Permitir actualización a usuarios autenticados de su propio perfil" ON public.profiles
    FOR UPDATE USING (auth.uid() = id);

-- 2. STUDENTS POLICIES
CREATE POLICY "Lectura pública de alumnos" ON public.students
    FOR SELECT USING (true);

CREATE POLICY "Modificación de alumnos solo para docentes y admins" ON public.students
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'teacher')
        )
    );

-- 3. EVENTS POLICIES
CREATE POLICY "Lectura pública de eventos" ON public.events
    FOR SELECT USING (true);

CREATE POLICY "Modificación de eventos solo para admins" ON public.events
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
        )
    );

-- 4. ATTEMPTS POLICIES
CREATE POLICY "Lectura pública de intentos" ON public.attempts
    FOR SELECT USING (true);

CREATE POLICY "Inserción y edición de marcas para docentes y admins" ON public.attempts
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'teacher')
        )
    );
