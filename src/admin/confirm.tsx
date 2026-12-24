import { useEffect, useState, type ReactNode } from 'react'
import { AlertDialog } from 'radix-ui'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type Ask = { title: string; body?: ReactNode; confirm: string; cancel?: string; danger?: boolean; resolve: (ok: boolean) => void }
let show: ((a: Ask) => void) | null = null

/** A styled replacement for window.confirm. Resolves true when the admin confirms. */
export function askConfirm(opts: Omit<Ask, 'resolve'>): Promise<boolean> {
  return new Promise((resolve) => (show ? show({ ...opts, resolve }) : resolve(window.confirm(opts.title))))
}

/** Mount once; renders whatever askConfirm asks. */
export function ConfirmHost() {
  const [ask, setAsk] = useState<Ask | null>(null)
  useEffect(() => {
    show = setAsk
    return () => void (show = null)
  }, [])
  const close = (ok: boolean) => {
    ask?.resolve(ok)
    setAsk(null)
  }
  return (
    <AlertDialog.Root open={!!ask} onOpenChange={(o) => !o && close(false)}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-[2px] data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <AlertDialog.Content className="fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-line bg-surface p-6 shadow-2xl data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95">
          <AlertDialog.Title className="font-display text-xl">{ask?.title}</AlertDialog.Title>
          {ask?.body ? <AlertDialog.Description asChild><div className="mt-2 text-muted-foreground">{ask.body}</div></AlertDialog.Description> : <AlertDialog.Description className="sr-only">{ask?.title}</AlertDialog.Description>}
          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <AlertDialog.Cancel asChild><Button variant="outline">{ask?.cancel ?? 'Cancel'}</Button></AlertDialog.Cancel>
            <AlertDialog.Action asChild>
              <Button className={cn(ask?.danger && 'bg-destructive text-white hover:bg-destructive/90')} onClick={() => close(true)}>{ask?.confirm}</Button>
            </AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}
