import type { Metadata } from 'next'
import About from '@/src/components/About/page'
import ContactBar from '@/src/components/contact/Contactbar'
import ContactFAQ from '@/src/components/contact/Contactfaq'
import React from 'react'

export const metadata: Metadata = {
  title: { absolute: 'About PreleaseHub – Hospitality Real Estate Platform' },
  description:
    'PreleaseHub is a hospitality real estate platform for India helping owners, investors and hotel operators buy, sell and lease hotels and resorts.',
  alternates: { canonical: '/about' },
}

const Aboutpage = () => {
  return (
    <div>
        <About />
        <div className="mx-auto max-w-7xl px-6 py-14 md:py-20">
           <ContactFAQ />
           <ContactBar />
        </div>
        
    </div>
  )
}

export default Aboutpage