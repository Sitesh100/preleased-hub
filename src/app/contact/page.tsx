import type { Metadata } from 'next'
import ContactUsPage from '@/src/components/contact/ContactClient'
import React from 'react'

export const metadata: Metadata = {
  title: { absolute: 'Contact PreleaseHub – Owners, Investors & Hotel Operators' },
  description:
    'Own a hospitality property, want to invest or looking for an operating opportunity? Share a few details and the PreleaseHub team will contact you.',
  alternates: { canonical: '/contact' },
}

const ContactPg = () => {
  return (
    <div>
        <ContactUsPage />
    </div>
  )
}

export default ContactPg