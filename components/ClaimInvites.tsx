'use client'
// components/ClaimInvites.tsx
// Put <ClaimInvites /> once in app/layout.tsx (inside <body>).
// When an invited person logs in, this turns their invitation into a real reviewer role + assignment.
import { useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function ClaimInvites() {
  useEffect(() => {
    const supabase = createClient()
    const claim = async () => {
      const { data: u } = await supabase.auth.getUser()
      if (!u.user) return
      const { data, error } = await supabase.rpc('claim_reviewer_invites')
      // returns how many invitations were claimed; reload once so menus and role-based pages update
      if (!error && typeof data === 'number' && data > 0) window.location.reload()
    }
    claim()
    const { data: sub } = supabase.auth.onAuthStateChange((ev) => {
      if (ev === 'SIGNED_IN') claim()
    })
    return () => sub.subscription.unsubscribe()
  }, [])
  return null
}
