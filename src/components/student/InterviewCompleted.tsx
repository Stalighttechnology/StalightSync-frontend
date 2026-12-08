import React, { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { CheckCircle2, LogOut } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { clearStoredAuth } from '@/lib/api'

export default function InterviewCompleted() {
  const [signingOut, setSigningOut] = useState(false)

  const handleLogout = async () => {
    setSigningOut(true)
    await clearStoredAuth()
    window.location.href = '/login'
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4">
      <Card className="max-w-md w-full rounded-2xl shadow-xl border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900 overflow-hidden text-center p-8">
        <CardContent className="space-y-6 pt-4">
          <div className="flex justify-center">
            <div className="w-16 h-16 rounded-full bg-emerald-50 dark:bg-emerald-950/30 flex items-center justify-center border border-emerald-100">
              <CheckCircle2 className="w-10 h-10 text-emerald-500" />
            </div>
          </div>
          <h1 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">Assessment Submitted!</h1>
          <p className="text-sm text-slate-500 leading-relaxed font-semibold">
            Thank you for attending the assessment. Your responses have been successfully submitted and sent to the recruitment team for evaluation.
          </p>
          <Button 
            onClick={handleLogout} 
            disabled={signingOut}
            variant="outline" 
            className="w-full gap-2 rounded-xl h-10 border-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <LogOut className="w-4 h-4" />
            {signingOut ? 'Signing Out...' : 'Finish & Sign Out'}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
