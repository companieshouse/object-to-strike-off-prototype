//
// For guidance on how to create routes see:
// https://prototype-kit.service.gov.uk/create-routes/
//

const govukPrototypeKit = require('govuk-prototype-kit')
const router = govukPrototypeKit.requests.setupRouter()
const { accessibilityCheckerEnabled } = require('./config.json')

// Add your routes here

router.use((req, res, next) => {
  res.locals.accessibilityCheckerEnabled = accessibilityCheckerEnabled
  next()
})

router.post('/V1/enter-email', (req, res) => {
  const email = typeof req.body.email === 'string' ? req.body.email.trim() : ''

  if (!email) {
    const message = 'Enter your email address'
    return res.render('V1/enter-email', {
      enteredEmail: email,
      emailError: { text: message },
      errorList: [{ text: message, href: '#email' }]
    })
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    const message = 'Enter an email address in the correct format, like name@example.com'
    return res.render('V1/enter-email', {
      enteredEmail: email,
      emailError: { text: message },
      errorList: [{ text: message, href: '#email' }]
    })
  }

  req.session.data.email = email
  res.redirect('/V1/enter-password')
})

router.post('/V1/enter-password', (req, res) => {
  if (typeof req.body._password !== 'string' || !req.body._password.trim()) {
    const message = 'Enter your password'
    return res.render('V1/enter-password', {
      passwordError: { text: message },
      errorList: [{ text: message, href: '#password' }]
    })
  }

  res.redirect('/V1/check-your-phone')
})

router.post('/V1/check-your-phone', (req, res) => {
  const securityCode = req.body['_security-code']

  if (typeof securityCode !== 'string' || !securityCode.trim()) {
    const message = 'Enter the 6 digit code'
    return res.render('V1/check-your-phone', {
      codeError: { text: message },
      errorList: [{ text: message, href: '#security-code' }]
    })
  }

  res.redirect('/V1/who-is-applying-to-object')
})

router.post('/V1/who-is-applying-to-object', (req, res) => {
  if (!['self-or-company', 'client'].includes(req.body['applicant-type'])) {
    const message = 'Select who is applying to object'
    return res.render('V1/who-is-applying-to-object', {
      applicantTypeError: { text: message },
      errorList: [{ text: message, href: '#applicant-type' }]
    })
  }

  req.session.data['applicant-type'] = req.body['applicant-type']
  res.redirect('/V1/objecting-entity-name')
})

router.post('/V1/company-number', (req, res) => {
  const companyNumber = typeof req.body.companyNumber === 'string'
    ? req.body.companyNumber.trim()
    : ''

  if (!companyNumber) {
    const message = 'Enter a company number'
    return res.render('V1/company-number', {
      companyNumberError: { text: message },
      errorList: [{ text: message, href: '#company-number' }]
    })
  }

  const company = {
    '07596971': {
      name: 'Garden Solutions Limited',
      status: 'Active',
      incorporationDate: '14 February 2011',
      type: 'Private limited Company',
      registeredOfficeAddress: '1 Example Road, Anytown, AB1 2CD',
      gazetteNoticeDate: '28 April 2026'
    },
    '14823857': { name: 'YVONNETEE LIMITED' },
    '16193196': {
      name: 'ADVANTAGE APPAREL LTD',
      status: 'Active',
      incorporationDate: '19 January 2025',
      type: 'Private limited Company',
      registeredOfficeAddress: '66 Lytham Close, Great Sankey, WA5 2GH',
      gazetteNoticeDate: '28 April 2026'
    }
  }[companyNumber] || {}

  req.session.data.companyNumber = companyNumber
  req.session.data.companyName = company?.name || 'Prototype test company'
  req.session.data.companyStatus = company.status || 'Active'
  req.session.data.companyIncorporationDate = company.incorporationDate || '1 January 2020'
  req.session.data.companyType = company.type || 'Private limited Company'
  req.session.data.companyRegisteredOfficeAddress = company.registeredOfficeAddress || '1 Example Road, Anytown, AB1 2CD'
  req.session.data.gazetteNoticeDate = company.gazetteNoticeDate || '28 April 2026'

  res.redirect('/V1/confirm-company')
})

router.post('/V1/objecting-entity-name', (req, res) => {
  const errorList = []
  const errors = {}
  const objectingEntityName = typeof req.body.objectingEntityName === 'string'
    ? req.body.objectingEntityName.trim()
    : ''

  if (!objectingEntityName) {
    const message = 'Enter your name or the name of the company you work for'
    errors.nameError = { text: message }
    errorList.push({ text: message, href: '#objecting-entity-name' })
  }

  if (!['yes', 'no'].includes(req.body.shareContactDetails)) {
    const message = 'Select whether we can share your name and email address with the company'
    errors.shareContactDetailsError = { text: message }
    errorList.push({ text: message, href: '#share-contact-details' })
  }

  if (errorList.length) {
    return res.render('V1/objecting-entity-name', {
      ...errors,
      errorList
    })
  }

  req.session.data.objectingEntityName = objectingEntityName
  req.session.data.shareContactDetails = req.body.shareContactDetails
  res.redirect('/V1/company-number')
})

router.post('/V1/confirm-company', (req, res) => {
  req.session.data.companyConfirmed = 'yes'
  res.redirect('/V1/objection-reason')
})

router.post('/V1/objection-reason', (req, res) => {
  const reason = typeof req.body.reason === 'string' ? req.body.reason.trim() : ''

  if (!reason) {
    const message = 'Enter why you are objecting to the company being struck off'
    return res.render('V1/objection-reason', {
      reasonError: { text: message },
      errorList: [{ text: message, href: '#reason' }]
    })
  }

  req.session.data.reason = reason
  res.redirect('/V1/document-upload')
})

router.post('/V1/document-upload', (req, res) => {
  const supportingDocumentNames = []
  const submittedNames = Array.isArray(req.body.supportingDocumentName)
    ? req.body.supportingDocumentName
    : [req.body.supportingDocumentName]

  submittedNames.forEach((name) => {
    if (typeof name === 'string' && name.trim()) {
      supportingDocumentNames.push(name.trim())
    }
  })

  if (!supportingDocumentNames.length) {
    const message = 'Add a document to support your objection'
    return res.render('V1/document-upload', {
      documentError: { text: message },
      errorList: [{ text: message, href: '#supporting-document' }]
    })
  }

  req.session.data.supportingDocumentNames = supportingDocumentNames
  req.session.data.supportingDocumentName = supportingDocumentNames.join(', ')
  res.redirect('/V1/check-your-answers')
})

router.post('/V1/check-your-answers', (req, res) => {
  req.session.data.submittedDate = '16 December 2026'
  req.session.data.referenceNumber = 'OBJ-AB12-CD34-EF56'
  res.redirect('/V1/application-submitted')
})
