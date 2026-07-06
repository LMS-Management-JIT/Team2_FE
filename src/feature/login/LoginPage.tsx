import { useMemo, useState } from 'react'
import { Eye, EyeOff, ArrowRight, Mail, Lock, Sparkles } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { ErrorMessage, Field, Form, Formik } from 'formik'
import * as Yup from 'yup'
import heroImage from '../../assets/login_page_img.png'

type LoginFormValues = {
  email: string
  password: string
  remember: boolean
}

const loginSchema = Yup.object({
  email: Yup.string().email('Enter a valid email address').required('Email is required'),
  password: Yup.string().min(6, 'Password must be at least 6 characters').required('Password is required'),
  remember: Yup.boolean(),
})

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false)
  const navigate = useNavigate()

  const floatingOrbs = useMemo(
    () => [
      'top-8 left-10 h-20 w-20 animate-float-slow',
      'bottom-12 right-10 h-16 w-16 animate-float-medium',
      'top-1/2 right-1/3 h-10 w-10 animate-drift',
    ],
    [],
  )

  return (
    <div className="relative min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top_left,rgba(255,153,61,0.12),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(255,153,61,0.10),transparent_22%),linear-gradient(180deg,#fff,#fffaf5)]">
      <div className="pointer-events-none absolute inset-0">
        {floatingOrbs.map((className, index) => (
          <span
            key={className}
            className={`absolute rounded-full bg-orange-300/30 blur-3xl ${className}`}
            style={{ animationDelay: `${index * 0.7}s` }}
          />
        ))}
      </div>

      <div className="relative mx-auto flex min-h-screen max-w-7xl items-center px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid w-full grid-cols-1 overflow-hidden rounded-4xl border border-white/70 bg-white/85 shadow-[0_25px_80px_rgba(249,115,22,0.12)] backdrop-blur-xl lg:grid-cols-2">
          <div className="relative px-6 py-10 sm:px-10 sm:py-14 lg:px-12 lg:py-16">
            <div className="mb-10 flex items-center gap-3 animate-fade-in-up">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-950 text-white shadow-lg shadow-slate-950/20 transition-transform duration-300 hover:rotate-6 hover:scale-105">
                <Sparkles size={18} />
              </div>
              <div>
                <p className="text-sm font-medium tracking-[0.28em] text-slate-400 uppercase">Logo name</p>
                <p className="text-2xl font-semibold tracking-tight text-slate-900">Welcome back</p>
              </div>
            </div>

            <div className="max-w-md animate-fade-in-up [animation-delay:120ms]">
              <h1 className="text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">Sign in</h1>
              <p className="mt-4 text-sm leading-6 text-slate-500 sm:text-base">
                Access your account with a smoother, friendlier login flow.
              </p>

              <Formik<LoginFormValues>
                initialValues={{ email: '', password: '', remember: false }}
                validationSchema={loginSchema}
                onSubmit={async (_, { setSubmitting }) => {
                  setSubmitting(true)
                  try {
                    navigate('/dashboard')
                  } finally {
                    setSubmitting(false)
                  }
                }}
              >
                {({ isSubmitting, values, setFieldValue, touched, errors }) => (
                  <Form className="mt-8 space-y-5">
                    <div className="group">
                      <label className="mb-2 block text-sm font-medium text-slate-600" htmlFor="email">
                        E-mail
                      </label>
                      <div className="relative transition-transform duration-300 group-focus-within:-translate-y-0.5">
                        <Mail className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 transition-colors duration-300 group-focus-within:text-orange-400" size={18} />
                        <Field
                          id="email"
                          name="email"
                          className={`w-full rounded-2xl border bg-white px-11 py-3.5 text-sm text-slate-900 shadow-sm outline-none transition-all duration-300 placeholder:text-slate-400 focus:ring-4 ${touched.email && errors.email ? 'border-rose-300 focus:border-rose-300 focus:ring-rose-100' : 'border-slate-200 focus:border-orange-300 focus:ring-orange-100'}`}
                          placeholder="example@gmail.com"
                          type="email"
                          autoComplete="email"
                        />
                      </div>
                      <ErrorMessage name="email" component="p" className="mt-2 text-sm text-rose-500" />
                    </div>

                    <div className="group">
                      <div className="mb-2 flex items-center justify-between gap-3">
                        <label className="block text-sm font-medium text-slate-600" htmlFor="password">
                          Password
                        </label>
                        <Link
                          to="/forgot-password"
                          className="text-sm font-medium text-orange-500 transition-all duration-300 hover:-translate-y-0.5 hover:text-orange-600 hover:underline"
                        >
                          Forgot password?
                        </Link>
                      </div>

                      <div className="relative transition-transform duration-300 group-focus-within:-translate-y-0.5">
                        <Lock className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 transition-colors duration-300 group-focus-within:text-orange-400" size={18} />
                        <Field
                          id="password"
                          name="password"
                          className={`w-full rounded-2xl border bg-white px-11 py-3.5 pr-12 text-sm text-slate-900 shadow-sm outline-none transition-all duration-300 placeholder:text-slate-400 focus:ring-4 ${touched.password && errors.password ? 'border-rose-300 focus:border-rose-300 focus:ring-rose-100' : 'border-slate-200 focus:border-orange-300 focus:ring-orange-100'}`}
                          placeholder="••••••••"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="current-password"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((current) => !current)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-xl p-2 text-slate-400 transition-all duration-300 hover:bg-orange-50 hover:text-orange-500"
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                      <ErrorMessage name="password" component="p" className="mt-2 text-sm text-rose-500" />
                    </div>

                    <div className="flex items-center justify-between gap-4 pt-1">
                      <button
                        type="button"
                        onClick={() => setFieldValue('remember', !values.remember)}
                        className="group inline-flex items-center gap-3"
                        aria-pressed={values.remember}
                      >
                        <span
                          className={`flex h-7 w-12 items-center rounded-full border p-1 transition-all duration-300 ${values.remember ? 'border-orange-400 bg-orange-400/20' : 'border-slate-300 bg-slate-100'}`}
                        >
                          <span
                            className={`h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-300 ${values.remember ? 'translate-x-5' : 'translate-x-0'}`}
                          />
                        </span>
                        <span className="text-sm text-slate-600 transition-colors duration-300 group-hover:text-slate-900">Remember me</span>
                      </button>

                      <Link
                        to="/register"
                        className="text-sm font-medium text-slate-500 transition-all duration-300 hover:-translate-y-0.5 hover:text-slate-900 hover:underline"
                      >
                        Create an account
                      </Link>
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="group inline-flex w-full items-center justify-center gap-3 rounded-2xl bg-linear-to-r from-orange-400 to-orange-500 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-orange-200 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-orange-200 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-70"
                    >
                      <span>{isSubmitting ? 'Signing in...' : 'Sign in'}</span>
                      <ArrowRight size={18} className="transition-transform duration-300 group-hover:translate-x-1" />
                    </button>
                  </Form>
                )}
              </Formik>

              <div className="mt-6 flex items-center gap-3 text-xs text-slate-400">
                <span className="h-px flex-1 bg-slate-200" />
                <span>Secure login experience</span>
                <span className="h-px flex-1 bg-slate-200" />
              </div>
            </div>
          </div>

          <div className="relative hidden overflow-hidden bg-linear-to-br from-orange-50 via-white to-orange-100/60 p-6 lg:flex lg:min-h-180 lg:items-center lg:justify-center">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(249,115,22,0.14),transparent_45%)]" />
            <div className="absolute -left-8 top-8 h-24 w-24 rounded-3xl border border-orange-200 bg-white/70 shadow-xl shadow-orange-100/60 animate-float-medium" />
            <div className="absolute right-8 top-12 h-16 w-16 rounded-full border border-orange-200 bg-white/70 shadow-xl shadow-orange-100/60 animate-float-slow" />
            <div className="absolute bottom-10 left-12 h-14 w-14 rounded-2xl border border-orange-200 bg-white/70 shadow-xl shadow-orange-100/60 animate-drift" />

            <div className="relative flex w-full max-w-145 items-center justify-center animate-fade-in-up">
              <div className="absolute -left-6 top-8 hidden rounded-3xl border border-sky-100 bg-white/95 p-4 shadow-xl shadow-orange-100/40 animate-float-slow xl:block">
                <div className="h-16 w-20 rounded-2xl bg-linear-to-br from-orange-200 to-orange-400" />
              </div>

              <div className="relative w-full rounded-[2.5rem] border border-orange-100 bg-white/90 p-5 shadow-[0_30px_90px_rgba(249,115,22,0.15)] backdrop-blur">
                <div className="absolute -top-4 left-1/2 h-8 w-24 -translate-x-1/2 rounded-full bg-orange-500/10 blur-2xl" />
                <img
                  src={heroImage}
                  alt="Team collaboration illustration"
                  className="mx-auto w-full max-w-135 select-none object-contain drop-shadow-[0_22px_38px_rgba(249,115,22,0.22)] animate-float-slow"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

