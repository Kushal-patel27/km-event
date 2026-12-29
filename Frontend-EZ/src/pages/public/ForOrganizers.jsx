import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useDarkMode } from '../../context/DarkModeContext'
import API from '../../services/api'
import formatCurrency from '../../utils/currency'

export default function ForOrganizers() {
  const { isDarkMode } = useDarkMode()
  const [pageContent, setPageContent] = useState(null)
  const [plans, setPlans] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const comparison = React.useRef(null)


  useEffect(() => {
    fetchPageContent()
    fetchPlans()

    const intervalId = setInterval(() => {
      fetchPlans({ silent: true })
    }, 15000)

    return () => clearInterval(intervalId)
  }, [])

  const fetchPageContent = async () => {
    try {
      const { data } = await API.get('/organizers-page/content')
      setPageContent(data.content)
    } catch (err) {
      console.error('Error fetching page content:', err)
    }
  }

  const buildCommissionFeatures = (plan) => {
    const features = {}
    if (plan.commissionPercentage !== undefined) {
      features.commission = {
        enabled: true,
        description: `Commission ${plan.commissionPercentage}%`
      }
    }
    if (plan.eventLimit !== undefined && plan.eventLimit !== null) {
      features.eventLimit = {
        enabled: true,
        description: `Up to ${plan.eventLimit} events`
      }
    }
    if (plan.ticketLimit !== undefined && plan.ticketLimit !== null) {
      features.ticketLimit = {
        enabled: true,
        description: `Up to ${plan.ticketLimit} tickets`
      }
    }
    if (plan.payoutFrequency) {
      features.payout = {
        enabled: true,
        description: `Payouts ${plan.payoutFrequency}`
      }
    }
    if (plan.minPayoutAmount !== undefined) {
      features.minPayout = {
        enabled: true,
        description: `Min payout ₹${plan.minPayoutAmount}`
      }
    }
    return features
  }

  const normalizePlan = (plan) => {
    const monthlyFee = plan.monthlyFee ?? 0
    const normalizedFeatures =
      plan.features && Object.keys(plan.features).length > 0
        ? plan.features
        : buildCommissionFeatures(plan)

    return {
      ...plan,
      displayName: plan.displayName || plan.name,
      monthlyFee: monthlyFee,
      features: normalizedFeatures,
      limits: plan.limits || {
        eventsPerMonth: plan.eventLimit ?? null
      }
    }
  }

  const commissionValue = (plan) => {
    if (plan.commissionPercentage !== undefined && plan.commissionPercentage !== null) {
      return `${plan.commissionPercentage}%`
    }
    if (plan.features?.commission?.description) {
      return plan.features.commission.description
    }
    return '—'
  }

  const fetchPlans = async ({ silent = false } = {}) => {
    try {
      if (!silent) {
        setLoading(true)
      }
      const { data } = await API.get('/subscriptions/plans')
      const plansData = data?.data || data?.plans || data
      const plansArray = Array.isArray(plansData) ? plansData : []
      if (plansArray.length > 0) {
        const sortedPlans = plansArray
          .map(normalizePlan)
          .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0))
        setPlans(sortedPlans)
      } else {
        setPlans([])
        setError('No subscription plans found')
      }
      setError(null)
    } catch (err) {
      console.error('Error fetching plans:', err)
      setPlans([])
      if (!silent) {
        setError('Failed to load plans')
      }
    } finally {
      if (!silent) {
        setLoading(false)
      }
    }
  }

  if (loading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${isDarkMode ? 'bg-black' : 'bg-gray-50'}`}>
        <div className={`text-center ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
          <div className={`animate-spin rounded-full h-12 w-12 border-4 border-gray-300 mx-auto mb-4 ${isDarkMode ? 'border-t-blue-400' : 'border-t-blue-600'}`}></div>
          <p>Loading page content...</p>
        </div>
      </div>
    )
  }

  // Use API data if available, otherwise use defaults
  const content = pageContent || {}
  const benefits = (content.benefits?.items) || [
    {
      icon: '🎟️',
      title: 'Instant Ticket Sales',
      description: 'Start selling tickets immediately after event approval. No upfront fees required.',
    },
    {
      icon: '📊',
      title: 'Real-Time Analytics',
      description: 'Track sales, attendance, and revenue with comprehensive dashboard insights.',
    },
    {
      icon: '💳',
      title: 'Flexible Payments',
      description: 'Accept payments via cards, UPI, wallets. Instant settlements to your account.',
    },
    {
      icon: '📱',
      title: 'QR-Based Entry',
      description: 'Secure QR codes for each ticket with included scanner app for smooth entry.',
    },
    {
      icon: '📧',
      title: 'Automated Notifications',
      description: 'Email and SMS confirmations sent automatically to all ticket buyers.',
    },
    {
      icon: '🎨',
      title: 'Custom Branding',
      description: 'Add your brand colors, logo, and messaging to create a personalized experience.',
    },
    {
      icon: '🔒',
      title: 'Secure Platform',
      description: 'Bank-level security for all transactions and data protection compliance.',
    },
    {
      icon: '🤝',
      title: 'Dedicated Support',
      description: 'Get expert assistance from our team to ensure your event runs smoothly.',
    },
  ]

  const steps = (content.steps?.items) || [
    {
      number: '1',
      title: 'Submit Event Details',
      description: 'Fill out a simple form with your event information, date, venue, and ticket details.',
    },
    {
      number: '2',
      title: 'Choose Your Plan',
      description: 'Select the subscription plan that best fits your event size and requirements.',
    },
    {
      number: '3',
      title: 'Get Approved',
      description: 'Our team reviews your submission and approves it within 24-48 hours.',
    },
    {
      number: '4',
      title: 'Go Live & Sell',
      description: 'Your event goes live on our platform and you start selling tickets immediately.',
    },
  ]

  const faqs = (content.faqs?.items) || [
    {
      question: 'How quickly can I start selling tickets?',
      answer: 'Once your event is approved (typically within 24-48 hours), you can start selling tickets immediately.',
    },
    {
      question: 'What payment methods do you support?',
      answer: 'We support all major payment methods including credit/debit cards, UPI, net banking, and popular digital wallets.',
    },
    {
      question: 'How do I receive payment for ticket sales?',
      answer: 'Payments are automatically settled to your registered bank account within 3-5 business days after the event concludes.',
    },
    {
      question: 'Can I customize the look and feel of my event page?',
      answer: 'Yes! Standard, Professional, and Enterprise plans include branding customization options.',
    },
    {
      question: 'What happens if I need to cancel my event?',
      answer: 'You can cancel anytime. Our system will automatically process refunds to all ticket buyers according to your refund policy.',
    },
    {
      question: 'Is there a limit on the number of events I can create?',
      answer: 'No, you can create as many events as you need. Each event is charged separately based on the plan you choose.',
    },
  ]

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-black text-white' : 'bg-white text-gray-900'}`}>
      {/* Hero Section */}

      <section className={`relative py-20 md:py-32 overflow-hidden ${isDarkMode ? 'bg-black' : 'bg-white'}`}>
        {/* Remove blurred color backgrounds for a clean look in both modes */}

        <div className="relative z-10 px-6 lg:px-12 max-w-6xl mx-auto text-center">
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-xs md:text-sm uppercase tracking-[0.3em] text-blue-400 font-semibold mb-4"
          >
            For Event Organizers
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className={`text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-extrabold mb-4 sm:mb-6 drop-shadow-lg ${isDarkMode ? 'text-white' : 'text-gray-900'}`}
          >
            {content.hero?.title || 'Host Your Next Event with K&M Events'}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className={`text-base sm:text-lg md:text-xl mb-8 sm:mb-10 md:mb-12 max-w-3xl mx-auto ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}
          >
            {content.hero?.subtitle || 'Launch your event on K&M Events and reach thousands of enthusiasts. We handle ticketing, QR codes, payments, and support—so you can focus on creating amazing experiences.'}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Link
              to="/create-event"
              className="px-6 sm:px-8 py-3 sm:py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 rounded-xl text-base sm:text-lg font-bold text-white shadow-lg hover:shadow-blue-500/50 transform hover:scale-105 transition-all duration-300"
            >
              {content.hero?.buttonText1 || 'Submit Your Event'}
            </Link>
            <Link
              to="/contact"
              className={`px-6 sm:px-8 py-3 sm:py-4 border-2 rounded-xl text-base sm:text-lg font-semibold backdrop-blur-sm transition-all duration-300 ${
                isDarkMode
                  ? 'border-blue-400/50 text-blue-300 hover:bg-blue-500/10 hover:border-blue-400'
                  : 'border-blue-600 text-blue-600 hover:bg-blue-50 hover:border-blue-700'
              }`}
            >
              {content.hero?.buttonText2 || 'Contact Sales'}
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className={`py-20 ${isDarkMode ? 'bg-black' : 'bg-white'}`}>
        <div className="px-6 lg:px-12 max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className={`text-3xl md:text-5xl font-extrabold mb-4 drop-shadow-lg ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              {content.benefits?.title || 'Why Choose K&M Events?'}
            </h2>
            <p className={`text-lg ${isDarkMode ? 'text-gray-300' : 'text-gray-600'} max-w-2xl mx-auto`}>
              {content.benefits?.subtitle || 'Everything you need to host successful events and sell tickets effortlessly'}
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {benefits.map((benefit, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: idx * 0.1 }}
                className={`group p-6 rounded-2xl transition-all duration-300 hover:-translate-y-1 ${
                  isDarkMode
                    ? 'bg-black border border-white/10'
                    : 'bg-white border border-gray-300 hover:border-blue-500/40 hover:shadow-lg'
                }`}
              >
                <div className="text-3xl sm:text-4xl mb-3 sm:mb-4">{benefit.icon}</div>
                <h3 className={`text-base sm:text-lg font-semibold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  {benefit.title}
                </h3>
                <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                  {benefit.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className={`py-20 ${isDarkMode ? 'bg-black' : 'bg-white'}`}>
        <div className="px-6 lg:px-12 max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className={`text-3xl md:text-5xl font-extrabold mb-4 drop-shadow-lg ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              {content.steps?.title || 'How It Works'}
            </h2>
            <p className={`text-lg ${isDarkMode ? 'text-gray-300' : 'text-gray-600'} max-w-2xl mx-auto`}>
              {content.steps?.subtitle || 'Get your event live in 4 simple steps'}
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: idx * 0.15 }}
                className="relative h-full"
              >
                {/* Connector Line */}
                {idx < steps.length - 1 && (
                  <div className={`hidden lg:block absolute top-12 left-full w-full h-0.5 ${isDarkMode ? 'bg-blue-500/30' : 'bg-blue-300'}`} />
                )}

                <div className={`relative z-10 p-8 rounded-2xl transition-all duration-300 h-full flex flex-col ${
                  isDarkMode
                    ? 'bg-black border border-white/10'
                    : 'bg-white border border-gray-300 shadow-md'
                }`}>
                  <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 mb-4 sm:mb-5 md:mb-6 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white text-lg sm:text-xl md:text-2xl font-bold shadow-lg">
                    {step.number}
                  </div>
                  <h3 className={`text-lg sm:text-xl font-bold mb-2 sm:mb-3 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    {step.title}
                  </h3>
                  <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'} mt-auto`}>
                    {step.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Plans Section */}
      <section aria-labelledby="pricing-title" className={`py-16 lg:py-20 ${isDarkMode ? 'bg-black text-white' : 'bg-white text-neutral-950'}`}>
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="flex flex-wrap items-end justify-between gap-6 mb-10">
            <div>
              <h2 id="pricing-title" className="text-4xl font-semibold tracking-tight">Organizer pricing</h2>
              <p className="mt-3 opacity-75">Compare monthly fees, ticket commissions and event limits.</p>
            </div>
            <button
              onClick={() => comparison.current.showModal()}
              aria-haspopup="dialog"
              disabled={!plans.length}
              className="rounded-md border border-current px-5 py-3 font-semibold hover:underline focus-visible:outline-offset-4 disabled:opacity-50"
            >
              Compare all plans
            </button>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {plans.map((plan) => (
              <article key={plan._id || plan.name} className="flex flex-col border-t border-current pt-6">
                <h3 className="text-xl font-semibold">{plan.displayName || plan.name}</h3>
                <p className="mt-4 text-3xl font-semibold tracking-tight tabular-nums">
                  {plan.monthlyFee ? formatCurrency(plan.monthlyFee) : 'Custom'}
                </p>
                <p className="text-sm opacity-75">{plan.monthlyFee ? 'Per month' : 'Get in touch for pricing'}</p>
                <dl className={`my-5 border-y py-4 text-sm space-y-2 ${isDarkMode ? 'border-neutral-800' : 'border-neutral-200'}`}>
                  <div className="flex justify-between">
                    <dt>Commission</dt>
                    <dd>{commissionValue(plan)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt>Events per month</dt>
                    <dd>{eventLimit(plan)}</dd>
                  </div>
                </dl>
                <p className="text-sm leading-6 opacity-75">{plan.description}</p>
                <ul className="my-5 list-disc pl-4 text-sm space-y-2 marker:text-neutral-500">
                  {Object.keys(plan.features || {}).filter(key => plan.features[key]?.enabled && key !== 'commission').map(key => (
                    <li key={key}>{featureLabel(key)}</li>
                  ))}
                </ul>
                <Link
                  to="/create-event"
                  className={`mt-auto rounded-md py-3 text-center font-semibold focus-visible:outline-offset-4 ${isDarkMode ? 'bg-white text-black hover:bg-neutral-200' : 'bg-black text-white hover:bg-neutral-800'}`}
                >
                  Get started
                </Link>
              </article>
            ))}
          </div>

          <dialog ref={comparison} aria-labelledby="comparison-title"
            className={`m-auto w-11/12 max-w-5xl rounded-lg p-6 backdrop:bg-black/70 ${isDarkMode ? 'bg-neutral-950 text-white' : 'bg-white text-black'}`}
            onClick={event => {
              if (event.target !== event.currentTarget) return
              const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect()
              if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) {
                event.currentTarget.close()
              }
            }}
          >
            <div className="flex items-center justify-between gap-4 mb-5">
              <h3 id="comparison-title" className="text-2xl font-semibold">Plan comparison</h3>
              <button className="py-3 underline underline-offset-4 hover:opacity-75" onClick={() => comparison.current.close()}>Close</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left whitespace-nowrap tabular-nums">
                <thead>
                  <tr>
                    <th scope="col" className="py-4 pr-6">Plan</th>
                    {plans.map(plan => <th scope="col" className="px-4" key={plan.name}>{plan.displayName || plan.name}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {[
                    ['Monthly fee', plan => plan.monthlyFee ? formatCurrency(plan.monthlyFee) : 'Custom'],
                    ['Commission', commissionValue],
                    ['Events per month', eventLimit],
                    ...Array.from(new Set(plans.flatMap(plan => Object.keys(plan.features || {}))))
                      .filter(key => key !== 'commission')
                      .map(key => [featureLabel(key), plan => plan.features?.[key]?.enabled ? 'Yes' : 'No']),
                  ].map(([label, value]) => (
                    <tr key={label} className={`border-t ${isDarkMode ? 'border-neutral-800' : 'border-neutral-200'}`}>
                      <th scope="row" className="py-3 pr-6 font-medium">{label}</th>
                      {plans.map(plan => <td className="px-4" key={plan.name}>{value(plan)}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Link className="inline-block mt-6 py-3 font-semibold underline underline-offset-4 hover:opacity-75" to="/create-event">Get started</Link>
          </dialog>
        </div>
      </section>

      {/* FAQ Section */}
      <section className={`py-20 ${isDarkMode ? 'bg-black' : 'bg-white'}`}>
        <div className="px-6 lg:px-12 max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16"
          >
            <h2 className={`text-3xl md:text-5xl font-extrabold mb-4 drop-shadow-lg ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              {content.faqs?.title || 'Frequently Asked Questions'}
            </h2>
          </motion.div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: idx * 0.1 }}
                className={`p-6 rounded-2xl ${
                  isDarkMode
                    ? 'bg-black border border-white/10'
                    : 'bg-white border border-gray-300'
                }`}
              >
                <h3 className={`text-base sm:text-lg font-semibold mb-2 sm:mb-3 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  {faq.question}
                </h3>
                <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                  {faq.answer}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className={`py-24 relative overflow-hidden ${isDarkMode ? 'bg-black' : 'bg-white'}`}>

        <div className="relative z-10 px-6 lg:px-12 max-w-4xl mx-auto text-center">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className={`text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold mb-4 sm:mb-6 ${isDarkMode ? 'text-white' : 'text-gray-900'} drop-shadow-lg`}
          >
            {content.cta?.title || 'Ready to Get Started?'}
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className={`text-base sm:text-lg md:text-xl mb-8 sm:mb-10 ${isDarkMode ? 'text-white/90' : 'text-gray-700'}`}
          >
            {content.cta?.subtitle || 'Join thousands of organizers who trust K&M Events to power their events'}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Link
              to="/create-event"
              className={`px-8 sm:px-10 py-4 sm:py-5 rounded-xl text-base sm:text-lg font-bold shadow-2xl hover:scale-105 transition-all duration-300 ${isDarkMode ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'bg-blue-600 hover:bg-blue-700 text-white'}`}
            >
              {content.cta?.buttonText1 || 'Submit Your Event Now'}
            </Link>
            <Link
              to="/contact"
              className={`px-10 py-5 border-2 rounded-xl text-lg font-semibold transition-all duration-300 ${isDarkMode ? 'border-white text-white hover:bg-white/10' : 'border-blue-600 text-blue-600 hover:bg-blue-50'}`}
            >
              {content.cta?.buttonText2 || 'Talk to Sales'}
            </Link>
          </motion.div>
        </div>
      </section>

    </div>
  )
}

function eventLimit(plan) {
  const limit = plan.limits?.eventsPerMonth
  return limit === 999 ? 'Unlimited' : limit ?? '—'
}

function featureLabel(key) {
  const label = key.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_-]/g, ' ').toLowerCase()
  return (label.charAt(0).toUpperCase() + label.slice(1)).replace(/\bqr check in\b/i, 'QR check-in').replace(/\bemail sms\b/i, 'Email and SMS')
}
