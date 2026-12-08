import type { Metadata } from 'next'

import { PanelHeader } from '../_components/panel-header'
import { TwoFactorPanel } from './_components/two-factor-panel'
import { getTwoFactor } from './_data-access/get-two-factor'

export const metadata: Metadata = { title: 'Segurança' }

export default async function SecurityPage() {
  const status = await getTwoFactor()

  return (
    <>
      <PanelHeader eyebrow="Conta" title="Segurança" />
      <div className="w-full max-w-3xl px-5 pt-6 pb-16 sm:px-8 lg:px-10">
        <TwoFactorPanel status={status} />
      </div>
    </>
  )
}
