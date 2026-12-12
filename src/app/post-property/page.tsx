import type { Metadata } from 'next'
import ContactFAQ from '@/src/components/contact/Contactfaq'
import PostPropertyPage from '@/src/components/post-property/page'
import React from 'react'

export const metadata: Metadata = {
  title: 'List Your Hotel or Resort for Sale or Lease',
  description:
    'List your hotel or resort on PreleaseHub. Present it to buyers, investors and hotel operators while our team coordinates introductions and site visits.',
  alternates: { canonical: '/post-property' },
}

const Postpropertypage = () => {
  return (
    <div>
        <PostPropertyPage />
        <div className="mx-auto max-w-7xl px-6 py-14 md:py-20">
                   <ContactFAQ />
                </div>
    </div>
  )
}

export default Postpropertypage