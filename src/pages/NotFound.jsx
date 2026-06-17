import { Link } from 'react-router-dom'
import { Goal } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="text-center py-24">
      <div className="flex justify-center mb-4 text-ink-300"><Goal size={72} strokeWidth={1.25} /></div>
      <h1 className="headline text-3xl sm:text-4xl text-ink-950 mb-2">Página fora de campo</h1>
      <p className="text-ink-600 mb-6">Essa não a gente não encontrou no replay.</p>
      <Link to="/" className="inline-flex px-5 py-2.5 rounded-none bg-flame-500 text-paper-50 border-2 border-ink-950 font-bold uppercase tracking-wide hover:bg-flame-600 transition-colors">
        Voltar ao início
      </Link>
    </div>
  )
}
