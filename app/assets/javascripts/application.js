//
// Application tracker — client-side filtering, sorting and detail panels
//

window.GOVUKPrototypeKit.documentReady(() => {
  const table = document.querySelector('[data-application-table]')
  if (!table) {
    return
  }

  const searchInput = document.getElementById('search-applications')
  const statusFilter = document.getElementById('filter-status')
  const sortSelect = document.getElementById('sort-applications')
  const visibleCountEl = document.querySelector('[data-visible-count]')
  const emptyState = document.querySelector('[data-empty-state]')
  const tableWrapper = document.querySelector('[data-application-table-wrapper]')
  const resetButton = document.querySelector('[data-reset-filters]')
  const tbody = document.querySelector('[data-application-rows]')

  const statusOrder = {
    'Action required': 0,
    'In progress': 1,
    'Submitted': 2,
    'Complete': 3
  }

  const getRowPairs = () => {
    const rows = [...tbody.querySelectorAll('[data-application-row]')]
    return rows.map((row) => ({
      row,
      details: row.nextElementSibling?.hasAttribute('data-details-row')
        ? row.nextElementSibling
        : null
    }))
  }

  const setToggleLabel = (button, label) => {
    const labelEl = button.querySelector('[data-toggle-label]')
    if (labelEl) {
      labelEl.textContent = label
    }
  }

  const closeAllDetails = () => {
    document.querySelectorAll('[data-toggle-details]').forEach((button) => {
      button.setAttribute('aria-expanded', 'false')
      setToggleLabel(button, 'View details')
    })
    document.querySelectorAll('[data-details-row]').forEach((detailsRow) => {
      detailsRow.hidden = true
    })
  }

  const applyFilters = () => {
    const searchTerm = searchInput.value.trim().toLowerCase()
    const status = statusFilter.value
    let visibleCount = 0

    getRowPairs().forEach(({ row, details }) => {
      const matchesSearch = !searchTerm || row.dataset.search.includes(searchTerm)
      const matchesStatus = !status || row.dataset.status === status
      const isVisible = matchesSearch && matchesStatus

      row.classList.toggle('app-tracker__row--hidden', !isVisible)
      if (details) {
        details.classList.toggle('app-tracker__row--hidden', !isVisible)
        if (!isVisible) {
          details.hidden = true
          const toggle = row.querySelector('[data-toggle-details]')
          if (toggle) {
            toggle.setAttribute('aria-expanded', 'false')
            setToggleLabel(toggle, 'View details')
          }
        }
      }

      if (isVisible) {
        visibleCount += 1
      }
    })

    visibleCountEl.textContent = visibleCount
    const showEmpty = visibleCount === 0
    emptyState.hidden = !showEmpty
    tableWrapper.hidden = showEmpty
  }

  const sortRows = () => {
    const sortBy = sortSelect.value
    const pairs = getRowPairs()

    pairs.sort((a, b) => {
      if (sortBy === 'updated-desc') {
        return b.row.dataset.updated.localeCompare(a.row.dataset.updated)
      }
      if (sortBy === 'updated-asc') {
        return a.row.dataset.updated.localeCompare(b.row.dataset.updated)
      }
      if (sortBy === 'service-asc') {
        return a.row.dataset.service.localeCompare(b.row.dataset.service)
      }
      if (sortBy === 'status') {
        return statusOrder[a.row.dataset.status] - statusOrder[b.row.dataset.status]
      }
      return 0
    })

    pairs.forEach(({ row, details }) => {
      tbody.appendChild(row)
      if (details) {
        tbody.appendChild(details)
      }
    })
  }

  const updateView = () => {
    sortRows()
    applyFilters()
  }

  searchInput.addEventListener('input', applyFilters)
  statusFilter.addEventListener('change', applyFilters)
  sortSelect.addEventListener('change', updateView)

  resetButton.addEventListener('click', () => {
    searchInput.value = ''
    statusFilter.value = ''
    sortSelect.value = 'updated-desc'
    closeAllDetails()
    updateView()
  })

  table.addEventListener('click', (event) => {
    const toggle = event.target.closest('[data-toggle-details]')
    if (!toggle) {
      return
    }

    const detailsId = toggle.getAttribute('aria-controls')
    const detailsRow = document.getElementById(detailsId)
    const isExpanded = toggle.getAttribute('aria-expanded') === 'true'

    closeAllDetails()

    if (!isExpanded && detailsRow) {
      detailsRow.hidden = false
      toggle.setAttribute('aria-expanded', 'true')
      setToggleLabel(toggle, 'Hide details')
    }
  })
})
