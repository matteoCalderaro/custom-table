document.addEventListener('DOMContentLoaded', function() {
    // 1. Definiamo subito i riferimenti agli elementi DOM
    const userFilter = document.getElementById('userFilter');
    const dateFilter = document.getElementById('dateFilter');
    const searchInput = document.querySelector('.search-input');
    const resetSearchIcon = document.getElementById('resetSearchIcon');
    const searchInfo = document.getElementById('searchInfo');
    const searchText = document.getElementById('searchText');

    // 2. Helper Stato Filtri
    function toggleFilterState(container, active) {
        if (!container) return;
        const reset = container.querySelector('.bi-x-lg');
        if (active) {
            container.classList.add('state-selected');
            container.classList.remove('state-placeholder');
            if (reset) reset.classList.remove('d-none');
        } else {
            container.classList.remove('state-selected');
            container.classList.add('state-placeholder');
            if (reset) reset.classList.add('d-none');
        }
    }

    // 3. Funzione per aggiornare i dropdown (Filtri a cascata + Auto-select)
    function updateDropdownOptions(api) {
        const searchTerm = api.search().toLowerCase();
        const selectedUser = api.column(3).search().trim();
        const selectedDate = api.column(4).search().trim();

        const availableUsers = new Set();
        const availableDates = new Set();

        // Analizziamo le righe visibili/filtrabili
        api.rows({ search: 'applied' }).every(function() {
            const rowUser = api.cell(this.index(), 3).render('filter').trim();
            const rowDate = api.cell(this.index(), 4).render('filter').trim();
            availableUsers.add(rowUser);
            availableDates.add(rowDate);
        });

        // Aggiorna visibilità Utenti
        userFilter.querySelectorAll('.dropdown-item').forEach(item => {
            const val = (item.getAttribute('data-value') || "").trim();
            const li = item.closest('li');
            if (val === "") return li.classList.remove('d-none');
            
            if (availableUsers.has(val) || val === selectedUser) {
                li.classList.remove('d-none');
            } else {
                li.classList.add('d-none');
            }
        });

        // Aggiorna visibilità Date
        dateFilter.querySelectorAll('.dropdown-item').forEach(item => {
            const val = (item.getAttribute('data-value') || "").trim();
            const li = item.closest('li');
            if (val === "") return li.classList.remove('d-none');
            
            if (availableDates.has(val) || val === selectedDate) {
                li.classList.remove('d-none');
            } else {
                li.classList.add('d-none');
            }
        });

        // AUTO-SELECT (solo se non abbiamo appena cliccato Reset E se non c'è una ricerca globale attiva)
        const isSearching = searchTerm.length > 0;
        let needsRedraw = false;

        // Auto-select Utente
        if (!isSearching && availableUsers.size === 1 && selectedUser === "" && userFilter.dataset.skipAutoSelect !== "true") {
            const uniqueUser = Array.from(availableUsers)[0];
            const item = userFilter.querySelector(`.dropdown-item[data-value="${uniqueUser}"]`);
            if (item) {
                document.getElementById('selectedUserText').textContent = item.getAttribute('data-label');
                userFilter.querySelectorAll('.dropdown-item').forEach(i => i.classList.remove('active'));
                item.classList.add('active');
                toggleFilterState(userFilter, true);
                api.column(3).search(uniqueUser);
                needsRedraw = true;
            }
        }

        // Auto-select Data
        if (!isSearching && availableDates.size === 1 && selectedDate === "" && dateFilter.dataset.skipAutoSelect !== "true") {
            const uniqueDate = Array.from(availableDates)[0];
            const item = dateFilter.querySelector(`.dropdown-item[data-value="${uniqueDate}"]`);
            if (item) {
                document.getElementById('selectedDateText').textContent = item.getAttribute('data-label');
                dateFilter.querySelectorAll('.dropdown-item').forEach(i => i.classList.remove('active'));
                item.classList.add('active');
                toggleFilterState(dateFilter, true);
                api.column(4).search(uniqueDate);
                needsRedraw = true;
            }
        }

        // Reset flag dopo che il ciclo di draw è completato
        setTimeout(() => {
            userFilter.dataset.skipAutoSelect = "false";
            dateFilter.dataset.skipAutoSelect = "false";
        }, 100);
    }

    // 4. Inizializzazione DataTable
    const table = $('#quotationsTable').DataTable({
        paging: false,
        searching: true,
        info: false,
        ordering: false,
        dom: 'lrt',
        language: {
            zeroRecords: 'No simulations match your filter <a href="#" id="clearZeroRecords" class="text-decoration-none ms-3">Clear filter</a>'
        },
        drawCallback: function(settings) {
            const api = settings.oInstance.api();
            const info = api.page.info();
            document.getElementById('tableInfo').textContent = `${info.recordsDisplay} of ${info.recordsTotal} records shown`;
            updateDropdownOptions(api);
        }
    });

    // 5. Event Listeners Filtro Utenti
    userFilter.querySelectorAll('.dropdown-item').forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const val = this.getAttribute('data-value');
            const label = this.getAttribute('data-label');

            document.getElementById('selectedUserText').textContent = label;
            userFilter.querySelectorAll('.dropdown-item').forEach(i => i.classList.remove('active'));
            this.classList.add('active');

            toggleFilterState(userFilter, val !== "");
            table.column(3).search(val).draw();
        });
    });

    document.getElementById('resetUserBtn').addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        userFilter.dataset.skipAutoSelect = "true";
        document.getElementById('selectedUserText').textContent = "Created by";
        userFilter.querySelectorAll('.dropdown-item').forEach(i => i.classList.remove('active'));
        userFilter.querySelector('.dropdown-item[data-value=""]').classList.add('active');
        toggleFilterState(userFilter, false);
        table.column(3).search("").draw();
    });

    // 6. Event Listeners Filtro Data
    dateFilter.querySelectorAll('.dropdown-item').forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const val = this.getAttribute('data-value');
            const label = this.getAttribute('data-label');

            document.getElementById('selectedDateText').textContent = label;
            dateFilter.querySelectorAll('.dropdown-item').forEach(i => i.classList.remove('active'));
            this.classList.add('active');

            toggleFilterState(dateFilter, val !== "");
            table.column(4).search(val).draw();
        });
    });

    document.getElementById('resetDateBtn').addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        dateFilter.dataset.skipAutoSelect = "true";
        document.getElementById('selectedDateText').textContent = "Data";
        dateFilter.querySelectorAll('.dropdown-item').forEach(i => i.classList.remove('active'));
        dateFilter.querySelector('.dropdown-item[data-value=""]').classList.add('active');
        toggleFilterState(dateFilter, false);
        table.column(4).search("").draw();
    });

    // 7. Full Search
    searchInput.addEventListener('input', function() {
        const val = this.value;
        table.search(val).draw();

        if (val && val.length > 0) {
            resetSearchIcon.classList.remove('d-none');
            searchInfo.classList.remove('d-none');
            searchText.textContent = val;
        } else {
            resetSearchIcon.classList.add('d-none');
            searchInfo.classList.add('d-none');
        }
    });

    // 8. Logiche di Reset
    function resetGlobalSearch() {
        searchInput.value = '';
        table.search('').draw();
        resetSearchIcon.classList.add('d-none');
        searchInfo.classList.add('d-none');
    }

    function resetAllFilters() {
        // Reset Ricerca Globale
        searchInput.value = '';
        table.search('');

        // Reset Filtro Utenti
        userFilter.dataset.skipAutoSelect = "true";
        document.getElementById('selectedUserText').textContent = "Created by";
        userFilter.querySelectorAll('.dropdown-item').forEach(i => i.classList.remove('active'));
        userFilter.querySelector('.dropdown-item[data-value=""]').classList.add('active');
        toggleFilterState(userFilter, false);
        table.column(3).search("");

        // Reset Filtro Date
        dateFilter.dataset.skipAutoSelect = "true";
        document.getElementById('selectedDateText').textContent = "Data";
        dateFilter.querySelectorAll('.dropdown-item').forEach(i => i.classList.remove('active'));
        dateFilter.querySelector('.dropdown-item[data-value=""]').classList.add('active');
        toggleFilterState(dateFilter, false);
        table.column(4).search("");

        // UI Reset
        resetSearchIcon.classList.add('d-none');
        searchInfo.classList.add('d-none');

        // Disegna una sola volta alla fine
        table.draw();
    }

    document.addEventListener('click', function(e) {
        if (e.target.closest('#clearSearch')) {
            e.preventDefault();
            resetGlobalSearch();
        } else if (e.target.closest('#clearZeroRecords') || e.target.closest('#resetSearchIcon')) {
            e.preventDefault();
            resetAllFilters();
        }
    });

    // 9. Fix per il tasto X (Dropdown Toggle)
    document.querySelectorAll('.bi-x-lg').forEach(icon => {
        icon.addEventListener('mouseenter', function() {
            const toggle = this.closest('.dropdown-toggle');
            if(toggle) toggle.dataset.bsToggle = "";
        });
        icon.addEventListener('mouseleave', function() {
            const toggle = this.closest('.dropdown-toggle');
            if(toggle) toggle.dataset.bsToggle = "dropdown";
        });
    });

    // 10. Filtro iniziale
    const initialActiveUser = userFilter.querySelector('.dropdown-item.active');
    if (initialActiveUser) {
        const val = initialActiveUser.getAttribute('data-value');
        if (val) {
            table.column(3).search(val).draw();
        }
    }
});
