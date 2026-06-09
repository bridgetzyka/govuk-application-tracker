const govukPrototypeKit = require('govuk-prototype-kit')
const addFilter = govukPrototypeKit.views.addFilter

addFilter('formatDate', function (isoDate) {
  if (!isoDate) {
    return ''
  }

  const date = new Date(isoDate)

  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })
})

addFilter('statusTagClass', function (status) {
  const classes = {
    'Submitted': 'govuk-tag--blue',
    'In progress': 'govuk-tag--yellow',
    'Action required': 'govuk-tag--red',
    'Complete': 'govuk-tag--green'
  }

  return classes[status] || 'govuk-tag--grey'
})

addFilter('countByStatus', function (applications, status) {
  if (!applications || !applications.length) {
    return 0
  }

  return applications.filter(function (application) {
    return application.status === status
  }).length
})
